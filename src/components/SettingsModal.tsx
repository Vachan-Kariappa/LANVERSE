import React from 'react';
import { Volume2, VolumeX, Moon, Sun, Sparkles, Flame, Check, Palette, User, Volume1 } from 'lucide-react';
import { AnimalAvatar, ThemeMode } from '../types/game';
import { ALL_ANIMAL_AVATARS, AnimalAvatarBadge } from './brand/AnimalAvatars';
import { soundService } from '../services/sound';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  playerName: string;
  onUpdatePlayerName: (name: string) => void;
  avatar: AnimalAvatar;
  onUpdateAvatar: (avatar: AnimalAvatar) => void;
}

const THEME_OPTIONS: { id: ThemeMode; name: string; desc: string; icon: any; colors: string[] }[] = [
  {
    id: 'light',
    name: 'Light',
    desc: 'Warm cream, charcoal text, muted coral & sage',
    icon: Sun,
    colors: ['#F5F0E6', '#FFFDF7', '#D98270', '#A8B89A']
  },
  {
    id: 'dark',
    name: 'Dark',
    desc: 'Deep warm charcoal surfaces & soft contrast',
    icon: Moon,
    colors: ['#171615', '#2A2724', '#E28B7A', '#9BB08E']
  },
  {
    id: 'fruity',
    name: 'Fruity',
    desc: 'Peach, banana gold, strawberry & mint',
    icon: Sparkles,
    colors: ['#FFF4E6', '#FF6B6B', '#4ECDC4', '#FFD166']
  },
  {
    id: 'neon',
    name: 'Neon',
    desc: 'Synthwave arcade, electric cyan & magenta',
    icon: Flame,
    colors: ['#0D0A1A', '#201A3D', '#FF2A85', '#00E5FF']
  }
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  onSelectTheme,
  soundEnabled,
  onToggleSound,
  playerName,
  onUpdatePlayerName,
  avatar,
  onUpdateAvatar
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="retro-box-lg w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl p-5 md:p-6 bg-[var(--surface)] text-[var(--text-primary)] space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border)]">
          <div>
            <h2 className="text-xl font-bold tracking-tight font-arcade">App Settings & Customization</h2>
            <p className="text-xs text-[var(--text-secondary)] font-mono">
              Preferences persist locally on your computer
            </p>
          </div>
          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="p-1 rounded-lg border-2 border-[var(--border)] hover:bg-[var(--bg-secondary)]"
          >
            ✕
          </button>
        </div>

        {/* Section 1: Themes (4 options) */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[var(--accent-primary)]" />
            <h3 className="font-bold text-xs font-mono uppercase tracking-wider">
              Application Theme (4 Options)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {THEME_OPTIONS.map(opt => {
              const Icon = opt.icon;
              const isSelected = currentTheme === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onSelectTheme(opt.id);
                  }}
                  className={`p-3.5 rounded-xl border-2 text-left transition-all relative ${
                    isSelected
                      ? 'bg-[var(--bg-secondary)] border-[var(--accent-primary)] shadow-[3px_3px_0px_var(--accent-primary)] scale-[1.02]'
                      : 'bg-[var(--surface-card)] border-[var(--border)] hover:bg-[var(--bg-secondary)] shadow-[1px_1px_0px_var(--shadow-color)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-[var(--accent-primary)]" />
                      <span className="font-bold text-sm">{opt.name}</span>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-[var(--accent-primary)] text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mb-2.5 leading-snug">
                    {opt.desc}
                  </p>
                  {/* Swatches */}
                  <div className="flex items-center gap-1.5">
                    {opt.colors.map((c, i) => (
                      <span
                        key={i}
                        className="w-5 h-5 rounded-md border border-black/30 shadow-sm"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Player Identity Profile */}
        <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[var(--accent-primary)]" />
            <h3 className="font-bold text-xs font-mono uppercase tracking-wider">
              Default Player Profile
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[var(--bg-secondary)] p-3.5 rounded-xl border-2 border-[var(--border)]">
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={playerName}
                onChange={e => onUpdatePlayerName(e.target.value)}
                maxLength={20}
                className="w-full px-3 py-1.5 text-sm rounded-lg bg-[var(--surface)] border border-[var(--border)] font-bold focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Preferred Animal Avatar
              </label>
              <div className="flex items-center gap-1.5">
                {ALL_ANIMAL_AVATARS.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onUpdateAvatar(item.id);
                    }}
                    className={`p-1 rounded-full transition-transform ${
                      avatar === item.id
                        ? 'scale-110 ring-3 ring-[var(--accent-primary)]'
                        : 'opacity-70 hover:opacity-100 hover:scale-105'
                    }`}
                    title={item.name}
                  >
                    <AnimalAvatarBadge avatar={item.id} size={32} showBorder={false} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Sound & Audio */}
        <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[var(--accent-primary)]" />
              <div>
                <h3 className="font-bold text-xs font-mono uppercase tracking-wider">
                  8-Bit Retro Sound Effects
                </h3>
                <p className="text-[11px] text-[var(--text-secondary)] font-mono">
                  Synthesizer audio for piece moves, turns, wins, and clicks
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => soundService.playTurn()}
                disabled={!soundEnabled}
                className="retro-btn text-xs px-2.5 py-1.5 rounded flex items-center gap-1 disabled:opacity-40"
              >
                <Volume1 className="w-3.5 h-3.5" />
                <span>Test</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleSound();
                  soundService.playClick();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono border-2 border-[var(--border)] transition-all ${
                  soundEnabled
                    ? 'bg-emerald-500 text-white shadow-[1px_1px_0px_var(--shadow-color)]'
                    : 'bg-zinc-300 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {soundEnabled ? 'Enabled' : 'Muted'}
              </button>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-end">
          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="retro-btn-primary text-xs px-6 py-2 rounded-lg"
          >
            Save & Done
          </button>
        </div>

      </div>
    </div>
  );
};
