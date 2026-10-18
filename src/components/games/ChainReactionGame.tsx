import React from 'react';
import { ChainReactionGameState, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';

interface ChainReactionGameProps {
  gameState: ChainReactionGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const PLAYER_COLORS = ['#FF2A85', '#00E5FF', '#FFD600', '#70E000', '#BD00FF'];

export const ChainReactionGame: React.FC<ChainReactionGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const currentPid = gameState.turnOrder[gameState.currentTurnIndex];
  const isMyTurn = currentPid === myPlayerId;
  const currentTurnPlayer = players.find(p => p.id === currentPid);

  const getPlayerColor = (pid: string | null) => {
    if (!pid) return '#4B5563';
    const idx = gameState.turnOrder.indexOf(pid);
    return PLAYER_COLORS[idx % PLAYER_COLORS.length];
  };

  const handleCellClick = (r: number, c: number) => {
    if (!isMyTurn || gameState.winner) return;
    const cell = gameState.grid[r][c];
    if (cell.ownerId && cell.ownerId !== myPlayerId) return;

    soundService.playMove();
    onAction('PLACE', { r, c });
  };

  return (
    <div className="flex flex-col items-center justify-center gap-5 max-w-xl mx-auto p-2 sm:p-4 animate-fadeIn">
      
      {/* Turn Header */}
      <div className="w-full flex items-center justify-between p-3 rounded-lg retro-box bg-[var(--surface)]">
        <div className="flex items-center gap-2.5">
          {currentTurnPlayer && (
            <AnimalAvatarBadge avatar={currentTurnPlayer.avatar} size={34} />
          )}
          <div>
            <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)]">Current Turn</div>
            <div className="font-bold text-sm text-[var(--text-primary)]">
              {isMyTurn ? 'Your Turn (Click a Cell)' : `${currentTurnPlayer?.name || 'Opponent'}'s Turn`}
            </div>
          </div>
        </div>

        {/* Players Indicator */}
        <div className="flex items-center gap-2">
          {gameState.turnOrder.map((pid, idx) => {
            const p = players.find(player => player.id === pid);
            const isEliminated = gameState.eliminatedPlayerIds.includes(pid);
            const isCurrent = currentPid === pid;

            return (
              <div
                key={pid}
                className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono border ${
                  isCurrent ? 'ring-2 ring-white font-bold' : ''
                } ${isEliminated ? 'opacity-30 line-through' : ''}`}
                style={{
                  backgroundColor: getPlayerColor(pid),
                  color: '#FFFFFF',
                  borderColor: '#000000'
                }}
              >
                <span>{p?.name || `P${idx + 1}`}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 9 Rows x 6 Cols Atomic Grid */}
      <div data-game-board="chain-reaction" className="p-3 rounded-2xl border-4 shadow-[4px_4px_0px_var(--shadow-color)]">
      <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
          {gameState.grid.map((row, r) =>
            row.map((cell, c) => {
              const cellColor = getPlayerColor(cell.ownerId);
              const isEligible = isMyTurn && (!cell.ownerId || cell.ownerId === myPlayerId);
              const isCritical = cell.count === cell.maxCapacity - 1;

              return (
                <button
                  key={`${r}-${c}`}
                  data-orb-count={cell.count}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  disabled={!isEligible}
                  className={`w-11 h-11 sm:w-13 sm:h-13 rounded-lg border-2 flex items-center justify-center relative transition-all ${
                    isEligible
                      ? 'cursor-pointer hover:border-white/80'
                      : 'cursor-not-allowed'
                  } ${isCritical ? 'animate-pulse' : ''}`}
                  style={{
                    backgroundColor: '#111827',
                    borderColor: cell.ownerId ? cellColor : '#1F2937'
                  }}
                >
                  {/* Critical mass capacity dots in background */}
                  <span className="absolute top-1 right-1 text-[8px] font-mono text-zinc-600">
                    {cell.maxCapacity}
                  </span>

                  {/* Orbs rendering */}
                  {cell.count > 0 && (
                    <div className="relative w-6 h-6 flex items-center justify-center">
                      {cell.count === 1 && (
                        <div
                          data-chain-orb className="w-4 h-4 rounded-full shadow-md animate-pulse"
                          style={{ backgroundColor: cellColor }}
                        />
                      )}
                      {cell.count === 2 && (
                        <div className="flex gap-0.5 animate-spin-slow">
                          <div data-chain-orb className="w-3.5 h-3.5 rounded-full shadow-md" style={{ backgroundColor: cellColor }} />
                          <div data-chain-orb className="w-3.5 h-3.5 rounded-full shadow-md" style={{ backgroundColor: cellColor }} />
                        </div>
                      )}
                      {cell.count >= 3 && (
                        <div className="relative w-5 h-5 animate-spin">
                          <div data-chain-orb className="absolute top-0 left-0 w-3 h-3 rounded-full shadow-md" style={{ backgroundColor: cellColor }} />
                          <div data-chain-orb className="absolute top-0 right-0 w-3 h-3 rounded-full shadow-md" style={{ backgroundColor: cellColor }} />
                          <div data-chain-orb className="absolute bottom-0 left-1 w-3 h-3 rounded-full shadow-md" style={{ backgroundColor: cellColor }} />
                        </div>
                      )}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
};
