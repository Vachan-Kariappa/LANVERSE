import React, { useState } from 'react';
import { ColorCardsGameState, Player, UnoCard } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';

interface ColorCardsGameProps {
  gameState: ColorCardsGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const COLOR_MAP: Record<string, string> = {
  red: '#EF4444',
  blue: '#3B82F6',
  green: '#10B981',
  yellow: '#F59E0B',
  wild: '#18181B'
};

export const ColorCardsGame: React.FC<ColorCardsGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const [wildCardToPlay, setWildCardToPlay] = useState<UnoCard | null>(null);

  const currentPid = gameState.turnOrder[gameState.currentTurnIndex];
  const isMyTurn = currentPid === myPlayerId;
  const currentTurnPlayer = players.find(p => p.id === currentPid);

  const myHand = gameState.hands[myPlayerId] || [];

  const handleCardClick = (card: UnoCard) => {
    if (!isMyTurn || gameState.winner) return;

    if (card.color === 'wild') {
      soundService.playClick();
      setWildCardToPlay(card);
      return;
    }

    soundService.playMove();
    onAction('PLAY_CARD', { cardId: card.id });
  };

  const handleChooseWildColor = (chosenColor: 'red' | 'blue' | 'green' | 'yellow') => {
    if (!wildCardToPlay) return;
    soundService.playMove();
    onAction('PLAY_CARD', { cardId: wildCardToPlay.id, chosenColor });
    setWildCardToPlay(null);
  };

  const handleDraw = () => {
    if (!isMyTurn || gameState.winner) return;
    soundService.playClick();
    onAction('DRAW_CARD');
  };

  const handleCallUno = () => {
    soundService.playWin();
    onAction('CALL_UNO');
  };

  const renderCardVisual = (card: UnoCard, isPlayable: boolean, onClick?: () => void) => {
    const bg = COLOR_MAP[card.color] || '#333';
    return (
      <button
        key={card.id}
        data-color-card
        data-card-color={card.color}
        data-card-value={card.value}
        type="button"
        onClick={onClick}
        disabled={!isPlayable}
        className={`w-16 h-24 sm:w-20 sm:h-28 rounded-xl border-3 border-white shadow-[2px_2px_0px_rgba(0,0,0,0.6)] flex flex-col justify-between p-1.5 transition-all select-none ${
          isPlayable
            ? 'cursor-pointer hover:-translate-y-2 hover:shadow-[0_8px_16px_rgba(0,0,0,0.4)]'
            : 'opacity-60 cursor-not-allowed'
        }`}
        style={{ backgroundColor: bg }}
      >
        <span className="font-arcade text-xs text-white self-start">
          {card.value.toUpperCase()}
        </span>
        <div className="w-8 h-12 sm:w-10 sm:h-14 rounded-full border-2 border-white/60 mx-auto flex items-center justify-center bg-white/20">
          <span className="font-arcade text-sm sm:text-base text-white font-extrabold">
            {card.value === 'wild4' ? '+4' : card.value === 'draw2' ? '+2' : card.value.toUpperCase()}
          </span>
        </div>
        <span className="font-arcade text-xs text-white self-end rotate-180">
          {card.value.toUpperCase()}
        </span>
      </button>
    );
  };

  return (
    <div className="flex flex-col items-center justify-between min-h-[500px] max-w-4xl mx-auto p-2 sm:p-4 gap-4 animate-fadeIn">
      
      {/* Top: Opponent Hands Count */}
      <div className="flex flex-wrap items-center justify-center gap-4 w-full">
        {gameState.turnOrder.filter(pid => pid !== myPlayerId).map(pid => {
          const p = players.find(player => player.id === pid);
          const handCount = gameState.hands[pid]?.length || 0;
          const isTurn = currentPid === pid;

          return (
            <div
              key={pid}
              className={`p-2 rounded-lg border-2 flex items-center gap-2.5 transition-all ${
                isTurn
                  ? 'bg-[var(--accent-primary)]/20 border-[var(--accent-primary)] shadow-[2px_2px_0px_var(--shadow-color)]'
                  : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              <AnimalAvatarBadge avatar={p?.avatar || 'hamster'} size={32} />
              <div>
                <div className="text-xs font-bold truncate max-w-[100px]">{p?.name || 'Opponent'}</div>
                <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                  🃏 {handCount} cards
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Arena: Discard Pile & Draw Deck */}
      <div data-game-board="color-cards-arena" className="flex flex-col sm:flex-row items-center justify-center gap-6 my-2 p-6 rounded-2xl bg-[var(--bg-secondary)] border-2 border-[var(--border)] shadow-[4px_4px_0px_var(--shadow-color)]">
        
        {/* Draw Deck */}
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            data-color-card-back
            onClick={handleDraw}
            disabled={!isMyTurn}
            className={`w-20 h-28 rounded-xl border-3 border-white bg-zinc-900 shadow-[2px_2px_0px_rgba(0,0,0,0.6)] flex flex-col items-center justify-center p-2 transition-all ${
              isMyTurn ? 'hover:-translate-y-1 hover:border-amber-400 cursor-pointer animate-pulse' : 'cursor-not-allowed opacity-70'
            }`}
          >
            <span className="font-arcade text-xs text-white">DRAW</span>
            <span className="font-mono text-sm font-bold text-amber-300 mt-1">
              {gameState.drawPileCount}
            </span>
          </button>
          <span className="text-[10px] font-mono text-[var(--text-secondary)]">
            {isMyTurn ? (gameState.hasDrawnCard ? 'Click to Pass' : 'Draw Card') : 'Deck'}
          </span>
        </div>

        {/* Active Discard Top Card */}
        <div className="flex flex-col items-center gap-2">
          {gameState.discardTopCard && (
            renderCardVisual(gameState.discardTopCard, false)
          )}
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold">
            <span>Color:</span>
            <span
              className="px-2 py-0.5 rounded text-white text-[10px] uppercase font-bold"
              style={{ backgroundColor: COLOR_MAP[gameState.currentColor] }}
            >
              {gameState.currentColor}
            </span>
          </div>
        </div>

        {/* UNO Call Button */}
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={handleCallUno}
            className="w-18 h-18 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-red-600 text-white font-arcade text-lg border-3 border-white shadow-[3px_3px_0px_rgba(0,0,0,0.4)] hover:scale-110 active:scale-95 transition-all flex items-center justify-center"
          >
            UNO!
          </button>
          <span className="text-[10px] font-mono text-[var(--text-secondary)]">
            Press at 1 card
          </span>
        </div>

      </div>

      {/* Action / Turn Status */}
      <div className="w-full text-center">
        <span className="text-xs font-mono bg-[var(--surface)] px-3 py-1 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)]">
          {gameState.lastActionMessage || (isMyTurn ? 'Your turn: Play a matching card or draw' : `${currentTurnPlayer?.name || 'Opponent'}'s turn`)}
        </span>
      </div>

      {/* Bottom: Player's Hand */}
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between text-xs font-mono px-2">
          <span className="font-bold text-[var(--text-primary)]">
            Your Hand ({myHand.length} cards)
          </span>
          {isMyTurn && (
            <span className="text-[var(--accent-primary)] font-bold animate-pulse">
              Select a card to play
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-4 pt-2 px-2 max-w-full">
          {myHand.map(card => {
            const isMatch =
              isMyTurn &&
              (card.color === 'wild' ||
                card.color === gameState.currentColor ||
                card.value === gameState.discardTopCard?.value);

            return renderCardVisual(card, isMatch, () => handleCardClick(card));
          })}
        </div>
      </div>

      {/* Wild Color Selection Modal */}
      {wildCardToPlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="retro-box rounded-xl p-5 bg-[var(--surface)] text-center max-w-xs w-full space-y-3">
            <h4 className="font-arcade text-sm uppercase">Select Wild Color</h4>
            <div className="grid grid-cols-2 gap-2.5">
              {(['red', 'blue', 'green', 'yellow'] as const).map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleChooseWildColor(color)}
                  className="py-3 rounded-lg text-white font-arcade text-sm uppercase border-2 border-black hover:scale-105 transition-transform"
                  style={{ backgroundColor: COLOR_MAP[color] }}
                >
                  {color}
                </button>
              ))}
            </div>
            <button
              onClick={() => setWildCardToPlay(null)}
              className="retro-btn text-xs px-3 py-1.5 rounded w-full"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
