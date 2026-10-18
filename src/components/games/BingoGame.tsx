import React, { useState } from 'react';
import { Volume2, Sparkles, CheckCircle2 } from 'lucide-react';
import { BingoGameState, Player } from '../../types/game';
import { soundService } from '../../services/sound';

interface BingoGameProps {
  gameState: BingoGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const BINGO_HEADERS = ['B', 'I', 'N', 'G', 'O'];

export const BingoGame: React.FC<BingoGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const [claimFeedback, setClaimFeedback] = useState<string | null>(null);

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

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 max-w-5xl mx-auto p-2 sm:p-4 animate-fadeIn">
      
      {/* 5x5 Player Bingo Card */}
      <div data-game-board="bingo-table" className="retro-box rounded-2xl p-4 sm:p-5 w-full max-w-[420px] shadow-[4px_4px_0px_var(--shadow-color)]">
        
        {/* Card Header Title */}
        <div className="text-center mb-3">
          <h3 className="font-arcade text-lg tracking-wider text-[var(--accent-primary)] uppercase">
            Your Official Bingo Card
          </h3>
          <p className="text-[11px] font-mono text-[var(--text-secondary)]">
            Click called numbers to daub your grid
          </p>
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
        <div data-game-board="bingo-card" className="grid grid-cols-5 gap-1.5 bg-[var(--bg-secondary)] p-2 rounded-xl border-2 border-[var(--border)]">
          {card.map((row, r) =>
            row.map((val, c) => {
              const isFree = r === 2 && c === 2;
              const isMarked = marked[r]?.[c] || isFree;
              const isCalled = gameState.calledNumbers.includes(val);

              return (
                <button
                  key={`${r}-${c}`}
                  data-bingo-cell
                  data-marked={isMarked}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  className={`w-full aspect-square rounded-lg border-2 font-mono text-sm sm:text-base font-extrabold flex items-center justify-center transition-all ${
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
                    <span>{val}</span>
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
          <span className="text-xs font-mono uppercase text-[var(--text-secondary)] flex items-center justify-center gap-1.5">
            <Volume2 className="w-4 h-4 text-[var(--accent-primary)] animate-pulse" />
            Latest Number Called
          </span>

          <div className="flex items-center justify-center my-2">
            <div data-bingo-call className="w-24 h-24 rounded-full bg-[var(--accent-primary)] text-white border-4 border-[var(--border)] shadow-[3px_3px_0px_var(--shadow-color)] flex flex-col items-center justify-center">
              {gameState.currentNumber ? (
                <>
                  <span className="font-arcade text-xs opacity-80">
                    {BINGO_HEADERS[Math.floor((gameState.currentNumber - 1) / 15)]}
                  </span>
                  <span className="font-mono text-3xl font-extrabold leading-none">
                    {gameState.currentNumber}
                  </span>
                </>
              ) : (
                <span className="font-mono text-xs opacity-80">Starting...</span>
              )}
            </div>
          </div>

          <div className="text-[11px] font-mono text-[var(--text-secondary)]">
            Total called: <strong>{gameState.calledNumbers.length}</strong> / 75 numbers
          </div>
        </div>

        {/* Recent Called Numbers Rack */}
        <div className="retro-box rounded-xl p-4 bg-[var(--surface)] space-y-2">
          <span className="text-xs font-mono uppercase font-bold text-[var(--text-primary)] block pb-1 border-b border-[var(--border-subtle)]">
            Recently Called ({gameState.calledNumbers.length})
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-[160px] overflow-y-auto p-1">
            {gameState.calledNumbers.slice().reverse().map(num => (
              <span
                key={num}
                className="w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-mono text-xs font-bold flex items-center justify-center"
              >
                {num}
              </span>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
