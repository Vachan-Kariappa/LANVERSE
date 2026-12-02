import React, { useState, useEffect } from 'react';
import { Palette, RotateCcw, Check, X, Sparkles, Layers } from 'lucide-react';
import { GameId } from '../../types/game';
import {
  appearanceService,
  GAME_STYLE_CATALOG,
  DEFAULT_APPEARANCES,
  AllGameAppearances
} from '../../services/appearance';
import { soundService } from '../../services/sound';
import { GameIcon } from '../brand/GameIcons';
import { GAMES_CATALOG } from '../../data/games';

interface GameAppearanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: GameId;
}

export const GameAppearanceModal: React.FC<GameAppearanceModalProps> = ({
  isOpen,
  onClose,
  gameId
}) => {
  const [preferences, setPreferences] = useState<any>(() => appearanceService.getAppearance(gameId));
  const catalog = GAME_STYLE_CATALOG[gameId];
  const gameInfo = GAMES_CATALOG.find(g => g.id === gameId);
  const [activeTab, setActiveTab] = useState<string>(catalog?.categories[0]?.id || '');

  useEffect(() => {
    if (isOpen) {
      setPreferences(appearanceService.getAppearance(gameId));
      if (catalog && catalog.categories[0]) {
        setActiveTab(catalog.categories[0].id);
      }
    }
  }, [isOpen, gameId]);

  if (!isOpen || !catalog || catalog.categories.length === 0) return null;

  const handleSelectOption = (categoryId: string, optionId: string) => {
    soundService.playClick();
    const updated = { ...preferences, [categoryId]: optionId };
    setPreferences(updated);
    appearanceService.setAppearance(gameId as any, updated);
  };

  const handleReset = () => {
    soundService.playClick();
    const defaults = appearanceService.resetAppearance(gameId as any);
    setPreferences(defaults);
  };

  const currentCategory = catalog.categories.find(c => c.id === activeTab) || catalog.categories[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="retro-box-lg w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl bg-[var(--surface)] text-[var(--text-primary)] shadow-2xl overflow-hidden border-2 border-[var(--border)]">
        {/* Header */}
        <div className="p-4 md:p-5 border-b-2 border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[var(--surface)] border-2 border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)]">
              <GameIcon gameId={gameId} size={36} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold bg-[var(--accent-primary)] text-white shadow-xs">
                  {gameInfo?.name || gameId.toUpperCase()}
                </span>
                <span className="text-[10px] font-mono text-[var(--text-secondary)] font-bold">
                  Client-side Cosmetic
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-bold font-arcade tracking-wide mt-0.5 text-[var(--text-primary)]">
                Appearance & Customization
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg border-2 border-[var(--border)] hover:bg-[var(--surface)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 p-2 bg-[var(--surface-card)] border-b border-[var(--border-subtle)] overflow-x-auto">
          {catalog.categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                soundService.playClick();
                setActiveTab(cat.id);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeTab === cat.id
                  ? 'bg-[var(--accent-primary)] text-white shadow-[2px_2px_0px_var(--shadow-color)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Options Body */}
        <div className="p-4 md:p-6 overflow-y-auto space-y-4 flex-1">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Choose {currentCategory.label}
            </h3>
            <span className="text-[11px] font-mono text-[var(--accent-primary)] font-bold">
              Currently: {currentCategory.options.find(o => o.id === preferences[currentCategory.id])?.name || 'Default'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentCategory.options.map(opt => {
              const isSelected = preferences[currentCategory.id] === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectOption(currentCategory.id, opt.id)}
                  className={`p-3.5 rounded-xl border-2 text-left transition-all relative flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[var(--bg-secondary)] border-[var(--accent-primary)] shadow-[3px_3px_0px_var(--accent-primary)] scale-[1.01]'
                      : 'bg-[var(--surface-card)] border-[var(--border)] hover:bg-[var(--bg-secondary)] shadow-[1px_1px_0px_var(--shadow-color)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-sm text-[var(--text-primary)]">
                        {opt.name}
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-[var(--accent-primary)] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-3">
                      {opt.description}
                    </p>
                  </div>

                  {opt.colors && opt.colors.length > 0 && (
                    <div className="flex items-center gap-1.5 mt-auto pt-2 border-t border-[var(--border-subtle)]">
                      <span className="text-[10px] font-mono text-[var(--text-secondary)] mr-1">Palette:</span>
                      {opt.colors.map((c, idx) => (
                        <span
                          key={idx}
                          className="w-4 h-4 rounded-full border border-black/40 shadow-xs inline-block shrink-0"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Info note */}
          <div className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] font-mono flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
            <span>
              Theme changes take effect instantly and stay saved even after restarting LANVERSE.
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t-2 border-[var(--border)] bg-[var(--surface)] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="retro-btn text-xs px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-mono font-bold"
            title="Reset to default appearance for this game"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Default</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="retro-btn-primary text-xs px-6 py-2.5 rounded-lg font-mono font-bold"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
