import React, { useState } from 'react';
import { Palette } from 'lucide-react';
import { GameId } from '../../types/game';
import { GameAppearanceModal } from './GameAppearanceModal';
import { soundService } from '../../services/sound';

interface AppearanceButtonProps {
  gameId: GameId;
  label?: string;
  className?: string;
}

export const AppearanceButton: React.FC<AppearanceButtonProps> = ({
  gameId,
  label = 'Appearance',
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          soundService.playClick();
          setIsOpen(true);
        }}
        className={`retro-btn text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-mono font-bold shadow-sm transition-all hover:scale-105 ${className}`}
        title={`Customize ${gameId} visual appearance`}
      >
        <Palette className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
        <span>{label}</span>
      </button>

      {isOpen && (
        <GameAppearanceModal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          gameId={gameId}
        />
      )}
    </>
  );
};
