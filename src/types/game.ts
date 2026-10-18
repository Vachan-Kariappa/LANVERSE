export type GameId =
  | 'chess'
  | 'connect4'
  | 'chainReaction'
  | 'bingo'
  | 'colorCards'
  | 'guessWho'
  | 'ludo'
  | 'dotsAndBoxes'
  | 'nineMensMorris'
  | 'wumpus';

export type AnimalAvatar = 'dog' | 'parrot' | 'hamster' | 'goldfish' | 'chameleon';

export type ThemeMode = 'light' | 'dark' | 'fruity' | 'neon';

export type ChessTimeControl = '3min' | '10min' | '15min' | '25min' | 'classic';
export type ChessBoardTheme = 'classic-wood' | 'ivory-sage' | 'midnight' | 'arcade-neon';
export type ChessPieceSet = 'classic' | 'retro-comic' | 'pixel-arcade';

export interface Player {
  id: string;
  name: string;
  avatar: AnimalAvatar;
  color?: string;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  score: number;
  ping?: number;
  joinedAt: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: AnimalAvatar;
  text: string;
  timestamp: number;
  isSystem?: boolean;
}

export interface ReactionItem {
  id: string;
  emoji: string;
  senderName: string;
  x: number; // percentage 10-90
  timestamp: number;
}

export interface GameCatalogItem {
  id: GameId;
  name: string;
  subtitle: string;
  description: string;
  category: 'Strategy' | 'Casual' | 'Party' | 'Classic';
  minPlayers: number;
  maxPlayers: number;
  estimatedTime: string;
  badgeColor: string;
  iconName: string;
  rules: string[];
}

export interface ChessClockState {
  whiteRemainingMs: number;
  blackRemainingMs: number;
  activeColor: 'w' | 'b' | null;
  lastUpdateTimestamp: number;
  isTimed: boolean;
  timeControl: ChessTimeControl;
}

export interface ChessGameState {
  fen: string;
  turn: 'w' | 'b';
  history: string[];
  capturedWhite: string[];
  capturedBlack: string[];
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  drawReason?: string;
  clock: ChessClockState;
  players: {
    white: string | null; // playerId
    black: string | null;
  };
}

export interface Connect4GameState {
  grid: (string | null)[][]; // 6 rows x 7 cols
  currentTurn: string; // playerId
  winner: string | null;
  winningLine: [number, number][] | null;
  isDraw: boolean;
  playerColors: Record<string, string>;
}

export interface ChainReactionCell {
  count: number;
  ownerId: string | null;
  maxCapacity: number;
}

export interface ChainReactionGameState {
  rows: number;
  cols: number;
  grid: ChainReactionCell[][];
  turnOrder: string[];
  currentTurnIndex: number;
  eliminatedPlayerIds: string[];
  winner: string | null;
  movesMade: number;
}

export interface BingoGameState {
  cards: Record<string, number[][]>; // playerId -> 5x5 card
  marked: Record<string, boolean[][]>; // playerId -> 5x5 marked
  calledNumbers: number[];
  currentNumber: number | null;
  callIntervalMs: number;
  winner: string | null;
  winningLines: Record<string, string[]>;
}

export type UnoColor = 'red' | 'blue' | 'green' | 'yellow' | 'wild';
export type UnoValue =
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4';

export interface UnoCard {
  id: string;
  color: UnoColor;
  value: UnoValue;
}

export interface ColorCardsGameState {
  hands: Record<string, UnoCard[]>;
  drawPileCount: number;
  discardTopCard: UnoCard;
  currentColor: 'red' | 'blue' | 'green' | 'yellow';
  turnOrder: string[];
  currentTurnIndex: number;
  direction: 1 | -1;
  hasDrawnCard: boolean;
  unoCalledBy: string[]; // players who safely called UNO
  winner: string | null;
  lastActionMessage?: string;
}

export interface PersonaTrait {
  gender: 'male' | 'female';
  hairColor: 'black' | 'blonde' | 'brown' | 'ginger' | 'white';
  hasGlasses: boolean;
  hasHat: boolean;
  hasFacialHair: boolean;
  expression: 'smile' | 'smirk' | 'serious';
  accessory: 'none' | 'earring' | 'scarf' | 'badge';
}

export interface PersonaCharacter {
  id: number;
  name: string;
  traits: PersonaTrait;
}

export interface GuessWhoGameState {
  characters: PersonaCharacter[];
  assignedPersonas: Record<string, PersonaCharacter>; // playerId -> secret persona
  flippedCards: Record<string, number[]>; // playerId -> array of flipped down character IDs
  currentTurn: string;
  questionLog: {
    id: string;
    askerId: string;
    responderId: string;
    question: string;
    answer: 'yes' | 'no';
    answeredAt: number;
  }[];
  winner: string | null;
  gameStatus: 'asking' | 'answering' | 'ended';
  currentQuestion?: string;
  currentQuestionId?: string;
  currentQuestionAskerId?: string;
}

export interface LudoToken {
  id: number;
  color: 'red' | 'green' | 'yellow' | 'blue';
  position: number; // -1 for home base, 0-51 on main track, 52-57 home stretch
  isFinished: boolean;
}

export interface LudoGameState {
  playerColors: Record<string, 'red' | 'green' | 'yellow' | 'blue'>;
  tokens: Record<string, LudoToken[]>;
  currentTurnColor: 'red' | 'green' | 'yellow' | 'blue';
  currentTurnPlayerId: string;
  currentDiceRoll: number | null;
  hasRolled: boolean;
  eligibleTokens: number[];
  winner: string | null;
}

export interface DotsAndBoxesLine {
  id: string; // e.g. "h-0-1" or "v-1-2"
  type: 'h' | 'v';
  r: number;
  c: number;
  claimedBy: string | null;
}

export interface DotsAndBoxesBox {
  r: number;
  c: number;
  claimedBy: string | null;
}

export interface DotsAndBoxesGameState {
  gridSize: number; // e.g. 4 for 3x3 boxes
  horizontalLines: DotsAndBoxesLine[][];
  verticalLines: DotsAndBoxesLine[][];
  boxes: DotsAndBoxesBox[][];
  currentTurn: string;
  scores: Record<string, number>;
  winner: string | null;
}

export interface NineMensPoint {
  id: number; // 0 to 23
  ring: number; // 0 (outer), 1 (middle), 2 (inner)
  position: number; // 0-7 clockwise
  ownerId: string | null;
}

export interface NineMensMorrisGameState {
  points: NineMensPoint[];
  phase: 'placing' | 'moving' | 'flying';
  unplacedPieces: Record<string, number>; // playerId -> count of unplaced
  piecesOnBoard: Record<string, number>; // playerId -> count on board
  currentTurn: string;
  mustRemoveOpponentPiece: boolean;
  winner: string | null;
  lastMillFormed: boolean;
}

export type WumpusMode = 'classic' | 'cooperative' | 'competitive';
export type WumpusGameMode = WumpusMode | 'solo';
export type WumpusDifficulty = 'beginner' | 'normal' | 'expert';
export type WumpusDirection = 'north' | 'east' | 'south' | 'west';
export type WumpusKnowledgeAnnotation = 'safe' | 'suspected_pit' | 'suspected_wumpus' | 'hazard' | 'clear';
export type WumpusAction = 'move' | 'turnLeft' | 'turnRight' | 'grab' | 'shoot' | 'climb' | 'mark';

export interface WumpusPlayerState {
  playerId: string;
  name: string;
  avatar: AnimalAvatar;
  x: number;
  y: number;
  direction: WumpusDirection;
  alive: boolean;
  escaped: boolean;
  goldCollected: number;
  arrowsRemaining: number;
  score: number;
  deathReason?: string;
}

export interface WumpusDiscoveredRoom {
  x: number;
  y: number;
  visited: boolean;
  stench: boolean;
  breeze: boolean;
  glitter: boolean;
  isExit: boolean;
  hasGold: boolean;
  annotation?: WumpusKnowledgeAnnotation;
}

export interface WumpusLogEntry {
  id: string;
  timestamp: number;
  text: string;
  type: 'move' | 'percept' | 'gold' | 'combat' | 'death' | 'escape' | 'system';
}

export interface WumpusGameState {
  gridSize: number; // 4, 6, or 8
  difficulty: WumpusDifficulty;
  mode: WumpusGameMode;
  exitPosition: [number, number];
  players: Record<string, WumpusPlayerState>;
  turnOrder: string[];
  currentTurnPlayerId: string;
  wumpusAlive: boolean;
  discoveredRooms: Record<string, WumpusDiscoveredRoom>; // key "x,y"
  eventLog: WumpusLogEntry[];
  teamGoldRemaining: number;
  winner: string | null; // playerId, 'team', 'wumpus'
  winReason?: string;
  isGameOver: boolean;
}

export type AnyGameState =
  | ChessGameState
  | Connect4GameState
  | ChainReactionGameState
  | BingoGameState
  | ColorCardsGameState
  | GuessWhoGameState
  | LudoGameState
  | DotsAndBoxesGameState
  | NineMensMorrisGameState
  | WumpusGameState;

export interface RoomConfig {
  selectedGame: GameId;
  chessTimeControl?: ChessTimeControl;
  wumpusMode?: WumpusMode;
  wumpusDifficulty?: WumpusDifficulty;
}

export interface RoomState {
  code: string;
  hostAddress: string;
  hostPort: number;
  status: 'lobby' | 'playing' | 'game_over';
  selectedGame: GameId;
  config: RoomConfig;
  players: Player[];
  gameState: AnyGameState | null;
  chatMessages: ChatMessage[];
  winner: string | null;
  createdAt: number;
}

// Client to Server WebSocket Messages
export type ClientMessage =
  | { type: 'HOST_ROOM'; payload: { playerName: string; avatar: AnimalAvatar; selectedGame?: GameId; chessTimeControl?: ChessTimeControl; wumpusMode?: WumpusMode; wumpusDifficulty?: WumpusDifficulty } }
  | { type: 'JOIN_ROOM'; payload: { roomCode: string; playerName: string; avatar: AnimalAvatar } }
  | { type: 'RESUME_ROOM'; payload: { roomCode: string; playerId: string } }
  | { type: 'LEAVE_ROOM' }
  | { type: 'SET_READY'; payload: { isReady: boolean } }
  | { type: 'SELECT_GAME'; payload: { gameId: GameId; chessTimeControl?: ChessTimeControl; wumpusMode?: WumpusMode; wumpusDifficulty?: WumpusDifficulty } }
  | { type: 'SET_CHESS_CONFIG'; payload: { timeControl: ChessTimeControl } }
  | { type: 'SET_WUMPUS_CONFIG'; payload: { mode?: WumpusMode; difficulty?: WumpusDifficulty } }
  | { type: 'START_GAME' }
  | { type: 'RESTART_GAME' }
  | { type: 'RETURN_TO_LOBBY' }
  | { type: 'GAME_ACTION'; payload: { action: string; data?: any } }
  | { type: 'SEND_CHAT'; payload: { text: string } }
  | { type: 'SEND_REACTION'; payload: { emoji: string } }
  | { type: 'PING'; payload: { timestamp: number } };

// Server to Client WebSocket Messages
export type ServerMessage =
  | { type: 'ROOM_CREATED'; payload: { room: RoomState; playerId: string } }
  | { type: 'ROOM_JOINED'; payload: { room: RoomState; playerId: string } }
  | { type: 'ROOM_RESUMED'; payload: { room: RoomState; playerId: string } }
  | { type: 'ROOM_CLOSED'; payload: { roomCode: string; message: string } }
  | { type: 'ROOM_UPDATE'; payload: { room: RoomState } }
  | { type: 'GAME_STARTED'; payload: { room: RoomState } }
  | { type: 'GAME_UPDATE'; payload: { gameState: AnyGameState; turn?: string; winner?: string | null } }
  | { type: 'GAME_OVER'; payload: { winner: string | null; winnerName: string; reason?: string; room: RoomState } }
  | { type: 'CHAT_MESSAGE'; payload: { message: ChatMessage } }
  | { type: 'REACTION'; payload: { reaction: ReactionItem } }
  | { type: 'ERROR'; payload: { message: string; code?: string } }
  | { type: 'PONG'; payload: { timestamp: number; serverTimestamp: number } };
