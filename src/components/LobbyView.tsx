import React, { useState } from 'react';
import { Copy, Check, Play, UserCheck, LogOut, Settings2, Users, QrCode, Bot, Trash2, Terminal } from 'lucide-react';
import { BlockadeMode, ChainReactionBoardShape, ChessColourChoice, ChessTimeControl, GameId, GuessWhoCollection, RoomState, WerewolfVoteMode } from '../types/game';
import { GAMES_CATALOG } from '../data/games';
import { AnimalAvatarBadge } from './brand/AnimalAvatars';
import { GameIcon } from './brand/GameIcons';
import { ChatAndReactions } from './ChatAndReactions';
import { QRCodeModal } from './QRCodeModal';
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
  onAddBot?: () => void;
  onRemoveBot?: (botId: string) => void;
  onKickPlayer?: (playerId: string) => void;
  onSelectGuessWhoCollection?: (collection: GuessWhoCollection) => void;
  onSelectChessColour?: (choice: ChessColourChoice) => void;
  onSelectChainReactionBoard?: (shape: ChainReactionBoardShape) => void;
  onSelectBlockadeMode?: (mode: BlockadeMode) => void;
  onSelectWerewolfConfig?: (discussionSeconds: number, voteMode: WerewolfVoteMode) => void;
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
  onAddBot,
  onRemoveBot,
  onKickPlayer,
  onSelectGuessWhoCollection,
  onSelectChessColour,
  onSelectChainReactionBoard,
  onSelectBlockadeMode,
  onSelectWerewolfConfig,
  reactions
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [isChangingGame, setIsChangingGame] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  const [copiedAddress, setCopiedAddress] = useState(false);
  const [showNetworkHelp, setShowNetworkHelp] = useState(false);

  const me = room.players.find(p => p.id === myPlayerId);
  const isHost = me?.isHost || false;
  const currentGame = GAMES_CATALOG.find(g => g.id === room.selectedGame) || GAMES_CATALOG[0];
  const blockadeMode = room.config.blockadeMode || 'duel';
  const werewolfDiscussionSeconds = room.config.werewolfDiscussionSeconds || 60;
  const werewolfVoteMode = room.config.werewolfVoteMode || 'public';
  const playerLimit = room.selectedGame === 'blockade' ? (blockadeMode === 'duel' ? 2 : 4) : currentGame.maxPlayers;
  const requiredPlayers = room.selectedGame === 'blockade' ? playerLimit : currentGame.minPlayers;
  const supportsAiBots = room.selectedGame !== 'losersGamble' && room.selectedGame !== 'futureKingdom';

  const canStart =
    isHost &&
    room.players.length >= requiredPlayers &&
    room.players.length <= playerLimit &&
    room.players.every(player => player.isConnected && player.isReady);
  const unreadyPlayers = room.players.filter(player => player.isConnected && !player.isReady);

  const handleCopyCode = () => {
    soundService.playClick();
    navigator.clipboard.writeText(room.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyAddress = () => {
    soundService.playClick();
    navigator.clipboard.writeText(`${room.hostAddress}:${room.hostPort}`);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  const handleCopyInvite = () => {
    soundService.playClick();
    const text = `🎮 Join my LANVERSE game!\nHost: ${room.hostAddress}\nPort: ${room.hostPort}\nRoom Code: ${room.code}\nGame: ${currentGame.name}\nTest Connection: Test-NetConnection ${room.hostAddress} -Port ${room.hostPort}`;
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

          {/* Host IP & Port with dedicated Copy Address */}
          <div>
            <span className="text-[10px] font-mono uppercase text-[var(--text-secondary)] block">
              Host Address & Port
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-mono text-sm font-bold bg-[var(--bg-secondary)] px-2.5 py-1.5 rounded border border-[var(--border)] inline-block">
                {room.hostAddress}:{room.hostPort}
              </span>
              <button
                onClick={handleCopyAddress}
                className="retro-btn text-xs px-2.5 py-1.5 rounded flex items-center gap-1 font-mono"
                title="Copy host IP and port to clipboard"
              >
                {copiedAddress ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{copiedAddress ? 'Address Copied!' : 'Copy Address'}</span>
              </button>
            </div>
          </div>

          {/* Network status badges */}
          <div className="hidden lg:flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-[10px] font-mono px-2 py-1 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>LAN Server Running</span>
            </div>
          </div>

          <button
            onClick={handleCopyInvite}
            className="retro-btn text-xs px-3 py-2 rounded flex items-center gap-1.5 bg-[var(--badge-bg)] text-[var(--text-primary)] font-mono"
            title="Copy complete invite details including PowerShell test"
          >
            {copiedInvite ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copiedInvite ? 'Invite Copied!' : 'Copy Full Invite'}</span>
          </button>

          <button
            onClick={() => {
              soundService.playClick();
              setIsQrModalOpen(true);
            }}
            className="retro-btn text-xs px-3 py-2 rounded flex items-center gap-1.5 bg-[var(--surface-card)] text-[var(--accent-primary)] font-bold border-2 border-[var(--accent-primary)] shadow-sm font-mono"
            title="Show QR Code for mobile phones to scan and join instantly"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan QR</span>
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

          {isHost && me && (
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
              <span>{me.isReady ? 'Host Ready!' : 'Host: Click Ready'}</span>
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
                room.players.length < requiredPlayers
                  ? `Requires exactly ${requiredPlayers} players for this mode`
                  : room.players.length > playerLimit
                    ? `Remove players until the room has ${playerLimit} or fewer`
                  : unreadyPlayers.length > 0
                    ? `Waiting for ${unreadyPlayers.map(player => player.name).join(', ')}`
                    : 'Start Match'
              }
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {room.players.length < requiredPlayers
                  ? `Need ${requiredPlayers - room.players.length} More Player(s)`
                  : room.players.length > playerLimit
                    ? `Too many players for ${blockadeMode === 'duel' ? 'Duel' : 'mode'}`
                  : unreadyPlayers.length > 0
                    ? `Waiting: ${unreadyPlayers.length} Not Ready`
                    : 'Start Game!'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* LAN Connectivity & Diagnostics Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] gap-2 shadow-sm">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
            <Terminal className="w-4 h-4 shrink-0" />
            <span>LAN Endpoint:</span>
          </div>
          <span className="font-bold text-[var(--text-primary)] bg-[var(--bg-secondary)] px-2 py-0.5 rounded border border-[var(--border)]">
            {room.hostAddress}:{room.hostPort}
          </span>
          <span className="text-[var(--text-secondary)] hidden md:inline">|</span>
          <span className="text-[11px] text-[var(--text-secondary)]">Joining PC test:</span>
          <code className="text-[11px] text-[var(--text-primary)] font-bold bg-[var(--bg-secondary)] px-2 py-0.5 rounded border border-[var(--border)] select-all">
            Test-NetConnection {room.hostAddress} -Port {room.hostPort}
          </code>
        </div>
        <div className="text-[10px] text-amber-600 dark:text-amber-400 shrink-0 font-medium">
          ⚠️ If connection fails, check Windows Firewall or Wi-Fi AP Isolation
        </div>
      </div>

      {/* Main Grid: Roster + Game Card on left, Chat & Reactions on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Player Roster & Selected Game Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Player Roster */}
          <div className="retro-box rounded-xl p-5 bg-[var(--surface)]">
            <div className="flex items-center justify-between mb-4 pb-2 border-b-2 border-[var(--border)] gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--accent-primary)]" />
                <h3 className="font-bold text-sm font-mono uppercase tracking-wider">
                Player Roster ({room.players.length} / {playerLimit})
                </h3>
              </div>
              <div className="flex items-center gap-2.5">
                {isHost && supportsAiBots && room.players.length < playerLimit && (
                  <button
                    onClick={() => {
                      soundService.playClick();
                      onAddBot?.();
                    }}
                    className="retro-btn text-xs px-2.5 py-1 rounded-md flex items-center gap-1 font-mono font-bold text-[var(--accent-primary)] hover:bg-[var(--bg-secondary)]"
                    title="Add an AI Bot to fill the remaining player slots"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>+ Add AI Bot</span>
                  </button>
                )}
                <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                  Min: {requiredPlayers} | Max: {playerLimit}
                </span>
              </div>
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
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-sm truncate">{player.name}</span>
                        {player.isBot && (
                          <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 px-1.5 py-0.2 rounded font-bold flex items-center gap-0.5">
                            <Bot className="w-3 h-3" />
                            BOT
                          </span>
                        )}
                        {player.id === myPlayerId && (
                          <span className="text-[10px] font-mono bg-[var(--accent-primary)] text-white px-1.5 py-0.2 rounded font-semibold">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--text-secondary)] flex items-center gap-2">
                        {player.isHost ? (
                          <span className="text-amber-600 dark:text-amber-400 font-bold">👑 Host</span>
                        ) : player.isBot ? (
                          <span className="text-indigo-600 dark:text-indigo-400 font-semibold">🤖 AI Auto</span>
                        ) : (
                          <span>Guest</span>
                        )}
                        <span>Score: {player.score}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {player.isHost ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300">
                        HOST
                      </span>
                    ) : player.isBot ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-300">
                        READY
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

                    {isHost && player.isBot && (
                      <button
                        onClick={() => {
                          soundService.playClick();
                          onRemoveBot?.(player.id);
                        }}
                        className="p-1 rounded hover:bg-rose-500/10 text-rose-500 transition-colors"
                        title="Remove Bot"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {isHost && !player.isHost && !player.isBot && (
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          if (window.confirm(`Remove ${player.name} from this room?`)) {
                            onKickPlayer?.(player.id);
                          }
                        }}
                        className="px-2 py-1 rounded text-[10px] font-mono font-bold border border-rose-500/50 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                        title={`Kick ${player.name}`}
                      >
                        Kick
                      </button>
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
                  {room.selectedGame === 'losersGamble' && (
                    <p className="text-[10px] text-amber-500 font-mono mt-1">
                      1–4 human players. The server-controlled House is a virtual seat.
                    </p>
                  )}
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

            {room.selectedGame === 'guessWho' && (
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)] border-2 border-[var(--border)] space-y-2">
                <span className="text-xs font-bold font-mono uppercase text-[var(--text-primary)]">
                  Character Collection
                </span>
                {isHost ? (
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      ['everyday', 'Everyday People'],
                      ['fantasy', 'Fantasy Heroes'],
                      ['cartoon', 'Cartoon Stars']
                    ] as [GuessWhoCollection, string][]).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectGuessWhoCollection?.(id)}
                        className={`p-2 rounded-lg border-2 text-xs font-mono font-bold ${
                          (room.config.guessWhoCollection || 'everyday') === id
                            ? 'bg-[var(--accent-primary)] text-white border-[var(--border)]'
                            : 'bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs font-mono text-[var(--text-secondary)]">
                    Active collection: {(room.config.guessWhoCollection || 'everyday') === 'everyday'
                      ? 'Everyday People'
                      : (room.config.guessWhoCollection || 'everyday') === 'fantasy'
                        ? 'Fantasy Heroes'
                        : 'Cartoon Stars'}
                  </div>
                )}
              </div>
            )}

            {room.selectedGame === 'chainReaction' && (
                  <div className="p-3 rounded-lg bg-[var(--bg-secondary)] border-2 border-[var(--border)] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono uppercase text-[var(--text-primary)]">
                        Board Shape
                      </span>
                      <span className="text-[11px] font-mono text-[var(--accent-primary)] font-bold">
                        Active: {(room.config.chainReactionBoardShape || 'classic').replace(/^./, value => value.toUpperCase())}
                      </span>
                    </div>
                    {isHost ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {([
                          ['classic', 'Classic Square'],
                          ['pentagon', 'Pentagon'],
                          ['octagon', 'Octagon'],
                          ['hexagon', 'Hexagon']
                        ] as [ChainReactionBoardShape, string][]).map(([shape, label]) => (
                          <button
                            key={shape}
                            type="button"
                            onClick={() => onSelectChainReactionBoard?.(shape)}
                            className={`p-2 rounded-lg border-2 text-xs font-mono font-bold ${
                              (room.config.chainReactionBoardShape || 'classic') === shape
                                ? 'bg-[var(--accent-primary)] text-white border-[var(--border)]'
                                : 'bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs font-mono text-[var(--text-secondary)]">
                        Selected by host: {(room.config.chainReactionBoardShape || 'classic').replace(/^./, value => value.toUpperCase())}
                      </div>
                    )}
                  </div>
                )}

            {room.selectedGame === 'blockade' && (
              <div className="space-y-2 rounded-lg border-2 border-[var(--border)] bg-[var(--bg-secondary)] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono uppercase text-[var(--text-primary)]">Match Mode</span>
                  <span className="text-[11px] font-mono font-bold text-[var(--accent-primary)]">
                    {blockadeMode === 'duel' ? '2-player Duel' : '4-player Free-for-All'}
                  </span>
                </div>
                {isHost ? (
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      ['duel', '2-player Duel', '10 walls each'],
                      ['free-for-all', '4-player Free-for-All', '5 walls each']
                    ] as [BlockadeMode, string, string][]).map(([mode, label, detail]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onSelectBlockadeMode?.(mode)}
                        className={`rounded-lg border-2 p-2 text-left ${
                          blockadeMode === mode
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="block text-xs font-bold">{label}</span>
                        <span className="block text-[10px] font-mono opacity-75">{detail}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs font-mono text-[var(--text-secondary)]">
                    Host selected {blockadeMode === 'duel' ? 'a 2-player Duel' : 'a 4-player Free-for-All'}.
                  </div>
                )}
              </div>
            )}

            {room.selectedGame === 'werewolf' && (
              <div className="space-y-3 rounded-lg border-2 border-[var(--border)] bg-[var(--bg-secondary)] p-3">
                <div>
                  <span className="text-xs font-bold font-mono uppercase text-[var(--text-primary)]">Day Discussion</span>
                  {isHost ? (
                    <select
                      aria-label="Werewolf discussion duration"
                      value={werewolfDiscussionSeconds}
                      onChange={event => onSelectWerewolfConfig?.(Number(event.target.value), werewolfVoteMode)}
                      className="ml-3 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs"
                    >
                      {[60, 75, 90].map(seconds => (
                        <option key={seconds} value={seconds}>{seconds} seconds</option>
                      ))}
                    </select>
                  ) : (
                    <span className="ml-3 text-xs font-mono text-[var(--text-secondary)]">{werewolfDiscussionSeconds} seconds</span>
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold font-mono uppercase text-[var(--text-primary)]">Day Vote Visibility</span>
                  {isHost ? (
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {([
                        ['public', 'Public votes'],
                        ['anonymous', 'Anonymous votes']
                      ] as [WerewolfVoteMode, string][]).map(([mode, label]) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => onSelectWerewolfConfig?.(werewolfDiscussionSeconds, mode)}
                          className={`rounded-lg border-2 p-2 text-xs font-bold ${
                            werewolfVoteMode === mode
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                              : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-primary)]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="ml-3 text-xs font-mono text-[var(--text-secondary)]">
                      {werewolfVoteMode === 'public' ? 'Public votes' : 'Anonymous votes'}
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-mono text-[var(--text-secondary)]">
                  Roles are assigned privately when a 5–8 player match starts.
                </p>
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

                <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
                  <span className="text-xs font-bold font-mono uppercase text-[var(--text-primary)]">
                    Host Colour
                  </span>
                  {isHost ? (
                    <div className="grid grid-cols-3 gap-2">
                      {([
                        ['white', 'White'],
                        ['black', 'Black'],
                        ['random', 'Random']
                      ] as [ChessColourChoice, string][]).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onSelectChessColour?.(id)}
                          className={`p-2 rounded-lg border-2 text-xs font-mono font-bold ${
                            (room.config.chessColourChoice || 'white') === id
                              ? 'bg-[var(--accent-primary)] text-white border-[var(--border)]'
                              : 'bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs font-mono text-[var(--text-secondary)]">
                      Host selection: {(room.config.chessColourChoice || 'white').toUpperCase()}
                    </div>
                  )}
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

      {/* QR Code Modal for Mobile Devices */}
      <QRCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        roomCode={room.code}
        hostAddress={room.hostAddress}
        hostPort={room.hostPort}
      />

    </div>
  );
};
