import React, { useState, useEffect } from 'react';
import { Connect4GameState, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';
import { appearanceService, Connect4Appearance } from '../../services/appearance';
import { AppearanceButton } from '../appearance/AppearanceButton';

interface Connect4GameProps {
  gameState: Connect4GameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const FRAME_STYLES: Record<Connect4Appearance['frameStyle'], { outer: string; inner: string; border: string }> = {
  'arcade-blue': { outer: 'bg-blue-800', inner: 'bg-blue-950', border: 'border-blue-950' },
  'dark-slate': { outer: 'bg-slate-800', inner: 'bg-slate-950', border: 'border-black' },
  'retro-yellow': { outer: 'bg-amber-600', inner: 'bg-amber-950', border: 'border-amber-950' },
  'neon-magenta': { outer: 'bg-fuchsia-900', inner: 'bg-black', border: 'border-fuchsia-500' }
};

export const Connect4Game: React.FC<Connect4GameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const [hoverCol, setHoverCol] = useState<number | null>(null);
  const [appearance, setAppearance] = useState<Connect4Appearance>(() => appearanceService.getAppearance('connect4'));

  useEffect(() => {
    return appearanceService.subscribe(() => {
      setAppearance(appearanceService.getAppearance('connect4'));
    });
  }, []);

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

  const frameTheme = FRAME_STYLES[appearance.frameStyle] || FRAME_STYLES['arcade-blue'];

  return (
    <div className="flex flex-col items-center justify-center gap-6 max-w-2xl mx-auto p-4 animate-fadeIn">
      
      {/* Turn & Status Header with Appearance Button */}
      <div className="w-full flex items-center justify-between p-3.5 rounded-xl retro-box bg-[var(--surface)]">
        <div className="flex items-center gap-2.5">
          {currentTurnPlayer && (
            <AnimalAvatarBadge avatar={currentTurnPlayer.avatar} size={36} />
          )}
          <div>
            <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)] font-bold">
              Current Turn
            </div>
            <div className="font-bold text-sm text-[var(--text-primary)]">
              {isMyTurn ? 'Your Turn (Drop Token)' : `${currentTurnPlayer?.name || 'Opponent'}'s Turn`}
            </div>
          </div>
        </div>

        {/* Players Indicator & Appearance Customization */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-3">
            {players.map(p => (
              <div key={p.id} className="flex items-center gap-1.5 text-xs font-mono">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-[var(--border)] shadow-xs"
                  style={{ backgroundColor: gameState.playerColors[p.id] || '#ccc' }}
                />
                <span className={p.id === myPlayerId ? 'font-bold' : ''}>{p.name}</span>
              </div>
            ))}
          </div>

          <AppearanceButton gameId="connect4" label="Style" />
        </div>
      </div>

      {/* Connect 4 Vertical Board Frame (7 cols x 6 rows) */}
      <div className={`p-4 rounded-2xl ${frameTheme.outer} border-4 ${frameTheme.border} shadow-[6px_6px_0px_var(--shadow-color)] transition-all`}>
        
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
        <div className={`grid grid-cols-7 gap-2.5 ${frameTheme.inner} p-3 rounded-xl border-2 border-black/30`}>
          {gameState.grid.map((row, r) =>
            row.map((cellPlayerId, c) => {
              const isWinner = isWinningCell(r, c);
              const chipColor = cellPlayerId ? gameState.playerColors[cellPlayerId] : undefined;

              const winEffectClass = isWinner
                ? appearance.winEffect === 'laser-beam'
                  ? 'ring-4 ring-cyan-400 drop-shadow-[0_0_12px_cyan]'
                  : appearance.winEffect === 'golden-sparkle'
                  ? 'ring-4 ring-amber-300 drop-shadow-[0_0_12px_gold] animate-bounce'
                  : 'ring-4 ring-white animate-pulse'
                : '';

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleColumnClick(c)}
                  onMouseEnter={() => isMyTurn && setHoverCol(c)}
                  onMouseLeave={() => setHoverCol(null)}
                  className={`w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 flex items-center justify-center transition-all ${
                    cellPlayerId ? 'shadow-inner' : 'bg-black/60 border-white/10 hover:bg-black/40'
                  } ${winEffectClass}`}
                  style={{
                    backgroundColor: chipColor || undefined,
                    borderColor: cellPlayerId ? '#000000' : undefined
                  }}
                >
                  {cellPlayerId && (
                    <div
                      className={`w-4/5 h-4/5 rounded-full border flex items-center justify-center ${
                        appearance.discStyle === 'metallic'
                          ? 'border-white/70 shadow-[inset_0_0_6px_rgba(255,255,255,0.8)]'
                          : appearance.discStyle === 'pixel'
                          ? 'rounded-md border-black/60 shadow-xs'
                          : appearance.discStyle === 'matte'
                          ? 'border-transparent shadow-none'
                          : 'border-white/40 shadow-inner'
                      }`}
                    />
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
