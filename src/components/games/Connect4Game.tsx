import React, { useState } from 'react';
import { Connect4GameState, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';

interface Connect4GameProps {
  gameState: Connect4GameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

export const Connect4Game: React.FC<Connect4GameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const [hoverCol, setHoverCol] = useState<number | null>(null);

  const isMyTurn = gameState.currentTurn === myPlayerId;
  const currentTurnPlayer = players.find(p => p.id === gameState.currentTurn);

  const handleColumnClick = (colIndex: number) => {
    if (!isMyTurn || gameState.winner || gameState.isDraw) return;
    soundService.playMove();
    onAction('DROP', { col: colIndex });
  };

  const isWinningCell = (r: number, c: number) => {
    if (!gameState.winningLine) return false;
    return gameState.winningLine.some(([wr, wc]) => wr === r && wc === c);
  };

  return (
    <div className="flex flex-col items-center justify-center gap-6 max-w-2xl mx-auto p-4 animate-fadeIn">
      
      {/* Turn & Status Header */}
      <div className="w-full flex items-center justify-between p-3 rounded-lg retro-box bg-[var(--surface)]">
        <div className="flex items-center gap-2.5">
          {currentTurnPlayer && (
            <AnimalAvatarBadge avatar={currentTurnPlayer.avatar} size={36} />
          )}
          <div>
            <div className="text-xs font-mono uppercase text-[var(--text-secondary)]">Current Turn</div>
            <div className="font-bold text-sm text-[var(--text-primary)]">
              {isMyTurn ? 'Your Turn (Drop Token)' : `${currentTurnPlayer?.name || 'Opponent'}'s Turn`}
            </div>
          </div>
        </div>

        {/* Players Indicator */}
        <div className="flex items-center gap-3">
          {players.map(p => (
            <div key={p.id} className="flex items-center gap-1.5 text-xs font-mono">
              <span
                className="w-3.5 h-3.5 rounded-full border border-[var(--border)]"
                style={{ backgroundColor: gameState.playerColors[p.id] || '#ccc' }}
              />
              <span className={p.id === myPlayerId ? 'font-bold' : ''}>{p.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Connect 4 Frame (7 cols x 6 rows) */}
      <div data-game-board="connect4" className="p-4 rounded-2xl border-4 shadow-[5px_5px_0px_var(--shadow-color)]">
        
        {/* Column Hover Indicator Strip */}
        <div className="grid grid-cols-7 gap-2.5 mb-2 px-1">
          {Array.from({ length: 7 }, (_, c) => (
            <div
              key={c}
              className="h-6 flex items-center justify-center cursor-pointer"
              onClick={() => handleColumnClick(c)}
              onMouseEnter={() => isMyTurn && setHoverCol(c)}
              onMouseLeave={() => setHoverCol(null)}
            >
              {isMyTurn && hoverCol === c && (
                <div
                  className="w-8 h-8 rounded-full border-2 border-white shadow-md animate-bounce"
                  style={{ backgroundColor: gameState.playerColors[myPlayerId] || '#E8CC78' }}
                />
              )}
            </div>
          ))}
        </div>

        {/* 6 Rows x 7 Columns Slots */}
        <div data-game-board="connect4-slots" className="grid grid-cols-7 gap-2.5 p-3 rounded-xl border-2">
          {gameState.grid.map((row, r) =>
            row.map((cellPlayerId, c) => {
              const isWinner = isWinningCell(r, c);
              const chipColor = cellPlayerId ? gameState.playerColors[cellPlayerId] : undefined;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleColumnClick(c)}
                  onMouseEnter={() => isMyTurn && setHoverCol(c)}
                  onMouseLeave={() => setHoverCol(null)}
                  className={`w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 flex items-center justify-center transition-all ${
                    cellPlayerId ? 'shadow-inner' : 'hover:bg-[#1E293B]'
                  } ${isWinner ? 'ring-4 ring-white animate-pulse' : ''}`}
                  style={{ '--disc-color': chipColor || 'transparent' } as React.CSSProperties}
                >
                  {cellPlayerId && (
                    <div data-connect4-disc className="w-4/5 h-4/5 rounded-full border border-white/40 shadow-inner flex items-center justify-center" />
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
