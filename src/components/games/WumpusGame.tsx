import React, { useState } from 'react';
import {
  Compass,
  ArrowUp,
  RotateCcw,
  RotateCw,
  Sparkles,
  Crosshair,
  DoorOpen,
  Wind,
  Skull,
  Coins,
  ShieldCheck,
  AlertTriangle,
  ScrollText
} from 'lucide-react';
import {
  Player,
  WumpusAction,
  WumpusDirection,
  WumpusGameState,
  WumpusKnowledgeAnnotation
} from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';

interface WumpusGameProps {
  gameState: WumpusGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: WumpusAction, data?: unknown) => void;
  modeLabel?: string;
}

const DIR_LABELS: Record<WumpusDirection, string> = {
  north: 'North (↑)',
  east: 'East (→)',
  south: 'South (↓)',
  west: 'West (←)'
};

const DIR_ROTATION: Record<WumpusDirection, number> = {
  north: 0,
  east: 90,
  south: 180,
  west: 270
};

export const WumpusGame: React.FC<WumpusGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction,
  modeLabel
}) => {
  const [selectedCellForMark, setSelectedCellForMark] = useState<{ x: number; y: number } | null>(null);

  const me = gameState.players[myPlayerId];
  const isMyTurn = gameState.currentTurnPlayerId === myPlayerId && me?.alive && !me?.escaped && !gameState.isGameOver;
  const currentTurnPlayer = players.find(p => p.id === gameState.currentTurnPlayerId);

  const handleAction = (action: WumpusAction, data?: unknown) => {
    soundService.playClick();
    onAction(action, data);
  };

  const handleAnnotate = (annotation: WumpusKnowledgeAnnotation) => {
    if (!selectedCellForMark) return;
    handleAction('mark', {
      x: selectedCellForMark.x,
      y: selectedCellForMark.y,
      annotation
    });
    setSelectedCellForMark(null);
  };

  const gridSize = gameState.gridSize || 4;

  // Build grid rows (y from gridSize - 1 down to 0)
  const rows = [];
  for (let y = gridSize - 1; y >= 0; y--) {
    const row = [];
    for (let x = 0; x < gridSize; x++) {
      row.push({ x, y });
    }
    rows.push(row);
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6 animate-fadeIn">
      {/* Top Banner / HUD */}
      <div className="retro-box-lg rounded-2xl p-4 md:p-6 bg-[var(--surface)] flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-purple-900/40 border-2 border-purple-500 shadow-[2px_2px_0px_var(--shadow-color)] text-purple-300">
            <Compass className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-bold border border-purple-500/40">
                {modeLabel || `${gameState.mode.toUpperCase()} MODE`}
              </span>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-secondary)] font-bold">
                {gameState.difficulty} ({gridSize}×{gridSize})
              </span>
            </div>
            <h1 className="font-arcade text-xl md:text-2xl text-[var(--text-primary)] tracking-wide mt-1">
              Wumpus Protocol: The Cavern
            </h1>
          </div>
        </div>

        {/* Turn & Status Indicator */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-[11px] font-mono text-[var(--text-secondary)] block">
              Active Adventurer
            </span>
            <div className="flex items-center gap-2 font-mono font-bold text-sm">
              {currentTurnPlayer && (
                <AnimalAvatarBadge avatar={currentTurnPlayer.avatar} size={22} showBorder={false} />
              )}
              <span className={isMyTurn ? 'text-emerald-500 font-extrabold animate-pulse' : 'text-[var(--text-primary)]'}>
                {isMyTurn ? 'YOUR TURN' : currentTurnPlayer?.name || 'Waiting...'}
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[var(--bg-secondary)] border-2 border-[var(--border)] flex items-center gap-3 font-mono text-xs">
            <div className="flex items-center gap-1.5" title="Gold Remaining in Cavern">
              <Coins className="w-4 h-4 text-amber-500" />
              <span className="font-bold">{gameState.teamGoldRemaining} Gold</span>
            </div>
            <div className="flex items-center gap-1.5" title="Wumpus Status">
              <Skull className={`w-4 h-4 ${gameState.wumpusAlive ? 'text-rose-500' : 'text-slate-400 line-through'}`} />
              <span className="font-bold">{gameState.wumpusAlive ? 'Beast Alive' : 'Wumpus Slain!'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Playfield: Grid + Controls + Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Cavern Grid */}
        <div className="lg:col-span-7 retro-box rounded-2xl p-5 bg-[var(--surface)] flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between pb-3 mb-4 border-b-2 border-[var(--border)]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)]" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Dungeon Fog of War & Knowledge Map
              </span>
            </div>
            <span className="text-[11px] font-mono text-[var(--text-secondary)]">
              Click cell to add tactical notes
            </span>
          </div>

          {/* Grid Container */}
          <div
            data-game-board="wumpus-dungeon"
            className="grid gap-2 p-3 rounded-2xl bg-[#0d0914] border-4 border-[var(--border)] shadow-[4px_4px_0px_var(--shadow-color)]"
            style={{
              gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`
            }}
          >
            {rows.flat().map(({ x, y }) => {
              const key = `${x},${y}`;
              const room = gameState.discoveredRooms[key];
              const isVisited = room?.visited;
              const isSelected = selectedCellForMark?.x === x && selectedCellForMark?.y === y;
              const playersHere = Object.values(gameState.players).filter(p => p.x === x && p.y === y && p.alive && !p.escaped);
              const isExit = x === 0 && y === 0;

              return (
                <button
                  key={key}
                  type="button"
                  data-dungeon-tile
                  data-visited={Boolean(isVisited)}
                  data-dungeon-exit={isExit}
                  onClick={() => setSelectedCellForMark({ x, y })}
                  className={`w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-xl relative flex flex-col items-center justify-center p-1 border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-yellow-400 ring-2 ring-yellow-400 scale-105 z-10'
                      : isVisited
                      ? 'border-purple-600/60 bg-[#1e1330] hover:border-purple-400'
                      : 'border-slate-800 bg-[#07040d] hover:border-slate-600'
                  }`}
                >
                  {/* Coordinate Label */}
                  <span className="absolute top-1 left-1.5 text-[9px] font-mono text-slate-500">
                    {x},{y}
                  </span>

                  {/* Exit Indicator */}
                  {isExit && (
                    <span className="absolute top-1 right-1.5 text-[9px] font-mono text-emerald-400 font-bold flex items-center gap-0.5">
                      <DoorOpen className="w-2.5 h-2.5" />
                      EXIT
                    </span>
                  )}

                  {/* Room Status Content */}
                  {isVisited ? (
                    <div className="flex flex-col items-center justify-center gap-0.5">
                      {/* Percepts icons */}
                      <div className="flex items-center gap-1">
                        {room.breeze && <span data-dungeon-creature="pit" title="Breeze (Pit nearby!)"><Wind className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /></span>}
                        {room.stench && <span data-dungeon-creature="wumpus" title="Stench (Wumpus nearby!)"><Skull className="w-3.5 h-3.5 text-rose-500 animate-pulse" /></span>}
                        {room.glitter && <span data-dungeon-treasure title="Glitter (Gold is here!)"><Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-bounce" /></span>}
                      </div>

                      {/* Players on this cell */}
                      {playersHere.length > 0 && (
                        <div className="flex items-center -space-x-1.5 mt-0.5">
                          {playersHere.map(p => (
                            <div
                              key={p.playerId}
                              data-dungeon-player
                              style={{ transform: `rotate(${DIR_ROTATION[p.direction]}deg)` }}
                              className="transition-transform"
                              title={`${p.name} facing ${p.direction}`}
                            >
                              <AnimalAvatarBadge avatar={p.avatar} size={24} showBorder />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    // Unvisited Fog
                    <div className="flex flex-col items-center justify-center">
                      {room?.annotation === 'safe' && (
                        <span className="text-[10px] font-mono font-bold text-emerald-400">SAFE</span>
                      )}
                      {room?.annotation === 'suspected_pit' && (
                        <span className="text-[10px] font-mono font-bold text-cyan-400">? PIT</span>
                      )}
                      {room?.annotation === 'suspected_wumpus' && (
                        <span className="text-[10px] font-mono font-bold text-rose-400">? BEAST</span>
                      )}
                      {room?.annotation === 'hazard' && (
                        <span className="text-[10px] font-mono font-bold text-amber-400">DANGER</span>
                      )}
                      {!room?.annotation && (
                        <span className="text-slate-700 text-xs font-mono">?</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Annotation Toolbar when cell is selected */}
          {selectedCellForMark && (
            <div className="mt-4 p-3 rounded-xl bg-[var(--bg-secondary)] border-2 border-[var(--border)] w-full flex flex-wrap items-center justify-between gap-2 animate-fadeIn">
              <span className="text-xs font-mono font-bold text-[var(--text-primary)]">
                Mark Cell ({selectedCellForMark.x},{selectedCellForMark.y}):
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleAnnotate('safe')}
                  className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-mono font-bold"
                >
                  Safe
                </button>
                <button
                  type="button"
                  onClick={() => handleAnnotate('suspected_pit')}
                  className="px-2 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-mono font-bold"
                >
                  ? Pit
                </button>
                <button
                  type="button"
                  onClick={() => handleAnnotate('suspected_wumpus')}
                  className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-mono font-bold"
                >
                  ? Wumpus
                </button>
                <button
                  type="button"
                  onClick={() => handleAnnotate('hazard')}
                  className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-mono font-bold"
                >
                  Hazard
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCellForMark(null)}
                  className="px-2 py-1 rounded bg-slate-600 hover:bg-slate-500 text-white text-[11px] font-mono"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Controls + Adventurer Stats + Log */}
        <div className="lg:col-span-5 space-y-5 flex flex-col">
          
          {/* Active Adventurer Controls Card */}
          <div className="retro-box rounded-2xl p-5 bg-[var(--surface)] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-[var(--border)]">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Adventurer Controls
              </span>
              {me && (
                <span className="text-xs font-mono font-semibold text-[var(--text-secondary)]">
                  Facing: <strong className="text-[var(--text-primary)]">{DIR_LABELS[me.direction]}</strong>
                </span>
              )}
            </div>

            {/* Turn & Move D-Pad Controls */}
            <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
              <button
                type="button"
                disabled={!isMyTurn}
                onClick={() => handleAction('turnLeft')}
                className="retro-btn p-3 rounded-xl flex flex-col items-center justify-center gap-1 disabled:opacity-40"
                title="Turn Left (90° counter-clockwise)"
              >
                <RotateCcw className="w-5 h-5" />
                <span className="text-[10px] font-mono font-bold">Turn L</span>
              </button>

              <button
                type="button"
                disabled={!isMyTurn}
                onClick={() => handleAction('move')}
                className="retro-btn-primary p-3 rounded-xl flex flex-col items-center justify-center gap-1 disabled:opacity-40 shadow-[2px_2px_0px_var(--shadow-color)]"
                title="Step forward in current direction"
              >
                <ArrowUp className="w-5 h-5" />
                <span className="text-[10px] font-mono font-bold">Step</span>
              </button>

              <button
                type="button"
                disabled={!isMyTurn}
                onClick={() => handleAction('turnRight')}
                className="retro-btn p-3 rounded-xl flex flex-col items-center justify-center gap-1 disabled:opacity-40"
                title="Turn Right (90° clockwise)"
              >
                <RotateCw className="w-5 h-5" />
                <span className="text-[10px] font-mono font-bold">Turn R</span>
              </button>
            </div>

            {/* Tactical Special Actions */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <button
                type="button"
                disabled={!isMyTurn}
                onClick={() => handleAction('grab')}
                className="retro-btn px-2 py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-amber-600 dark:text-amber-400 disabled:opacity-40"
                title="Grab gold in current room"
              >
                <Coins className="w-4 h-4" />
                <span className="text-[10px] font-mono font-bold">Grab Gold</span>
              </button>

              <button
                type="button"
                disabled={!isMyTurn || (me?.arrowsRemaining || 0) <= 0}
                onClick={() => handleAction('shoot')}
                className="retro-btn px-2 py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-rose-600 dark:text-rose-400 disabled:opacity-40"
                title={`Shoot arrow in facing direction (${me?.arrowsRemaining || 0} left)`}
              >
                <Crosshair className="w-4 h-4" />
                <span className="text-[10px] font-mono font-bold">Shoot ({me?.arrowsRemaining || 0})</span>
              </button>

              <button
                type="button"
                disabled={!isMyTurn}
                onClick={() => handleAction('climb')}
                className="retro-btn px-2 py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-emerald-600 dark:text-emerald-400 disabled:opacity-40"
                title="Climb ladder out of dungeon at entrance (0,0)"
              >
                <DoorOpen className="w-4 h-4" />
                <span className="text-[10px] font-mono font-bold">Climb Out</span>
              </button>
            </div>

            {/* Legend summary */}
            <div className="p-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[11px] font-mono flex items-center justify-between text-[var(--text-secondary)]">
              <span className="flex items-center gap-1"><Wind className="w-3.5 h-3.5 text-cyan-400" /> Pit Breeze</span>
              <span className="flex items-center gap-1"><Skull className="w-3.5 h-3.5 text-rose-400" /> Beast Stench</span>
              <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-yellow-400" /> Gold Glitter</span>
            </div>
          </div>

          {/* Roster / Player Status */}
          <div className="retro-box rounded-2xl p-4 bg-[var(--surface)] space-y-3">
            <span className="text-xs font-mono font-bold uppercase text-[var(--text-primary)] block">
              Expedition Party Status
            </span>
            <div className="space-y-2">
              {players.map(p => {
                const pState = gameState.players[p.id];
                if (!pState) return null;
                const isCurrent = gameState.currentTurnPlayerId === p.id;

                return (
                  <div
                    key={p.id}
                    className={`p-2 rounded-xl border flex items-center justify-between text-xs font-mono transition-all ${
                      isCurrent
                        ? 'bg-[var(--accent-primary)]/10 border-[var(--accent-primary)] font-bold'
                        : 'bg-[var(--bg-secondary)] border-[var(--border)]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <AnimalAvatarBadge avatar={p.avatar} size={28} showBorder={false} />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[var(--text-primary)]">{p.name}</span>
                          {p.id === myPlayerId && (
                            <span className="text-[9px] bg-[var(--accent-primary)] text-white px-1 rounded">You</span>
                          )}
                        </div>
                        <div className="text-[10px] text-[var(--text-secondary)]">
                          Loc: ({pState.x},{pState.y}) · {pState.score} pts
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {pState.goldCollected > 0 && (
                        <span className="flex items-center gap-0.5 text-amber-500 font-bold text-[11px]">
                          <Coins className="w-3.5 h-3.5" />
                          {pState.goldCollected}
                        </span>
                      )}
                      {pState.escaped ? (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500 text-white font-bold">
                          ESCAPED
                        </span>
                      ) : !pState.alive ? (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-rose-600 text-white font-bold">
                          FALLEN
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-purple-600/20 text-purple-400 font-bold border border-purple-500/30">
                          EXPLORING
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Expedition Event Log */}
          <div className="retro-box rounded-2xl p-4 bg-[var(--surface)] flex-1 flex flex-col space-y-2 max-h-56">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[var(--text-primary)] pb-1 border-b border-[var(--border)]">
              <ScrollText className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>Expedition Journal</span>
            </div>
            <div className="overflow-y-auto space-y-1.5 flex-1 pr-1 font-mono text-[11px]">
              {gameState.eventLog.map(entry => (
                <div
                  key={entry.id}
                  className={`p-1.5 rounded border text-[11px] leading-tight ${
                    entry.type === 'death'
                      ? 'bg-rose-950/40 border-rose-800 text-rose-300'
                      : entry.type === 'gold'
                      ? 'bg-amber-950/40 border-amber-800 text-amber-300'
                      : entry.type === 'combat'
                      ? 'bg-purple-950/40 border-purple-800 text-purple-300'
                      : entry.type === 'escape'
                      ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                      : 'bg-[var(--bg-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
                  }`}
                >
                  {entry.text}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
