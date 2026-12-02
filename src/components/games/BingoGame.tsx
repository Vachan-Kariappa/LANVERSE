import React, { useState, useEffect } from 'react';
import { Volume2, Sparkles, CheckCircle2 } from 'lucide-react';
import { BingoGameState, Player } from '../../types/game';
import { soundService } from '../../services/sound';
import { appearanceService, BingoAppearance } from '../../services/appearance';
import { AppearanceButton } from '../appearance/AppearanceButton';

interface BingoGameProps {
  gameState: BingoGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const BINGO_HEADERS = ['B', 'I', 'N', 'G', 'O'];

const CARD_THEMES: Record<BingoAppearance['cardTheme'], { cardBg: string; gridBg: string; cellBorder: string }> = {
  'retro-casino': { cardBg: 'bg-[#181824]', gridBg: 'bg-[#101018]', cellBorder: 'border-amber-500/30' },
  'pastel-carnival': { cardBg: 'bg-[#FEF3C7]', gridBg: 'bg-[#FDE68A]', cellBorder: 'border-pink-400/40' },
  'dark-arcade': { cardBg: 'bg-[#022C22]', gridBg: 'bg-[#064E3B]', cellBorder: 'border-emerald-500/40' },
  'parchment': { cardBg: 'bg-[#FBF8EE]', gridBg: 'bg-[#F3EED9]', cellBorder: 'border-amber-800/30' }
};

export const BingoGame: React.FC<BingoGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const [claimFeedback, setClaimFeedback] = useState<string | null>(null);
  const [appearance, setAppearance] = useState<BingoAppearance>(() => appearanceService.getAppearance('bingo'));

  useEffect(() => {
    return appearanceService.subscribe(() => {
      setAppearance(appearanceService.getAppearance('bingo'));
    });
  }, []);

  const card = gameState.cards[myPlayerId] || Array.from({ length: 5 }, () => Array(5).fill(0));
  const marked = gameState.marked[myPlayerId] || Array.from({ length: 5 }, () => Array(5).fill(false));

  const handleCellClick = (r: number, c: number) => {
    if (gameState.winner) return;
    if (r === 2 && c === 2) return; // Free center space

    const val = card[r][c];
    if (!gameState.calledNumbers.includes(val)) {
      setClaimFeedback(`Number ${val} hasn't been called yet!`);
      setTimeout(() => setClaimFeedback(null), 2000);
      return;
    }

    soundService.playClick();
    onAction('MARK', { r, c });
  };

  const handleClaimBingo = () => {
    soundService.playWin();
    onAction('CLAIM_BINGO');
  };

  const theme = CARD_THEMES[appearance.cardTheme] || CARD_THEMES['retro-casino'];

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 max-w-5xl mx-auto p-2 sm:p-4 animate-fadeIn">
      
      {/* 5x5 Player Bingo Card */}
      <div className={`retro-box rounded-2xl p-4 sm:p-5 ${theme.cardBg} w-full max-w-[420px] shadow-[5px_5px_0px_var(--shadow-color)] transition-all`}>
        
        {/* Card Header Title with Appearance Button */}
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-black/20">
          <div>
            <h3 className="font-arcade text-base sm:text-lg tracking-wider uppercase text-[var(--accent-primary)]">
              Official Bingo Card
            </h3>
            <p className="text-[10px] font-mono text-[var(--text-secondary)]">
              Click called numbers to daub
            </p>
          </div>

          <AppearanceButton gameId="bingo" label="Theme" />
        </div>

        {/* B-I-N-G-O Letter Header */}
        <div className="grid grid-cols-5 gap-1.5 mb-1.5">
          {BINGO_HEADERS.map((letter, idx) => (
            <div
              key={letter}
              className="py-2 rounded-lg font-arcade text-lg sm:text-xl text-center text-white border-2 border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)]"
              style={{
                backgroundColor: ['#FF2A85', '#00E5FF', '#FFD600', '#70E000', '#BD00FF'][idx]
              }}
            >
              {letter}
            </div>
          ))}
        </div>

        {/* 5x5 Grid Cells */}
        <div className={`grid grid-cols-5 gap-1.5 ${theme.gridBg} p-2 rounded-xl border-2 border-[var(--border)]`}>
          {card.map((row, r) =>
            row.map((val, c) => {
              const isFree = r === 2 && c === 2;
              const isMarked = marked[r]?.[c] || isFree;
              const isCalled = gameState.calledNumbers.includes(val);

              const dauberShape =
                appearance.dauberStyle === 'star-badge'
                  ? '⭐'
                  : appearance.dauberStyle === 'retro-cross'
                  ? '✕'
                  : appearance.dauberStyle === 'ink-splat'
                  ? '●'
                  : '';

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  className={`w-full aspect-square rounded-lg border-2 font-mono text-sm sm:text-base font-extrabold flex items-center justify-center relative transition-all ${
                    isMarked
                      ? 'bg-[var(--accent-primary)] text-white border-[var(--border)] shadow-[inset_0px_2px_4px_rgba(0,0,0,0.3)] scale-[0.98]'
                      : isCalled
                      ? 'bg-amber-100 text-amber-900 border-amber-400 hover:scale-105 animate-pulse'
                      : 'bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border)] hover:bg-[var(--surface-card)]'
                  }`}
                >
                  {isFree ? (
                    <span className="text-[10px] font-arcade tracking-tight text-white uppercase">
                      FREE★
                    </span>
                  ) : (
                    <>
                      <span>{val}</span>
                      {isMarked && dauberShape && (
                        <span className="absolute inset-0 flex items-center justify-center text-xs opacity-75 font-arcade pointer-events-none">
                          {dauberShape}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Feedback alert */}
        {claimFeedback && (
          <div className="mt-2 text-center text-xs font-mono text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 p-1.5 rounded border border-amber-200">
            {claimFeedback}
          </div>
        )}

        {/* BIG BINGO CLAIM BUTTON */}
        <div className="mt-4">
          <button
            type="button"
            onClick={handleClaimBingo}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-600 text-white font-arcade text-lg tracking-widest border-2 border-[var(--border)] shadow-[3px_3px_0px_var(--shadow-color)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5 animate-spin" />
            <span>CALL BINGO!</span>
          </button>
        </div>
      </div>

      {/* Caller Display & Recent Numbers */}
      <div className="w-full max-w-[380px] space-y-4">
        
        {/* Active Number Caller Showcase */}
        <div className="retro-box rounded-xl p-5 bg-[var(--surface)] text-center space-y-2">
          <span className="text-xs font-mono uppercase text-[var(--text-secondary)] flex items-center justify-center gap-1.5 font-bold">
            <Volume2 className="w-4 h-4 text-[var(--accent-primary)] animate-pulse" />
            Latest Number Called
          </span>

          <div className="flex items-center justify-center my-3">
            {gameState.currentNumber ? (
              <div
                className={`w-24 h-24 rounded-full border-4 flex flex-col items-center justify-center shadow-lg transition-transform animate-scaleUp ${
                  appearance.callBallStyle === 'golden-brass'
                    ? 'bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 text-white border-amber-200 shadow-amber-500/30'
                    : appearance.callBallStyle === 'festive-rainbow'
                    ? 'bg-gradient-to-tr from-rose-500 via-purple-500 to-cyan-500 text-white border-white shadow-purple-500/30'
                    : 'bg-zinc-950 text-cyan-400 border-cyan-400 shadow-[0_0_15px_cyan]'
                }`}
              >
                <span className="text-xs font-arcade text-black/50 tracking-wider">
                  {gameState.currentNumber <= 15 ? 'B' : gameState.currentNumber <= 30 ? 'I' : gameState.currentNumber <= 45 ? 'N' : gameState.currentNumber <= 60 ? 'G' : 'O'}
                </span>
                <span className="text-3xl font-extrabold font-mono leading-none">
                  {gameState.currentNumber}
                </span>
              </div>
            ) : (
              <div className="w-24 h-24 rounded-full bg-[var(--bg-secondary)] border-2 border-dashed border-[var(--border)] flex items-center justify-center text-xs font-mono text-[var(--text-secondary)]">
                Waiting...
              </div>
            )}
          </div>

          <p className="text-[11px] font-mono text-[var(--text-secondary)]">
            Auto-calling next ball every 4 seconds
          </p>
        </div>

        {/* Called Numbers Tray */}
        <div className="retro-box rounded-xl p-4 bg-[var(--surface)] space-y-2">
          <div className="flex items-center justify-between pb-1 border-b border-[var(--border-subtle)] text-xs font-mono font-bold">
            <span>Called Numbers History</span>
            <span className="text-[var(--accent-primary)]">{gameState.calledNumbers.length} / 75</span>
          </div>

          <div className="max-h-[160px] overflow-y-auto flex flex-wrap gap-1.5 p-1">
            {gameState.calledNumbers.length === 0 ? (
              <span className="text-xs font-mono text-[var(--text-secondary)]">Game starting shortly...</span>
            ) : (
              gameState.calledNumbers.map(n => (
                <span
                  key={n}
                  className="w-7 h-7 rounded-md bg-[var(--bg-secondary)] border border-[var(--border)] text-xs font-mono font-bold flex items-center justify-center shadow-xs"
                >
                  {n}
                </span>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
