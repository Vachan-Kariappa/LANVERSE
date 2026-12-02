import { WebSocket } from 'ws';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import {
  AnimalAvatar,
  BlockadeMode,
  ChatMessage,
  ChessTimeControl,
  ClientMessage,
  GameId,
  Player,
  ReactionItem,
  RoomState,
  ServerMessage,
  WerewolfChatChannel,
  WerewolfChatMessage,
  WerewolfVoteMode
} from '../src/types/game';
import { ServerChessGame } from './games/chess';
import { ServerConnect4Game } from './games/connect4';
import { ServerChainReactionGame } from './games/chainReaction';
import { ServerBlockadeGame } from './games/blockade';
import { ServerFlipSevenGame } from './games/flipSeven';
import { ServerWerewolfGame } from './games/werewolf';
import { ServerLosersGambleGame } from './games/losersGamble';
import { ServerFutureKingdomGame } from './games/futureKingdom';
import { ServerBingoGame } from './games/bingo';
import { ServerColorCardsGame } from './games/colorCards';
import { ServerGuessWhoGame } from './games/guessWho';
import { ServerLudoGame } from './games/ludo';
import { ServerDotsAndBoxesGame } from './games/dotsAndBoxes';
import { ServerNineMensMorrisGame } from './games/nineMensMorris';
import { ServerWumpusGame } from './games/wumpus';
import { getServerNetworkInfo } from './network';
import { createFairTurnOrder } from './turnOrder';
import { GAMES_CATALOG } from '../src/data/games';

interface ActiveRoom {
  state: RoomState;
  gameEngine: any | null;
  resumeTokens: Map<string, string>;
  isStarting?: boolean;
  chainReactionResolving?: boolean;
  chainReactionResolutionTimer?: NodeJS.Timeout | null;
  chessClockTimer?: NodeJS.Timeout | null;
  bingoTicker?: NodeJS.Timeout | null;
  botTurnTimer?: NodeJS.Timeout | null;
  flipSevenAfkTimer?: NodeJS.Timeout | null;
  werewolfPhaseTimer?: NodeJS.Timeout | null;
  losersGamblePhaseTimer?: NodeJS.Timeout | null;
  futureKingdomPhaseTimer?: NodeJS.Timeout | null;
  werewolfChatHistory?: Record<WerewolfChatChannel, WerewolfChatMessage[]>;
  processedGameRequests: Map<string, string[]>;
  previousWinnerId: string | null;
  hasPlayedBefore: boolean;
}

export class RoomManager {
  private rooms: Map<string, ActiveRoom> = new Map();
  // Socket -> { roomId, playerId }
  private socketMap: Map<WebSocket, { roomId: string; playerId: string }> = new Map();
  // PlayerId -> WebSocket
  private playerSockets: Map<string, WebSocket> = new Map();
  private disconnectTimers: Map<string, NodeJS.Timeout> = new Map();

  constructor(
    private defaultPort: number = 3000,
    private readonly flipSevenRandomInt?: (maxExclusive: number) => number
  ) {}

  public handleConnection(ws: WebSocket): void {
    ws.on('message', (raw: string) => {
      try {
        const msg: ClientMessage = JSON.parse(raw.toString());
        this.handleClientMessage(ws, msg);
      } catch (err: any) {
        this.sendError(ws, 'Malformed message payload');
      }
    });

    ws.on('close', () => {
      this.handleDisconnect(ws);
    });

    ws.on('error', () => {
      this.handleDisconnect(ws);
    });
  }

  private handleClientMessage(ws: WebSocket, msg: ClientMessage): void {
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') {
      this.sendError(ws, 'Malformed message payload.');
      return;
    }
    switch (msg.type) {
      case 'HOST_ROOM': {
        if (this.socketMap.has(ws)) {
          this.sendError(ws, 'This connection already belongs to a room.');
          return;
        }
        const {
          playerName,
          avatar,
          selectedGame = 'chess',
          chessTimeControl = '10min',
          wumpusMode = 'cooperative',
          wumpusDifficulty = 'normal',
          hostAddress: clientHostAddress,
          hostPort: clientHostPort
        } = msg.payload;

        const netInfo = getServerNetworkInfo(this.defaultPort);
        let advertisedHost = netInfo.primaryIp;
        if (clientHostAddress && clientHostAddress !== 'localhost' && clientHostAddress !== '127.0.0.1') {
          advertisedHost = clientHostAddress;
        } else if (advertisedHost === '127.0.0.1' && clientHostAddress) {
          advertisedHost = clientHostAddress;
        }
        const advertisedPort = clientHostPort || this.defaultPort;

        const roomCode = this.generateUniqueRoomCode();
        const playerId = this.generateId('p');
        const resumeToken = this.createResumeToken();
        const safeName = typeof playerName === 'string'
          ? playerName.trim().slice(0, 32) || 'Host'
          : 'Host';

        const hostPlayer: Player = {
          id: playerId,
          name: safeName,
          avatar: avatar || 'dog',
          isHost: true,
          isReady: false,
          isConnected: true,
          score: 0,
          joinedAt: Date.now()
        };

        const roomState: RoomState = {
          code: roomCode,
          hostAddress: advertisedHost,
          hostPort: advertisedPort,
          status: 'lobby',
          selectedGame,
          config: {
            selectedGame,
            chessTimeControl,
            wumpusMode,
            wumpusDifficulty,
            blockadeMode: selectedGame === 'blockade' ? 'duel' : undefined,
            werewolfDiscussionSeconds: selectedGame === 'werewolf' ? 60 : undefined,
            werewolfVoteMode: selectedGame === 'werewolf' ? 'public' : undefined
          },
          players: [hostPlayer],
          gameState: null,
          chatMessages: [
            {
              id: this.generateId('msg'),
              senderId: 'system',
              senderName: 'LANVERSE',
              senderAvatar: 'dog',
              text: `Welcome to room ${roomCode}! Host has created the room.`,
              timestamp: Date.now(),
              isSystem: true
            }
          ],
          winner: null,
          turnOrder: [hostPlayer.id],
          previousWinner: null,
          hasPlayedBefore: false,
          createdAt: Date.now()
        };

        const activeRoom: ActiveRoom = {
          state: {
            ...roomState,
            turnOrder: [hostPlayer.id],
            previousWinner: null,
            hasPlayedBefore: false
          },
          gameEngine: null,
          resumeTokens: new Map([[playerId, resumeToken]]),
          processedGameRequests: new Map(),
          previousWinnerId: null,
          hasPlayedBefore: false
        };

        this.rooms.set(roomCode, activeRoom);
        this.socketMap.set(ws, { roomId: roomCode, playerId });
        this.playerSockets.set(playerId, ws);

        this.send(ws, {
          type: 'ROOM_CREATED',
          payload: { room: roomState, playerId, resumeToken }
        });
        break;
      }

      case 'SET_BLOCKADE_CONFIG': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;
        const player = room.state.players.find(item => item.id === session.playerId);
        if (!player || !player.isHost) {
          this.sendError(ws, 'Only the host can select the Blockade mode.');
          return;
        }
        if (room.state.status !== 'lobby') {
          this.sendError(ws, 'Blockade mode can only be changed in the lobby.');
          return;
        }
        const mode = msg.payload.mode as BlockadeMode;
        if (mode !== 'duel' && mode !== 'free-for-all') {
          this.sendError(ws, 'Unknown Blockade mode.');
          return;
        }
        const playerLimit = mode === 'duel' ? 2 : 4;
        if (room.state.players.length > playerLimit) {
          this.sendError(ws, `Remove players until the room has ${playerLimit} or fewer before selecting this mode.`);
          return;
        }
        room.state.config.blockadeMode = mode;
        this.broadcastRoom(session.roomId);
        break;
      }

      case 'SET_WEREWOLF_CONFIG': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;
        const player = room.state.players.find(item => item.id === session.playerId);
        if (!player || !player.isHost) {
          this.sendError(ws, 'Only the host can configure Werewolf.');
          return;
        }
        if (room.state.status !== 'lobby') {
          this.sendError(ws, 'Werewolf settings can only be changed in the lobby.');
          return;
        }
        const { discussionSeconds, voteMode } = msg.payload;
        if (discussionSeconds !== undefined &&
            (!Number.isInteger(discussionSeconds) || discussionSeconds < 60 || discussionSeconds > 90)) {
          this.sendError(ws, 'Discussion duration must be between 60 and 90 seconds.');
          return;
        }
        if (voteMode !== undefined && voteMode !== 'public' && voteMode !== 'anonymous') {
          this.sendError(ws, 'Unknown Werewolf vote mode.');
          return;
        }
        if (discussionSeconds !== undefined) room.state.config.werewolfDiscussionSeconds = discussionSeconds;
        if (voteMode !== undefined) room.state.config.werewolfVoteMode = voteMode;
        this.broadcastRoom(session.roomId);
        break;
      }

      case 'JOIN_ROOM': {
        if (this.socketMap.has(ws)) {
          this.sendError(ws, 'This connection already belongs to a room.');
          return;
        }
        const { roomCode, playerName, avatar } = msg.payload;
        const normalizedCode = (roomCode || '').trim().toUpperCase();
        const activeRoom = this.rooms.get(normalizedCode);

        if (!activeRoom) {
          this.sendError(ws, `Room "${normalizedCode}" not found on this host.`);
          return;
        }

        if (activeRoom.state.status === 'playing') {
          this.sendError(ws, 'This match is currently in progress.');
          return;
        }

        const selectedGame = GAMES_CATALOG.find(game => game.id === activeRoom.state.selectedGame);
        const roomLimit = activeRoom.state.selectedGame === 'blockade'
          ? (activeRoom.state.config.blockadeMode === 'free-for-all' ? 4 : 2)
          : selectedGame?.maxPlayers;
        if (roomLimit && activeRoom.state.players.filter(player => player.isConnected).length >= roomLimit) {
          this.sendError(ws, `This room has reached the ${roomLimit}-player limit for ${selectedGame?.name || 'the selected game'}.`);
          return;
        }

        // Max player capacity check
        if (activeRoom.state.players.length >= 8) {
          this.sendError(ws, 'This room has reached maximum capacity.');
          return;
        }

        const playerId = this.generateId('p');
        const resumeToken = this.createResumeToken();
        const safeName = typeof playerName === 'string'
          ? playerName.trim().slice(0, 32) || `Player ${activeRoom.state.players.length + 1}`
          : `Player ${activeRoom.state.players.length + 1}`;
        const newPlayer: Player = {
          id: playerId,
          name: safeName,
          avatar: avatar || 'hamster',
          isHost: false,
          isReady: false,
          isConnected: true,
          score: 0,
          joinedAt: Date.now()
        };

        activeRoom.state.players.push(newPlayer);
        activeRoom.resumeTokens.set(playerId, resumeToken);
        activeRoom.state.chatMessages.push({
          id: this.generateId('msg'),
          senderId: 'system',
          senderName: 'LANVERSE',
          senderAvatar: newPlayer.avatar,
          text: `${newPlayer.name} has joined the universe!`,
          timestamp: Date.now(),
          isSystem: true
        });

        this.socketMap.set(ws, { roomId: normalizedCode, playerId });
        this.playerSockets.set(playerId, ws);

        this.send(ws, {
          type: 'ROOM_JOINED',
          payload: { room: activeRoom.state, playerId, resumeToken }
        });

        this.broadcastRoom(normalizedCode);
        break;
      }

      case 'RESUME_ROOM': {
        if (this.socketMap.has(ws)) {
          this.sendError(ws, 'This connection already belongs to a room.');
          return;
        }
        const roomCode = (msg.payload.roomCode || '').trim().toUpperCase();
        const room = this.rooms.get(roomCode);
        const player = room?.state.players.find(item => item.id === msg.payload.playerId);
        const suppliedToken = msg.payload.resumeToken;
        const storedToken = player ? room?.resumeTokens.get(player.id) : undefined;
        if (!room || !player || !storedToken || !this.isValidResumeToken(storedToken, suppliedToken)) {
          this.sendError(ws, 'This room session is no longer available.', 'SESSION_NOT_FOUND');
          return;
        }

        const previousSocket = this.playerSockets.get(player.id);
        if (previousSocket && previousSocket !== ws) {
          this.socketMap.delete(previousSocket);
          this.playerSockets.delete(player.id);
          previousSocket.close(4001, 'Room session resumed on another connection');
        }

        const timer = this.disconnectTimers.get(player.id);
        if (timer) {
          clearTimeout(timer);
          this.disconnectTimers.delete(player.id);
        }
        const rotatedToken = this.createResumeToken();
        room.resumeTokens.set(player.id, rotatedToken);
        player.isConnected = true;
        if (room.gameEngine instanceof ServerFutureKingdomGame) {
          room.gameEngine.setPlayerConnected(player.id, true);
          room.state.gameState = room.gameEngine.getState();
        } else if (room.gameEngine instanceof ServerWerewolfGame) {
          room.gameEngine.setPlayerConnected(player.id, true);
          room.state.gameState = room.gameEngine.getPublicState();
        } else if (room.gameEngine instanceof ServerLosersGambleGame) {
          room.gameEngine.setPlayerConnected(player.id, true);
          room.state.gameState = room.gameEngine.getState();
        }
        this.socketMap.set(ws, { roomId: roomCode, playerId: player.id });
        this.playerSockets.set(player.id, ws);
        this.send(ws, {
          type: 'ROOM_RESUMED',
          payload: {
            room: this.getRoomStateForPlayer(room, player.id),
            playerId: player.id,
            resumeToken: rotatedToken
          }
        });
        this.broadcastRoom(roomCode);
        break;
      }

      case 'SELECT_GAME': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;

        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) {
          this.sendError(ws, 'Only the host can select games.');
          return;
        }

        if (msg.payload.gameId === 'losersGamble') {
          if (room.state.status !== 'lobby') {
            this.sendError(ws, 'Loser’s Gamble can only be selected from the lobby.');
            return;
          }
          if (room.state.players.some(item => item.isBot)) {
            this.sendError(ws, 'Remove AI bots before selecting Loser’s Gamble; the House is the only automated seat.');
            return;
          }
          if (room.state.players.length > 4) {
            this.sendError(ws, 'Loser’s Gamble supports up to four human players. Remove extra players first.');
            return;
          }
        }

        room.state.selectedGame = msg.payload.gameId;
        room.state.config.selectedGame = msg.payload.gameId;
        if (msg.payload.chessTimeControl) {
          room.state.config.chessTimeControl = msg.payload.chessTimeControl;
        }
        if (msg.payload.wumpusMode) {
          room.state.config.wumpusMode = msg.payload.wumpusMode;
        }
        if (msg.payload.wumpusDifficulty) {
          room.state.config.wumpusDifficulty = msg.payload.wumpusDifficulty;
        }
        if (msg.payload.gameId === 'werewolf') {
          room.state.config.werewolfDiscussionSeconds = 60;
          room.state.config.werewolfVoteMode = 'public';
        }

        room.state.chatMessages.push({
          id: this.generateId('msg'),
          senderId: 'system',
          senderName: 'LANVERSE',
          senderAvatar: player.avatar,
          text: `Host selected game: ${msg.payload.gameId.toUpperCase()}`,
          timestamp: Date.now(),
          isSystem: true
        });
        room.state.players.forEach(player => {
          if (!player.isBot) player.isReady = false;
        });

        this.broadcastRoom(session.roomId);
        break;
      }

      case 'SET_CHESS_CONFIG': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;

        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) return;

        room.state.config.chessTimeControl = msg.payload.timeControl;
        if (msg.payload.colourChoice) {
          room.state.config.chessColourChoice = msg.payload.colourChoice;
        }
        this.broadcastRoom(session.roomId);
        break;
      }

      case 'SET_WUMPUS_CONFIG': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;

        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) return;

        if (msg.payload.mode) room.state.config.wumpusMode = msg.payload.mode;
        if (msg.payload.difficulty) room.state.config.wumpusDifficulty = msg.payload.difficulty;
        this.broadcastRoom(session.roomId);
        break;
      }

      case 'SET_GUESS_WHO_CONFIG': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;
        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) return;
        const collection = msg.payload.collection;
        if (!['everyday', 'fantasy', 'cartoon'].includes(collection)) {
          this.sendError(ws, 'Unknown Guess Who collection.');
          return;
        }
        room.state.config.guessWhoCollection = collection;
        this.broadcastRoom(session.roomId);
        break;
      }

      case 'SET_CHAIN_REACTION_CONFIG': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;
        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) return;
        const boardShape = msg.payload.boardShape;
        if (!['classic', 'pentagon', 'octagon', 'hexagon'].includes(boardShape)) {
          this.sendError(ws, 'Unknown Chain Reaction board shape.');
          return;
        }
        room.state.config.chainReactionBoardShape = boardShape;
        this.broadcastRoom(session.roomId);
        break;
      }

      case 'SET_READY': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;

        const player = room.state.players.find(p => p.id === session.playerId);
        if (player) {
          if (room.state.status !== 'lobby') {
            this.sendError(ws, 'Readiness can only be changed in the lobby.');
            return;
          }
          if (room.isStarting) {
            this.sendError(ws, 'The game is already initializing.');
            return;
          }
          player.isReady = msg.payload.isReady;
          this.broadcastRoom(session.roomId);
        }
        break;
      }

      case 'START_GAME': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;

        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) {
          this.sendError(ws, 'Only the host can start the game.');
          return;
        }

        if (room.state.status !== 'lobby') {
          this.sendError(ws, 'The game is already started.');
          return;
        }
        if (room.isStarting) {
          this.sendError(ws, 'The game is already initializing.');
          return;
        }

        const game = GAMES_CATALOG.find(item => item.id === room.state.selectedGame);
        const connectedPlayers = room.state.players.filter(item => item.isConnected);
        if (!game) {
          this.sendError(ws, 'Selected game is not available.');
          return;
        }
        if (room.state.selectedGame === 'losersGamble' && room.state.players.some(item => item.isBot)) {
          this.sendError(ws, 'Remove all AI bots before starting Loser’s Gamble; only human players may join the House game.');
          return;
        }
        if (room.state.selectedGame === 'blockade') {
          const mode = room.state.config.blockadeMode || 'duel';
          const required = mode === 'duel' ? 2 : 4;
          if (connectedPlayers.length !== required) {
            this.sendError(ws, `Blockade ${mode === 'duel' ? 'Duel' : 'Free-for-All'} requires exactly ${required} connected players.`);
            return;
          }
        } else if (connectedPlayers.length < game.minPlayers || connectedPlayers.length > game.maxPlayers) {
          this.sendError(ws, `Requires ${game.minPlayers} to ${game.maxPlayers} connected players.`);
          return;
        }
        if (connectedPlayers.some(item => !item.isReady)) {
          this.sendError(ws, 'Every player must be Ready before the game can start.');
          return;
        }

        room.isStarting = true;
        this.initiateGame(session.roomId);
        room.isStarting = false;
        break;
      }

      case 'GAME_ACTION': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room || !room.gameEngine || room.state.status !== 'playing') return;
        if (typeof msg.payload?.action !== 'string' || msg.payload.action.length > 32) {
          this.sendError(ws, 'Invalid game action.');
          return;
        }
        if (msg.payload.data !== undefined && (typeof msg.payload.data !== 'object' || msg.payload.data === null)) {
          this.sendError(ws, 'Invalid game action payload.');
          return;
        }
        const requestId = msg.payload.requestId;
        if (requestId !== undefined) {
          if (typeof requestId !== 'string' || requestId.length === 0 || requestId.length > 80) {
            this.sendError(ws, 'Invalid game action request ID.');
            return;
          }
          const recentIds = room.processedGameRequests.get(session.playerId) || [];
          if (recentIds.includes(requestId)) {
            this.sendError(ws, 'Duplicate game action ignored.', 'DUPLICATE_ACTION');
            return;
          }
          recentIds.push(requestId);
          if (recentIds.length > 128) recentIds.shift();
          room.processedGameRequests.set(session.playerId, recentIds);
        }

        if (msg.payload.action === 'CHAIN_REACTION_COMPLETE') {
          if (room.state.selectedGame === 'chainReaction' && room.chainReactionResolving) {
            if (room.chainReactionResolutionTimer) clearTimeout(room.chainReactionResolutionTimer);
            room.chainReactionResolutionTimer = null;
            room.chainReactionResolving = false;
            this.scheduleBotTurnIfNeeded(room);
          }
          break;
        }
        if (room.state.selectedGame === 'chainReaction' && room.chainReactionResolving) {
          this.sendError(ws, 'Chain reaction animation is still resolving.');
          break;
        }

        this.handleGameAction(room, session.playerId, msg.payload.action, msg.payload.data);
        break;
      }

      case 'ADD_BOT': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;

        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) {
          this.sendError(ws, 'Only the host can add AI Bots.');
          return;
        }

        if (room.state.status !== 'lobby') {
          this.sendError(ws, 'Bots can only be added while in the lobby.');
          return;
        }

        if (room.state.selectedGame === 'losersGamble') {
          this.sendError(ws, 'Loser’s Gamble uses its server-controlled House and does not allow additional AI bots.');
          return;
        }

        const playerLimit = room.state.selectedGame === 'blockade'
          ? (room.state.config.blockadeMode === 'free-for-all' ? 4 : 2)
          : 8;
        if (room.state.players.length >= playerLimit) {
          this.sendError(ws, 'This room has reached maximum capacity.');
          return;
        }

        const botAvatars: AnimalAvatar[] = ['chameleon', 'parrot', 'hamster', 'dog', 'goldfish'];
        const botNames = ['CyberBot', 'PixelDroid', 'TurboAI', 'ByteCat', 'QuantumBot', 'RetroMecha'];
        const existingBots = room.state.players.filter(p => p.isBot).length;
        const botName = msg.payload?.name || `${botNames[existingBots % botNames.length]} #${existingBots + 1}`;
        const botAvatar = botAvatars[(existingBots + 1) % botAvatars.length];
        const botId = `bot_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

        const botPlayer: Player = {
          id: botId,
          name: botName,
          avatar: botAvatar,
          isHost: false,
          isReady: true,
          isConnected: true,
          isBot: true,
          score: 0,
          joinedAt: Date.now()
        };

        room.state.players.push(botPlayer);
        room.state.chatMessages.push({
          id: this.generateId('msg'),
          senderId: 'system',
          senderName: 'LANVERSE',
          senderAvatar: botAvatar,
          text: `🤖 ${botPlayer.name} (AI Bot) has entered the room!`,
          timestamp: Date.now(),
          isSystem: true
        });

        this.broadcastRoom(session.roomId);
        break;
      }

      case 'KICK_PLAYER': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;

        const host = room.state.players.find(player => player.id === session.playerId);
        if (!host || !host.isHost) {
          this.sendError(ws, 'Only the host can remove players.');
          return;
        }

        const targetId = msg.payload?.playerId;
        if (!targetId || typeof targetId !== 'string') {
          this.sendError(ws, 'Invalid player ID.');
          return;
        }
        if (targetId === host.id) {
          this.sendError(ws, 'The host cannot kick themselves.');
          return;
        }

        const targetIndex = room.state.players.findIndex(player =>
          player.id === targetId && !player.isBot
        );
        if (targetIndex === -1) {
          this.sendError(ws, 'Player not found in this room.');
          return;
        }

        const [removed] = room.state.players.splice(targetIndex, 1);
        room.resumeTokens.delete(removed.id);
        const targetSocket = this.playerSockets.get(removed.id);
        this.playerSockets.delete(removed.id);
        if (targetSocket) {
          this.socketMap.delete(targetSocket);
          this.send(targetSocket, {
            type: 'ERROR',
            payload: {
              message: 'You have been removed from this room by the host.',
              code: 'ROOM_KICKED'
            }
          });
          try {
            targetSocket.close();
          } catch {
            // Socket cleanup is best-effort after invalidation.
          }
        }

        room.state.chatMessages.push({
          id: this.generateId('msg'),
          senderId: 'system',
          senderName: 'LANVERSE',
          senderAvatar: 'chameleon',
          text: `${removed.name} was removed from the room by the host.`,
          timestamp: Date.now(),
          isSystem: true
        });

        room.state.turnOrder = room.state.players.map(player => player.id);
        room.state.hasPlayedBefore = false;
        room.state.previousWinner = null;
        room.previousWinnerId = null;
        this.broadcastRoom(session.roomId);
        break;
      }

      case 'REMOVE_BOT': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;

        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) {
          this.sendError(ws, 'Only the host can remove AI Bots.');
          return;
        }

        if (room.state.status !== 'lobby') {
          this.sendError(ws, 'Bots can only be removed while in the lobby.');
          return;
        }

        const botIndex = room.state.players.findIndex(p => p.id === msg.payload.botId && p.isBot);
        if (botIndex === -1) {
          this.sendError(ws, 'Bot not found in room.');
          return;
        }

        const [removedBot] = room.state.players.splice(botIndex, 1);
        room.state.chatMessages.push({
          id: this.generateId('msg'),
          senderId: 'system',
          senderName: 'LANVERSE',
          senderAvatar: 'chameleon',
          text: `🤖 ${removedBot.name} was removed from the room.`,
          timestamp: Date.now(),
          isSystem: true
        });

        this.broadcastRoom(session.roomId);
        break;
      }

      case 'RESTART_GAME': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;
        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) return;

        room.state.status = 'lobby';
        room.state.gameState = null;
        room.state.winner = null;
        this.clearRoomTimers(room);
        room.werewolfChatHistory = undefined;
        room.gameEngine?.destroy?.();
        room.gameEngine = null;
        room.isStarting = false;
        room.processedGameRequests.clear();
        room.state.players.forEach(item => {
          if (!item.isBot) item.isReady = false;
        });
        this.broadcastRoom(session.roomId);
        break;
      }

      case 'RETURN_TO_LOBBY': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;
        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) return;

        this.clearRoomTimers(room);
        room.werewolfChatHistory = undefined;
        if (room.gameEngine?.destroy) {
          room.gameEngine.destroy();
        }

        room.state.status = 'lobby';
        room.state.gameState = null;
        room.state.winner = null;
        room.gameEngine = null;
        room.isStarting = false;
        room.previousWinnerId = null;
        room.hasPlayedBefore = false;
        room.state.previousWinner = null;
        room.state.hasPlayedBefore = false;
        room.state.turnOrder = room.state.players.map(player => player.id);

        // Reset ready states except host
        room.state.players.forEach(p => {
          if (!p.isHost) p.isReady = false;
        });

        this.broadcastRoom(session.roomId);
        break;
      }

      case 'SEND_CHAT': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;
        if (room.state.selectedGame === 'werewolf' && room.state.status === 'playing') {
          this.sendError(ws, 'Use the Werewolf chat channel available to your current role and phase.');
          return;
        }

        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player) return;
        if (typeof msg.payload?.text !== 'string') {
          this.sendError(ws, 'Chat message must be text.');
          return;
        }
        const text = msg.payload.text.trim().slice(0, 300);
        if (!text) return;

        const chatMsg: ChatMessage = {
          id: this.generateId('msg'),
          senderId: player.id,
          senderName: player.name,
          senderAvatar: player.avatar,
          text,
          timestamp: Date.now()
        };

        room.state.chatMessages.push(chatMsg);
        if (room.state.chatMessages.length > 100) {
          room.state.chatMessages.shift();
        }

        this.broadcastToRoom(session.roomId, {
          type: 'CHAT_MESSAGE',
          payload: { message: chatMsg }
        });
        break;
      }

      case 'WEREWOLF_CHAT': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room || room.state.status !== 'playing' ||
            !(room.gameEngine instanceof ServerWerewolfGame)) {
          this.sendError(ws, 'Werewolf chat is only available during a Werewolf match.');
          return;
        }
        const player = room.state.players.find(item => item.id === session.playerId);
        if (!player || typeof msg.payload?.text !== 'string') {
          this.sendError(ws, 'Chat message must be text.');
          return;
        }
        const channel = room.gameEngine.getAllowedChatChannel(player.id);
        if (!channel) {
          this.sendError(ws, 'You cannot send chat in this phase.');
          return;
        }
        const text = msg.payload.text.trim().slice(0, 300);
        if (!text) return;
        const message: WerewolfChatMessage = {
          id: this.generateId('wolfchat'),
          channel,
          senderId: player.id,
          senderName: player.name,
          senderAvatar: player.avatar,
          text,
          timestamp: Date.now()
        };
        const history = room.werewolfChatHistory || {
          village: [],
          wolves: [],
          ghosts: []
        };
        history[channel].push(message);
        if (history[channel].length > 100) history[channel].shift();
        room.werewolfChatHistory = history;
        for (const recipient of room.state.players) {
          if (room.gameEngine.getAllowedChatChannel(recipient.id) !== channel) continue;
          const recipientSocket = this.playerSockets.get(recipient.id);
          if (recipientSocket && recipientSocket.readyState === WebSocket.OPEN) {
            this.send(recipientSocket, {
              type: 'WEREWOLF_CHAT_MESSAGE',
              payload: { message }
            });
          }
        }
        break;
      }

      case 'SEND_REACTION': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;

        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player) return;

        const reaction: ReactionItem = {
          id: this.generateId('rx'),
          emoji: msg.payload.emoji,
          senderName: player.name,
          x: Math.floor(Math.random() * 70) + 15,
          timestamp: Date.now()
        };

        this.broadcastToRoom(session.roomId, {
          type: 'REACTION',
          payload: { reaction }
        });
        break;
      }

      case 'LEAVE_ROOM': {
        const session = this.socketMap.get(ws);
        if (session) {
          this.rooms.get(session.roomId)?.resumeTokens.delete(session.playerId);
        }
        this.handleDisconnect(ws);
        break;
      }

      case 'PING': {
        this.send(ws, {
          type: 'PONG',
          payload: { timestamp: msg.payload.timestamp }
        });
        break;
      }
    }
  }

  private initiateGame(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;

    const gameId = room.state.selectedGame;
    const sequentialGames: GameId[] = [
      'chess',
      'connect4',
      'chainReaction',
      'colorCards',
      'guessWho',
      'ludo',
      'dotsAndBoxes',
      'nineMensMorris',
      'wumpus',
      'blockade',
      'flipSeven'
    ];
    const basePlayers = room.state.players.filter(player => player.isConnected);
    const orderedPlayers = sequentialGames.includes(gameId)
      ? createFairTurnOrder(basePlayers, room.previousWinnerId, room.hasPlayedBefore)
      : [...basePlayers];
    const players = orderedPlayers;
    room.state.turnOrder = orderedPlayers.map(player => player.id);

    this.clearRoomTimers(room);
    if (room.gameEngine?.destroy) {
      room.gameEngine.destroy();
    }

    switch (gameId) {
      case 'chess': {
        const timeControl = room.state.config.chessTimeControl || '10min';
        const colourChoice = room.state.config.chessColourChoice || 'white';
        const engine = new ServerChessGame(players, timeControl, colourChoice);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();

        // If timed, run server clock ticker
        if (timeControl !== 'classic') {
          room.chessClockTimer = setInterval(() => {
            engine.updateClock();
            const state = engine.getState();
            room.state.gameState = state;

            const winResult = engine.getWinner();
            if (winResult.winner) {
              this.handleGameOver(room, winResult.winner, winResult.reason || 'Time ran out!');
            } else {
              this.broadcastToRoom(roomId, {
                type: 'GAME_UPDATE',
                payload: { gameState: state }
              });
            }
          }, 1000);
        }
        break;
      }

      case 'connect4': {
        const engine = new ServerConnect4Game(players);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        break;
      }

      case 'chainReaction': {
        const shape = room.state.config.chainReactionBoardShape || 'classic';
        const engine = new ServerChainReactionGame(players, shape);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        break;
      }

      case 'blockade': {
        const mode = room.state.config.blockadeMode || 'duel';
        const engine = new ServerBlockadeGame(players, mode);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        break;
      }

      case 'flipSeven': {
        const engine = new ServerFlipSevenGame(players, {
          randomInt: this.flipSevenRandomInt
        });
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        room.processedGameRequests.clear();
        break;
      }

      case 'werewolf': {
        const engine = new ServerWerewolfGame(players, {
          discussionSeconds: room.state.config.werewolfDiscussionSeconds || 60,
          voteMode: room.state.config.werewolfVoteMode || 'public'
        });
        room.gameEngine = engine;
        room.werewolfChatHistory = { village: [], wolves: [], ghosts: [] };
        room.state.gameState = engine.getPublicState();
        room.processedGameRequests.clear();
        break;
      }

      case 'losersGamble': {
        const engine = new ServerLosersGambleGame(players);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        room.processedGameRequests.clear();
        break;
      }
      case 'futureKingdom': {
        const engine = new ServerFutureKingdomGame(players);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        room.processedGameRequests.clear();
        break;
      }

      case 'bingo': {
        const engine = new ServerBingoGame(players);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();

        // Broadcast ball updates on interval
        const bingoTicker = setInterval(() => {
          if (room.state.status !== 'playing' || !room.gameEngine) {
            clearInterval(bingoTicker);
            if (room.bingoTicker === bingoTicker) room.bingoTicker = null;
            return;
          }
          const state = engine.getState();
          room.state.gameState = state;
          this.broadcastToRoom(roomId, {
            type: 'GAME_UPDATE',
            payload: { gameState: state }
          });
        }, 1500);
        room.bingoTicker = bingoTicker;
        break;
      }

      case 'colorCards': {
        const engine = new ServerColorCardsGame(players);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        break;
      }

      case 'guessWho': {
        const collection = room.state.config.guessWhoCollection || 'everyday';
        const engine = new ServerGuessWhoGame(players, collection);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        break;
      }

      case 'ludo': {
        const engine = new ServerLudoGame(players);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        break;
      }

      case 'dotsAndBoxes': {
        const engine = new ServerDotsAndBoxesGame(players);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        break;
      }

      case 'nineMensMorris': {
        const engine = new ServerNineMensMorrisGame(players);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        break;
      }

      case 'wumpus': {
        const mode = room.state.config.wumpusMode || 'cooperative';
        const diff = room.state.config.wumpusDifficulty || 'normal';
        const engine = new ServerWumpusGame(players, diff, mode);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        break;
      }
    }

    room.state.status = 'playing';
    room.state.winner = null;

    this.broadcastToRoom(roomId, {
      type: 'GAME_STARTED',
      payload: { room: room.state }
    });

    this.scheduleWerewolfPhase(room);
    this.scheduleLosersGamblePhase(room);
    this.scheduleFutureKingdomPhase(room);
    this.scheduleBotTurnIfNeeded(room);
  }

  private handleGameAction(room: ActiveRoom, playerId: string, action: string, data?: any): void {
    const gameId = room.state.selectedGame;
    const engine = room.gameEngine;
    if (!engine) return;
    if (gameId === 'futureKingdom' && engine instanceof ServerFutureKingdomGame) {
      let result: { success: boolean; message?: string };
      if (action === 'SEAL_DECREE') {
        result = engine.sealDecree(playerId, data?.champions, data?.primaryCombo || null);
      } else if (action === 'SELECT_IRON_SIEGE_TARGETS') {
        result = engine.selectIronSiegeTargets(playerId, data?.targets);
      } else {
        result = { success: false, message: 'Unknown Future Kingdom action.' };
      }
      if (!result.success) {
        const socket = this.playerSockets.get(playerId);
        if (socket) this.sendError(socket, result.message || 'Invalid Future Kingdom action.');
        return;
      }
      room.state.gameState = engine.getState();
      const winner = engine.getWinner();
      if (winner) {
        const state = engine.getState();
        this.handleGameOver(room, winner, state.winnerReason || 'Last ruler standing');
      } else {
        this.broadcastFutureKingdomUpdate(room);
        this.scheduleFutureKingdomPhase(room);
      }
      return;
    }
    if (gameId === 'losersGamble' && engine instanceof ServerLosersGambleGame) {
      if (action !== 'LOCK_GUESS') {
        const socket = this.playerSockets.get(playerId);
        if (socket) this.sendError(socket, 'Unknown Loser’s Gamble action.');
        return;
      }
      const result = engine.submitGuess(playerId, data?.guesses);
      if (!result.success) {
        const socket = this.playerSockets.get(playerId);
        if (socket) this.sendError(socket, result.message || 'Invalid Loser’s Gamble guess.');
        return;
      }
      this.publishLosersGambleUpdate(room);
      return;
    }
    if (gameId === 'werewolf' && engine instanceof ServerWerewolfGame) {
      this.handleWerewolfAction(room, engine, playerId, action, data);
      return;
    }

    let result: { success: boolean; message?: string } = { success: false };

    switch (gameId) {
      case 'chess': {
        if (action === 'MOVE') {
          result = engine.makeMove(playerId, data.from, data.to, data.promotion);
        } else if (action === 'RESIGN') {
          engine.resign(playerId);
          result = { success: true };
        }
        break;
      }
      case 'connect4': {
        if (action === 'DROP') {
          result = engine.dropToken(playerId, data.col);
        }
        break;
      }
      case 'chainReaction': {
        if (action === 'PLACE') {
          result = engine.placeOrb(playerId, data.r, data.c);
          if (result.success) {
            room.chainReactionResolving = true;
            if (room.chainReactionResolutionTimer) clearTimeout(room.chainReactionResolutionTimer);
            room.chainReactionResolutionTimer = setTimeout(() => {
              room.chainReactionResolving = false;
              room.chainReactionResolutionTimer = null;
              this.scheduleBotTurnIfNeeded(room);
            }, 10000);
          }
        }
        break;
      }
      case 'blockade': {
        if (action === 'MOVE') {
          result = engine.movePawn(playerId, data.row, data.col);
        } else if (action === 'PLACE_WALL') {
          result = engine.placeWall(playerId, data.orientation, data.row, data.col);
        }
        if (!result.success) {
          const socket = this.playerSockets.get(playerId);
          if (socket) this.sendError(socket, result.message || 'Invalid Blockade action.');
          return;
        }
        break;
      }
      case 'flipSeven': {
        if (action === 'HIT') {
          result = engine.hit(playerId);
        } else if (action === 'STAY') {
          result = engine.stay(playerId);
        } else if (action === 'SELECT_TARGET') {
          result = engine.selectTarget(playerId, data.targetId);
        } else if (action === 'NEXT_ROUND') {
          result = engine.beginNextRound(playerId);
        }
        if (!result.success) {
          const socket = this.playerSockets.get(playerId);
          if (socket) this.sendError(socket, result.message || 'Invalid Flip Seven action.');
          return;
        }
        break;
      }
      case 'bingo': {
        if (action === 'MARK') {
          result = engine.markCell(playerId, data.r, data.c);
        } else if (action === 'CLAIM_BINGO') {
          const claim = engine.claimBingo(playerId);
          result = { success: claim.success, message: claim.message };
        }
        break;
      }
      case 'colorCards': {
        if (action === 'PLAY_CARD') {
          result = engine.playCard(playerId, data.cardId, data.chosenColor);
        } else if (action === 'DRAW_CARD') {
          result = engine.drawCard(playerId);
        } else if (action === 'CALL_UNO') {
          result = engine.callUno(playerId);
        }
        break;
      }
      case 'guessWho': {
        if (action === 'ASK') {
          result = engine.askQuestion(playerId, data.question);
        } else if (action === 'ANSWER') {
          result = engine.answerQuestion(playerId, data.answer);
        } else if (action === 'FLIP') {
          engine.toggleCardFlip(playerId, data.characterId);
          result = { success: true };
        } else if (action === 'ACCUSE') {
          const acc = engine.makeAccusation(playerId, data.characterId);
          result = { success: acc.success, message: acc.message };
        }
        break;
      }
      case 'ludo': {
        if (action === 'ROLL') {
          result = engine.rollDice(playerId);
        } else if (action === 'MOVE_TOKEN') {
          result = engine.moveToken(playerId, data.tokenId);
        }
        break;
      }
      case 'dotsAndBoxes': {
        if (action === 'CLAIM_LINE') {
          result = engine.claimLine(playerId, data.type, data.r, data.c);
        }
        break;
      }
      case 'nineMensMorris': {
        if (action === 'PLACE') {
          result = engine.placePiece(playerId, data.pointId);
        } else if (action === 'MOVE') {
          result = engine.movePiece(playerId, data.fromId, data.toId);
        } else if (action === 'REMOVE') {
          result = engine.removePiece(playerId, data.pointId);
        }
        break;
      }
      case 'wumpus': {
        result = engine.executeAction(playerId, action as any, data);
        break;
      }
    }

    if (!result.success) {
      const socket = this.playerSockets.get(playerId);
      if (socket) this.sendError(socket, result.message || 'Invalid game action.');
      return;
    }

    const newState = engine.getState();
    room.state.gameState = newState;

    const winner = engine.getWinner();
    const winnerId = typeof winner === 'string' ? winner : winner?.winner;

    if (winnerId) {
      const reason = typeof winner === 'object' && winner?.reason ? winner.reason : undefined;
      this.handleGameOver(room, winnerId, reason);
    } else {
      if (room.state.selectedGame === 'guessWho' && typeof (engine as any).getStateForPlayer === 'function') {
        this.broadcastGuessWhoState(room);
      } else {
        this.broadcastToRoom(room.state.code, {
          type: 'GAME_UPDATE',
          payload: { gameState: newState }
        });
      }
      this.scheduleBotTurnIfNeeded(room);
    }
  }

  private handleWerewolfAction(
      room: ActiveRoom,
      engine: ServerWerewolfGame,
      playerId: string,
      action: string,
      data: any
    ): void {
      let result: { success: boolean; message?: string };
      if (action === 'NIGHT_ACTION') {
        const kind = data?.kind;
        if (kind !== 'attack' && kind !== 'investigate' && kind !== 'protect') {
          const socket = this.playerSockets.get(playerId);
          if (socket) this.sendError(socket, 'Unknown Werewolf night action.');
          return;
        }
        result = engine.submitNightAction(playerId, kind, data.targetId);
      } else if (action === 'DAY_VOTE') {
        result = engine.submitDayVote(playerId, data.targetId);
      } else if (action === 'HUNTER_REVENGE') {
        result = engine.submitHunterRevenge(playerId, data.targetId);
      } else {
        const socket = this.playerSockets.get(playerId);
        if (socket) this.sendError(socket, 'Unknown Werewolf action.');
        return;
      }

      if (!result.success) {
        const socket = this.playerSockets.get(playerId);
        if (socket) this.sendError(socket, result.message || 'Invalid Werewolf action.');
        return;
      }
      this.publishWerewolfUpdate(room);
    }

    private publishWerewolfUpdate(room: ActiveRoom): void {
      const engine = room.gameEngine;
      if (!(engine instanceof ServerWerewolfGame)) return;
      const gameState = engine.getPublicState();
      room.state.gameState = gameState;
      const winnerTeam = engine.getWinnerTeam();
      if (winnerTeam) {
        this.handleGameOver(room, winnerTeam, gameState.winnerReason || undefined);
        return;
      }
      this.broadcastToRoom(room.state.code, {
        type: 'GAME_UPDATE',
        payload: { gameState: room.state.gameState }
      });
      this.scheduleWerewolfPhase(room);
      this.scheduleBotTurnIfNeeded(room);
    }

  private publishLosersGambleUpdate(room: ActiveRoom): void {
    const engine = room.gameEngine;
    if (!(engine instanceof ServerLosersGambleGame)) return;
    const gameState = engine.getState();
    room.state.gameState = gameState;
    const winnerId = engine.getWinner();
    if (winnerId) {
      this.handleGameOver(room, winnerId, gameState.winnerReason || undefined);
      return;
    }
    this.broadcastToRoom(room.state.code, {
      type: 'GAME_UPDATE',
      payload: { gameState }
    });
    this.scheduleLosersGamblePhase(room);
  }

  private handleGameOver(room: ActiveRoom, winnerId: string, reason?: string): void {
    this.clearRoomTimers(room);
    room.gameEngine?.destroy?.();

    room.state.status = 'game_over';
    room.state.winner = winnerId;
    room.hasPlayedBefore = true;
    room.previousWinnerId = winnerId === 'draw' ||
      room.state.selectedGame === 'werewolf' ||
      room.state.selectedGame === 'losersGamble'
      ? null
      : winnerId;
    room.state.hasPlayedBefore = true;
    room.state.previousWinner = room.previousWinnerId;

    let winnerName = 'Draw';
    if (room.state.selectedGame === 'werewolf') {
      winnerName = winnerId === 'village' ? 'Village Team' : 'Werewolf Team';
    } else if (room.state.selectedGame === 'losersGamble') {
      winnerName = 'The House';
    } else if (winnerId === 'team') {
      winnerName = 'Expedition Team';
      room.state.players.forEach(p => { p.score += 1; });
    } else if (winnerId === 'wumpus') {
      winnerName = 'The Wumpus';
    } else if (winnerId !== 'draw') {
      const winnerPlayer = room.state.players.find(p => p.id === winnerId);
      if (winnerPlayer) {
        winnerPlayer.score += 1;
        winnerName = winnerPlayer.name;
      }
    }

    room.state.chatMessages.push({
      id: this.generateId('msg'),
      senderId: 'system',
      senderName: 'LANVERSE',
      senderAvatar: 'dog',
      text: winnerId === 'draw' ? `Game Over: Match ended in a draw!` : `🏆 Victory! ${winnerName} won the match! ${reason ? `(${reason})` : ''}`,
      timestamp: Date.now(),
      isSystem: true
    });

    this.broadcastToRoom(room.state.code, {
      type: 'GAME_OVER',
      payload: {
        winner: winnerId,
        winnerName,
        reason,
        room: room.state
      }
    });
  }

  private handleDisconnect(ws: WebSocket): void {
    const session = this.socketMap.get(ws);
    if (!session) return;

    this.socketMap.delete(ws);
    if (this.playerSockets.get(session.playerId) === ws) {
      this.playerSockets.delete(session.playerId);
    }

    const room = this.rooms.get(session.roomId);
    if (!room) return;

    const playerIndex = room.state.players.findIndex(p => p.id === session.playerId);
    if (playerIndex === -1) return;

    const player = room.state.players[playerIndex];
    player.isConnected = false;

    // Preserve lobby/playing sessions briefly so an auto-reconnect can resume.
    const previousTimer = this.disconnectTimers.get(player.id);
    if (previousTimer) clearTimeout(previousTimer);
    const reconnectTimer = setTimeout(() => {
      if (this.disconnectTimers.get(player.id) === reconnectTimer) {
        this.disconnectTimers.delete(player.id);
      }
      const latestRoom = this.rooms.get(session.roomId);
      if (!latestRoom) return;
      if (player.isConnected) return;
      latestRoom.resumeTokens.delete(player.id);

      if (latestRoom.state.status === 'playing' &&
          latestRoom.gameEngine instanceof ServerWerewolfGame) {
        latestRoom.gameEngine.expireDisconnectedPlayer(player.id);
        latestRoom.state.gameState = latestRoom.gameEngine.getPublicState();
        this.publishWerewolfUpdate(latestRoom);
      }
      if (latestRoom.state.status === 'playing' &&
          latestRoom.gameEngine instanceof ServerFutureKingdomGame) {
        if (latestRoom.gameEngine.expireDisconnectedPlayer(player.id)) {
          latestRoom.state.gameState = latestRoom.gameEngine.getState();
          this.publishFutureKingdomUpdate(latestRoom);
        }
      }

      if (latestRoom.state.status === 'lobby') {
        const index = latestRoom.state.players.findIndex(item => item.id === player.id);
        if (index !== -1) {
          const [removed] = latestRoom.state.players.splice(index, 1);
          if (removed.isHost && latestRoom.state.players.length > 0) {
            latestRoom.state.players[0].isHost = true;
            latestRoom.state.players[0].isReady = false;
          }
        }
        this.broadcastRoom(session.roomId);
      }
      const anyConnected = latestRoom.state.players.some(item => item.isConnected);
      if (!anyConnected) {
        this.clearRoomTimers(latestRoom);
        if (latestRoom.gameEngine?.destroy) latestRoom.gameEngine.destroy();
        for (const roomPlayer of latestRoom.state.players) {
          const playerTimer = this.disconnectTimers.get(roomPlayer.id);
          if (playerTimer) clearTimeout(playerTimer);
          this.disconnectTimers.delete(roomPlayer.id);
        }
        latestRoom.resumeTokens.clear();
        this.rooms.delete(session.roomId);
      }
    }, room.state.selectedGame === 'futureKingdom' ? 15_000 : 30_000);
    this.disconnectTimers.set(player.id, reconnectTimer);

    if (room.state.status === 'playing' && room.gameEngine instanceof ServerWumpusGame) {
      room.gameEngine.handleDisconnect(session.playerId);
      room.state.gameState = room.gameEngine.getState();
      this.broadcastRoom(session.roomId);
    }
    if (room.state.status === 'playing' && room.gameEngine instanceof ServerFutureKingdomGame) {
      room.gameEngine.handleDisconnect(session.playerId);
      room.state.gameState = room.gameEngine.getState();
      this.broadcastFutureKingdomUpdate(room);
    }
    if (room.state.status === 'playing' && room.gameEngine instanceof ServerFlipSevenGame) {
      if (room.gameEngine.handleDisconnect(session.playerId)) {
        this.publishFlipSevenUpdate(room);
      }
    }
    if (room.state.status === 'playing' && room.gameEngine instanceof ServerWerewolfGame) {
      room.gameEngine.setPlayerConnected(session.playerId, false);
      room.state.gameState = room.gameEngine.getPublicState();
    } else if (room.state.status === 'playing' && room.gameEngine instanceof ServerLosersGambleGame) {
      room.gameEngine.setPlayerConnected(session.playerId, false);
      room.state.gameState = room.gameEngine.getState();
    }

    this.broadcastRoom(session.roomId);
  }

  private publishFlipSevenUpdate(room: ActiveRoom): void {
    const engine = room.gameEngine;
    if (!(engine instanceof ServerFlipSevenGame)) return;
    const gameState = engine.getState();
    room.state.gameState = gameState;
    const winnerId = engine.getWinner();
    if (winnerId) {
      this.handleGameOver(room, winnerId, gameState.winnerReason || undefined);
      return;
    }
    this.broadcastToRoom(room.state.code, {
      type: 'GAME_UPDATE',
      payload: { gameState }
    });
    this.scheduleBotTurnIfNeeded(room);
  }

  private scheduleWerewolfPhase(room: ActiveRoom): void {
    this.clearWerewolfPhaseTimer(room);
    const engine = room.gameEngine;
    if (room.state.status !== 'playing' || !(engine instanceof ServerWerewolfGame)) return;
    const state = engine.getPublicState();
    if (state.phase === 'match-over') return;
    const delay = Math.max(0, state.phaseEndsAt - Date.now());
    room.werewolfPhaseTimer = setTimeout(() => {
      room.werewolfPhaseTimer = null;
      if (room.state.status !== 'playing' || room.gameEngine !== engine) return;
      if (engine.resolvePhaseTimeout()) this.publishWerewolfUpdate(room);
    }, delay);
  }

  private clearWerewolfPhaseTimer(room: ActiveRoom): void {
    if (!room.werewolfPhaseTimer) return;
    clearTimeout(room.werewolfPhaseTimer);
    room.werewolfPhaseTimer = null;
  }

  private scheduleLosersGamblePhase(room: ActiveRoom): void {
    this.clearLosersGamblePhaseTimer(room);
    const engine = room.gameEngine;
    if (room.state.status !== 'playing' || !(engine instanceof ServerLosersGambleGame)) return;
    const state = engine.getState();
    if (engine.isFinished()) return;
    const delay = Math.max(0, state.phaseEndsAt - Date.now());
    room.losersGamblePhaseTimer = setTimeout(() => {
      room.losersGamblePhaseTimer = null;
      if (room.state.status !== 'playing' || room.gameEngine !== engine) return;
      if (engine.resolvePhaseTimeout()) this.publishLosersGambleUpdate(room);
      else this.scheduleLosersGamblePhase(room);
    }, delay);
  }

  private clearLosersGamblePhaseTimer(room: ActiveRoom): void {
    if (!room.losersGamblePhaseTimer) return;
    clearTimeout(room.losersGamblePhaseTimer);
    room.losersGamblePhaseTimer = null;
  }

  private publishFutureKingdomUpdate(room: ActiveRoom): void {
    const engine = room.gameEngine;
    if (!(engine instanceof ServerFutureKingdomGame)) return;
    room.state.gameState = engine.getState();
    this.broadcastFutureKingdomUpdate(room);
  }

  private broadcastFutureKingdomUpdate(room: ActiveRoom): void {
    const engine = room.gameEngine;
    if (!(engine instanceof ServerFutureKingdomGame)) return;
    for (const player of room.state.players) {
      const socket = this.playerSockets.get(player.id);
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          type: 'GAME_UPDATE',
          payload: { gameState: engine.getStateForPlayer(player.id) }
        }));
      }
    }
  }

  private scheduleFutureKingdomPhase(room: ActiveRoom): void {
    if (room.futureKingdomPhaseTimer) clearTimeout(room.futureKingdomPhaseTimer);
    const engine = room.gameEngine;
    if (room.state.status !== 'playing' || !(engine instanceof ServerFutureKingdomGame)) return;
    const state = engine.getState();
    if (state.phase === 'match-over') return;
    const delay = Math.max(0, state.phaseEndsAt - Date.now());
    room.futureKingdomPhaseTimer = setTimeout(() => {
      room.futureKingdomPhaseTimer = null;
      if (room.state.status !== 'playing' || room.gameEngine !== engine) return;
      if (engine.resolvePhaseTimeout()) this.publishFutureKingdomUpdate(room);
      this.scheduleFutureKingdomPhase(room);
    }, delay);
  }

  private clearRoomTimers(room: ActiveRoom): void {
    if (room.chessClockTimer) clearInterval(room.chessClockTimer);
    if (room.bingoTicker) clearInterval(room.bingoTicker);
    if (room.botTurnTimer) clearTimeout(room.botTurnTimer);
    if (room.flipSevenAfkTimer) clearTimeout(room.flipSevenAfkTimer);
    if (room.chainReactionResolutionTimer) clearTimeout(room.chainReactionResolutionTimer);
    if (room.futureKingdomPhaseTimer) clearTimeout(room.futureKingdomPhaseTimer);
    room.chessClockTimer = null;
    room.bingoTicker = null;
    room.botTurnTimer = null;
    room.flipSevenAfkTimer = null;
    room.chainReactionResolutionTimer = null;
    room.futureKingdomPhaseTimer = null;
    room.chainReactionResolving = false;
    this.clearWerewolfPhaseTimer(room);
    this.clearLosersGamblePhaseTimer(room);
  }

  private getWerewolfChatHistory(
    room: ActiveRoom,
    playerId: string
  ): WerewolfChatMessage[] {
    const engine = room.gameEngine;
    if (!(engine instanceof ServerWerewolfGame)) return [];
    const channel = engine.getAllowedChatChannel(playerId);
    return channel ? [...(room.werewolfChatHistory?.[channel] || [])] : [];
  }

  private getRoomStateForPlayer(room: ActiveRoom, playerId: string): RoomState {
    const snapshot = { ...room.state };
    if (room.gameEngine instanceof ServerFutureKingdomGame) {
      snapshot.gameState = room.gameEngine.getStateForPlayer(playerId);
    } else if (room.gameEngine instanceof ServerBingoGame) {
      snapshot.gameState = room.gameEngine.getStateForPlayer(playerId);
    } else if (room.gameEngine instanceof ServerColorCardsGame) {
      snapshot.gameState = room.gameEngine.getStateForPlayer(playerId);
    } else if (room.gameEngine instanceof ServerGuessWhoGame) {
      snapshot.gameState = room.gameEngine.getStateForPlayer(playerId);
    } else if (room.gameEngine instanceof ServerWerewolfGame) {
      snapshot.gameState = room.gameEngine.getStateForPlayer(
        playerId,
        this.getWerewolfChatHistory(room, playerId)
      );
    } else if (room.gameEngine instanceof ServerLosersGambleGame) {
      snapshot.gameState = room.gameEngine.getStateForPlayer(playerId);
    }
    return snapshot;
  }

  private getMessageForPlayer(room: ActiveRoom, playerId: string, message: ServerMessage): ServerMessage {
    const futureKingdomEngine = room.gameEngine instanceof ServerFutureKingdomGame ? room.gameEngine : null;
    const bingoEngine = room.gameEngine instanceof ServerBingoGame ? room.gameEngine : null;
    const colorCardsEngine = room.gameEngine instanceof ServerColorCardsGame ? room.gameEngine : null;
    const guessWhoEngine = room.gameEngine instanceof ServerGuessWhoGame ? room.gameEngine : null;
    const werewolfEngine = room.gameEngine instanceof ServerWerewolfGame ? room.gameEngine : null;
    const losersGambleEngine = room.gameEngine instanceof ServerLosersGambleGame ? room.gameEngine : null;
    if (!futureKingdomEngine && !bingoEngine && !colorCardsEngine && !guessWhoEngine && !werewolfEngine && !losersGambleEngine) {
      return message;
    }
    switch (message.type) {
      case 'ROOM_UPDATE':
        return {
          ...message,
          payload: { room: this.getRoomStateForPlayer(room, playerId) }
        };
      case 'GAME_STARTED':
        return {
          ...message,
          payload: { room: this.getRoomStateForPlayer(room, playerId) }
        };
      case 'GAME_OVER':
        return {
          ...message,
          payload: {
            winner: message.payload.winner,
            winnerName: message.payload.winnerName,
            reason: message.payload.reason,
            room: this.getRoomStateForPlayer(room, playerId)
          }
        };
      case 'GAME_UPDATE':
        if (futureKingdomEngine) {
          return {
            ...message,
            payload: {
              ...message.payload,
              gameState: futureKingdomEngine.getStateForPlayer(playerId)
            }
          };
        }
        if (werewolfEngine) {
          return {
            ...message,
            payload: {
              ...message.payload,
              gameState: werewolfEngine.getStateForPlayer(
                playerId,
                this.getWerewolfChatHistory(room, playerId)
              )
            }
          };
        }
        if (losersGambleEngine) {
          return {
            ...message,
            payload: {
              ...message.payload,
              gameState: losersGambleEngine.getStateForPlayer(playerId)
            }
          };
        }
        if (bingoEngine) {
          return {
            ...message,
            payload: { ...message.payload, gameState: bingoEngine.getStateForPlayer(playerId) }
          };
        }
        if (colorCardsEngine) {
          return {
            ...message,
            payload: { ...message.payload, gameState: colorCardsEngine.getStateForPlayer(playerId) }
          };
        }
        if (guessWhoEngine) {
          return {
            ...message,
            payload: { ...message.payload, gameState: guessWhoEngine.getStateForPlayer(playerId) }
          };
        }
        return message;
      default:
        return message;
    }
  }

  private broadcastRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;
    this.broadcastToRoom(roomId, {
      type: 'ROOM_UPDATE',
      payload: { room: room.state }
    });
  }

  private broadcastToRoom(roomId: string, message: ServerMessage): void {
    const room = this.rooms.get(roomId);
    if (!room) return;

    for (const player of room.state.players) {
      const socket = this.playerSockets.get(player.id);
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(this.getMessageForPlayer(room, player.id, message)));
      }
    }
  }

  private broadcastGuessWhoState(room: ActiveRoom): void {
    const engine = room.gameEngine as any;
    for (const player of room.state.players) {
      const socket = this.playerSockets.get(player.id);
      if (!socket || socket.readyState !== WebSocket.OPEN) continue;
      socket.send(JSON.stringify({
        type: 'GAME_UPDATE',
        payload: { gameState: engine.getStateForPlayer(player.id) }
      }));
    }
  }

  private send(ws: WebSocket, message: ServerMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  private createResumeToken(): string {
    return randomBytes(32).toString('hex');
  }

  private isValidResumeToken(storedToken: string, suppliedToken: unknown): suppliedToken is string {
    if (typeof suppliedToken !== 'string' || !/^[a-f\d]{64}$/i.test(suppliedToken)) return false;
    return timingSafeEqual(Buffer.from(storedToken, 'hex'), Buffer.from(suppliedToken, 'hex'));
  }

  private sendError(ws: WebSocket, message: string, code?: string): void {
    this.send(ws, {
      type: 'ERROR',
      payload: { message, code }
    });
  }

  private generateUniqueRoomCode(): string {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    do {
      code = '';
      for (let i = 0; i < 6; i++) {
        code += letters[Math.floor(Math.random() * letters.length)];
      }
    } while (this.rooms.has(code));
    return code;
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Math.random().toString(36).substring(2, 9)}`;
  }

  private scheduleBotTurnIfNeeded(room: ActiveRoom): void {
    if (room.state.status !== 'playing' || !room.gameEngine) return;
    if (room.state.selectedGame === 'chainReaction' && room.chainReactionResolving) return;

    if (room.botTurnTimer) {
      clearTimeout(room.botTurnTimer);
      room.botTurnTimer = null;
    }

    if (room.state.selectedGame === 'werewolf' &&
        room.gameEngine instanceof ServerWerewolfGame) {
      this.scheduleWerewolfBot(room, room.gameEngine);
      return;
    }

    const currentBot = this.getCurrentTurnBot(room);
    if (room.state.selectedGame === 'flipSeven') {
      if (room.flipSevenAfkTimer) {
        clearTimeout(room.flipSevenAfkTimer);
        room.flipSevenAfkTimer = null;
      }
      if (currentBot) {
        room.botTurnTimer = setTimeout(() => {
          room.botTurnTimer = null;
          if (room.state.status === 'playing' && room.gameEngine) {
            this.executeBotTurn(room, currentBot);
          }
        }, 700);
      } else {
        this.scheduleFlipSevenAfkFallback(room);
      }
      return;
    }
    if (!currentBot) return;

    room.botTurnTimer = setTimeout(() => {
      room.botTurnTimer = null;
      if (room.state.status !== 'playing' || !room.gameEngine) return;
      this.executeBotTurn(room, currentBot);
    }, 700);
  }

  private scheduleWerewolfBot(room: ActiveRoom, engine: ServerWerewolfGame): void {
    const bots = room.state.players.filter(player => player.isBot && player.isConnected);
    for (const bot of bots) {
      const state = engine.getStateForPlayer(bot.id);
      let action: string | null = null;
      let data: Record<string, string> = {};

      if (state.phase === 'night' && !state.hasSubmittedAction && state.eligibleTargetIds.length > 0) {
        const kind = state.myRole === 'werewolf'
          ? 'attack'
          : state.myRole === 'seer'
            ? 'investigate'
            : state.myRole === 'doctor'
              ? 'protect'
              : null;
        if (kind) {
          action = 'NIGHT_ACTION';
          data = {
            kind,
            targetId: state.eligibleTargetIds[Math.floor(Math.random() * state.eligibleTargetIds.length)]
          };
        }
      } else if (state.phase === 'hunter-revenge' && !state.hasSubmittedAction &&
          state.eligibleTargetIds.length > 0) {
        action = 'HUNTER_REVENGE';
        data = {
          targetId: state.eligibleTargetIds[Math.floor(Math.random() * state.eligibleTargetIds.length)]
        };
      } else if (state.phase === 'day-voting' && !state.hasSubmittedAction &&
          state.players.some(player => player.id === bot.id && player.isAlive)) {
        const candidates = [
          ...state.players.filter(player => player.isAlive && player.id !== bot.id).map(player => player.id),
          'skip'
        ];
        action = 'DAY_VOTE';
        data = { targetId: candidates[Math.floor(Math.random() * candidates.length)] || 'skip' };
      }

      if (action) {
        room.botTurnTimer = setTimeout(() => {
          room.botTurnTimer = null;
          if (room.state.status === 'playing' && room.gameEngine === engine) {
            this.handleGameAction(room, bot.id, action!, data);
          }
        }, 700);
        return;
      }
    }
  }

  private scheduleFlipSevenAfkFallback(room: ActiveRoom): void {
    const engine = room.gameEngine;
    if (!(engine instanceof ServerFlipSevenGame)) return;
    const state = engine.getState();
    const playerId = state.currentTurnPlayerId;
    if (!playerId) return;
    const player = room.state.players.find(item => item.id === playerId);
    if (!player || player.isBot) return;

    room.flipSevenAfkTimer = setTimeout(() => {
      room.flipSevenAfkTimer = null;
      if (room.state.status !== 'playing' || room.gameEngine !== engine) return;
      const result = engine.autoResolveIdle(playerId);
      if (result.success) this.publishFlipSevenUpdate(room);
    }, 45_000);
  }

  private getCurrentTurnBot(room: ActiveRoom): Player | null {
    const gameId = room.state.selectedGame;
    const state = room.state.gameState as any;
    if (!state) return null;

    let currentTurnPlayerId: string | null = null;

    switch (gameId) {
      case 'chess': {
        const turnColor = state.turn; // 'w' or 'b'
        const player = turnColor === 'w' ? room.state.players[0] : room.state.players[1];
        currentTurnPlayerId = player?.id || null;
        break;
      }
      case 'connect4':
      case 'colorCards':
      case 'ludo':
      case 'dotsAndBoxes':
      case 'nineMensMorris': {
        currentTurnPlayerId = state.currentTurn || null;
        break;
      }
      case 'chainReaction': {
        currentTurnPlayerId = state.turnOrder?.[state.currentTurnIndex] || null;
        break;
      }
      case 'blockade': {
        currentTurnPlayerId = state.currentTurnPlayerId || null;
        break;
      }
      case 'flipSeven': {
        currentTurnPlayerId = state.currentTurnPlayerId || null;
        break;
      }
      case 'guessWho': {
        if (state.phase === 'answer') {
          const opponent = room.state.players.find(p => p.id !== state.currentTurn);
          currentTurnPlayerId = opponent?.id || null;
        } else {
          currentTurnPlayerId = state.currentTurn || null;
        }
        break;
      }
      case 'wumpus': {
        currentTurnPlayerId = state.currentTurnPlayerId || null;
        break;
      }
      case 'bingo': {
        return null;
      }
    }

    if (!currentTurnPlayerId) return null;
    const player = room.state.players.find(p => p.id === currentTurnPlayerId);
    return player && player.isBot ? player : null;
  }

  private executeBotTurn(room: ActiveRoom, bot: Player): void {
    const gameId = room.state.selectedGame;
    const state = room.state.gameState as any;
    if (!state || !room.gameEngine) return;

    try {
      switch (gameId) {
        case 'chess': {
          const moves = room.gameEngine.chess.moves({ verbose: true });
          if (!moves || moves.length === 0) return;
          const pieceVals: Record<string, number> = { q: 9, r: 5, b: 3, n: 3, p: 1 };
          const captures = moves.filter((m: any) => m.captured);
          captures.sort((a: any, b: any) => (pieceVals[b.captured] || 0) - (pieceVals[a.captured] || 0));
          const chosen = captures.length > 0 ? captures[0] : moves[Math.floor(Math.random() * moves.length)];
          this.handleGameAction(room, bot.id, 'MOVE', {
            from: chosen.from,
            to: chosen.to,
            promotion: chosen.promotion || 'q'
          });
          break;
        }

        case 'connect4': {
          const grid = state.grid;
          const validCols: number[] = [];
          for (let c = 0; c < 7; c++) {
            if (grid[0][c] === null) validCols.push(c);
          }
          if (validCols.length === 0) return;

          const preferences = [3, 2, 4, 1, 5, 0, 6].filter(c => validCols.includes(c));
          const col = preferences.length > 0 ? preferences[0] : validCols[0];
          this.handleGameAction(room, bot.id, 'DROP', { col });
          break;
        }

        case 'dotsAndBoxes': {
          const availableLines = Object.keys(state.lines).filter(id => !state.lines[id].claimedBy);
          if (availableLines.length === 0) return;

          const completingLine = availableLines.find(lineId => {
            return state.boxes.some((b: any) =>
              !b.claimedBy &&
              b.lines.includes(lineId) &&
              b.lines.filter((l: string) => state.lines[l]?.claimedBy).length === 3
            );
          });

          const chosenLine = completingLine || availableLines[Math.floor(Math.random() * availableLines.length)];
          this.handleGameAction(room, bot.id, 'CLAIM_LINE', { lineId: chosenLine });
          break;
        }

        case 'colorCards': {
          const botHand = state.players[bot.id]?.hand || [];
          const top = state.topCard;
          const playable = botHand.filter((c: any) =>
            c.type === 'wild' ||
            c.type === 'wild4' ||
            c.color === state.currentColor ||
            c.value === top.value
          );

          if (playable.length > 0) {
            const card = playable[0];
            const colors = ['red', 'blue', 'green', 'yellow'];
            const chosenColor = (card.type === 'wild' || card.type === 'wild4') ? colors[Math.floor(Math.random() * colors.length)] : undefined;
            this.handleGameAction(room, bot.id, 'PLAY_CARD', { cardId: card.id, chosenColor });
          } else {
            this.handleGameAction(room, bot.id, 'DRAW');
          }
          break;
        }

        case 'ludo': {
          if (state.waitingForRoll) {
            this.handleGameAction(room, bot.id, 'ROLL');
          } else {
            const botTokens = state.players[bot.id]?.tokens || [];
            const movable = botTokens.filter((t: any) => t.isMovable);
            if (movable.length > 0) {
              this.handleGameAction(room, bot.id, 'MOVE_TOKEN', { tokenId: movable[0].id });
            }
          }
          break;
        }

        case 'chainReaction': {
          const legalCells: { row: number; col: number; score: number }[] = [];
          for (let r = 0; r < state.rows; r++) {
            for (let c = 0; c < state.cols; c++) {
              const cell = state.grid[r][c];
              if (cell.ownerId === null || cell.ownerId === bot.id) {
                const score = cell.count / cell.maxCapacity;
                legalCells.push({ row: r, col: c, score });
              }
            }
          }
          if (legalCells.length === 0) return;
          legalCells.sort((a, b) => b.score - a.score);
          const chosen = legalCells[0];
          this.handleGameAction(room, bot.id, 'PLACE', { r: chosen.row, c: chosen.col });
          break;
        }

        case 'blockade': {
          const pawn = state.pawns.find((item: any) => item.playerId === bot.id);
          const moves = (state.legalMoves || []) as { row: number; col: number }[];
          if (!pawn || moves.length === 0) return;
          const distance = (position: { row: number; col: number }) => {
            switch (pawn.goal) {
              case 'north': return position.row;
              case 'south': return 8 - position.row;
              case 'east': return 8 - position.col;
              case 'west': return position.col;
              default: return Number.MAX_SAFE_INTEGER;
            }
          };
          moves.sort((a, b) => distance(a) - distance(b));
          const chosenMove = moves[0];
          if (chosenMove) this.handleGameAction(room, bot.id, 'MOVE', chosenMove);
          break;
        }

        case 'flipSeven': {
          if (state.phase === 'round-summary') {
            this.handleGameAction(room, bot.id, 'NEXT_ROUND', {});
          } else if (state.pendingChoice) {
            const targets: string[] = state.pendingChoice.eligibleTargetIds || [];
            const targetId = targets.find(id => id !== bot.id) || targets[0];
            if (targetId) this.handleGameAction(room, bot.id, 'SELECT_TARGET', { targetId });
          } else if (state.phase === 'playing' && state.currentTurnPlayerId === bot.id) {
            const botState = state.players.find((item: any) => item.id === bot.id);
            const numberCount = (botState?.cards || []).filter((card: any) => card.kind === 'number').length;
            const shouldHit = numberCount < 3 || (botState?.secondChance && numberCount < 5);
            this.handleGameAction(room, bot.id, shouldHit ? 'HIT' : 'STAY', {});
          }
          break;
        }

        case 'nineMensMorris': {
          if (state.mustRemoveOpponentPiece) {
            const opponent = state.points.find((point: any) => point.ownerId && point.ownerId !== bot.id);
            if (opponent) {
              this.handleGameAction(room, bot.id, 'REMOVE', { pointId: opponent.id });
            }
          } else if (state.phase === 'placing') {
            const emptyPoints = state.points.filter((point: any) => point.ownerId === null);
            if (emptyPoints.length > 0) {
              const chosen = emptyPoints[Math.floor(Math.random() * emptyPoints.length)].id;
              this.handleGameAction(room, bot.id, 'PLACE', { pointId: chosen });
            }
          } else {
            const adjacency: Record<number, number[]> = {
              0:[1,7],1:[0,2,9],2:[1,3],3:[2,4,11],4:[3,5],5:[4,6,13],6:[5,7],7:[6,0,15],
              8:[9,15],9:[8,10,1,17],10:[9,11],11:[10,12,3,19],12:[11,13],13:[12,14,5,21],14:[13,15],15:[14,8,7,23],
              16:[17,23],17:[16,18,9],18:[17,19],19:[18,20,11],20:[19,21],21:[20,22,13],22:[21,23],23:[22,16,15]
            };
            const botPieces = state.points.filter((point: any) => point.ownerId === bot.id);
            for (const from of botPieces) {
              const destinations = state.phase === 'flying'
                ? state.points.filter((point: any) => point.ownerId === null).map((point: any) => point.id)
                : (adjacency[from.id] || []).filter((to: number) => state.points[to].ownerId === null);
              if (destinations.length > 0) {
                this.handleGameAction(room, bot.id, 'MOVE', { fromId: from.id, toId: destinations[0] });
                break;
              }
            }
          }
          break;
        }

        case 'guessWho': {
          if (state.phase === 'answer') {
            const secret = state.players[bot.id]?.secretCharacter;
            const key = state.currentQuestionKey;
            const answer = secret && key ? Boolean(secret[key]) : false;
            this.handleGameAction(room, bot.id, 'ANSWER_QUESTION', { answer });
          } else if (state.phase === 'question') {
            const qKeys = ['glasses', 'hat', 'brownHair', 'beard', 'female'];
            const chosenKey = qKeys[Math.floor(Math.random() * qKeys.length)];
            this.handleGameAction(room, bot.id, 'ASK_QUESTION', { questionKey: chosenKey });
          }
          break;
        }

        case 'wumpus': {
          const botState = state.players[bot.id];
          if (!botState || !botState.alive || botState.escaped) return;

          const currentCellKey = `${botState.x},${botState.y}`;
          const currentRoom = state.discoveredRooms[currentCellKey];
          if (currentRoom?.hasGold) {
            this.handleGameAction(room, bot.id, 'grab');
            return;
          }

          if (
            botState.goldCollected > 0 &&
            botState.x === state.exitPosition[0] &&
            botState.y === state.exitPosition[1]
          ) {
            this.handleGameAction(room, bot.id, 'climb');
            return;
          }

          if (botState.direction === 'north') {
            this.handleGameAction(room, bot.id, 'turnRight');
          } else if (botState.direction === 'east') {
            this.handleGameAction(room, bot.id, 'move');
          } else {
            this.handleGameAction(room, bot.id, 'turnRight');
          }
          break;
        }
      }
    } catch (err) {
      console.error('Error executing bot turn:', err);
    }
  }
}
