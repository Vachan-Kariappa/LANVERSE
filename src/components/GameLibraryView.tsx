import React, { useState } from 'react';
import { Search, Users, Clock, Play, BookOpen, Layers, Compass, Skull, Sparkles, X } from 'lucide-react';
import { GameId, WumpusDifficulty, WumpusMode } from '../types/game';
import { GAMES_CATALOG } from '../data/games';
import { soundService } from '../services/sound';

import { GameIcon } from './brand/GameIcons';

interface GameLibraryViewProps {
  onHostGame: (gameId: GameId, wumpusMode?: WumpusMode, wumpusDifficulty?: WumpusDifficulty) => void;
  onSoloWumpus: (difficulty: WumpusDifficulty) => void;
  onJoinClick: () => void;
}

export const GameLibraryView: React.FC<GameLibraryViewProps> = ({
  onHostGame,
  onSoloWumpus,
  onJoinClick
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewGameId, setPreviewGameId] = useState<GameId | null>(null);
  const [showWumpusExpeditions, setShowWumpusExpeditions] = useState(false);
  const [wumpusDifficulty, setWumpusDifficulty] = useState<WumpusDifficulty>('normal');

  const categories = ['All', 'Strategy', 'Casual', 'Party', 'Classic'];

  const filteredGames = GAMES_CATALOG.filter(game => {
    const matchesCat = selectedCategory === 'All' || game.category === selectedCategory;
    const matchesSearch =
      game.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const previewGame = GAMES_CATALOG.find(g => g.id === previewGameId);

  const launchGame = (gameId: GameId) => {
    soundService.playClick();
    if (gameId === 'wumpus') {
      setShowWumpusExpeditions(true);
      return;
    }
    onHostGame(gameId);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6 animate-fadeIn">
      
      {/* Library Banner */}
      <div className="retro-box-lg rounded-2xl p-6 bg-[var(--surface)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase font-bold text-[var(--accent-primary)] tracking-wider">
            Game Vault
          </span>
          <h1 className="font-arcade text-2xl md:text-3xl tracking-wide text-[var(--text-primary)]">
            LANVERSE Game Library
          </h1>
          <p className="text-xs md:text-sm text-[var(--text-secondary)] font-mono mt-1">
            Browse all {GAMES_CATALOG.length} local multiplayer games built for low-latency network play.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              soundService.playClick();
              onJoinClick();
            }}
            className="retro-btn text-xs px-4 py-2.5 rounded-lg"
          >
            Join with Code
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Categories segmented buttons */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)] overflow-x-auto max-w-full">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => {
                soundService.playClick();
                setSelectedCategory(cat);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[var(--accent-primary)] text-white shadow-[1px_1px_0px_var(--shadow-color)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search games..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-[var(--surface)] border-2 border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] font-medium"
          />
        </div>
      </div>

      {/* 9 Game Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGames.map(game => (
          <div
            key={game.id}
            className="retro-box rounded-xl p-5 bg-[var(--surface)] flex flex-col justify-between hover:-translate-y-1 transition-all group"
          >
            <div>
              {/* Card Header with Icon & Meta */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="p-1 rounded-xl bg-[var(--bg-secondary)] border-2 border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)] group-hover:scale-105 transition-transform">
                  <GameIcon gameId={game.id} size={54} />
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-bold text-white uppercase border border-black shadow-xs"
                    style={{ backgroundColor: game.badgeColor }}
                  >
                    {game.category}
                  </span>

                  <div className="flex items-center gap-2.5 text-[11px] font-mono text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1 font-semibold">
                      <Users className="w-3.5 h-3.5" />
                      {game.minPlayers === game.maxPlayers ? `${game.minPlayers}P` : `${game.minPlayers}-${game.maxPlayers}P`}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {game.estimatedTime}
                    </span>
                  </div>
                </div>
              </div>

              {/* Title & Description */}
              <h3 className="font-arcade text-lg tracking-wide text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                {game.name}
              </h3>
              <p className="text-xs font-mono font-semibold text-[var(--accent-primary)] mb-2">
                {game.subtitle}
              </p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {game.description}
              </p>
            </div>

            {/* Actions: Rules preview & Host game */}
            <div className="flex items-center gap-2 pt-4 mt-4 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setPreviewGameId(game.id);
                }}
                className="retro-btn text-xs px-3 py-2 rounded-lg flex-1 flex items-center justify-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Rules</span>
              </button>

              <button
                type="button"
                onClick={() => launchGame(game.id)}
                className="retro-btn-primary text-xs px-4 py-2 rounded-lg flex-1 flex items-center justify-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{game.id === 'wumpus' ? 'Choose Expedition' : 'Host Game'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Rules Preview Modal */}
      {previewGame && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="retro-box-lg rounded-xl p-5 md:p-6 bg-[var(--surface)] max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border)]">
              <div className="flex items-center gap-3">
                <div className="p-1 rounded-xl bg-[var(--bg-secondary)] border-2 border-[var(--border)]">
                  <GameIcon gameId={previewGame.id} size={48} />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-[var(--accent-primary)] font-bold">
                    Rulebook & Mechanics
                  </span>
                  <h3 className="font-arcade text-xl tracking-wide">{previewGame.name}</h3>
                </div>
              </div>
              <button
                onClick={() => setPreviewGameId(null)}
                className="p-1 rounded-lg border-2 border-[var(--border)] hover:bg-[var(--bg-secondary)]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-[var(--text-secondary)]">{previewGame.description}</p>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] space-y-1.5">
                <span className="font-bold font-mono text-[var(--text-primary)] block">
                  Core Gameplay Rules:
                </span>
                <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                  {previewGame.rules.map((rule, idx) => (
                    <li key={idx}>{rule}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                onClick={() => setPreviewGameId(null)}
                className="retro-btn text-xs px-4 py-2 rounded"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setPreviewGameId(null);
                  launchGame(previewGame.id);
                }}
                className="retro-btn-primary text-xs px-5 py-2 rounded flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{previewGame.id === 'wumpus' ? 'Choose Expedition' : `Host ${previewGame.name}`}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showWumpusExpeditions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="wumpus-expedition-title"
            className="retro-box-lg w-full max-w-xl space-y-5 rounded-xl bg-[var(--surface)] p-5 text-[var(--text-primary)] md:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b-2 border-[var(--border)] pb-3">
              <div>
                <span className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[var(--accent-primary)]">
                  <Compass className="h-4 w-4" />
                  Wumpus Protocol
                </span>
                <h2 id="wumpus-expedition-title" className="mt-1 font-arcade text-xl">Choose Expedition</h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Solo play runs locally and does not connect to a room or server.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close expedition selection"
                onClick={() => setShowWumpusExpeditions(false)}
                className="rounded-lg border-2 border-[var(--border)] p-1 hover:bg-[var(--bg-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <label className="block text-xs font-mono font-bold uppercase">
              Dungeon difficulty
              <select
                value={wumpusDifficulty}
                onChange={event => setWumpusDifficulty(event.target.value as WumpusDifficulty)}
                className="mt-1 block w-full rounded-lg border-2 border-[var(--border)] bg-[var(--bg-secondary)] p-2 text-sm font-medium normal-case"
              >
                <option value="beginner">Beginner · 4×4 · 2 arrows</option>
                <option value="normal">Normal · 5×5 · 1 arrow</option>
                <option value="expert">Expert · 6×6 · 1 arrow</option>
              </select>
            </label>

            <div className="grid gap-3">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowWumpusExpeditions(false);
                  onSoloWumpus(wumpusDifficulty);
                }}
                className="retro-btn-primary flex items-center gap-3 rounded-lg p-4 text-left"
              >
                <Compass className="h-6 w-6 shrink-0" />
                <span>
                  <strong className="block text-sm">Solo Expedition</strong>
                  <span className="text-xs font-normal text-white/90">Start offline right away. No Wi-Fi or room required.</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowWumpusExpeditions(false);
                  onHostGame('wumpus', 'cooperative', wumpusDifficulty);
                }}
                className="retro-btn flex items-center gap-3 rounded-lg p-4 text-left"
              >
                <Users className="h-6 w-6 shrink-0 text-[var(--accent-primary)]" />
                <span>
                  <strong className="block text-sm">Co-op Expedition</strong>
                  <span className="text-xs font-normal text-[var(--text-secondary)]">Create a LAN room and explore together.</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowWumpusExpeditions(false);
                  onHostGame('wumpus', 'competitive', wumpusDifficulty);
                }}
                className="retro-btn flex items-center gap-3 rounded-lg p-4 text-left"
              >
                <Skull className="h-6 w-6 shrink-0 text-[var(--accent-primary)]" />
                <span>
                  <strong className="block text-sm">Treasure Rivalry</strong>
                  <span className="text-xs font-normal text-[var(--text-secondary)]">Create a LAN room and compete for the treasure.</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
