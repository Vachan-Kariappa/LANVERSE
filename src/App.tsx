import React, { useState, useEffect } from 'react';
import {
  Play,
  Users,
  Wifi,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Gamepad2,
  Share2
} from 'lucide-react';
import {
  AnimalAvatar,
  ChessBoardTheme,
  ChessPieceSet,
  ChessTimeControl,
  GameId,
  Player,
  ReactionItem,
  RoomState,
  ServerMessage,
  ThemeMode,
  WumpusDifficulty,
  WumpusMode,
  WumpusGameState,
  WumpusAction
} from './types/game';
import { socketService, ConnectionState } from './services/socket';
import { soundService } from './services/sound';
import { getRandomAvatar } from './components/brand/AnimalAvatars';
import { MascotCat } from './components/brand/MascotCat';
import { GameIcon } from './components/brand/GameIcons';
import { Navbar } from './components/Navbar';
import { HostModal } from './components/HostModal';
import { JoinModal } from './components/JoinModal';
import { SettingsModal } from './components/SettingsModal';
import { AboutModal } from './components/AboutModal';
import { GameLibraryView } from './components/GameLibraryView';
import { LobbyView } from './components/LobbyView';
import { GameOverModal } from './components/GameOverModal';
import { GameAppearanceControls } from './components/GameAppearanceControls';
import { GAMES_CATALOG } from './data/games';
import {
  GAME_APPEARANCE_STORAGE_KEY,
  getDefaultGameAppearances,
  getGameAppearanceOption,
  loadGameAppearances
} from './data/gameAppearance';
import { ServerWumpusGame } from '../server/games/wumpus';
import type { CSSProperties } from 'react';

// Active Game Views
import { ChessGame } from './components/games/ChessGame';
import { Connect4Game } from './components/games/Connect4Game';
import { ChainReactionGame } from './components/games/ChainReactionGame';
import { BingoGame } from './components/games/BingoGame';
import { ColorCardsGame } from './components/games/ColorCardsGame';
import { GuessWhoGame } from './components/games/GuessWhoGame';
import { LudoGame } from './components/games/LudoGame';
import { DotsAndBoxesGame } from './components/games/DotsAndBoxesGame';
import { NineMensMorrisGame } from './components/games/NineMensMorrisGame';
import { WumpusGame } from './components/games/WumpusGame';

export default function App() {
  // Navigation & Screen View
  const [currentTab, setCurrentTab] = useState<'home' | 'library' | 'lobby' | 'game' | 'settings' | 'about'>('home');

  // Modals
  const [isHostModalOpen, setIsHostModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [hostPresetGameId, setHostPresetGameId] = useState<GameId>('chess');
  const [hostPresetWumpusMode, setHostPresetWumpusMode] = useState<WumpusMode>('cooperative');
  const [hostPresetWumpusDifficulty, setHostPresetWumpusDifficulty] = useState<WumpusDifficulty>('normal');

  // Persistent User Preferences
  const [theme, setTheme] = useState<ThemeMode>(() => {
    return (localStorage.getItem('lanverse_theme') as ThemeMode) || 'light';
  });
  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem('lanverse_player_name') || `Player_${Math.floor(Math.random() * 900 + 100)}`;
  });
  const [avatar, setAvatar] = useState<AnimalAvatar>(() => {
    const saved = localStorage.getItem('lanverse_avatar') as AnimalAvatar;
    return saved || getRandomAvatar();
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return soundService.getEnabled();
  });
  const [chessBoardTheme, setChessBoardTheme] = useState<ChessBoardTheme>(() => {
    return (localStorage.getItem('lanverse_chess_board_theme') as ChessBoardTheme) || 'classic-wood';
  });
  const [chessPieceSet, setChessPieceSet] = useState<ChessPieceSet>(() => {
    return (localStorage.getItem('lanverse_chess_piece_set') as ChessPieceSet) || 'classic';
  });
  const [gameAppearances, setGameAppearances] = useState(loadGameAppearances);
  const [soloWumpusGameState, setSoloWumpusGameState] = useState<WumpusGameState | null>(null);
  const [soloWumpusPlayer, setSoloWumpusPlayer] = useState<Player | null>(null);
  const [soloWumpusDifficulty, setSoloWumpusDifficulty] = useState<WumpusDifficulty>('normal');
  const [soloNextDifficulty, setSoloNextDifficulty] = useState<WumpusDifficulty>('normal');
  const [soloWumpusResult, setSoloWumpusResult] = useState<{ winner: string | null; reason?: string } | null>(null);
  const [soloWumpusActionError, setSoloWumpusActionError] = useState<string | null>(null);
  const soloWumpusEngine = React.useRef<ServerWumpusGame | null>(null);

  // Local Network Information
  const [localIp, setLocalIp] = useState<string>('localhost');
  const [localPort, setLocalPort] = useState<number>(3000);

  // Active Room State
  const [room, setRoom] = useState<RoomState | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string>('');
  const [connectionState, setConnectionState] = useState<ConnectionState>('DISCONNECTED');
  const [reactions, setReactions] = useState<ReactionItem[]>([]);

  // Game Over State
  const [gameOverData, setGameOverData] = useState<{
    winner: string | null;
    winnerName: string;
    reason?: string;
  } | null>(null);

  // Sync Theme attribute on DOM root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('lanverse_theme', theme);
  }, [theme]);

  // Persist Profile
  useEffect(() => {
    localStorage.setItem('lanverse_player_name', playerName);
  }, [playerName]);

  useEffect(() => {
    localStorage.setItem('lanverse_avatar', avatar);
  }, [avatar]);

  useEffect(() => {
    localStorage.setItem('lanverse_chess_board_theme', chessBoardTheme);
  }, [chessBoardTheme]);

  useEffect(() => {
    localStorage.setItem('lanverse_chess_piece_set', chessPieceSet);
  }, [chessPieceSet]);

  useEffect(() => {
    localStorage.setItem(GAME_APPEARANCE_STORAGE_KEY, JSON.stringify(gameAppearances));
  }, [gameAppearances]);

  // Fetch local network info on mount
  useEffect(() => {
    fetch('/api/network-info')
      .then(res => res.json())
      .then(data => {
        if (data && data.primaryIp) {
          setLocalIp(data.primaryIp);
          setLocalPort(data.port || 3000);
        }
      })
      .catch(() => {
        if (typeof window !== 'undefined') {
          setLocalIp(window.location.hostname || '127.0.0.1');
        }
      });
  }, []);

  // Subscribe to socket messages and connection state
  useEffect(() => {
    const unsubState = socketService.onStateChange((state, detail) => {
      setConnectionState(state);
      if (state === 'DISCONNECTED' && detail === 'Connection lost. Please reconnect.') {
        setRoom(null);
        setMyPlayerId('');
        setGameOverData(null);
        setReactions([]);
        setCurrentTab('home');
      }
    });

    const unsubMsg = socketService.onMessage((msg: ServerMessage) => {
      switch (msg.type) {
        case 'ROOM_CREATED':
        case 'ROOM_JOINED':
        case 'ROOM_RESUMED': {
          setRoom(msg.payload.room);
          setMyPlayerId(msg.payload.playerId);
          setCurrentTab('lobby');
          setIsHostModalOpen(false);
          setIsJoinModalOpen(false);
          setGameOverData(null);
          break;
        }

        case 'ROOM_UPDATE': {
          setRoom(msg.payload.room);
          if (msg.payload.room.status === 'playing') {
            setCurrentTab('game');
          } else if (msg.payload.room.status === 'lobby') {
            setCurrentTab('lobby');
            setGameOverData(null);
          }
          break;
        }

        case 'GAME_STARTED': {
          setRoom(msg.payload.room);
          setCurrentTab('game');
          setGameOverData(null);
          soundService.playTurn();
          break;
        }

        case 'GAME_UPDATE': {
          setRoom(prev => {
            if (!prev) return null;
            return {
              ...prev,
              gameState: msg.payload.gameState
            };
          });
          break;
        }

        case 'GAME_OVER': {
          setRoom(msg.payload.room);
          setGameOverData({
            winner: msg.payload.winner,
            winnerName: msg.payload.winnerName,
            reason: msg.payload.reason
          });
          break;
        }

        case 'CHAT_MESSAGE': {
          soundService.playChat();
          setRoom(prev => {
            if (!prev) return null;
            return {
              ...prev,
              chatMessages: [...prev.chatMessages, msg.payload.message]
            };
          });
          break;
        }

        case 'REACTION': {
          const rx = msg.payload.reaction;
          setReactions(prev => [...prev, rx]);
          setTimeout(() => {
            setReactions(prev => prev.filter(r => r.id !== rx.id));
          }, 2400);
          break;
        }

        case 'ERROR': {
          if (msg.payload.code === 'SESSION_NOT_FOUND') {
            setRoom(null);
            setMyPlayerId('');
            setGameOverData(null);
            setReactions([]);
            setCurrentTab('home');
          }
          if (!socketService.isAwaitingJoinResponse()) {
            alert(`LANVERSE Notice: ${msg.payload.message}`);
          }
          break;
        }

        case 'ROOM_CLOSED': {
          setRoom(null);
          setMyPlayerId('');
          setCurrentTab('home');
          setGameOverData(null);
          setReactions([]);
          alert(msg.payload.message);
          break;
        }
      }
    });

    return () => {
      unsubState();
      unsubMsg();
    };
  }, []);

  // Handlers for Host & Join
  const handleStartHost = async (
    hostName: string,
    hostAvatar: AnimalAvatar,
    selectedGame: GameId,
    chessTimeControl: ChessTimeControl,
    wumpusMode: WumpusMode,
    wumpusDifficulty: WumpusDifficulty
  ) => {
    setPlayerName(hostName);
    setAvatar(hostAvatar);

    try {
      // Connect to local server
      await socketService.connect(localIp, localPort);
      socketService.hostRoom(hostName, hostAvatar, selectedGame, chessTimeControl, wumpusMode, wumpusDifficulty);
    } catch (err: any) {
      alert(`Could not start hosting: ${err.message || 'Server connection failed.'}`);
    }
  };

  const handleConnectAndJoin = async (
    targetHost: string,
    targetPort: number,
    targetRoomCode: string,
    joinerName: string,
    joinerAvatar: AnimalAvatar
  ) => {
    setPlayerName(joinerName);
    setAvatar(joinerAvatar);

    await socketService.connect(targetHost, targetPort);
    await socketService.joinRoom(targetRoomCode, joinerName, joinerAvatar);
  };

  const handleLeaveRoom = () => {
    socketService.leaveRoom();
    setRoom(null);
    setMyPlayerId('');
    setCurrentTab('home');
    setGameOverData(null);
    setReactions([]);
  };

  const startSoloWumpus = (difficulty: WumpusDifficulty) => {
    if (room) {
      alert('Leave the active LAN room before starting a standalone expedition.');
      return;
    }

    const player: Player = {
      id: 'solo-adventurer',
      name: playerName || 'Adventurer',
      avatar,
      isHost: true,
      isReady: true,
      isConnected: true,
      score: 0,
      joinedAt: Date.now()
    };
    const engine = new ServerWumpusGame([player], difficulty, 'solo');

    soloWumpusEngine.current = engine;
    setSoloWumpusPlayer(player);
    setSoloWumpusDifficulty(difficulty);
    setSoloNextDifficulty(difficulty);
    setSoloWumpusGameState(engine.getState());
    setSoloWumpusResult(null);
    setSoloWumpusActionError(null);
    setCurrentTab('game');
  };

  const handleSoloWumpusAction = (action: WumpusAction, data?: unknown) => {
    if (!soloWumpusEngine.current || !soloWumpusPlayer) return;
    const result = soloWumpusEngine.current.executeAction(
      soloWumpusPlayer.id,
      action,
      data
    );
    if (!result.success) {
      setSoloWumpusActionError(result.message || 'That action could not be completed.');
      return;
    }

    setSoloWumpusActionError(null);
    setSoloWumpusGameState(soloWumpusEngine.current.getState());
    const outcome = soloWumpusEngine.current.checkGameOver();
    if (outcome.isOver) {
      setSoloWumpusResult({ winner: outcome.winner, reason: outcome.reason });
    }
  };

  const returnFromSoloWumpus = () => {
    soloWumpusEngine.current = null;
    setSoloWumpusGameState(null);
    setSoloWumpusPlayer(null);
    setSoloWumpusResult(null);
    setSoloWumpusActionError(null);
    setCurrentTab('library');
  };

  const selectGameAppearance = (gameId: GameId, optionId: string) => {
    setGameAppearances(previous => ({ ...previous, [gameId]: optionId }));
    if (gameId === 'chess') {
      const chessStyles: Record<string, { board: ChessBoardTheme; pieces: ChessPieceSet }> = {
        woodland: { board: 'classic-wood', pieces: 'classic' },
        sakura: { board: 'ivory-sage', pieces: 'retro-comic' },
        royal: { board: 'midnight', pieces: 'classic' },
        neon: { board: 'arcade-neon', pieces: 'pixel-arcade' }
      };
      const style = chessStyles[optionId];
      if (style) {
        setChessBoardTheme(style.board);
        setChessPieceSet(style.pieces);
      }
    }
  };

  const resetGameAppearance = (gameId: GameId) => {
    const defaults = getDefaultGameAppearances();
    setGameAppearances(previous => ({ ...previous, [gameId]: defaults[gameId] }));
    if (gameId === 'chess') {
      setChessBoardTheme('classic-wood');
      setChessPieceSet('classic');
    }
  };

  // Render active game component based on selectedGame
  const renderActiveGame = () => {
    if (!room || !room.gameState) return null;

    switch (room.selectedGame) {
      case 'chess':
        return (
          <ChessGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
            boardTheme={chessBoardTheme}
            pieceSet={chessPieceSet}
            onChangeBoardTheme={boardTheme => {
              setChessBoardTheme(boardTheme);
              const appearanceByBoard: Record<ChessBoardTheme, string> = {
                'classic-wood': 'woodland',
                'ivory-sage': 'sakura',
                midnight: 'royal',
                'arcade-neon': 'neon'
              };
              setGameAppearances(previous => ({ ...previous, chess: appearanceByBoard[boardTheme] }));
            }}
            onChangePieceSet={pieceSet => {
              setChessPieceSet(pieceSet);
              const appearanceByPiece: Record<ChessPieceSet, string> = {
                classic: chessBoardTheme === 'midnight' ? 'royal' : chessBoardTheme === 'arcade-neon' ? 'neon' : 'woodland',
                'retro-comic': 'sakura',
                'pixel-arcade': 'neon'
              };
              setGameAppearances(previous => ({ ...previous, chess: appearanceByPiece[pieceSet] }));
            }}
          />
        );

      case 'connect4':
        return (
          <Connect4Game
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'chainReaction':
        return (
          <ChainReactionGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'bingo':
        return (
          <BingoGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'colorCards':
        return (
          <ColorCardsGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'guessWho':
        return (
          <GuessWhoGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'ludo':
        return (
          <LudoGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'dotsAndBoxes':
        return (
          <DotsAndBoxesGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'nineMensMorris':
        return (
          <NineMensMorrisGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'wumpus':
        return (
          <WumpusGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action: string, data?: any) => socketService.sendGameAction(action, data)}
          />
        );

      default:
        return <div>Game state not supported.</div>;
    }
  };

  const isHost = room?.players.find(p => p.id === myPlayerId)?.isHost || false;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      
      {/* Universal Top Bar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={tab => {
          if (tab === 'settings') setIsSettingsModalOpen(true);
          else if (tab === 'about') setIsAboutModalOpen(true);
          else setCurrentTab(tab);
        }}
        currentTheme={theme}
        onSelectTheme={setTheme}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          soundService.setEnabled(next);
          setSoundEnabled(next);
        }}
        isConnected={connectionState === 'CONNECTED'}
        activeRoomCode={room?.code}
        onOpenHostModal={() => setIsHostModalOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full pb-10">
        
        {/* VIEW 1: HOME SCREEN */}
        {currentTab === 'home' && (
          <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-8 animate-fadeIn">
            
            {/* Hero Banner Section */}
            <div className="retro-box-lg rounded-2xl p-6 md:p-8 bg-[var(--surface)] flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="space-y-4 max-w-2xl text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-secondary)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--accent-primary)] shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>OFFLINE READY · LOCAL MULTIPLAYER</span>
                </div>

                <h1 className="font-arcade text-3xl sm:text-4xl lg:text-5xl tracking-wide text-[var(--text-primary)] leading-tight">
                  LANVERSE
                </h1>
                <p className="font-mono text-base md:text-lg font-bold text-[var(--accent-primary)]">
                  “Your Network. Your Universe.”
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed font-medium">
                  Plug in over local Wi-Fi, Ethernet, or mobile hotspot. Gather friends, host low-latency matches, and play {GAMES_CATALOG.length} multiplayer games without internet game servers or accounts.
                </p>

                {/* Big Primary Action Cards */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                  <button
                    onClick={() => {
                      soundService.playClick();
                      setIsHostModalOpen(true);
                    }}
                    className="retro-btn-primary w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2.5 shadow-[4px_4px_0px_var(--shadow-color)]"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Host a Game</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      soundService.playClick();
                      setIsJoinModalOpen(true);
                    }}
                    className="retro-btn w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2.5 shadow-[4px_4px_0px_var(--shadow-color)]"
                  >
                    <Users className="w-4 h-4" />
                    <span>Join a Game</span>
                  </button>

                </div>
              </div>

              {/* Hero Cat Mascot Showcase */}
              <div className="flex flex-col items-center justify-center shrink-0">
                <div className="p-4 rounded-2xl bg-[var(--bg-secondary)] border-4 border-[var(--border)] shadow-[6px_6px_0px_var(--shadow-color)] relative">
                  <MascotCat size={140} />
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[var(--surface)] text-[var(--text-primary)] px-3 py-0.5 rounded-full border border-[var(--border)] font-mono text-[10px] font-bold whitespace-nowrap shadow-sm">
                    LANVERSE Mascot
                  </div>
                </div>

                <div className="mt-5 text-center">
                  <span className="text-[11px] font-mono text-[var(--text-secondary)] flex items-center gap-1.5 justify-center">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Your IP: <strong className="text-[var(--text-primary)]">{localIp}:{localPort}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Quick 2-Column Section: Featured Games Carousel + Network Quick Guide */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Featured Games Preview */}
              <div className="lg:col-span-2 retro-box rounded-xl p-5 bg-[var(--surface)] space-y-4">
                <div className="flex items-center justify-between pb-2 border-b-2 border-[var(--border)]">
                  <div className="flex items-center gap-2">
                    <Gamepad2 className="w-4 h-4 text-[var(--accent-primary)]" />
                    <h3 className="font-bold text-sm font-mono uppercase tracking-wider">
                      Featured Games Ready to Play
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      soundService.playClick();
                      setCurrentTab('library');
                    }}
                    className="text-xs font-mono text-[var(--accent-primary)] hover:underline flex items-center gap-1 font-bold"
                  >
                    <span>View All {GAMES_CATALOG.length}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {GAMES_CATALOG.slice(0, 3).map(g => (
                    <div
                      key={g.id}
                      className="p-4 rounded-xl border-2 border-[var(--border)] bg-[var(--surface-card)] hover:bg-[var(--bg-secondary)] transition-all flex flex-col justify-between shadow-[2px_2px_0px_var(--shadow-color)] group"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <div className="p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)] group-hover:scale-105 transition-transform">
                            <GameIcon gameId={g.id} size={42} />
                          </div>
                          <span
                            className="px-2 py-0.5 rounded text-[9px] font-mono font-bold text-white uppercase border border-black shadow-xs"
                            style={{ backgroundColor: g.badgeColor }}
                          >
                            {g.category}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm mt-1 text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                          {g.name}
                        </h4>
                        <p className="text-[11px] text-[var(--text-secondary)] mt-1 line-clamp-2">
                          {g.description}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          soundService.playClick();
                          setHostPresetGameId(g.id);
                          setIsHostModalOpen(true);
                        }}
                        className="retro-btn text-[11px] px-3 py-1.5 rounded mt-3 w-full flex items-center justify-center gap-1"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Host Match</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fast LAN Guide Card */}
              <div className="retro-box rounded-xl p-5 bg-[var(--surface)] space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b-2 border-[var(--border)]">
                  <Wifi className="w-4 h-4 text-[var(--accent-primary)]" />
                  <h3 className="font-bold text-sm font-mono uppercase tracking-wider">
                    Instant LAN Setup
                  </h3>
                </div>

                <div className="space-y-2 text-xs font-mono text-[var(--text-secondary)] leading-relaxed">
                  <div className="p-2.5 rounded bg-[var(--bg-secondary)] border border-[var(--border)]">
                    <span className="font-bold text-[var(--text-primary)] block">1. Connect Network</span>
                    Connect all devices to the same local Wi-Fi, Ethernet router, or phone hotspot.
                  </div>
                  <div className="p-2.5 rounded bg-[var(--bg-secondary)] border border-[var(--border)]">
                    <span className="font-bold text-[var(--text-primary)] block">2. Host Room</span>
                    One player clicks <strong>Host Game</strong> and shares their IP & room code.
                  </div>
                  <div className="p-2.5 rounded bg-[var(--bg-secondary)] border border-[var(--border)]">
                    <span className="font-bold text-[var(--text-primary)] block">3. Join & Play</span>
                    Friends click <strong>Join a Game</strong> and type the address & code to join instantly!
                  </div>
                </div>

                <button
                  onClick={() => setIsAboutModalOpen(true)}
                  className="retro-btn text-xs w-full py-2 rounded flex items-center justify-center gap-1 mt-2"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Troubleshooting & Info</span>
                </button>
              </div>

            </div>

          </div>
        )}

        {/* VIEW 2: GAME LIBRARY */}
        {currentTab === 'library' && (
          <GameLibraryView
            onHostGame={(gameId, wumpusMode, wumpusDifficulty) => {
              setHostPresetGameId(gameId);
              setHostPresetWumpusMode(wumpusMode || 'cooperative');
              setHostPresetWumpusDifficulty(wumpusDifficulty || 'normal');
              setIsHostModalOpen(true);
            }}
            onSoloWumpus={startSoloWumpus}
            onJoinClick={() => setIsJoinModalOpen(true)}
          />
        )}

        {/* VIEW 3: LOBBY */}
        {currentTab === 'lobby' && room && (
          <LobbyView
            room={room}
            myPlayerId={myPlayerId}
            onToggleReady={ready => socketService.setReady(ready)}
            onSelectGame={(gId, tc) => socketService.selectGame(gId, tc)}
            onStartGame={() => socketService.startGame()}
            onLeaveRoom={handleLeaveRoom}
            onSendMessage={text => socketService.sendChat(text)}
            onSendReaction={emoji => socketService.sendReaction(emoji)}
            reactions={reactions}
          />
        )}

        {/* VIEW 4: ACTIVE GAMEPLAY */}
        {currentTab === 'game' && (room || soloWumpusGameState) && (() => {
          const activeGameId: GameId = room?.selectedGame || 'wumpus';
          const selectedAppearance = gameAppearances[activeGameId];
          const appearance = getGameAppearanceOption(activeGameId, selectedAppearance);
          const appearanceStyle = {
            '--appearance-accent': appearance.accent,
            '--appearance-border': appearance.border,
            '--appearance-glow': appearance.glow
          } as CSSProperties;

          return (
            <div
              className="game-appearance-shell relative mx-auto max-w-[1280px] p-2 md:p-3"
              data-game-appearance={activeGameId}
              data-appearance-style={appearance.id}
              style={appearanceStyle}
            >
              <GameAppearanceControls
                gameId={activeGameId}
                selectedAppearance={selectedAppearance}
                onSelectAppearance={optionId => selectGameAppearance(activeGameId, optionId)}
                onReset={() => resetGameAppearance(activeGameId)}
              />
              {soloWumpusGameState && !room && soloWumpusPlayer ? (
                <>
                  {soloWumpusActionError && (
                    <div role="alert" className="mb-3 rounded-lg border-2 border-rose-700 bg-rose-950/90 px-3 py-2 text-sm font-semibold text-rose-100">
                      {soloWumpusActionError}
                    </div>
                  )}
                  <WumpusGame
                    gameState={soloWumpusGameState}
                    myPlayerId={soloWumpusPlayer.id}
                    players={[soloWumpusPlayer]}
                    onAction={handleSoloWumpusAction}
                    modeLabel="SOLO EXPEDITION"
                  />
                  <div className="fixed bottom-4 left-4 z-30">
                    <button
                      type="button"
                      onClick={returnFromSoloWumpus}
                      className="retro-btn rounded-lg px-3 py-2 text-xs font-bold shadow-md"
                    >
                      Return to Game Library
                    </button>
                  </div>
                </>
              ) : (
                room && (
                  <div className="relative">
                    {renderActiveGame()}
                    <div className="fixed bottom-4 left-4 z-30">
                      <button
                        onClick={() => {
                          soundService.playClick();
                          if (isHost) {
                            if (window.confirm('Return entire room to the lobby?')) {
                              socketService.returnToLobby();
                            }
                          } else if (window.confirm('Leave match and return to home screen?')) {
                            handleLeaveRoom();
                          }
                        }}
                        className="retro-btn rounded-lg bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text-primary)] shadow-md"
                      >
                        <span>{isHost ? '🏠 Return Room to Lobby' : '🚪 Leave Game'}</span>
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          );
        })()}

      </main>

      {/* Game Over Celebration Modal */}
      {gameOverData && room && (
        <GameOverModal
          isOpen={Boolean(gameOverData)}
          winnerId={gameOverData.winner}
          winnerName={gameOverData.winnerName}
          reason={gameOverData.reason}
          players={room.players}
          isHost={isHost}
          onRestart={() => socketService.restartGame()}
          onReturnToLobby={() => socketService.returnToLobby()}
        />
      )}

      {soloWumpusResult && soloWumpusGameState && soloWumpusPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="solo-wumpus-result-title"
            className="retro-box-lg w-full max-w-md space-y-4 rounded-xl bg-[var(--surface)] p-6 text-center text-[var(--text-primary)]"
          >
            <div className="text-4xl" aria-hidden="true">{soloWumpusResult.winner === 'team' ? '🏆' : '🕯️'}</div>
            <h2 id="solo-wumpus-result-title" className="font-arcade text-2xl">
              {soloWumpusResult.winner === 'team' ? 'Expedition Complete!' : 'Expedition Ended'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {soloWumpusResult.reason || soloWumpusGameState.players[soloWumpusPlayer.id]?.deathReason || 'The expedition has ended.'}
            </p>
            <p className="font-mono text-xs font-bold">
              Gold recovered: {soloWumpusGameState.players[soloWumpusPlayer.id]?.goldCollected || 0}
              {' · '}
              Score: {soloWumpusGameState.players[soloWumpusPlayer.id]?.score || 0}
            </p>
            <label className="mx-auto block max-w-xs text-left text-xs font-mono font-bold uppercase">
              New dungeon difficulty
              <select
                value={soloNextDifficulty}
                onChange={event => setSoloNextDifficulty(event.target.value as WumpusDifficulty)}
                className="mt-1 block w-full rounded-lg border-2 border-[var(--border)] bg-[var(--bg-secondary)] p-2 text-sm font-medium normal-case"
              >
                <option value="beginner">Beginner · 4×4</option>
                <option value="normal">Normal · 5×5</option>
                <option value="expert">Expert · 6×6</option>
              </select>
            </label>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => startSoloWumpus(soloNextDifficulty)}
                className="retro-btn-primary rounded-lg px-4 py-2 text-xs"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={() => startSoloWumpus(soloWumpusDifficulty)}
                className="retro-btn rounded-lg px-4 py-2 text-xs"
              >
                New Dungeon
              </button>
              <button
                type="button"
                onClick={returnFromSoloWumpus}
                className="retro-btn rounded-lg px-4 py-2 text-xs"
              >
                Return to Game Library
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Host Dialog Modal */}
      <HostModal
        isOpen={isHostModalOpen}
        onClose={() => setIsHostModalOpen(false)}
        onStartHost={handleStartHost}
        initialGameId={hostPresetGameId}
        initialWumpusMode={hostPresetWumpusMode}
        initialWumpusDifficulty={hostPresetWumpusDifficulty}
        defaultPlayerName={playerName}
        defaultAvatar={avatar}
      />

      {/* Join Dialog Modal */}
      <JoinModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        onConnectAndJoin={handleConnectAndJoin}
        defaultPlayerName={playerName}
        defaultAvatar={avatar}
        initialHost={localIp}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        currentTheme={theme}
        onSelectTheme={setTheme}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          soundService.setEnabled(next);
          setSoundEnabled(next);
        }}
        playerName={playerName}
        onUpdatePlayerName={setPlayerName}
        avatar={avatar}
        onUpdateAvatar={setAvatar}
      />

      {/* About & Credits Modal */}
      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />

    </div>
  );
}
