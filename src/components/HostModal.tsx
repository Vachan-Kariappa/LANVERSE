import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Server, Radio, ShieldCheck, ChevronRight } from 'lucide-react';
import { AnimalAvatar, ChessTimeControl, GameId, WumpusDifficulty, WumpusMode } from '../types/game';
import { GAMES_CATALOG } from '../data/games';
import { ALL_ANIMAL_AVATARS, AnimalAvatarBadge } from './brand/AnimalAvatars';
import { GameIcon } from './brand/GameIcons';
import { soundService } from '../services/sound';

interface HostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartHost: (
    playerName: string,
    avatar: AnimalAvatar,
    gameId: GameId,
    chessTime: ChessTimeControl,
    wumpusMode: WumpusMode,
    wumpusDifficulty: WumpusDifficulty
  ) => void;
  initialGameId?: GameId;
  initialWumpusMode?: WumpusMode;
  initialWumpusDifficulty?: WumpusDifficulty;
  defaultPlayerName: string;
  defaultAvatar: AnimalAvatar;
}

export const HostModal: React.FC<HostModalProps> = ({
  isOpen,
  onClose,
  onStartHost,
  initialGameId = 'chess',
  initialWumpusMode = 'cooperative',
  initialWumpusDifficulty = 'normal',
  defaultPlayerName,
  defaultAvatar
}) => {
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [avatar, setAvatar] = useState<AnimalAvatar>(defaultAvatar);
  const [selectedGame, setSelectedGame] = useState<GameId>(initialGameId);
  const [chessTime, setChessTime] = useState<ChessTimeControl>('10min');
  const [wumpusMode, setWumpusMode] = useState<WumpusMode>(initialWumpusMode);
  const [wumpusDifficulty, setWumpusDifficulty] = useState<WumpusDifficulty>(initialWumpusDifficulty);
  const [networkIps, setNetworkIps] = useState<{ address: string; isPrimary: boolean; name: string }[]>([]);
  const [serverPort, setServerPort] = useState<number>(3000);
  const [copiedIp, setCopiedIp] = useState(false);
  const [isLoadingNetwork, setIsLoadingNetwork] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setPlayerName(defaultPlayerName);
      setAvatar(defaultAvatar);
      setSelectedGame(initialGameId);
      setWumpusMode(initialWumpusMode);
      setWumpusDifficulty(initialWumpusDifficulty);

      // Fetch real local network info from server API
      setIsLoadingNetwork(true);
      fetch('/api/network-info')
        .then(res => res.json())
        .then(data => {
          if (data && data.interfaces) {
            setNetworkIps(data.interfaces);
            setServerPort(data.port || 3000);
          }
        })
        .catch(() => {
          // Fallback to client location hostname
          setNetworkIps([
            { address: window.location.hostname || '127.0.0.1', isPrimary: true, name: 'Localhost' }
          ]);
        })
        .finally(() => {
          setIsLoadingNetwork(false);
        });
    }
  }, [isOpen, defaultPlayerName, defaultAvatar, initialGameId, initialWumpusMode, initialWumpusDifficulty]);

  if (!isOpen) return null;

  const primaryIp = networkIps.find(i => i.isPrimary)?.address || networkIps[0]?.address || '127.0.0.1';

  const handleCopyAddress = () => {
    soundService.playClick();
    navigator.clipboard.writeText(`${primaryIp}:${serverPort}`);
    setCopiedIp(true);
    setTimeout(() => setCopiedIp(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundService.playClick();
    const finalName = playerName.trim() || 'Host Player';
    onStartHost(finalName, avatar, selectedGame, chessTime, wumpusMode, wumpusDifficulty);
  };

  const selectedGameDetails = GAMES_CATALOG.find(g => g.id === selectedGame) || GAMES_CATALOG[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="retro-box-lg w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl p-5 md:p-6 bg-[var(--surface)] text-[var(--text-primary)]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[var(--accent-primary)] text-white border border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)]">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight">Host Local Game Server</h2>
              <p className="text-xs text-[var(--text-secondary)] font-mono">
                Start your room and invite friends on the same Wi-Fi or LAN
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="p-1 rounded-lg border-2 border-[var(--border)] hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* LAN IP & Port Details Banner */}
          <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)] border-2 border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider font-mono flex items-center gap-1.5 text-[var(--accent-primary)]">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                Detected Host Address
              </span>
              <span className="text-[11px] font-mono bg-[var(--surface)] px-2 py-0.5 rounded border border-[var(--border)]">
                Port: <strong>{serverPort}</strong>
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 bg-[var(--surface)] p-2.5 rounded-md border border-[var(--border)]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-mono text-sm font-bold tracking-wider">
                  {isLoadingNetwork ? 'Scanning interfaces...' : primaryIp}
                </span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 px-1.5 py-0.5 rounded font-mono font-medium">
                  Primary LAN
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="retro-btn text-xs px-2.5 py-1 rounded flex items-center gap-1"
                title="Copy host IP address and port"
              >
                {copiedIp ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedIp ? 'Copied' : 'Copy IP'}</span>
              </button>
            </div>

            {networkIps.length > 1 && (
              <p className="text-[11px] text-[var(--text-secondary)] font-mono">
                Other interfaces: {networkIps.filter(i => !i.isPrimary).map(i => `${i.name}: ${i.address}`).join(' | ')}
              </p>
            )}
          </div>

          {/* Profile Name & Avatar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold font-mono uppercase mb-1.5 text-[var(--text-primary)]">
                Host Display Name
              </label>
              <input
                type="text"
                value={playerName}
                onChange={e => setPlayerName(e.target.value)}
                maxLength={20}
                placeholder="Enter host name..."
                required
                className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--surface)] border-2 border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold font-mono uppercase mb-1.5 text-[var(--text-primary)]">
                Your Animal Avatar
              </label>
              <div className="flex items-center gap-1.5">
                {ALL_ANIMAL_AVATARS.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setAvatar(item.id);
                    }}
                    className={`p-1 rounded-full transition-transform ${
                      avatar === item.id
                        ? 'scale-110 ring-3 ring-[var(--accent-primary)]'
                        : 'opacity-70 hover:opacity-100 hover:scale-105'
                    }`}
                    title={item.name}
                  >
                    <AnimalAvatarBadge avatar={item.id} size={34} showBorder={false} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Game Selection */}
          <div>
            <label className="block text-xs font-bold font-mono uppercase mb-1.5 text-[var(--text-primary)]">
              Choose Game to Launch
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-2">
              {GAMES_CATALOG.map(game => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSelectedGame(game.id);
                  }}
                  className={`p-2 rounded-lg text-left border-2 transition-all flex flex-col items-center sm:items-start justify-between gap-1.5 ${
                    selectedGame === game.id
                      ? 'bg-[var(--accent-primary)] text-white border-[var(--border)] shadow-[3px_3px_0px_var(--shadow-color)] scale-[1.02]'
                      : 'bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border)] hover:bg-[var(--bg-secondary)] shadow-[1px_1px_0px_var(--shadow-color)]'
                  }`}
                >
                  <div className="flex items-center gap-2 w-full">
                    <div className="p-0.5 rounded bg-[var(--surface)] border border-black/20 shrink-0">
                      <GameIcon gameId={game.id} size={28} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs truncate leading-tight">{game.name}</div>
                      <div className={`text-[10px] font-mono leading-none mt-0.5 ${selectedGame === game.id ? 'text-white/80' : 'text-[var(--text-secondary)]'}`}>
                        {game.minPlayers === game.maxPlayers ? `${game.minPlayers}P` : `${game.minPlayers}-${game.maxPlayers}P`}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chess Special Options (Section 10: 5 Time Controls) */}
          {selectedGame === 'chess' && (
            <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)] border-2 border-[var(--border)] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono uppercase text-[var(--text-primary)]">
                  Chess Time Control Mode
                </span>
                <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                  Per player clock
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: '3min', label: 'Blitz — 3 min', desc: 'Fast tactical game' },
                  { id: '10min', label: 'Rapid — 10 min', desc: 'Tournament standard' },
                  { id: '15min', label: 'Rapid — 15 min', desc: 'Thoughtful pace' },
                  { id: '25min', label: 'Rapid — 25 min', desc: 'Deep strategic clash' },
                  { id: 'classic', label: 'Classic — No Timer', desc: 'Relaxed casual match' }
                ].map(tc => (
                  <button
                    key={tc.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setChessTime(tc.id as ChessTimeControl);
                    }}
                    className={`p-2 rounded border-2 text-left text-xs transition-all ${
                      chessTime === tc.id
                        ? 'bg-[var(--surface)] border-[var(--accent-primary)] font-bold shadow-[2px_2px_0px_var(--accent-primary)]'
                        : 'bg-[var(--surface)]/70 border-[var(--border-subtle)] hover:border-[var(--border)]'
                    }`}
                  >
                    <div className="font-mono">{tc.label}</div>
                    <div className="text-[10px] text-[var(--text-secondary)] truncate">{tc.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedGame === 'wumpus' && (
            <div className="space-y-3 rounded-lg border-2 border-[var(--border)] bg-[var(--bg-secondary)] p-3.5">
              <div>
                <span className="mb-2 block text-xs font-mono font-bold uppercase">Expedition Mode</span>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ['cooperative', 'Co-op Expedition'],
                    ['competitive', 'Treasure Rivalry']
                  ] as const).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setWumpusMode(mode)}
                      aria-pressed={wumpusMode === mode}
                      className={`rounded border-2 p-2 text-xs font-bold ${
                        wumpusMode === mode
                          ? 'border-[var(--accent-primary)] bg-[var(--surface)] shadow-[2px_2px_0px_var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block text-xs font-mono font-bold uppercase">
                Dungeon difficulty
                <select
                  value={wumpusDifficulty}
                  onChange={event => setWumpusDifficulty(event.target.value as WumpusDifficulty)}
                  className="mt-1 block w-full rounded-lg border-2 border-[var(--border)] bg-[var(--surface)] p-2 text-sm font-medium normal-case"
                >
                  <option value="beginner">Beginner · 4×4</option>
                  <option value="normal">Normal · 5×5</option>
                  <option value="expert">Expert · 6×6</option>
                </select>
              </label>
            </div>
          )}

          {/* Summary / Rules highlight */}
          <div className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex items-center gap-3">
            <div className="p-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] shrink-0">
              <GameIcon gameId={selectedGameDetails.id} size={36} />
            </div>
            <div>
              <span className="font-bold text-[var(--text-primary)] block">{selectedGameDetails.name}:</span>
              <span>{selectedGameDetails.description}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onClose();
              }}
              className="retro-btn text-xs px-4 py-2.5 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="retro-btn-primary text-xs px-6 py-2.5 rounded-lg flex items-center gap-1.5"
            >
              <span>Start Hosting & Enter Lobby</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
