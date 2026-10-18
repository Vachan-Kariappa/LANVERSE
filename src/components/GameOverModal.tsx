import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Home, Award } from 'lucide-react';
import { Player } from '../types/game';
import { AnimalAvatarBadge } from './brand/AnimalAvatars';
import { soundService } from '../services/sound';

interface GameOverModalProps {
  isOpen: boolean;
  winnerId: string | null;
  winnerName: string;
  reason?: string;
  players: Player[];
  isHost: boolean;
  onRestart: () => void;
  onReturnToLobby: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  winnerId,
  winnerName,
  reason,
  players,
  isHost,
  onRestart,
  onReturnToLobby
}) => {
  useEffect(() => {
    if (isOpen) {
      if (winnerId && winnerId !== 'draw') {
        soundService.playWin();
        try {
          confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 }
          });
        } catch {}
      } else {
        soundService.playTurn();
      }
    }
  }, [isOpen, winnerId]);

  if (!isOpen) return null;

  const isDraw = winnerId === 'draw' || !winnerId;
  const winningPlayer = players.find(p => p.id === winnerId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="retro-box-lg w-full max-w-md rounded-xl p-6 bg-[var(--surface)] text-[var(--text-primary)] text-center animate-scaleIn">
        
        {/* Victory Icon / Banner */}
        <div className="inline-flex p-4 rounded-full bg-[var(--bg-secondary)] border-2 border-[var(--border)] shadow-[3px_3px_0px_var(--shadow-color)] mb-4">
          {isDraw ? (
            <Award className="w-12 h-12 text-amber-500" />
          ) : (
            <Trophy className="w-12 h-12 text-[var(--accent-yellow)] animate-bounce" />
          )}
        </div>

        {/* Title */}
        <h2 className="font-arcade text-2xl tracking-wide uppercase text-[var(--text-primary)]">
          {isDraw ? 'Match Draw!' : 'Victory!'}
        </h2>

        {/* Winner Showcase */}
        {!isDraw && winningPlayer && (
          <div className="my-4 p-3 rounded-lg bg-[var(--bg-secondary)] border-2 border-[var(--border)] flex items-center justify-center gap-3">
            <AnimalAvatarBadge avatar={winningPlayer.avatar} size={48} />
            <div className="text-left">
              <div className="text-base font-bold text-[var(--text-primary)]">
                {winningPlayer.name}
              </div>
              <div className="text-xs font-mono text-[var(--accent-primary)] font-semibold">
                Winner & Champion
              </div>
            </div>
          </div>
        )}

        {/* Win Reason */}
        {reason && (
          <p className="text-xs font-mono text-[var(--text-secondary)] mb-6 bg-[var(--surface-card)] py-2 px-3 rounded border border-[var(--border-subtle)]">
            {reason}
          </p>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {isHost ? (
            <button
              onClick={() => {
                soundService.playClick();
                onRestart();
              }}
              className="retro-btn-primary w-full sm:w-auto px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 text-xs"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again (Restart)</span>
            </button>
          ) : (
            <div className="text-xs font-mono text-[var(--text-secondary)] py-1">
              Waiting for host to restart or return to lobby...
            </div>
          )}

          <button
            onClick={() => {
              soundService.playClick();
              onReturnToLobby();
            }}
            className="retro-btn w-full sm:w-auto px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 text-xs"
          >
            <Home className="w-4 h-4" />
            <span>Return to Lobby</span>
          </button>
        </div>

      </div>
    </div>
  );
};
