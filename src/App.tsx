import React, { useState, useEffect } from 'react';
import {
  Play,
  Users,
  Wifi,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Gamepad2,
  Share2,
  Download,
  Bot
} from 'lucide-react';
import {
  AnimalAvatar,
  ChessBoardTheme,
  ChessPieceSet,
  ChessTimeControl,
  GameId,
  ReactionItem,
  RoomState,
  ServerMessage,
  ThemeMode,
  WerewolfGameState,
  LosersGambleGameState,
  FutureKingdomGameState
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
import { GAMES_CATALOG } from './data/games';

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
import { BlockadeGame } from './components/games/BlockadeGame';
import { FlipSevenGame } from './components/games/FlipSevenGame';
import { WerewolfGame } from './components/games/WerewolfGame';
import { LosersGambleGame } from './components/games/LosersGambleGame';
import { FutureKingdomGame } from './components/games/FutureKingdomGame';

export default function App() {
  // Navigation & Screen View
  const [currentTab, setCurrentTab] = useState<'home' | 'library' | 'lobby' | 'game' | 'settings' | 'about'>('home');

  // Modals
  const [isHostModalOpen, setIsHostModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [hostPresetGameId, setHostPresetGameId] = useState<GameId>('chess');
  const [initialJoinCode, setInitialJoinCode] = useState<string>('');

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

  // Local Network Information
  const [localIp, setLocalIp] = useState<string>('localhost');
  const [localPort, setLocalPort] = useState<number>(3000);

  // Active Room State
  const [room, setRoom] = useState<RoomState | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string>('');
  const [connectionState, setConnectionState] = useState<ConnectionState>('DISCONNECTED');
  const [reactions, setReactions] = useState<ReactionItem[]>([]);
  const [pendingNavigation, setPendingNavigation] = useState<'home' | 'library' | 'lobby' | 'settings' | 'about' | null>(null);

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
    if (!room || (room.status !== 'lobby' && room.status !== 'playing')) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [room?.status]);

  useEffect(() => {
    localStorage.setItem('lanverse_chess_board_theme', chessBoardTheme);
  }, [chessBoardTheme]);

  useEffect(() => {
    localStorage.setItem('lanverse_chess_piece_set', chessPieceSet);
  }, [chessPieceSet]);

  // Fetch local network info and check URL query params on mount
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

    // Check URL parameters for instant join (e.g. ?join=CODE)
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('join');
      if (code) {
        setInitialJoinCode(code.trim().toUpperCase());
        setIsJoinModalOpen(true);
      }
    }
  }, []);

  // Subscribe to socket messages and connection state
  useEffect(() => {
    const unsubState = socketService.onStateChange(state => {
      setConnectionState(state);
    });

    const unsubMsg = socketService.onMessage((msg: ServerMessage) => {
      switch (msg.type) {
        case 'ROOM_CREATED':
        case 'ROOM_JOINED': {
          setRoom(msg.payload.room);
          setMyPlayerId(msg.payload.playerId);
          socketService.setResumeSession(msg.payload.room.code, msg.payload.playerId, msg.payload.resumeToken);
          setCurrentTab('lobby');
          setIsHostModalOpen(false);
          setIsJoinModalOpen(false);
          setGameOverData(null);
          break;
        }

        case 'ROOM_RESUMED': {
          setRoom(msg.payload.room);
          setMyPlayerId(msg.payload.playerId);
          setCurrentTab(msg.payload.room.status === 'playing' ? 'game' : 'lobby');
          socketService.setResumeSession(msg.payload.room.code, msg.payload.playerId, msg.payload.resumeToken);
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
          if (msg.payload.room.selectedGame === 'werewolf' || msg.payload.room.selectedGame === 'losersGamble' || msg.payload.room.selectedGame === 'futureKingdom') setGameOverData(null);
          else {
            setGameOverData({
              winner: msg.payload.winner,
              winnerName: msg.payload.winnerName,
              reason: msg.payload.reason
            });
          }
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

        case 'WEREWOLF_CHAT_MESSAGE': {
          soundService.playWerewolfChat();
          setRoom(prev => {
            if (!prev || prev.selectedGame !== 'werewolf' || !prev.gameState) return prev;
            const gameState = prev.gameState as WerewolfGameState;
            return {
              ...prev,
              gameState: {
                ...gameState,
                chatMessages: [...gameState.chatMessages, msg.payload.message].slice(-100)
              }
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
          if (msg.payload.code === 'ROOM_KICKED') {
            alert('You have been removed from this room by the host.');
            setRoom(null);
            setMyPlayerId('');
            setCurrentTab('home');
            setGameOverData(null);
            socketService.clearResumeSession();
            socketService.disconnect();
          } else {
            alert(`LANVERSE Notice: ${msg.payload.message}`);
          }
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
    chessTimeControl: ChessTimeControl
  ) => {
    setPlayerName(hostName);
    setAvatar(hostAvatar);

    try {
      socketService.clearResumeSession();
      // Connect to local server
      await socketService.connect(localIp, localPort);
      socketService.hostRoom(hostName, hostAvatar, selectedGame, chessTimeControl, undefined, undefined, localIp, localPort);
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

    socketService.clearResumeSession();
    await socketService.connect(targetHost, targetPort);
    socketService.joinRoom(targetRoomCode, joinerName, joinerAvatar);
  };

  const handleLeaveRoom = () => {
    socketService.leaveRoom();
    socketService.clearResumeSession();
    setRoom(null);
    setMyPlayerId('');
    setCurrentTab('home');
    setGameOverData(null);
    setPendingNavigation(null);
  };

  const requestNavigation = (destination: 'home' | 'library' | 'lobby' | 'settings' | 'about') => {
    if ((room && (room.status === 'lobby' || room.status === 'playing')) && destination !== 'lobby') {
      setPendingNavigation(destination);
      return;
    }
    if (destination === 'settings') {
      setIsSettingsModalOpen(true);
      return;
    }
    if (destination === 'about') {
      setIsAboutModalOpen(true);
      return;
    }
    setCurrentTab(destination);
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

      case 'blockade':
        return (
          <BlockadeGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'flipSeven':
        return (
          <FlipSevenGame
            gameState={room.gameState as any}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'werewolf':
        return (
          <WerewolfGame
            gameState={room.gameState as WerewolfGameState}
            myPlayerId={myPlayerId}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
            onChat={text => socketService.sendWerewolfChat(text)}
            onReturnToLobby={() => {
              if (isHost) {
                if (window.confirm('Return the entire room to the lobby?')) {
                  socketService.returnToLobby();
                }
              }
              else setPendingNavigation('home');
            }}
          />
        );

      case 'futureKingdom':
        return (
          <FutureKingdomGame
            gameState={room.gameState as FutureKingdomGameState}
            myPlayerId={myPlayerId}
            players={room.players}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
          />
        );

      case 'losersGamble':
        return (
          <LosersGambleGame
            gameState={room.gameState as LosersGambleGameState}
            myPlayerId={myPlayerId}
            isHost={isHost}
            onAction={(action, data) => socketService.sendGameAction(action, data)}
            onRestart={() => socketService.restartGame()}
            onReturnToLobby={() => {
              if (isHost) {
                if (window.confirm('Return the entire room to the lobby?')) {
                  socketService.returnToLobby();
                }
              } else {
                setPendingNavigation('home');
              }
            }}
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

      {pendingNavigation && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="retro-box-lg w-full max-w-md rounded-2xl p-5 bg-[var(--surface)] border-2 border-[var(--border)] space-y-4 text-center">
            <h2 className="font-arcade text-base text-[var(--text-primary)]">
              Active Session
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              You're currently in an active game. Leaving may interrupt your session. Are you sure you want to leave?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingNavigation(null)}
                className="retro-btn text-xs px-4 py-2 rounded-lg"
              >
                Stay in Game
              </button>
              <button
                type="button"
                onClick={() => {
                  const destination = pendingNavigation;
                  handleLeaveRoom();
                  if (destination === 'settings') setIsSettingsModalOpen(true);
                  else if (destination === 'about') setIsAboutModalOpen(true);
                  else setCurrentTab(destination);
                }}
                className="retro-btn-primary text-xs px-4 py-2 rounded-lg"
              >
                Leave Game
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Universal Top Bar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={tab => {
          if (tab === 'game') return;
          requestNavigation(tab);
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
                  <span>OFFLINE READY · 100% LOCAL MULTIPLAYER</span>
                </div>

                <h1 className="font-arcade text-3xl sm:text-4xl lg:text-5xl tracking-wide text-[var(--text-primary)] leading-tight">
                  LANVERSE
                </h1>
                <p className="font-mono text-base md:text-lg font-bold text-[var(--accent-primary)]">
                  “Your Network. Your Universe.”
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed font-medium">
                  Plug in over local Wi-Fi, Ethernet, or mobile hotspot. Gather friends, host zero-latency matches, and play {GAMES_CATALOG.length} complete multiplayer games without internet game servers or accounts.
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

                  <button
                    onClick={async () => {
                      soundService.playClick();
                      await handleStartHost(playerName, avatar, 'connect4', '10min');
                      setTimeout(() => {
                        socketService.addBot();
                      }, 400);
                    }}
                    className="retro-btn w-full sm:w-auto px-5 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-[4px_4px_0px_var(--shadow-color)] text-indigo-600 dark:text-indigo-400 font-bold"
                    title="Start an instant match with an AI Bot"
                  >
                    <Bot className="w-4 h-4" />
                    <span>Practice vs AI</span>
                  </button>

                  <a
                    href="/downloads/LANVERSE-Windows-x64.zip"
                    download="LANVERSE-Windows-x64.zip"
                    onClick={() => soundService.playClick()}
                    className="retro-btn w-full sm:w-auto px-4 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-[4px_4px_0px_var(--shadow-color)] text-[var(--accent-primary)] font-bold"
                    title="Download standalone Windows desktop build (.exe inside)"
                  >
                    <Download className="w-4 h-4" />
                    <span>Windows App Bundle (.zip)</span>
                  </a>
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
            onHostGame={gameId => {
              setHostPresetGameId(gameId);
              setIsHostModalOpen(true);
            }}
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
            onAddBot={() => socketService.addBot()}
            onRemoveBot={botId => socketService.removeBot(botId)}
            onKickPlayer={playerId => socketService.kickPlayer(playerId)}
            onSelectGuessWhoCollection={collection => socketService.setGuessWhoConfig(collection)}
            onSelectChessColour={choice => socketService.setChessConfig(room?.config.chessTimeControl || '10min', choice)}
            onSelectChainReactionBoard={shape => socketService.setChainReactionConfig(shape)}
            onSelectBlockadeMode={mode => socketService.setBlockadeConfig(mode)}
            onSelectWerewolfConfig={(discussionSeconds, voteMode) =>
              socketService.setWerewolfConfig(discussionSeconds, voteMode)
            }
            reactions={reactions}
          />
        )}

        {/* VIEW 4: ACTIVE GAMEPLAY */}
        {currentTab === 'game' && room && (
          <div className="relative">
            {renderActiveGame()}

            {/* In-game floating leave / lobby return button */}
            {room.selectedGame !== 'werewolf' && <div className="fixed bottom-4 left-4 z-30">
              <button
                onClick={() => {
                  soundService.playClick();
                  if (isHost) {
                    if (window.confirm('Return entire room to the lobby?')) {
                      socketService.returnToLobby();
                    }
                  } else {
                    setPendingNavigation('home');
                  }
                }}
                className="retro-btn text-xs px-3 py-2 rounded-lg flex items-center gap-1.5 bg-[var(--surface)] text-[var(--text-primary)] shadow-md"
              >
                <span>{isHost ? '🏠 Return Room to Lobby' : '🚪 Leave Game'}</span>
              </button>
            </div>}
          </div>
        )}

      </main>

      {/* Game Over Celebration Modal */}
      {gameOverData && room && room.selectedGame !== 'losersGamble' && (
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

      {/* Host Dialog Modal */}
      <HostModal
        isOpen={isHostModalOpen}
        onClose={() => setIsHostModalOpen(false)}
        onStartHost={handleStartHost}
        initialGameId={hostPresetGameId}
        defaultPlayerName={playerName}
        defaultAvatar={avatar}
      />

      {/* Join Dialog Modal */}
      <JoinModal
        isOpen={isJoinModalOpen}
        onClose={() => {
          setIsJoinModalOpen(false);
          setInitialJoinCode('');
        }}
        onConnectAndJoin={handleConnectAndJoin}
        defaultPlayerName={playerName}
        defaultAvatar={avatar}
        initialRoomCode={initialJoinCode}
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
