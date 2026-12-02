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
  | 'wumpus'
  | 'blockade'
  | 'flipSeven'
  | 'werewolf'
  | 'losersGamble'
  | 'futureKingdom';

export type AnimalAvatar = 'dog' | 'parrot' | 'hamster' | 'goldfish' | 'chameleon';

export type ThemeMode = 'light' | 'dark' | 'fruity' | 'neon';

export type ChessTimeControl = '3min' | '10min' | '15min' | '25min' | 'classic';
export type ChessColourChoice = 'white' | 'black' | 'random';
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
  isBot?: boolean;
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
  category: 'Strategy' | 'Casual' | 'Party' | 'Classic' | 'Card / Strategy' | 'Social Deduction / Party' | 'Strategy / Card Deduction' | 'Strategy / Card Warfare';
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
  id: string;
  count: number;
  ownerId: string | null;
  maxCapacity: number;
  neighbours: string[];
  row: number;
  col: number;
}

export type ChainReactionBoardShape = 'classic' | 'pentagon' | 'octagon' | 'hexagon';

export type ChainReactionExplosionEvent =
  | { type: 'place'; cellId: string; playerId: string; countAfter: number }
  | { type: 'threshold'; cellId: string; count: number }
  | { type: 'explode'; cellId: string; playerId: string; neighbourIds: string[] }
  | { type: 'travel'; cellId: string; neighbourId: string; playerId: string; countAfter: number }
  | { type: 'winningMove'; playerId: string };

export interface ChainReactionGameState {
  rows: number;
  cols: number;
  grid: ChainReactionCell[][];
  cells: ChainReactionCell[];
  shape: ChainReactionBoardShape;
  turnOrder: string[];
  currentTurnIndex: number;
  eliminatedPlayerIds: string[];
  winner: string | null;
  movesMade: number;
  lastMoveEvents: ChainReactionExplosionEvent[];
  revision: number;
}

export type BlockadeMode = 'duel' | 'free-for-all';
export type BlockadeWallOrientation = 'horizontal' | 'vertical';

export interface BlockadePosition {
  row: number;
  col: number;
}

export interface BlockadePawn {
  playerId: string;
  position: BlockadePosition;
  goal: 'north' | 'south' | 'east' | 'west';
  color: string;
}

export interface BlockadeWall {
  id: string;
  playerId: string;
  orientation: BlockadeWallOrientation;
  row: number;
  col: number;
}

export interface BlockadeGameState {
  boardSize: 9;
  mode: BlockadeMode;
  pawns: BlockadePawn[];
  walls: BlockadeWall[];
  wallsRemaining: Record<string, number>;
  turnOrder: string[];
  currentTurnPlayerId: string;
  winner: string | null;
  turnNumber: number;
  legalMoves: BlockadePosition[];
  lastAction: 'move' | 'wall' | null;
}

export type FlipSevenModifier = 'plus2' | 'plus4' | 'plus6' | 'plus8' | 'plus10' | 'multiplier2';
export type FlipSevenActionCard = 'freeze' | 'flipThree' | 'secondChance';
export type FlipSevenCard =
  | { id: string; kind: 'number'; value: number }
  | { id: string; kind: 'modifier'; modifier: FlipSevenModifier; artVariant: number }
  | { id: string; kind: 'action'; action: FlipSevenActionCard; artVariant: number };
export type FlipSevenPlayerStatus = 'active' | 'stayed' | 'busted' | 'frozen';
export type FlipSevenPhase = 'dealing' | 'playing' | 'targeting' | 'flip-three' | 'round-summary' | 'match-over';
export type FlipSevenChoiceKind = 'freeze' | 'flip-three' | 'second-chance';

export interface FlipSevenPendingChoice {
  kind: FlipSevenChoiceKind;
  sourcePlayerId: string;
  promptPlayerId: string;
  eligibleTargetIds: string[];
}

export interface FlipSevenPlayerState {
  id: string;
  name: string;
  avatar: AnimalAvatar;
  score: number;
  cards: FlipSevenCard[];
  status: FlipSevenPlayerStatus;
  secondChance: boolean;
  roundScore: number;
  scoreBanked: boolean;
  completedFlipSeven: boolean;
  tiebreakerEliminated: boolean;
}

export interface FlipSevenRoundSummary {
  roundNumber: number;
  reason: 'all-players-finished' | 'flip-seven';
  tiebreaker: boolean;
  scores: Record<string, number>;
  statuses: Record<string, FlipSevenPlayerStatus>;
}

export interface FlipSevenGameEvent {
  id: number;
  type:
    | 'card-drawn'
    | 'duplicate-saved'
    | 'bust'
    | 'freeze'
    | 'flip-three'
    | 'second-chance-held'
    | 'second-chance-gifted'
    | 'modifier'
    | 'stay'
    | 'flip-seven'
    | 'round-started'
    | 'round-ended'
    | 'match-won'
    | 'target-required';
  playerId?: string;
  targetId?: string;
  card?: FlipSevenCard;
  amount?: number;
  message: string;
}

export interface FlipSevenGameState {
  players: FlipSevenPlayerState[];
  turnOrder: string[];
  currentTurnPlayerId: string | null;
  phase: FlipSevenPhase;
  pendingChoice: FlipSevenPendingChoice | null;
  roundNumber: number;
  tiebreaker: boolean;
  targetScore: 200;
  drawPileCount: number;
  discardCount: number;
  lastRoundSummary: FlipSevenRoundSummary | null;
  winner: string | null;
  winnerReason: string | null;
  events: FlipSevenGameEvent[];
}

export type LosersGambleCardId = 'crown' | 'gem' | 'cat' | 'bomb' | 'jester';
export type LosersGamblePhase = 'guessing' | 'reveal-pending' | 'round-summary' | 'final-reveal' | 'match-over';

export interface LosersGamblePlayerState {
  id: string;
  name: string;
  avatar: AnimalAvatar;
  isHouse: boolean;
  isConnected: boolean;
  isLocked: boolean;
  score: number;
  roundScores: number[];
}

export interface LosersGambleGuessResult {
  playerId: string;
  name: string;
  isHouse: boolean;
  guesses: (LosersGambleCardId | null)[];
  correctCount: number;
  comboBonus: number;
  basePoints: number;
  adjustmentPoints: number;
  points: number;
  scoreBeforeRound: number;
  scoreAfterRound: number;
}

export interface LosersGambleRoundSummary {
  roundNumber: number;
  lineup: LosersGambleCardId[];
  results: LosersGambleGuessResult[];
}

export interface LosersGambleFinalReceipt {
  roundHistory: LosersGambleRoundSummary[];
  houseFinalScore: number;
  houseAdjustment: number;
  scoreDifferences: {
    playerId: string;
    name: string;
    score: number;
    difference: number;
  }[];
}

export interface LosersGambleGameState {
  phase: LosersGamblePhase;
  phaseEndsAt: number;
  phaseDurationSeconds: number;
  roundNumber: number;
  players: LosersGamblePlayerState[];
  slots: { index: number; card: LosersGambleCardId | null }[];
  myPlayerId: string;
  myGuesses: (LosersGambleCardId | null)[];
  roundHistory: LosersGambleRoundSummary[];
  currentResults: LosersGambleGuessResult[] | null;
  winner: string | null;
  winnerReason: string | null;
  finalReceipt: LosersGambleFinalReceipt | null;
}

export type FutureKingdomChampion =
  | 'king' | 'queen' | 'minister' | 'soldier' | 'archer'
  | 'monk' | 'farmer' | 'beggar' | 'jeweller' | 'elephant'
  | 'mighty-eagle';

export type FutureKingdomCombo = 'peoples-revolt' | 'royal-treasury' | 'iron-siege' | 'shadow-council';
export type FutureKingdomPhase =
  | 'drafting' | 'reveal' | 'resolution' | 'iron-siege-targeting'
  | 'round-summary' | 'sudden-death' | 'match-over';

export interface FutureKingdomPlayerState {
  id: string;
  name: string;
  avatar: AnimalAvatar;
  isConnected: boolean;
  hearts: number;
  maxHearts: number;
  hand: FutureKingdomChampion[];
  selected: FutureKingdomChampion[];
  locked: boolean;
  netGlory: number;
  eliminated: boolean;
  bans: FutureKingdomChampion[];
  handSizeLimit: number;
  eagleAscended: boolean;
  eagleStreak: number;
  comboStreak: number;
  triggeredCombo: FutureKingdomCombo | null;
  primaryCombo: FutureKingdomCombo | null;
}

export interface FutureKingdomCombatResult {
  attackerId: string;
  defenderId: string;
  attackerGlory: number;
  defenderGlory: number;
  detail: { attacker: FutureKingdomChampion; defender: FutureKingdomChampion; result: -1 | 0 | 1 }[];
}

export interface FutureKingdomRoundEvent {
  id: number;
  type: 'reveal' | 'glory' | 'damage' | 'heal' | 'combo' | 'ban' | 'hand-size' | 'eagle' | 'elimination' | 'wipeout' | 'sudden-death';
  message: string;
  playerId?: string;
  targetId?: string;
  value?: number;
  champions?: FutureKingdomChampion[];
}

export interface FutureKingdomGameState {
  phase: FutureKingdomPhase;
  phaseEndsAt: number;
  phaseDurationSeconds: number;
  roundNumber: number;
  players: FutureKingdomPlayerState[];
  livingPlayerIds: string[];
  myPlayerId: string;
  mySelected: FutureKingdomChampion[];
  myPrimaryCombo: FutureKingdomCombo | null;
  availableDraftPool: FutureKingdomChampion[];
  combatResults: FutureKingdomCombatResult[];
  events: FutureKingdomRoundEvent[];
  winner: string | null;
  winnerName: string | null;
  winnerReason: string | null;
  suddenDeath: boolean;
  ironSiegeTargetPhase: boolean;
  ironSiegePromptPlayerId: string | null;
  ironSiegeEligibleTargets: FutureKingdomChampion[];
}

export type WerewolfRole = 'werewolf' | 'seer' | 'doctor' | 'hunter' | 'villager';
export type WerewolfTeam = 'village' | 'werewolves';
export type WerewolfPhase =
  | 'role-reveal'
  | 'night'
  | 'dawn'
  | 'hunter-revenge'
  | 'day-discussion'
  | 'day-voting'
  | 'match-over';
export type WerewolfChatChannel = 'village' | 'wolves' | 'ghosts';
export type WerewolfVoteMode = 'public' | 'anonymous';

export interface WerewolfPublicPlayer {
  id: string;
  name: string;
  avatar: AnimalAvatar;
  isAlive: boolean;
  isConnected: boolean;
  revealedRole: WerewolfRole | null;
  hasSubmittedAction: boolean;
}

export interface WerewolfInvestigationResult {
  targetId: string;
  targetName: string;
  result: 'WEREWOLF' | 'VILLAGE';
  night: number;
}

export interface WerewolfChatMessage {
  id: string;
  channel: WerewolfChatChannel;
  senderId: string;
  senderName: string;
  senderAvatar: AnimalAvatar;
  text: string;
  timestamp: number;
}

export interface WerewolfGameEvent {
  id: number;
  type: 'phase' | 'elimination' | 'protected' | 'vote-result' | 'victory' | 'disconnect';
  message: string;
  playerId?: string;
  revealedRole?: WerewolfRole;
}

export interface WerewolfGameState {
  phase: WerewolfPhase;
  phaseEndsAt: number;
  phaseDurationSeconds: number;
  nightNumber: number;
  players: WerewolfPublicPlayer[];
  myPlayerId: string;
  myRole: WerewolfRole | null;
  wolfTeammates: Pick<WerewolfPublicPlayer, 'id' | 'name' | 'avatar'>[];
  investigationResults: WerewolfInvestigationResult[];
  eligibleTargetIds: string[];
  hasSubmittedAction: boolean;
  myActionTargetId: string | null;
  voteMode: WerewolfVoteMode;
  publicVotes: { voterId: string; targetId: string | 'skip' }[] | null;
  voteTally: Record<string, number> | null;
  lastEliminatedPlayerId: string | null;
  winnerTeam: WerewolfTeam | null;
  winnerReason: string | null;
  chatMessages: WerewolfChatMessage[];
  events: WerewolfGameEvent[];
}

export interface BingoGameState {
  cards: Record<string, number[][]>; // The requesting player's 5x5 card
  marked: Record<string, boolean[][]>; // The requesting player's marked cells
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
  hands: Record<string, UnoCard[]>; // Own hand only in client snapshots
  handCounts: Record<string, number>;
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
  image: string;
  collection: GuessWhoCollection;
}

export type GuessWhoCollection = 'everyday' | 'fantasy' | 'cartoon';

export interface GuessWhoGameState {
  characters: PersonaCharacter[];
  assignedPersonas: Record<string, PersonaCharacter>; // playerId -> secret persona
  collection: GuessWhoCollection; // playerId -> secret persona
  flippedCards: Record<string, number[]>; // playerId -> array of flipped down character IDs
  currentTurn: string;
  questionLog: {
    askerId: string;
    question: string;
    answer: 'yes' | 'no';
  }[];
  winner: string | null;
  gameStatus: 'asking' | 'answering' | 'ended';
  currentQuestion?: string;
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
  waitingForRoll: boolean;
  consecutiveSixes: number;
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
  isDraw: boolean;
  lastMillFormed: boolean;
}

export type WumpusMode = 'classic' | 'cooperative' | 'competitive';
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
  mode: WumpusMode;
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
  | WumpusGameState
  | BlockadeGameState
  | FlipSevenGameState
  | WerewolfGameState
  | LosersGambleGameState
  | FutureKingdomGameState;

export interface RoomConfig {
  selectedGame: GameId;
  chessTimeControl?: ChessTimeControl;
  wumpusMode?: WumpusMode;
  wumpusDifficulty?: WumpusDifficulty;
  guessWhoCollection?: GuessWhoCollection;
  chessColourChoice?: ChessColourChoice;
  chainReactionBoardShape?: ChainReactionBoardShape;
  blockadeMode?: BlockadeMode;
  werewolfDiscussionSeconds?: number;
  werewolfVoteMode?: WerewolfVoteMode;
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
  turnOrder: string[];
  previousWinner: string | null;
  hasPlayedBefore: boolean;
  createdAt: number;
}

// Client to Server WebSocket Messages
export type ClientMessage =
  | { type: 'HOST_ROOM'; payload: { playerName: string; avatar: AnimalAvatar; selectedGame?: GameId; chessTimeControl?: ChessTimeControl; wumpusMode?: WumpusMode; wumpusDifficulty?: WumpusDifficulty; hostAddress?: string; hostPort?: number } }
  | { type: 'JOIN_ROOM'; payload: { roomCode: string; playerName: string; avatar: AnimalAvatar } }
  | { type: 'RESUME_ROOM'; payload: { roomCode: string; playerId: string; resumeToken: string } }
  | { type: 'LEAVE_ROOM' }
  | { type: 'SET_READY'; payload: { isReady: boolean } }
  | { type: 'SELECT_GAME'; payload: { gameId: GameId; chessTimeControl?: ChessTimeControl; wumpusMode?: WumpusMode; wumpusDifficulty?: WumpusDifficulty } }
  | { type: 'SET_CHESS_CONFIG'; payload: { timeControl: ChessTimeControl; colourChoice?: ChessColourChoice } }
  | { type: 'SET_WUMPUS_CONFIG'; payload: { mode?: WumpusMode; difficulty?: WumpusDifficulty } }
  | { type: 'SET_GUESS_WHO_CONFIG'; payload: { collection: GuessWhoCollection } }
  | { type: 'SET_CHAIN_REACTION_CONFIG'; payload: { boardShape: ChainReactionBoardShape } }
  | { type: 'SET_BLOCKADE_CONFIG'; payload: { mode: BlockadeMode } }
  | { type: 'SET_WEREWOLF_CONFIG'; payload: { discussionSeconds?: number; voteMode?: WerewolfVoteMode } }
  | { type: 'START_GAME' }
  | { type: 'RESTART_GAME' }
  | { type: 'RETURN_TO_LOBBY' }
  | { type: 'GAME_ACTION'; payload: { action: string; data?: any; requestId?: string } }
  | { type: 'ADD_BOT'; payload?: { name?: string } }
  | { type: 'REMOVE_BOT'; payload: { botId: string } }
  | { type: 'KICK_PLAYER'; payload: { playerId: string } }
  | { type: 'SEND_CHAT'; payload: { text: string } }
  | { type: 'WEREWOLF_CHAT'; payload: { text: string } }
  | { type: 'SEND_REACTION'; payload: { emoji: string } }
  | { type: 'PING'; payload: { timestamp: number } };

// Server to Client WebSocket Messages
export type ServerMessage =
  | { type: 'ROOM_CREATED'; payload: { room: RoomState; playerId: string; resumeToken: string } }
  | { type: 'ROOM_JOINED'; payload: { room: RoomState; playerId: string; resumeToken: string } }
  | { type: 'ROOM_RESUMED'; payload: { room: RoomState; playerId: string; resumeToken: string } }
  | { type: 'ROOM_UPDATE'; payload: { room: RoomState } }
  | { type: 'GAME_STARTED'; payload: { room: RoomState } }
  | { type: 'GAME_UPDATE'; payload: { gameState: AnyGameState; turn?: string; winner?: string | null } }
  | { type: 'GAME_OVER'; payload: { winner: string | null; winnerName: string; reason?: string; room: RoomState } }
  | { type: 'CHAT_MESSAGE'; payload: { message: ChatMessage } }
  | { type: 'WEREWOLF_CHAT_MESSAGE'; payload: { message: WerewolfChatMessage } }
  | { type: 'REACTION'; payload: { reaction: ReactionItem } }
  | { type: 'ERROR'; payload: { message: string; code?: string } }
  | { type: 'PONG'; payload: { timestamp: number } };
