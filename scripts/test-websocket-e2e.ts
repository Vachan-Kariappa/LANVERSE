import http from 'http';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { RoomManager } from '../server/roomManager';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const roomManager = new RoomManager();
let hostSocket: WebSocket | null = null;
let guestSocket: WebSocket | null = null;
let roomCode = '';
let hostPlayerId = '';
let guestPlayerId = '';
let hostReady = false;
let guestReady = false;
let gameStartRequested = false;
let resumeTestStarted = false;

wss.on('connection', (ws) => {
  roomManager.handleConnection(ws);
});

server.listen(0, '127.0.0.1', () => {
  const addr = server.address() as any;
  const PORT = addr.port;
  console.log(`E2E Test server listening on ${PORT}`);

  hostSocket = new WebSocket(`ws://127.0.0.1:${PORT}/ws`);

  hostSocket.on('open', () => {
    console.log('✓ WebSocket connected');
    hostSocket!.send(JSON.stringify({
      type: 'HOST_ROOM',
      payload: {
        playerName: 'Tester',
        avatar: 'chameleon',
        selectedGame: 'connect4'
      }
    }));
  });

  hostSocket.on('message', (data) => {
    const msg = JSON.parse(data.toString());
    console.log(`Received message type: ${msg.type}`);

    if (msg.type === 'ROOM_CREATED') {
      roomCode = msg.payload.room.code;
      hostPlayerId = msg.payload.playerId;
      console.log('✓ Room created successfully with code:', roomCode);
      guestSocket = new WebSocket(`ws://127.0.0.1:${PORT}/ws`);
      guestSocket.on('open', () => {
        guestSocket!.send(JSON.stringify({
          type: 'JOIN_ROOM',
          payload: { roomCode, playerName: 'Guest', avatar: 'parrot' }
        }));
      });
      guestSocket.on('message', guestMessage);
      guestSocket.on('error', clientError);
    } else if (msg.type === 'GAME_STARTED') {
      const activeSocket = msg.payload.room.turnOrder[0] === hostPlayerId
        ? hostSocket
        : guestSocket;
      console.log('✓ Game started successfully, sending DROP action from the active player...');
      activeSocket!.send(JSON.stringify({
        type: 'GAME_ACTION',
        payload: { action: 'DROP', data: { col: 3 } }
      }));
    } else if (msg.type === 'GAME_UPDATE') {
      console.log('✓ Received GAME_UPDATE, verified game turn cycle!');
      hostSocket!.close();
      guestSocket?.close();
      server.close(() => {
        console.log('🎉 E2E WebSocket test completed successfully!');
        process.exit(0);
      });
    }
  });

  hostSocket.on('error', clientError);
});

function guestMessage(data: WebSocket.RawData): void {
  const msg = JSON.parse(data.toString());
  console.log(`Guest received message type: ${msg.type}`);

  if (msg.type === 'ROOM_JOINED') {
    guestPlayerId = msg.payload.playerId;
    guestSocket!.send(JSON.stringify({ type: 'SET_READY', payload: { isReady: true } }));
  } else if (msg.type === 'ROOM_UPDATE') {
    guestReady = msg.payload.room.players.some((player: any) => player.id === guestPlayerId && player.isReady);
    if (!hostReady) {
      hostSocket!.send(JSON.stringify({ type: 'SET_READY', payload: { isReady: true } }));
      hostReady = true;
    }
    if (hostReady && guestReady && !gameStartRequested) {
      gameStartRequested = true;
      hostSocket!.send(JSON.stringify({ type: 'START_GAME' }));
    }
  }
}

function clientError(err: Error): void {
  console.error('WebSocket client error:', err);
  process.exit(1);
}
