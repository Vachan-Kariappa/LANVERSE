import React from 'react';
import { DotsAndBoxesGameState, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';

interface DotsAndBoxesGameProps {
  gameState: DotsAndBoxesGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const PLAYER_COLORS = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B'];

export const DotsAndBoxesGame: React.FC<DotsAndBoxesGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const isMyTurn = gameState.currentTurn === myPlayerId;
  const currentTurnPlayer = players.find(p => p.id === gameState.currentTurn);

  const getPlayerColor = (pid: string | null) => {
    if (!pid) return '#71717A';
    const idx = players.findIndex(p => p.id === pid);
    return PLAYER_COLORS[idx % PLAYER_COLORS.length];
  };

  const handleLineClick = (type: 'h' | 'v', r: number, c: number, claimed: boolean) => {
    if (!isMyTurn || claimed || gameState.winner) return;
    soundService.playMove();
    onAction('CLAIM_LINE', { type, r, c });
  };

  const size = gameState.gridSize; // 4 dots

  return (
    <div className="flex flex-col items-center justify-center gap-6 max-w-2xl mx-auto p-2 sm:p-4 animate-fadeIn">
      
      {/* Turn & Score Header */}
      <div className="w-full flex flex-col sm:flex-row items-center justify-between p-3 rounded-lg retro-box bg-[var(--surface)] gap-3">
        <div className="flex items-center gap-2.5">
          {currentTurnPlayer && (
            <AnimalAvatarBadge avatar={currentTurnPlayer.avatar} size={36} />
          )}
          <div>
            <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)]">Current Turn</div>
            <div className="font-bold text-sm text-[var(--text-primary)]">
              {isMyTurn ? 'Your Turn (Draw a Line)' : `${currentTurnPlayer?.name || 'Player'}'s Turn`}
            </div>
          </div>
        </div>

        {/* Live Scores */}
        <div className="flex items-center gap-2">
          {players.map(p => {
            const color = getPlayerColor(p.id);
            const score = gameState.scores[p.id] || 0;
            const isTurn = gameState.currentTurn === p.id;

            return (
              <div
                key={p.id}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono border-2 ${
                  isTurn ? 'ring-2 ring-white font-bold' : ''
                }`}
                style={{
                  backgroundColor: color,
                  color: '#FFFFFF',
                  borderColor: '#000000'
                }}
              >
                <span>{p.name.slice(0, 8)}:</span>
                <span className="font-bold">{score}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid of Dots, Lines & Boxes */}
      <div data-game-board="dots-and-boxes" className="p-6 sm:p-8 rounded-2xl bg-[var(--surface)] border-4 border-[var(--border)] shadow-[4px_4px_0px_var(--shadow-color)] flex flex-col items-center justify-center select-none">
        
        {Array.from({ length: size }, (_, r) => (
          <React.Fragment key={`row-${r}`}>
            {/* Horizontal Row: Dots + Horizontal Lines */}
            <div className="flex items-center">
              {Array.from({ length: size }, (_, c) => {
                const hLine = gameState.horizontalLines[r]?.[c];

                return (
                  <React.Fragment key={`dot-${r}-${c}`}>
                    {/* The Dot */}
                    <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[var(--border)] border border-white shadow-sm z-10 shrink-0" />

                    {/* Horizontal Line between dots (except after last col) */}
                    {c < size - 1 && hLine && (
                      <button
                        type="button"
                        onClick={() => handleLineClick('h', r, c, hLine.claimedBy !== null)}
                        disabled={!isMyTurn || hLine.claimedBy !== null}
                        data-dots-line="horizontal"
                        className={`w-16 sm:w-20 h-3 sm:h-4 transition-all ${
                          hLine.claimedBy !== null
                            ? 'shadow-sm'
                            : isMyTurn
                            ? 'hover:bg-amber-300 cursor-pointer bg-zinc-300 dark:bg-zinc-700'
                            : 'bg-zinc-200 dark:bg-zinc-800'
                        }`}
                        style={{
                          backgroundColor: hLine.claimedBy ? getPlayerColor(hLine.claimedBy) : undefined
                        }}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Vertical Row: Vertical Lines + Box interiors (between dot rows) */}
            {r < size - 1 && (
              <div className="flex items-center">
                {Array.from({ length: size }, (_, c) => {
                  const vLine = gameState.verticalLines[r]?.[c];
                  const box = gameState.boxes[r]?.[c];
                  const boxOwner = box?.claimedBy ? players.find(p => p.id === box.claimedBy) : null;

                  return (
                    <React.Fragment key={`vrow-${r}-${c}`}>
                      {/* Vertical line */}
                      {vLine && (
                        <button
                          type="button"
                          onClick={() => handleLineClick('v', r, c, vLine.claimedBy !== null)}
                          disabled={!isMyTurn || vLine.claimedBy !== null}
                          data-dots-line="vertical"
                          className={`w-3 sm:w-4 h-16 sm:h-20 transition-all ${
                            vLine.claimedBy !== null
                              ? 'shadow-sm'
                              : isMyTurn
                              ? 'hover:bg-amber-300 cursor-pointer bg-zinc-300 dark:bg-zinc-700'
                              : 'bg-zinc-200 dark:bg-zinc-800'
                          }`}
                          style={{
                            backgroundColor: vLine.claimedBy ? getPlayerColor(vLine.claimedBy) : undefined
                          }}
                        />
                      )}

                      {/* Box Interior (between vertical lines) */}
                      {c < size - 1 && box && (
                        <div
                          data-dots-box
                          className="w-16 sm:w-20 h-16 sm:h-20 flex items-center justify-center font-arcade text-sm font-bold transition-all"
                          style={{
                            backgroundColor: box.claimedBy ? `${getPlayerColor(box.claimedBy)}33` : 'transparent',
                            color: box.claimedBy ? getPlayerColor(box.claimedBy) : 'transparent'
                          }}
                        >
                          {boxOwner ? boxOwner.name.charAt(0).toUpperCase() : ''}
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </React.Fragment>
        ))}

      </div>

    </div>
  );
};
