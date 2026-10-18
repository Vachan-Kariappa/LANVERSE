import React, { useState } from 'react';
import { Copy, Check, Play, UserCheck, LogOut, Settings2, Users } from 'lucide-react';
import { ChessTimeControl, GameId, RoomState } from '../types/game';
import { GAMES_CATALOG } from '../data/games';
import { AnimalAvatarBadge } from './brand/AnimalAvatars';
import { GameIcon } from './brand/GameIcons';
import { ChatAndReactions } from './ChatAndReactions';
import { soundService } from '../services/sound';

interface LobbyViewProps {
  room: RoomState;
  myPlayerId: string;
  onToggleReady: (ready: boolean) => void;
  onSelectGame: (gameId: GameId, chessTimeControl?: ChessTimeControl) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
  onSendMessage: (text: string) => void;
  onSendReaction: (emoji: string) => void;
  reactions: any[];
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  room,
  myPlayerId,
  onToggleReady,
  onSelectGame,
  onStartGame,
  onLeaveRoom,
  onSendMessage,
  onSendReaction,
  reactions
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [isChangingGame, setIsChangingGame] = useState(false);

  const me = room.players.find(p => p.id === myPlayerId);
  const isHost = me?.isHost || false;
  const currentGame = GAMES_CATALOG.find(g => g.id === room.selectedGame) || GAMES_CATALOG[0];
  const connectedPlayerCount = room.players.filter(player => player.isConnected).length;
  const hostAddressValue = room.hostAddress && room.hostAddress !== 'localhost' && room.hostAddress !== '0.0.0.0'
    ? room.hostAddress
    : 'Address unavailable';
  const hostEndpoint = hostAddressValue === 'Address unavailable' ? 'Address unavailable' : `${hostAddressValue}:${room.hostPort}`;

  const canStart =
    isHost &&
    connectedPlayerCount >= currentGame.minPlayers &&
    connectedPlayerCount <= currentGame.maxPlayers;

  const handleCopyCode = () => {
    soundService.playClick();
    navigator.clipboard.writeText(room.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyAddress = () => {
    if (hostAddressValue === 'Address unavailable') {
      setCopiedAddress(false);
      return;
    }

    soundService.playClick();
    navigator.clipboard.writeText(hostEndpoint);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  const handleCopyInvite = () => {
    soundService.playClick();
    const text = `🎮 Join my LANVERSE game!\nHost Address: ${hostEndpoint}\nRoom Code: ${room.code}\nGame: ${currentGame.name}`;
    navigator.clipboard.writeText(text);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6 animate-fadeIn">
      
      {/* Room Information Bar */}
      <div className="retro-box-lg rounded-xl p-4 md:p-5 bg-[var(--surface)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        
        {/* Left: Room & Host Info */}
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
              Room Access Code
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-mono text-2xl font-extrabold tracking-widest text-[var(--accent-primary)] bg-[var(--bg-secondary)] px-3 py-1 rounded border border-[var(--border)]">
                {room.code}
              </span>
              <button
                onClick={handleCopyCode}
                className="retro-btn text-xs px-2.5 py-2 rounded flex items-center gap-1"
                title="Copy room code"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="h-10 w-px bg-[var(--border-subtle)] hidden sm:block" />

          {/* Host IP & Port */}
          <div className="hidden sm:block">
            <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
              Host Address & Port
            </span>
            <span className="font-mono text-sm font-bold bg-[var(--bg-secondary)] px-2.5 py-1.5 rounded border border-[var(--border)] inline-block mt-0.5">
              {hostEndpoint}
            </span>
          </div>

          <button
            onClick={handleCopyAddress}
            className="retro-btn text-xs px-3 py-2 rounded flex items-center gap-1.5"
            title="Copy host address and port"
          >
            {copiedAddress ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copiedAddress ? 'Address copied' : 'Copy Address'}</span>
          </button>

          <button
            onClick={handleCopyInvite}
            className="retro-btn text-xs px-3 py-2 rounded flex items-center gap-1.5 bg-[var(--badge-bg)] text-[var(--text-primary)]"
            title="Copy complete invite details"
          >
            {copiedInvite ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copiedInvite ? 'Invite copied' : 'Copy Full Invite'}</span>
          </button>
        </div>

        {/* Right: Actions (Leave / Ready / Start) */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          <button
            onClick={() => {
              soundService.playClick();
              onLeaveRoom();
            }}
            className="retro-btn text-xs px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 text-rose-600 dark:text-rose-400"
          >
            <LogOut className="w-4 h-4" />
            <span>Leave</span>
          </button>

          {!isHost && me && (
            <button
              onClick={() => {
                soundService.playClick();
                onToggleReady(!me.isReady);
              }}
              className={`text-xs px-4 py-2.5 rounded-lg border-2 border-[var(--border)] font-bold transition-all flex items-center gap-1.5 ${
                me.isReady
                  ? 'bg-emerald-500 text-white shadow-[2px_2px_0px_var(--shadow-color)]'
                  : 'retro-btn'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>{me.isReady ? 'Ready!' : 'Click when Ready'}</span>
            </button>
          )}

          {isHost && (
            <button
              onClick={() => {
                soundService.playClick();
                onStartGame();
              }}
              disabled={!canStart}
              className="retro-btn-primary text-xs px-6 py-2.5 rounded-lg flex items-center gap-2 disabled:opacity-40"
              title={
                connectedPlayerCount < currentGame.minPlayers
                  ? `Requires at least ${currentGame.minPlayers} players`
                  : connectedPlayerCount > currentGame.maxPlayers
                    ? `Remove ${connectedPlayerCount - currentGame.maxPlayers} player(s) to start`
                  : 'Start Match'
              }
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {connectedPlayerCount < currentGame.minPlayers
                  ? `Need ${currentGame.minPlayers - connectedPlayerCount} More Player(s)`
                  : connectedPlayerCount > currentGame.maxPlayers
                    ? `Remove ${connectedPlayerCount - currentGame.maxPlayers} Player(s)`
                  : 'Start Game!'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Roster + Game Card on left, Chat & Reactions on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Player Roster & Selected Game Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Player Roster */}
          <div className="retro-box rounded-xl p-5 bg-[var(--surface)]">
            <div className="flex items-center justify-between mb-4 pb-2 border-b-2 border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--accent-primary)]" />
                <h3 className="font-bold text-sm font-mono uppercase tracking-wider">
                  Player Roster ({connectedPlayerCount} connected / {currentGame.maxPlayers})
                </h3>
              </div>
              <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                Min: {currentGame.minPlayers} | Max: {currentGame.maxPlayers}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {room.players.map(player => (
                <div
                  key={player.id}
                  className={`p-3 rounded-lg border-2 flex items-center justify-between gap-3 ${
                    player.id === myPlayerId
                      ? 'bg-[var(--bg-secondary)] border-[var(--accent-primary)] shadow-[2px_2px_0px_var(--accent-primary)]'
                      : 'bg-[var(--surface-card)] border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AnimalAvatarBadge avatar={player.avatar} size={42} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm truncate">{player.name}</span>
                        {player.id === myPlayerId && (
                          <span className="text-[10px] font-mono bg-[var(--accent-primary)] text-white px-1.5 py-0.2 rounded font-semibold">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--text-secondary)] flex items-center gap-2">
                        {!player.isConnected ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300">
                            RECONNECTING
                          </span>
                        ) : player.isHost ? (
                          <span className="text-amber-600 dark:text-amber-400 font-bold">👑 Host</span>
                        ) : (
                          <span>Guest</span>
                        )}
                        <span>Score: {player.score}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {player.isHost ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300">
                        HOST
                      </span>
                    ) : player.isReady ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300">
                        READY
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-300">
                        WAITING
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Game Card & Settings */}
          <div className="retro-box rounded-xl p-5 bg-[var(--surface)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border)] gap-3">
              <div className="flex items-center gap-3">
                <div className="p-1 rounded-xl bg-[var(--bg-secondary)] border-2 border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)] shrink-0">
                  <GameIcon gameId={currentGame.id} size={48} />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-[var(--accent-primary)] font-bold">
                    Active Game Setup
                  </span>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    {currentGame.name}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] font-mono">
                    {currentGame.subtitle}
                  </p>
                </div>
              </div>

              {isHost && (
                <button
                  onClick={() => setIsChangingGame(!isChangingGame)}
                  className="retro-btn text-xs px-2.5 py-1.5 rounded flex items-center gap-1 shrink-0"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  <span>{isChangingGame ? 'Done' : 'Switch Game'}</span>
                </button>
              )}
            </div>

            {/* Game Selector (for Host) */}
            {isHost && isChangingGame && (
              <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)] border-2 border-[var(--border)] space-y-2">
                <span className="text-xs font-mono font-bold text-[var(--text-primary)] block">
                  Select Game for this Match:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {GAMES_CATALOG.map(g => (
                    <button
                      key={g.id}
                      onClick={() => {
                        soundService.playClick();
                        onSelectGame(g.id);
                      }}
                      className={`p-2 rounded-lg text-left border-2 text-xs transition-all flex items-center gap-2 ${
                        room.selectedGame === g.id
                          ? 'bg-[var(--accent-primary)] text-white border-[var(--border)] font-bold shadow-[2px_2px_0px_var(--shadow-color)]'
                          : 'bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border)] hover:bg-[var(--surface-card)]'
                      }`}
                    >
                      <div className="p-0.5 rounded bg-[var(--surface)] border border-black/20 shrink-0">
                        <GameIcon gameId={g.id} size={28} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold truncate">{g.name}</div>
                        <div className={`text-[10px] font-mono ${room.selectedGame === g.id ? 'text-white/80' : 'text-[var(--text-secondary)]'}`}>
                          {g.estimatedTime}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Special Chess Time Controls (if Chess is selected) */}
            {room.selectedGame === 'chess' && (
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)] border-2 border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono uppercase text-[var(--text-primary)]">
                    Chess Time Control
                  </span>
                  <span className="text-[11px] font-mono text-[var(--accent-primary)] font-bold">
                    Active: {room.config.chessTimeControl || '10min'}
                  </span>
                </div>

                {isHost ? (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {[
                      { id: '3min', label: '3 min Blitz' },
                      { id: '10min', label: '10 min Rapid' },
                      { id: '15min', label: '15 min Rapid' },
                      { id: '25min', label: '25 min Rapid' },
                      { id: 'classic', label: 'Classic Untimed' }
                    ].map(tc => (
                      <button
                        key={tc.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          onSelectGame('chess', tc.id as ChessTimeControl);
                        }}
                        className={`p-1.5 rounded text-center text-xs font-mono border transition-all ${
                          (room.config.chessTimeControl || '10min') === tc.id
                            ? 'bg-[var(--accent-primary)] text-white font-bold border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)]'
                            : 'bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--border)]'
                        }`}
                      >
                        {tc.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs font-mono text-[var(--text-secondary)]">
                    Controlled by the host: {room.config.chessTimeControl || '10min'} per player.
                  </div>
                )}
              </div>
            )}

            {/* Rules list */}
            <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)]/60 border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] space-y-1.5">
              <span className="font-bold text-[var(--text-primary)] font-mono block uppercase">
                Official Match Rules:
              </span>
              <ul className="list-disc pl-4 space-y-1">
                {currentGame.rules.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </div>

          </div>

        </div>

        {/* Right Column: Chat & Reactions */}
        <div className="lg:col-span-1 h-[420px] lg:h-full min-h-[380px]">
          <ChatAndReactions
            messages={room.chatMessages}
            onSendMessage={onSendMessage}
            onSendReaction={onSendReaction}
            reactions={reactions}
          />
        </div>

      </div>

    </div>
  );
};
