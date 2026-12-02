import React, { useState, useEffect } from 'react';
import { X, Wifi, AlertCircle, Loader2, ChevronRight, HelpCircle } from 'lucide-react';
import { AnimalAvatar } from '../types/game';
import { ALL_ANIMAL_AVATARS, AnimalAvatarBadge } from './brand/AnimalAvatars';
import { soundService } from '../services/sound';

interface JoinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnectAndJoin: (host: string, port: number, roomCode: string, playerName: string, avatar: AnimalAvatar) => Promise<void>;
  defaultPlayerName: string;
  defaultAvatar: AnimalAvatar;
  initialRoomCode?: string;
  initialHost?: string;
}

export const JoinModal: React.FC<JoinModalProps> = ({
  isOpen,
  onClose,
  onConnectAndJoin,
  defaultPlayerName,
  defaultAvatar,
  initialRoomCode = '',
  initialHost = ''
}) => {
  const defaultPort = typeof window !== 'undefined' && window.location.port ? parseInt(window.location.port, 10) : 3000;
  const [hostAddress, setHostAddress] = useState(initialHost || (typeof window !== 'undefined' ? window.location.hostname : 'localhost'));
  const [port, setPort] = useState<number>(defaultPort);
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [avatar, setAvatar] = useState<AnimalAvatar>(defaultAvatar);
  const [isConnecting, setIsConnecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPlayerName(defaultPlayerName);
      setAvatar(defaultAvatar);
      setRoomCode(initialRoomCode);
      if (initialHost) {
        setHostAddress(initialHost);
      } else if (typeof window !== 'undefined') {
        setHostAddress(window.location.hostname || 'localhost');
      }
      if (typeof window !== 'undefined' && window.location.port) {
        setPort(parseInt(window.location.port, 10) || 3000);
      }
      setErrorMessage(null);
      setIsConnecting(false);
    }
  }, [isOpen, defaultPlayerName, defaultAvatar, initialRoomCode, initialHost]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    soundService.playClick();
    setErrorMessage(null);

    const cleanHost = hostAddress.trim();
    const cleanRoomCode = roomCode.trim().toUpperCase();
    const cleanName = playerName.trim() || 'Player';

    if (!cleanHost) {
      setErrorMessage('Please enter the host IP address or hostname.');
      return;
    }
    if (!cleanRoomCode) {
      setErrorMessage('Please enter the 6-character room code provided by the host.');
      return;
    }

    setIsConnecting(true);

    try {
      await onConnectAndJoin(cleanHost, port, cleanRoomCode, cleanName, avatar);
    } catch (err: any) {
      setIsConnecting(false);
      setErrorMessage(err.message || `Unable to reach host at ${cleanHost}:${port}. Check IP and ensure host server is active.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="retro-box-lg w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-xl p-5 md:p-6 bg-[var(--surface)] text-[var(--text-primary)]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[var(--accent-secondary)] text-[var(--border)] border border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)]">
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight">Join a Local Game</h2>
              <p className="text-xs text-[var(--text-secondary)] font-mono">
                Connect directly to a friend hosting on the LAN
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            disabled={isConnecting}
            className="p-1 rounded-lg border-2 border-[var(--border)] hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error notification banner */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-rose-100 border-2 border-rose-500 text-rose-900 text-xs flex items-start gap-2 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <div className="flex-1">
              <div className="font-bold">Connection Failed</div>
              <div className="mt-0.5">{errorMessage}</div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Target Host Address & Port */}
          <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)] border-2 border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider font-mono text-[var(--text-primary)]">
                1. Host Network Address (Required)
              </span>
              <button
                type="button"
                onClick={() => setShowHelp(!showHelp)}
                className="text-[11px] font-mono text-[var(--accent-primary)] hover:underline flex items-center gap-1"
              >
                <HelpCircle className="w-3 h-3" />
                Where to find this?
              </button>
            </div>

            {showHelp && (
              <div className="p-2.5 rounded bg-[var(--surface)] text-[11px] text-[var(--text-secondary)] border border-[var(--border-subtle)] space-y-1">
                <p>• The host's computer displays their LAN IP (e.g. <strong>192.168.1.50</strong>) on their host screen.</p>
                <p>• Both computers must be connected to the same Wi-Fi, Ethernet, or mobile hotspot.</p>
                <p>• If testing on the same computer, use <strong>localhost</strong> or <strong>127.0.0.1</strong>.</p>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-[11px] font-mono text-[var(--text-secondary)] mb-1">
                  Host IPv4 / Address
                </label>
                <input
                  type="text"
                  value={hostAddress}
                  onChange={e => setHostAddress(e.target.value)}
                  placeholder="e.g. 192.168.1.50 or localhost"
                  required
                  disabled={isConnecting}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--surface)] border-2 border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)] font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-[var(--text-secondary)] mb-1">
                  Port
                </label>
                <input
                  type="number"
                  value={port}
                  onChange={e => setPort(parseInt(e.target.value, 10) || 3000)}
                  placeholder="3000"
                  required
                  disabled={isConnecting}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--surface)] border-2 border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)] font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </div>
            </div>
          </div>

          {/* Room Code */}
          <div>
            <label className="block text-xs font-bold font-mono uppercase mb-1.5 text-[var(--text-primary)]">
              2. Room Code (Required)
            </label>
            <input
              type="text"
              value={roomCode}
              onChange={e => setRoomCode(e.target.value.toUpperCase())}
              maxLength={8}
              placeholder="e.g. ABC123"
              required
              disabled={isConnecting}
              className="w-full px-3 py-2.5 text-base rounded-lg bg-[var(--surface)] border-2 border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)] font-mono font-extrabold tracking-widest text-center uppercase focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>

          {/* Profile Name & Avatar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-bold font-mono uppercase mb-1.5 text-[var(--text-primary)]">
                Your Display Name
              </label>
              <input
                type="text"
                value={playerName}
                onChange={e => setPlayerName(e.target.value)}
                maxLength={20}
                placeholder="Enter nickname..."
                required
                disabled={isConnecting}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--surface)] border-2 border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)] font-medium focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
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
                    disabled={isConnecting}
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

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onClose();
              }}
              disabled={isConnecting}
              className="retro-btn text-xs px-4 py-2.5 rounded-lg disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isConnecting}
              className="retro-btn-primary text-xs px-6 py-2.5 rounded-lg flex items-center gap-2 disabled:opacity-50"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Connecting to {hostAddress}...</span>
                </>
              ) : (
                <>
                  <span>Connect & Enter Lobby</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
