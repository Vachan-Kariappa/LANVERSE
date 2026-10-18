import React from 'react';
import { RotateCcw, SwatchBook } from 'lucide-react';
import { GameId } from '../types/game';
import { GAME_APPEARANCE_OPTIONS } from '../data/gameAppearance';
import { soundService } from '../services/sound';

interface GameAppearanceControlsProps {
  gameId: GameId;
  selectedAppearance: string;
  onSelectAppearance: (appearance: string) => void;
  onReset: () => void;
}

export const GameAppearanceControls: React.FC<GameAppearanceControlsProps> = ({
  gameId,
  selectedAppearance,
  onSelectAppearance,
  onReset
}) => {
  const options = GAME_APPEARANCE_OPTIONS[gameId];

  return (
    <section
      aria-label={`${gameId} appearance`}
      className="mb-4 rounded-xl border-2 border-[var(--appearance-border)] bg-[var(--surface)]/95 p-3 shadow-[2px_2px_0px_var(--shadow-color)]"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide">
          <SwatchBook className="h-4 w-4 text-[var(--appearance-accent)]" />
          <span>Game Appearance</span>
        </div>
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onReset();
          }}
          className="retro-btn flex items-center gap-1 rounded px-2 py-1 text-[11px]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset to Default
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map(option => (
          <button
            key={option.id}
            type="button"
            aria-pressed={selectedAppearance === option.id}
            title={option.description}
            onClick={() => {
              soundService.playClick();
              onSelectAppearance(option.id);
            }}
            className={`rounded-lg border-2 px-3 py-1.5 text-xs font-bold transition-colors ${
              selectedAppearance === option.id
                ? 'border-[var(--appearance-border)] bg-[var(--appearance-accent)] text-white shadow-[2px_2px_0px_var(--appearance-glow)]'
                : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--appearance-accent)]'
            }`}
          >
            <span
              aria-hidden="true"
              data-appearance-preview={`${gameId}-${option.id}`}
              className="mb-1.5 block h-8 w-14 rounded-md border-2 border-white/80 shadow-inner"
            />
            <span>{option.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
};
