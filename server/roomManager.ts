import { WebSocket } from 'ws';
import {
  AnimalAvatar,
  ChatMessage,
  ChessTimeControl,
  ClientMessage,
  GameId,
  Player,
  ReactionItem,
  RoomState,
  ServerMessage
} from '../src/types/game';
import { getServerNetworkInfo } from './network';
import { ServerChessGame } from './games/chess';
import { ServerConnect4Game } from './games/connect4';
import { ServerChainReactionGame } from './games/chainReaction';
import { ServerBingoGame } from './games/bingo';
import { ServerColorCardsGame } from './games/colorCards';
import { ServerGuessWhoGame } from './games/guessWho';
import { ServerLudoGame } from './games/ludo';
import { ServerDotsAndBoxesGame } from './games/dotsAndBoxes';
import { ServerNineMensMorrisGame } from './games/nineMensMorris';
import { ServerWumpusGame } from './games/wumpus';
import { GAMES_CATALOG } from '../src/data/games';

interface ActiveRoom {
  state: RoomState;
  gameEngine: any | null;
  chessClockTimer?: NodeJS.Timeout | null;
}

export class RoomManager {
  private rooms: Map<string, ActiveRoom> = new Map();
  // Socket -> { roomId, playerId }
  private socketMap: Map<WebSocket, { roomId: string; playerId: string }> = new Map();
  // PlayerId -> WebSocket
  private playerSockets: Map<string, WebSocket> = new Map();
  private disconnectTimers: Map<string, NodeJS.Timeout> = new Map();
  private readonly reconnectGracePeriodMs = 30_000;

  constructor(
    private defaultPort: number = 3000,
    private advertisedHostAddress: string = getServerNetworkInfo(3000).primaryIp
  ) {}

  public handleConnection(ws: WebSocket): void {
    console.info('[ws] connected');
    ws.on('message', (raw: string) => {
      try {
        const msg: ClientMessage = JSON.parse(raw.toString());
        this.handleClientMessage(ws, msg);
      } catch (err: any) {
        this.sendError(ws, 'Malformed message payload');
      }
    });

    ws.on('close', () => {
      console.info('[ws] disconnected');
      this.handleDisconnect(ws);
    });

    ws.on('error', error => {
      console.warn(`[ws] connection error: ${error.message}`);
      this.handleDisconnect(ws);
    });
  }

  private handleClientMessage(ws: WebSocket, msg: ClientMessage): void {
    switch (msg.type) {
      case 'HOST_ROOM': {
        const { playerName, avatar, selectedGame = 'chess', chessTimeControl = '10min', wumpusMode = 'cooperative', wumpusDifficulty = 'normal' } = msg.payload;
        const roomCode = this.generateUniqueRoomCode();
        const playerId = this.generateId('p');

        const hostPlayer: Player = {
          id: playerId,
          name: playerName.trim() || 'Host',
          avatar: avatar || 'dog',
          isHost: true,
          isReady: true,
          isConnected: true,
          score: 0,
          joinedAt: Date.now()
        };

        const roomState: RoomState = {
          code: roomCode,
          hostAddress: this.advertisedHostAddress || getServerNetworkInfo(this.defaultPort).primaryIp,
          hostPort: this.defaultPort,
          status: 'lobby',
          selectedGame,
          config: {
            selectedGame,
            chessTimeControl,
            wumpusMode,
            wumpusDifficulty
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
          createdAt: Date.now()
        };

        const activeRoom: ActiveRoom = {
          state: roomState,
          gameEngine: null
        };

        this.rooms.set(roomCode, activeRoom);
        this.socketMap.set(ws, { roomId: roomCode, playerId });
        this.playerSockets.set(playerId, ws);
        console.info(`[room] created code=${roomCode} host=${hostPlayer.name}`);

        this.send(ws, {
          type: 'ROOM_CREATED',
          payload: { room: roomState, playerId }
        });
        break;
      }

      case 'JOIN_ROOM': {
        const { roomCode, playerName, avatar } = msg.payload;
        const normalizedCode = (roomCode || '').trim().toUpperCase();
        const activeRoom = this.rooms.get(normalizedCode);

        if (!activeRoom) {
          this.sendError(ws, `Room "${normalizedCode}" not found on this host. Confirm the room code and host address.`, 'ROOM_NOT_FOUND');
          return;
        }

        if (activeRoom.state.status === 'playing') {
          this.sendError(ws, 'This match is currently in progress.');
          return;
        }

        const roomMaxPlayers = Math.max(...GAMES_CATALOG.map(game => game.maxPlayers));
        const connectedPlayers = activeRoom.state.players.filter(player => player.isConnected).length;
        if (connectedPlayers >= roomMaxPlayers) {
          this.sendError(ws, `This room has reached its maximum capacity of ${roomMaxPlayers} players.`);
          return;
        }

        const playerId = this.generateId('p');
        const newPlayer: Player = {
          id: playerId,
          name: playerName.trim() || `Player ${activeRoom.state.players.length + 1}`,
          avatar: avatar || 'hamster',
          isHost: false,
          isReady: false,
          isConnected: true,
          score: 0,
          joinedAt: Date.now()
        };

        activeRoom.state.players.push(newPlayer);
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
        console.info(`[room] player joined code=${normalizedCode} player=${newPlayer.name} players=${connectedPlayers + 1}`);

        this.send(ws, {
          type: 'ROOM_JOINED',
          payload: { room: activeRoom.state, playerId }
        });

        this.broadcastRoom(normalizedCode);
        break;
      }

      case 'RESUME_ROOM': {
        const roomCode = (msg.payload.roomCode || '').trim().toUpperCase();
        const room = this.rooms.get(roomCode);
        const player = room?.state.players.find(item => item.id === msg.payload.playerId);
        if (!room || !player) {
          this.sendError(ws, 'This room session is no longer available. Join the room again with its current code.', 'SESSION_NOT_FOUND');
          return;
        }
        if (player.isConnected) {
          this.sendError(ws, 'This player session is already connected.', 'SESSION_ACTIVE');
          return;
        }

        player.isConnected = true;
        const disconnectTimer = this.disconnectTimers.get(player.id);
        if (disconnectTimer) {
          clearTimeout(disconnectTimer);
          this.disconnectTimers.delete(player.id);
        }
        this.socketMap.set(ws, { roomId: roomCode, playerId: player.id });
        this.playerSockets.set(player.id, ws);
        console.info(`[room] player reconnected code=${roomCode} player=${player.name}`);
        this.send(ws, {
          type: 'ROOM_RESUMED',
          payload: { room: room.state, playerId: player.id }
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

        room.state.chatMessages.push({
          id: this.generateId('msg'),
          senderId: 'system',
          senderName: 'LANVERSE',
          senderAvatar: player.avatar,
          text: `Host selected game: ${msg.payload.gameId.toUpperCase()}`,
          timestamp: Date.now(),
          isSystem: true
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

      case 'SET_READY': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;

        const player = room.state.players.find(p => p.id === session.playerId);
        if (player) {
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

        this.initiateGame(session.roomId, ws);
        break;
      }

      case 'GAME_ACTION': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room || !room.gameEngine || room.state.status !== 'playing') return;

        this.handleGameAction(room, session.playerId, msg.payload.action, msg.payload.data);
        break;
      }

      case 'RESTART_GAME': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;
        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) return;

        this.initiateGame(session.roomId, ws);
        break;
      }

      case 'RETURN_TO_LOBBY': {
        const session = this.socketMap.get(ws);
        if (!session) return;
        const room = this.rooms.get(session.roomId);
        if (!room) return;
        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player || !player.isHost) return;

        if (room.chessClockTimer) {
          clearInterval(room.chessClockTimer);
          room.chessClockTimer = null;
        }
        if (room.gameEngine?.destroy) {
          room.gameEngine.destroy();
        }

        room.state.status = 'lobby';
        room.state.gameState = null;
        room.state.winner = null;
        room.gameEngine = null;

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

        const player = room.state.players.find(p => p.id === session.playerId);
        if (!player) return;

        const chatMsg: ChatMessage = {
          id: this.generateId('msg'),
          senderId: player.id,
          senderName: player.name,
          senderAvatar: player.avatar,
          text: msg.payload.text.trim().slice(0, 300),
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
        this.handleLeave(ws);
        break;
      }

      case 'PING': {
        this.send(ws, {
          type: 'PONG',
          payload: { timestamp: msg.payload.timestamp, serverTimestamp: Date.now() }
        });
        break;
      }
    }
  }

  private initiateGame(roomId: string, requester: WebSocket): void {
    const room = this.rooms.get(roomId);
    if (!room) return;

    const gameId = room.state.selectedGame;
    const players = room.state.players.filter(player => player.isConnected);
    const game = GAMES_CATALOG.find(item => item.id === gameId);
    if (!game) {
      this.sendError(requester, 'The selected game is not available.');
      return;
    }
    if (players.length < game.minPlayers || players.length > game.maxPlayers) {
      this.sendError(
        requester,
        `${game.name} requires ${game.minPlayers}-${game.maxPlayers} players; this room has ${players.length}.`
      );
      return;
    }

    if (room.chessClockTimer) {
      clearInterval(room.chessClockTimer);
      room.chessClockTimer = null;
    }
    if (room.gameEngine?.destroy) {
      room.gameEngine.destroy();
    }

    switch (gameId) {
      case 'chess': {
        const timeControl = room.state.config.chessTimeControl || '10min';
        const engine = new ServerChessGame(players, timeControl);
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
        const engine = new ServerChainReactionGame(players);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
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
            return;
          }
          const state = engine.getState();
          room.state.gameState = state;
          this.broadcastToRoom(roomId, {
            type: 'GAME_UPDATE',
            payload: { gameState: state }
          });
        }, 1500);
        break;
      }

      case 'colorCards': {
        const engine = new ServerColorCardsGame(players);
        room.gameEngine = engine;
        room.state.gameState = engine.getState();
        break;
      }

      case 'guessWho': {
        const engine = new ServerGuessWhoGame(players);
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
  }

  private handleGameAction(room: ActiveRoom, playerId: string, action: string, data: any): void {
    const gameId = room.state.selectedGame;
    const engine = room.gameEngine;
    if (!engine) return;

    let result: { success: boolean; message?: string } = { success: false };

    switch (gameId) {
      case 'chess': {
        if (action === 'MOVE') {
          if (data?.expectedFen !== engine.getState().fen) {
            result = { success: false, message: 'The board changed before that move arrived. Review the latest position and try again.' };
          } else {
            result = engine.makeMove(playerId, data.from, data.to, data.promotion);
          }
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
          result = engine.answerQuestion(playerId, data.answer, data.questionId);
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
      const playerSocket = this.playerSockets.get(playerId);
      if (playerSocket) this.sendError(playerSocket, result.message || 'That game action was rejected.');
      const rejectedWinner = engine.getWinner();
      const rejectedWinnerId = typeof rejectedWinner === 'string' ? rejectedWinner : rejectedWinner?.winner;
      if (gameId === 'chess' && rejectedWinnerId) {
        room.state.gameState = engine.getState();
        const reason = typeof rejectedWinner === 'object' ? rejectedWinner.reason : undefined;
        this.handleGameOver(room, rejectedWinnerId, reason);
      }
      return;
    }

    // Refresh state
    const newState = engine.getState();
    room.state.gameState = newState;

    const winner = engine.getWinner();
    const winnerId = typeof winner === 'string' ? winner : winner?.winner;

    if (winnerId) {
      const reason = typeof winner === 'object' && winner?.reason ? winner.reason : undefined;
      this.handleGameOver(room, winnerId, reason);
    } else {
      this.broadcastToRoom(room.state.code, {
        type: 'GAME_UPDATE',
        payload: { gameState: newState }
      });
    }
  }

  private handleGameOver(room: ActiveRoom, winnerId: string, reason?: string): void {
    if (room.chessClockTimer) {
      clearInterval(room.chessClockTimer);
      room.chessClockTimer = null;
    }

    room.state.status = 'game_over';
    room.state.winner = winnerId;

    let winnerName = 'Draw';
    if (winnerId === 'team') {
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
    this.playerSockets.delete(session.playerId);

    const room = this.rooms.get(session.roomId);
    if (!room) return;

    const playerIndex = room.state.players.findIndex(p => p.id === session.playerId);
    if (playerIndex === -1) return;

    const player = room.state.players[playerIndex];
    player.isConnected = false;
    console.info(`[room] player disconnected code=${session.roomId} player=${player.name} host=${player.isHost}`);

    if (room.state.status !== 'lobby') {
      this.resetMatch(room);
    }

    this.broadcastRoom(session.roomId);
    this.scheduleDisconnectCleanup(session.roomId, player.id);
  }

  private handleLeave(ws: WebSocket): void {
    const session = this.socketMap.get(ws);
    if (!session) return;

    const room = this.rooms.get(session.roomId);
    const player = room?.state.players.find(item => item.id === session.playerId);
    if (!room || !player) {
      this.socketMap.delete(ws);
      this.playerSockets.delete(session.playerId);
      return;
    }

    console.info(`[room] player left code=${session.roomId} player=${player.name} host=${player.isHost}`);
    if (player.isHost) {
      this.closeRoom(session.roomId, 'The host closed this room.', ws);
      return;
    }

    this.socketMap.delete(ws);
    this.playerSockets.delete(player.id);
    const disconnectTimer = this.disconnectTimers.get(player.id);
    if (disconnectTimer) {
      clearTimeout(disconnectTimer);
      this.disconnectTimers.delete(player.id);
    }
    room.state.players = room.state.players.filter(item => item.id !== player.id);
    if (room.state.status !== 'lobby') {
      this.resetMatch(room);
    }
    this.broadcastRoom(session.roomId);
  }

  private resetMatch(room: ActiveRoom): void {
    if (room.chessClockTimer) {
      clearInterval(room.chessClockTimer);
      room.chessClockTimer = null;
    }
    if (room.gameEngine?.destroy) {
      room.gameEngine.destroy();
    }
    room.gameEngine = null;
    room.state.status = 'lobby';
    room.state.gameState = null;
    room.state.winner = null;
    room.state.players.forEach(player => {
      player.isReady = player.isHost;
    });
    console.info(`[room] match reset code=${room.state.code}`);
  }

  private closeRoom(roomCode: string, message: string, initiator?: WebSocket): void {
    const room = this.rooms.get(roomCode);
    if (!room) return;

    const closeMessage: ServerMessage = {
      type: 'ROOM_CLOSED',
      payload: { roomCode, message }
    };
    const payload = JSON.stringify(closeMessage);
    if (room.chessClockTimer) {
      clearInterval(room.chessClockTimer);
    }
    if (room.gameEngine?.destroy) {
      room.gameEngine.destroy();
    }
    for (const player of room.state.players) {
      const disconnectTimer = this.disconnectTimers.get(player.id);
      if (disconnectTimer) {
        clearTimeout(disconnectTimer);
        this.disconnectTimers.delete(player.id);
      }
      const socket = this.playerSockets.get(player.id);
      if (socket && socket !== initiator) {
        if (socket.readyState === WebSocket.OPEN) socket.send(payload);
      }
      if (socket) {
        this.socketMap.delete(socket);
        this.playerSockets.delete(player.id);
      }
    }
    this.rooms.delete(roomCode);
    console.info(`[room] deleted code=${roomCode} reason=${message}`);
  }

  private scheduleDisconnectCleanup(roomCode: string, playerId: string): void {
    const existingTimer = this.disconnectTimers.get(playerId);
    if (existingTimer) clearTimeout(existingTimer);

    const timer = setTimeout(() => {
      this.disconnectTimers.delete(playerId);
      const room = this.rooms.get(roomCode);
      const player = room?.state.players.find(item => item.id === playerId);
      if (!room || !player || player.isConnected) return;

      if (player.isHost) {
        this.closeRoom(roomCode, 'The host connection timed out.');
        return;
      }

      room.state.players = room.state.players.filter(item => item.id !== playerId);
      console.warn(`[room] disconnected player session expired code=${roomCode} player=${player.name}`);
      this.broadcastRoom(roomCode);
    }, this.reconnectGracePeriodMs);
    this.disconnectTimers.set(playerId, timer);
  }

  public shutdown(): void {
    for (const roomCode of this.rooms.keys()) {
      this.closeRoom(roomCode, 'The LANVERSE server is shutting down.');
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

    const payload = JSON.stringify(message);
    for (const player of room.state.players) {
      const socket = this.playerSockets.get(player.id);
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(payload);
      }
    }
  }

  private send(ws: WebSocket, message: ServerMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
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
}
