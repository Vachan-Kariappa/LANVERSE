import React, { useEffect, useMemo, useState } from 'react';
import { BlockadeGameState, BlockadeWallOrientation, Player } from '../../types/game';
import { soundService } from '../../services/sound';

interface BlockadeGameProps {
  gameState: BlockadeGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

type BoardTheme = 'obsidian' | 'wood' | 'labyrinth';
type PawnStyle = 'neon' | 'runners' | 'hologram';
type WallStyle = 'laser' | 'brick' | 'plasma';

const PALETTE = ['#FF2A85', '#FF9F1C', '#9B5CFF', '#00D9FF'];
const preferences = {
  theme: 'lanverse_blockade_theme',
  pawn: 'lanverse_blockade_pawn',
  wall: 'lanverse_blockade_wall',
  animation: 'lanverse_blockade_animation',
  sound: 'lanverse_blockade_sound'
};

function readSetting<T extends string>(key: string, fallback: T, allowed: T[]): T {
  const saved = localStorage.getItem(key) as T | null;
  return saved && allowed.includes(saved) ? saved : fallback;
}

export const BlockadeGame: React.FC<BlockadeGameProps> = ({ gameState, myPlayerId, players, onAction }) => {
  const [theme, setTheme] = useState<BoardTheme>(() => readSetting(preferences.theme, 'obsidian', ['obsidian', 'wood', 'labyrinth']));
  const [pawnStyle, setPawnStyle] = useState<PawnStyle>(() => readSetting(preferences.pawn, 'neon', ['neon', 'runners', 'hologram']));
  const [wallStyle, setWallStyle] = useState<WallStyle>(() => readSetting(preferences.wall, 'laser', ['laser', 'brick', 'plasma']));
  const [animations, setAnimations] = useState(() => localStorage.getItem(preferences.animation) !== 'off');
  const [sounds, setSounds] = useState(() => localStorage.getItem(preferences.sound) !== 'off');
  const [wallMode, setWallMode] = useState(false);
  const [orientation, setOrientation] = useState<BlockadeWallOrientation>('horizontal');
  const [hoverSlot, setHoverSlot] = useState<{ row: number; col: number; orientation: BlockadeWallOrientation } | null>(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => { localStorage.setItem(preferences.theme, theme); }, [theme]);
  useEffect(() => { localStorage.setItem(preferences.pawn, pawnStyle); }, [pawnStyle]);
  useEffect(() => { localStorage.setItem(preferences.wall, wallStyle); }, [wallStyle]);
  useEffect(() => { localStorage.setItem(preferences.animation, animations ? 'on' : 'off'); }, [animations]);
  useEffect(() => { localStorage.setItem(preferences.sound, sounds ? 'on' : 'off'); }, [sounds]);

  useEffect(() => {
    if (gameState.lastAction === 'move') {
      if (animations) setFeedback('Pawn moved');
    } else if (gameState.lastAction === 'wall') {
      if (animations) setFeedback('Barrier deployed');
    }
    if (gameState.winner) setFeedback(`${players.find(player => player.id === gameState.winner)?.name || 'Player'} reached the goal!`);
    const timer = window.setTimeout(() => setFeedback(''), gameState.winner ? 4000 : 1200);
    return () => window.clearTimeout(timer);
  }, [gameState.turnNumber, gameState.winner]);

  const currentPlayer = players.find(player => player.id === gameState.currentTurnPlayerId);
  const isMyTurn = gameState.currentTurnPlayerId === myPlayerId && !gameState.winner;
  const legalMoveKeys = useMemo(() => new Set(gameState.legalMoves.map(move => `${move.row},${move.col}`)), [gameState.legalMoves]);
  const boardClass = theme === 'wood'
    ? 'blockade-board blockade-wood'
    : theme === 'labyrinth'
      ? 'blockade-board blockade-labyrinth'
      : 'blockade-board blockade-obsidian';

  const playSound = (type: 'move' | 'wall' | 'invalid') => {
    if (!sounds || !soundService.getEnabled()) return;
    if (type === 'move') soundService.playMove();
    else if (type === 'wall') soundService.playBlockadeWall();
    else soundService.playCheck();
  };

  const doMove = (row: number, col: number) => {
    if (!isMyTurn || wallMode) return;
    if (!legalMoveKeys.has(`${row},${col}`)) {
      playSound('invalid');
      setFeedback('That cell is not a legal move.');
      return;
    }
    playSound('move');
    onAction('MOVE', { row, col });
  };

  const doWall = (row: number, col: number, wallOrientation: BlockadeWallOrientation) => {
    if (!isMyTurn || gameState.wallsRemaining[myPlayerId] <= 0) {
      playSound('invalid');
      setFeedback('No walls remain.');
      return;
    }
    playSound('wall');
    onAction('PLACE_WALL', { orientation: wallOrientation, row, col });
  };

  const getPlayer = (id: string) => players.find(player => player.id === id);
  const goalLabels: Record<string, string> = { north: 'Top edge', south: 'Bottom edge', east: 'Right edge', west: 'Left edge' };
  const getWallStyle = (wall: BlockadeGameState['walls'][number]) => {
    const base = {
      left: `${((wall.col + 0.5) / 9) * 100}%`,
      top: `${((wall.row + 1) / 9) * 100}%`,
      width: `${(2 / 9) * 100}%`,
      height: '1.2%',
      transform: 'translateY(-50%)'
    };
    if (wall.orientation === 'vertical') {
      return { ...base, left: `${((wall.col + 1) / 9) * 100}%`, top: `${(wall.row / 9) * 100}%`, width: '1.2%', height: `${(2 / 9) * 100}%`, transform: 'translateX(-50%)' };
    }
    return { ...base, left: `${(wall.col / 9) * 100}%` };
  };
  const wallClasses = wallStyle === 'brick'
    ? 'blockade-wall blockade-wall-brick'
    : wallStyle === 'plasma'
      ? 'blockade-wall blockade-wall-plasma'
      : 'blockade-wall blockade-wall-laser';
  const isSlotCovered = (row: number, col: number, wallOrientation: BlockadeWallOrientation) =>
    gameState.walls.some(wall => wall.orientation === wallOrientation &&
      (wallOrientation === 'horizontal' ? wall.row === row && Math.abs(wall.col - col) <= 1 : wall.col === col && Math.abs(wall.row - row) <= 1));

  return (
    <div className="blockade-screen mx-auto flex w-full max-w-5xl flex-col gap-4 p-2 sm:p-4">
      <header className="blockade-panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-3 sm:p-4">
        <div>
          <div className="font-arcade text-lg tracking-[0.18em] text-fuchsia-300">BLOCKADE</div>
          <div className="text-xs font-mono text-violet-200/75">Build Your Walls. Break Their Path.</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-mono uppercase tracking-widest text-violet-200/65">Current turn</div>
          <div className="font-bold" style={{ color: PALETTE[gameState.turnOrder.indexOf(gameState.currentTurnPlayerId)] }}>
            {isMyTurn ? 'Your move' : `${currentPlayer?.name || 'Player'}'s move`}
          </div>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {gameState.pawns.map(pawn => {
          const player = getPlayer(pawn.playerId);
          const active = gameState.currentTurnPlayerId === pawn.playerId;
          return (
            <div key={pawn.playerId} className={`blockade-player-panel rounded-lg p-2.5 ${active ? 'blockade-active-player' : ''}`}>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full shadow-[0_0_10px_currentColor]" style={{ backgroundColor: pawn.color, color: pawn.color }} />
                <span className="truncate text-sm font-bold">{player?.name || 'Player'}</span>
              </div>
              <div className="mt-1 flex justify-between gap-2 text-[10px] font-mono text-violet-100/65">
                <span>Goal: {goalLabels[pawn.goal]}</span>
                <span>{gameState.wallsRemaining[pawn.playerId]} walls</span>
              </div>
            </div>
          );
        })}
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_250px]">
        <main className="min-w-0">
          <div className={boardClass} role="grid" aria-label="Blockade 9 by 9 board">
            <div className="blockade-cells">
              {Array.from({ length: 81 }, (_, index) => {
                const row = Math.floor(index / 9);
                const col = index % 9;
                const isGoalEdge = gameState.pawns.some(pawn =>
                  (pawn.goal === 'north' && row === 0) ||
                  (pawn.goal === 'south' && row === 8) ||
                  (pawn.goal === 'east' && col === 8) ||
                  (pawn.goal === 'west' && col === 0)
                );
                const legal = legalMoveKeys.has(`${row},${col}`);
                return (
                  <button
                    key={`${row}-${col}`}
                    type="button"
                    role="gridcell"
                    onClick={() => doMove(row, col)}
                    disabled={!isMyTurn || wallMode}
                    className={`blockade-cell ${isGoalEdge ? 'blockade-goal-cell' : ''} ${legal && !wallMode ? 'blockade-legal-move' : ''}`}
                    aria-label={`Row ${row + 1}, column ${col + 1}${legal ? ', legal move' : ''}`}
                  />
                );
              })}
            </div>

            {gameState.walls.map(wall => (
              <div key={wall.id} className={`${wallClasses} ${wall.orientation === 'vertical' ? 'blockade-wall-vertical' : ''}`} style={getWallStyle(wall)} title={`${getPlayer(wall.playerId)?.name || 'Player'} wall`} />
            ))}

            {wallMode && isMyTurn && Array.from({ length: 64 }, (_, index) => {
              const row = Math.floor(index / 8);
              const col = index % 8;
              const covered = isSlotCovered(row, col, orientation);
              const slotStyle = orientation === 'horizontal'
                ? { left: `${((col + 1) / 9) * 100}%`, top: `${((row + 1) / 9) * 100}%`, width: `${(1 / 9) * 100}%`, height: '8%', transform: 'translate(-50%, -50%)' }
                : { left: `${((col + 1) / 9) * 100}%`, top: `${((row + 1) / 9) * 100}%`, width: '8%', height: `${(1 / 9) * 100}%`, transform: 'translate(-50%, -50%)' };
              const preview = hoverSlot?.row === row && hoverSlot.col === col && hoverSlot.orientation === orientation;
              return (
                <button
                  key={`slot-${orientation}-${row}-${col}`}
                  type="button"
                  className={`blockade-wall-slot ${covered ? 'blockade-slot-covered' : ''} ${preview ? 'blockade-slot-preview' : ''}`}
                  style={slotStyle}
                  onMouseEnter={() => setHoverSlot({ row, col, orientation })}
                  onMouseLeave={() => setHoverSlot(null)}
                  onFocus={() => setHoverSlot({ row, col, orientation })}
                  onBlur={() => setHoverSlot(null)}
                  onClick={() => doWall(row, col, orientation)}
                  aria-label={`Place ${orientation} wall at row ${row + 1}, column ${col + 1}`}
                  title={covered ? 'Wall overlap is not allowed' : `Deploy ${orientation} wall`}
                />
              );
            })}

            {gameState.pawns.map(pawn => (
              <div
                key={pawn.playerId}
                className={`blockade-pawn blockade-pawn-${pawnStyle} ${animations ? 'blockade-pawn-animated' : ''}`}
                style={{
                  left: `${((pawn.position.col + 0.5) / 9) * 100}%`,
                  top: `${((pawn.position.row + 0.5) / 9) * 100}%`,
                  backgroundColor: pawn.color,
                  color: pawn.color
                }}
                aria-label={`${getPlayer(pawn.playerId)?.name || 'Player'} pawn`}
              >
                {pawnStyle === 'runners' ? '➤' : pawnStyle === 'hologram' ? '◈' : ''}
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={() => { setWallMode(false); setFeedback('Select a highlighted cell to move.'); }}
              className={`blockade-control ${!wallMode ? 'blockade-control-active' : ''}`} disabled={!isMyTurn}>
              Move Pawn
            </button>
            <button type="button" onClick={() => { setWallMode(true); setFeedback('Choose wall direction, then select an open wall slot.'); }}
              className={`blockade-control ${wallMode ? 'blockade-control-active' : ''}`} disabled={!isMyTurn || gameState.wallsRemaining[myPlayerId] <= 0}>
              Build Wall ({gameState.wallsRemaining[myPlayerId] || 0})
            </button>
            {wallMode && (
              <div className="flex rounded-lg border border-violet-400/40 p-0.5">
                {(['horizontal', 'vertical'] as BlockadeWallOrientation[]).map(value => (
                  <button key={value} type="button" onClick={() => setOrientation(value)}
                    className={`rounded px-2.5 py-1 text-[10px] font-mono capitalize ${orientation === value ? 'bg-fuchsia-500 text-white' : 'text-violet-100/70'}`}>
                    {value}
                  </button>
                ))}
              </div>
            )}
          </div>
          <p aria-live="polite" className="mt-2 min-h-4 text-center text-xs font-mono text-amber-200">{feedback}</p>
        </main>

        <aside className="blockade-panel flex flex-col gap-3 rounded-xl p-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-violet-200">Arena Settings</h2>
          <label className="block text-[10px] font-mono text-violet-100/65">
            Board Theme
            <select className="blockade-select mt-1" value={theme} onChange={event => setTheme(event.target.value as BoardTheme)}>
              <option value="obsidian">Obsidian Grid</option>
              <option value="wood">Classic Wood</option>
              <option value="labyrinth">Neon Labyrinth</option>
            </select>
          </label>
          <label className="block text-[10px] font-mono text-violet-100/65">
            Pawn Style
            <select className="blockade-select mt-1" value={pawnStyle} onChange={event => setPawnStyle(event.target.value as PawnStyle)}>
              <option value="neon">Neon Tokens</option>
              <option value="runners">Arcade Runners</option>
              <option value="hologram">Holographic Markers</option>
            </select>
          </label>
          <label className="block text-[10px] font-mono text-violet-100/65">
            Wall Style
            <select className="blockade-select mt-1" value={wallStyle} onChange={event => setWallStyle(event.target.value as WallStyle)}>
              <option value="laser">Laser Barriers</option>
              <option value="brick">Stone Bricks</option>
              <option value="plasma">Plasma Gates</option>
            </select>
          </label>
          <div className="flex gap-2">
            <button className={`blockade-toggle ${animations ? 'blockade-control-active' : ''}`} onClick={() => setAnimations(value => !value)} type="button">
              Motion {animations ? 'On' : 'Off'}
            </button>
            <button className={`blockade-toggle ${sounds ? 'blockade-control-active' : ''}`} onClick={() => setSounds(value => !value)} type="button">
              Sound {sounds ? 'On' : 'Off'}
            </button>
          </div>
          <div className="mt-auto rounded-lg border border-violet-400/20 bg-black/20 p-2 text-[10px] leading-relaxed text-violet-100/65">
            {gameState.mode === 'duel' ? 'DUEL • 10 walls per player' : 'FREE-FOR-ALL • 5 walls per player'}
            <br />Reach the opposite edge. Every player must keep a route open.
          </div>
        </aside>
      </div>

      {gameState.winner && (
        <div className="blockade-victory rounded-xl p-4 text-center">
          <div className="font-arcade text-xl text-amber-300">PATH CLEARED</div>
          <div className="mt-1 font-bold text-white">{players.find(player => player.id === gameState.winner)?.name || 'Player'} wins BLOCKADE!</div>
        </div>
      )}
    </div>
  );
};
