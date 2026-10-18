import React from 'react';
import { Volume2, VolumeX, Moon, Sun, Sparkles, Flame, Wifi, WifiOff } from 'lucide-react';
import { ThemeMode } from '../types/game';
import { MascotCat } from './brand/MascotCat';
import { soundService } from '../services/sound';

interface NavbarProps {
  currentTab: 'home' | 'library' | 'lobby' | 'game' | 'settings' | 'about';
  onSelectTab: (tab: 'home' | 'library' | 'lobby' | 'game' | 'settings' | 'about') => void;
  currentTheme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isConnected: boolean;
  activeRoomCode?: string | null;
  onOpenHostModal: () => void;
  onOpenJoinModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  currentTheme,
  onSelectTheme,
  soundEnabled,
  onToggleSound,
  isConnected,
  activeRoomCode,
  onOpenHostModal,
  onOpenJoinModal
}) => {
  const nextTheme = (): ThemeMode => {
    const list: ThemeMode[] = ['light', 'dark', 'fruity', 'neon'];
    const idx = list.indexOf(currentTheme);
    return list[(idx + 1) % list.length];
  };

  const getThemeIcon = () => {
    switch (currentTheme) {
      case 'dark':
        return <Moon className="w-4 h-4 text-amber-300" />;
      case 'fruity':
        return <Sparkles className="w-4 h-4 text-rose-500" />;
      case 'neon':
        return <Flame className="w-4 h-4 text-fuchsia-400" />;
      case 'light':
      default:
        return <Sun className="w-4 h-4 text-amber-500" />;
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[var(--surface)] border-b-2 border-[var(--border)] shadow-[0px_2px_0px_var(--shadow-color)] px-4 py-2.5 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 md:gap-8">
        
        {/* Zone 1: Brand Wordmark & Mascot */}
        <button
          onClick={() => {
            soundService.playClick();
            onSelectTab('home');
          }}
          className="flex items-center gap-2.5 text-left group shrink-0 focus:outline-none"
        >
          <div className="p-0.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)] group-hover:scale-105 transition-transform">
            <MascotCat size={32} />
          </div>
          <div className="flex flex-col">
            <span className="font-arcade text-lg tracking-wider text-[var(--text-primary)] leading-none group-hover:text-[var(--accent-primary)] transition-colors">
              LANVERSE
            </span>
            <span className="text-[10px] font-mono tracking-tight text-[var(--text-secondary)] uppercase">
              Local Multiplayer Gaming
            </span>
          </div>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
          <button
            onClick={() => {
              soundService.playClick();
              onSelectTab('home');
            }}
            className={`px-3 py-1.5 rounded border transition-all whitespace-nowrap shrink-0 ${
              currentTab === 'home'
                ? 'bg-[var(--accent-primary)] text-white border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)]'
                : 'hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] border-transparent'
            }`}
          >
            Home
          </button>

          <button
            onClick={() => {
              soundService.playClick();
              onSelectTab('library');
            }}
            className={`px-3 py-1.5 rounded border transition-all whitespace-nowrap shrink-0 ${
              currentTab === 'library'
                ? 'bg-[var(--accent-primary)] text-white border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)]'
                : 'hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] border-transparent'
            }`}
          >
            Game Library
          </button>

          {activeRoomCode && (
            <button
              onClick={() => {
                soundService.playClick();
                onSelectTab('lobby');
              }}
              className={`px-3 py-1.5 rounded border transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                currentTab === 'lobby' || currentTab === 'game'
                  ? 'bg-[var(--accent-tertiary)] text-white border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)] font-bold'
                  : 'bg-[var(--badge-bg)] text-[var(--text-primary)] border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Room: <span className="font-mono">{activeRoomCode}</span>
            </button>
          )}

          <button
            onClick={() => {
              soundService.playClick();
              onSelectTab('settings');
            }}
            className={`px-3 py-1.5 rounded border transition-all whitespace-nowrap shrink-0 ${
              currentTab === 'settings'
                ? 'bg-[var(--accent-primary)] text-white border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)]'
                : 'hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] border-transparent'
            }`}
          >
            Settings
          </button>

          <button
            onClick={() => {
              soundService.playClick();
              onSelectTab('about');
            }}
            className={`px-3 py-1.5 rounded border transition-all whitespace-nowrap shrink-0 ${
              currentTab === 'about'
                ? 'bg-[var(--accent-primary)] text-white border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)]'
                : 'hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] border-transparent'
            }`}
          >
            About & Credits
          </button>
        </nav>

        {/* Zone 3: Quick Action & System Toggles */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Connection Status Indicator */}
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono border border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)] ${
              isConnected
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
            }`}
            title={isConnected ? 'Connected to local LAN' : 'Offline / Standalone mode'}
          >
            {isConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isConnected ? 'LAN Ready' : 'Standby'}</span>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={() => {
              onToggleSound();
              soundService.playClick();
            }}
            className="p-1.5 rounded border-2 border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] shadow-[1px_1px_0px_var(--shadow-color)] active:translate-y-0.5"
            title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-label="Toggle Sound"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          {/* Quick Theme Switcher */}
          <button
            onClick={() => {
              soundService.playClick();
              onSelectTheme(nextTheme());
            }}
            className="flex items-center gap-1 px-2 py-1.5 rounded border-2 border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] shadow-[1px_1px_0px_var(--shadow-color)] text-xs font-mono capitalize active:translate-y-0.5"
            title={`Current theme: ${currentTheme}. Click to cycle.`}
            aria-label="Cycle theme"
          >
            {getThemeIcon()}
            <span className="hidden lg:inline">{currentTheme}</span>
          </button>

          {/* Quick Action Button */}
          {!activeRoomCode && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  soundService.playClick();
                  onOpenJoinModal();
                }}
                className="retro-btn text-xs px-2.5 py-1.5 rounded whitespace-nowrap hidden sm:inline-block"
              >
                Join
              </button>
              <button
                onClick={() => {
                  soundService.playClick();
                  onOpenHostModal();
                }}
                className="retro-btn-primary text-xs px-3 py-1.5 rounded whitespace-nowrap"
              >
                Host Game
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
