import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChainReactionBoardShape, ChainReactionCell, ChainReactionGameState, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';
import { appearanceService, ChainReactionAppearance } from '../../services/appearance';
import { AppearanceButton } from '../appearance/AppearanceButton';

interface ChainReactionGameProps {
  gameState: ChainReactionGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

type AnimationSpeed = 'slow' | 'normal' | 'fast';

const PLAYER_COLORS = ['#FF2A85', '#00E5FF', '#FFD600', '#70E000', '#BD00FF'];

const GRID_THEMES: Record<ChainReactionAppearance['gridTheme'], { boardBg: string; cellBg: string; border: string }> = {
  'cyber-grid': { boardBg: 'bg-[#090D16]', cellBg: '#111827', border: 'border-[#38BDF8]/40' },
  'deep-space': { boardBg: 'bg-[#060714]', cellBg: '#0F1226', border: 'border-[#818CF8]/40' },
  'retro-synth': { boardBg: 'bg-[#180A26]', cellBg: '#2D1245', border: 'border-[#F43F5E]/50' },
  'clean-slate': { boardBg: 'bg-[#1E293B]', cellBg: '#334155', border: 'border-slate-500' }
};

const cloneCells = (cells: ChainReactionCell[]) =>
  cells.map(cell => ({ ...cell, neighbours: [...(cell.neighbours || [])] }));

export const ChainReactionGame: React.FC<ChainReactionGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const [appearance, setAppearance] = useState<ChainReactionAppearance>(() => appearanceService.getAppearance('chainReaction'));
  const initialCells = useMemo(
    () => cloneCells(gameState.cells || gameState.grid.flat()),
    []
  );
  const [visualCells, setVisualCells] = useState<ChainReactionCell[]>(initialCells);
  const [animating, setAnimating] = useState(false);
  const [pulsingId, setPulsingId] = useState<string | null>(null);
  const [explodingId, setExplodingId] = useState<string | null>(null);
  const [travellingOrbs, setTravellingOrbs] = useState<{ id: string; from: ChainReactionCell; to: ChainReactionCell; color: string }[]>([]);
  const [particles, setParticles] = useState<{ id: string; cell: ChainReactionCell; color: string }[]>([]);
  const [winning, setWinning] = useState(false);
  const [speed, setSpeed] = useState<AnimationSpeed>(() => (localStorage.getItem('lanverse_chain_speed') as AnimationSpeed) || 'normal');
  const [effects, setEffects] = useState(() => localStorage.getItem('lanverse_chain_effects') !== 'off');
  const [particlesEnabled, setParticlesEnabled] = useState(() => localStorage.getItem('lanverse_chain_particles') !== 'off');
  const timers = useRef<number[]>([]);
  const processedRevision = useRef(gameState.revision || 0);
  const visualRef = useRef<ChainReactionCell[]>(initialCells);

  useEffect(() => {
    const unsubscribe = appearanceService.subscribe(() => setAppearance(appearanceService.getAppearance('chainReaction')));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('lanverse_chain_speed', speed);
  }, [speed]);
  useEffect(() => {
    localStorage.setItem('lanverse_chain_effects', effects ? 'on' : 'off');
  }, [effects]);
  useEffect(() => {
    localStorage.setItem('lanverse_chain_particles', particlesEnabled ? 'on' : 'off');
  }, [particlesEnabled]);

  useEffect(() => {
    const events = gameState.lastMoveEvents || [];
    const revision = gameState.revision || 0;
    if (revision === processedRevision.current) return;
    processedRevision.current = revision;

    const sourceCells = cloneCells(gameState.cells || gameState.grid.flat());
    if (!events.length) {
      visualRef.current = sourceCells;
      setVisualCells(sourceCells);
      return;
    }

    setAnimating(true);
    setWinning(false);
    const frame = speed === 'slow' ? 560 : speed === 'fast' ? 180 : 340;
    const base = Math.max(80, frame);

    const addTimer = (callback: () => void, delay: number) => {
      const id = window.setTimeout(callback, delay);
      timers.current.push(id);
    };

    let offset = effects ? base * 0.35 : 20;
    const byId = new Map(visualRef.current.map(cell => [cell.id, cell]));

    for (const event of events) {
      if (event.type === 'place') {
        addTimer(() => {
          const cell = byId.get(event.cellId);
          if (cell) cell.count = event.countAfter;
          setVisualCells(cloneCells(Array.from(byId.values())));
        }, offset);
        offset += effects ? base * 0.7 : 20;
      } else if (event.type === 'threshold') {
        addTimer(() => setPulsingId(event.cellId), offset);
        offset += effects ? base * 0.5 : 20;
      } else if (event.type === 'explode') {
        addTimer(() => {
          setPulsingId(null);
          setExplodingId(event.cellId);
          const source = byId.get(event.cellId);
          if (source) {
            const capacity = source.maxCapacity;
            source.count = Math.max(0, source.count - capacity);
            if (source.count === 0) source.ownerId = null;
          }
          setVisualCells(cloneCells(Array.from(byId.values())));
          if (particlesEnabled && effects) {
            const particleId = `particles-${event.cellId}-${offset}`;
            setParticles(current => [...current, { id: particleId, cell: source!, color: getPlayerColor(event.playerId) }]);
            addTimer(() => setParticles(current => current.filter(item => item.id !== particleId)), base);
          }
        }, offset);
        offset += effects ? base * 0.45 : 20;
      } else if (event.type === 'travel') {
        addTimer(() => {
          setExplodingId(null);
          const source = byId.get(event.cellId);
          const target = byId.get(event.neighbourId);
          if (target) {
            target.count = event.countAfter;
            target.ownerId = event.playerId;
          }
          setVisualCells(cloneCells(Array.from(byId.values())));
          if (effects) {
            const orbId = `orb-${event.cellId}-${event.neighbourId}-${offset}`;
            setTravellingOrbs(current => [...current, { id: orbId, from: source!, to: target!, color: getPlayerColor(event.playerId) }]);
            addTimer(() => setTravellingOrbs(current => current.filter(item => item.id !== orbId)), base);
          }
        }, offset);
        offset += effects ? base * 0.45 : 20;
      } else if (event.type === 'winningMove') {
        addTimer(() => setWinning(true), offset);
        offset += effects ? base : 20;
      }
    }

    addTimer(() => {
      visualRef.current = sourceCells;
      setVisualCells(sourceCells);
      setAnimating(false);
      setPulsingId(null);
      setExplodingId(null);
      setTravellingOrbs([]);
      setParticles([]);
      onAction('CHAIN_REACTION_COMPLETE', { revision });
    }, offset + base * 0.25);

    return () => {
      timers.current.forEach(timer => window.clearTimeout(timer));
      timers.current = [];
    };
  }, [gameState.revision]);

  useEffect(() => () => {
    timers.current.forEach(timer => window.clearTimeout(timer));
  }, []);

  const currentPid = gameState.turnOrder[gameState.currentTurnIndex];
  const isMyTurn = currentPid === myPlayerId;
  const currentTurnPlayer = players.find(player => player.id === currentPid);

  const getPlayerColor = (pid: string | null) => {
    if (!pid) return '#4B5563';
    const idx = gameState.turnOrder.indexOf(pid);
    return PLAYER_COLORS[idx % PLAYER_COLORS.length];
  };

  const handleCellClick = (cell: ChainReactionCell) => {
    if (!isMyTurn || gameState.winner || animating) return;
    if (cell.ownerId && cell.ownerId !== myPlayerId) return;
    soundService.playMove();
    onAction('PLACE', { r: cell.row, c: cell.col });
  };

  const shape: ChainReactionBoardShape = gameState.shape || 'classic';
  const theme = GRID_THEMES[appearance.gridTheme] || GRID_THEMES['cyber-grid'];
  const baseCells = visualCells.length ? visualCells : cloneCells(gameState.cells || gameState.grid.flat());
  const cellLookup = new Map(baseCells.map(cell => [cell.id, cell]));
  const cols = shape === 'hexagon' ? 7 : 6;
  const rows = shape === 'classic' ? 9 : shape === 'hexagon' ? 8 : 6;
  const aspect = rows / cols;

  const getCellPosition = (cell: ChainReactionCell) => {
    if (shape === 'hexagon') {
      const x = (cell.col + 0.5 + (cell.row % 2 === 0 ? 0.35 : 0.85)) / (cols + 0.5) * 100;
      const y = (cell.row + 0.5) / rows * 100;
      return { left: `${x}%`, top: `${y}%`, width: `${94 / cols}%`, height: `${94 / rows}%` };
    }
    const x = (cell.col + 0.5) / cols * 100;
    const y = (cell.row + 0.5) / rows * 100;
    return { left: `${x}%`, top: `${y}%`, width: `${92 / cols}%`, height: `${92 / rows}%` };
  };

  const orbShapeClass =
    appearance.orbStyle === 'retro-pixels'
      ? 'rounded-xs border border-black'
      : appearance.orbStyle === 'jewel-gems'
        ? 'rounded-sm rotate-45 border border-white/60'
        : appearance.orbStyle === 'neon-glow'
          ? 'rounded-full ring-2 ring-white/80 shadow-[0_0_8px_currentColor]'
          : 'rounded-full shadow-md';

  return (
    <div className="flex flex-col items-center justify-center gap-4 max-w-xl mx-auto p-2 sm:p-4 animate-fadeIn">
      <div className="w-full flex items-center justify-between p-3.5 rounded-xl retro-box bg-[var(--surface)]">
        <div className="flex items-center gap-2.5">
          {currentTurnPlayer && <AnimalAvatarBadge avatar={currentTurnPlayer.avatar} size={34} />}
          <div>
            <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)] font-bold">Current Turn</div>
            <div className="font-bold text-sm text-[var(--text-primary)]">
              {animating ? 'Chain reaction resolving...' : isMyTurn ? 'Your Turn (Click a Cell)' : `${currentTurnPlayer?.name || 'Opponent'}'s Turn`}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5">
            {gameState.turnOrder.map((pid, idx) => {
              const player = players.find(candidate => candidate.id === pid);
              const isEliminated = gameState.eliminatedPlayerIds.includes(pid);
              const isCurrent = currentPid === pid;
              return (
                <div key={pid} className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border ${isCurrent ? 'ring-2 ring-white font-bold' : ''} ${isEliminated ? 'opacity-30 line-through' : ''}`}
                  style={{ backgroundColor: getPlayerColor(pid), color: '#FFFFFF', borderColor: '#000000' }}>
                  {player?.name || `P${idx + 1}`}
                </div>
              );
            })}
          </div>
          <AppearanceButton gameId="chainReaction" label="Style" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono">
        <span className="text-[var(--text-secondary)]">Speed</span>
        {(['slow', 'normal', 'fast'] as AnimationSpeed[]).map(option => (
          <button key={option} type="button" onClick={() => setSpeed(option)}
            className={`px-2 py-1 rounded border ${speed === option ? 'bg-[var(--accent-primary)] text-white' : 'bg-[var(--surface)]'}`}>
            {option[0].toUpperCase() + option.slice(1)}
          </button>
        ))}
        <button type="button" onClick={() => setEffects(value => !value)} className={`px-2 py-1 rounded border ${effects ? 'bg-[var(--accent-primary)] text-white' : 'bg-[var(--surface)]'}`}>
          Effects {effects ? 'On' : 'Off'}
        </button>
        <button type="button" onClick={() => setParticlesEnabled(value => !value)} className={`px-2 py-1 rounded border ${particlesEnabled ? 'bg-[var(--accent-primary)] text-white' : 'bg-[var(--surface)]'}`}>
          Particles {particlesEnabled ? 'On' : 'Off'}
        </button>
      </div>

      <div className={`relative w-full p-3 rounded-2xl ${theme.boardBg} border-4 ${theme.border} shadow-[5px_5px_0px_var(--shadow-color)] ${winning ? 'winning-board' : ''}`}
        style={{ aspectRatio: `${1 / aspect}` }}>
        {baseCells.map(cell => {
          const position = getCellPosition(cell);
          const cellColor = getPlayerColor(cell.ownerId);
          const eligible = isMyTurn && !animating && (!cell.ownerId || cell.ownerId === myPlayerId);
          const critical = cell.count === cell.maxCapacity - 1;
          const clipPath = shape === 'pentagon'
            ? 'polygon(50% 0%,100% 38%,82% 100%,18% 100%,0 38%)'
            : shape === 'octagon'
              ? ((cell.row + cell.col) % 2 === 0 ? 'polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)' : 'none')
              : shape === 'hexagon'
                ? 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)'
                : undefined;
          const orbs = Math.max(0, Math.min(cell.count, 8));
          return (
            <button
              key={cell.id}
              type="button"
              onClick={() => handleCellClick(cell)}
              disabled={!eligible}
              className={`absolute -translate-x-1/2 -translate-y-1/2 border-2 flex items-center justify-center transition-all ${shape === 'classic' ? 'rounded-lg' : ''} ${eligible ? 'cursor-pointer hover:brightness-125' : 'cursor-not-allowed'} ${pulsingId === cell.id ? 'animate-pulse ring-4 ring-white/70' : ''} ${explodingId === cell.id ? 'chain-explode' : ''}`}
              style={{ ...position, backgroundColor: theme.cellBg, borderColor: cell.ownerId ? cellColor : 'rgba(255,255,255,0.1)', clipPath }}
            >
              <span className="absolute top-1 right-1 text-[8px] font-mono text-zinc-400">{cell.maxCapacity}</span>
              {orbs > 0 && (
                <div className="relative w-3/5 h-3/5">
                  {Array.from({ length: orbs }, (_, index) => {
                    const angle = (Math.PI * 2 * index) / orbs;
                    const radius = orbs === 1 ? 0 : orbs <= 3 ? 20 : 26;
                    return (
                      <div key={index} className={`absolute w-3 h-3 ${orbShapeClass}`}
                        style={{
                          backgroundColor: cellColor,
                          color: cellColor,
                          left: `calc(50% + ${Math.cos(angle) * radius}% - 6px)`,
                          top: `calc(50% + ${Math.sin(angle) * radius}% - 6px)`
                        }} />
                    );
                  })}
                </div>
              )}
            </button>
          );
        })}

        {travellingOrbs.map(orb => {
          const source = getCellPosition(orb.from);
          const target = getCellPosition(orb.to);
          return (
            <div key={orb.id} className="absolute z-30 w-3 h-3 rounded-full chain-travel-orb"
              style={{
                left: source.left,
                top: source.top,
                backgroundColor: orb.color,
                ['--travel-x' as string]: `calc(${target.left} - ${source.left})`,
                ['--travel-y' as string]: `calc(${target.top} - ${source.top})`
              }} />
          );
        })}
        {particles.map(particle => {
          const position = getCellPosition(particle.cell);
          return (
            <div key={particle.id} className="absolute z-20 chain-particles"
              style={{ left: position.left, top: position.top, ['--particle-color' as string]: particle.color }}>
              {Array.from({ length: 8 }, (_, index) => <i key={index} style={{ ['--particle-angle' as string]: `${index * 45}deg` }} />)}
            </div>
          );
        })}
      </div>
    </div>
  );
};
