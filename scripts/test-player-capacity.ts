import http from 'http';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { RoomManager } from '../server/roomManager';

interface Message {
  type: string;
  payload: {
    room?: {
      code: string;
      gameState?: {
        cards?: Record<string, unknown>;
      };
    };
    message?: string;
  };
}

function waitForMessage(ws: WebSocket, expectedType: string): Promise<Message> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error(`Timed out waiting for ${expectedType}`));
    }, 5000);

    const onMessage = (raw: WebSocket.RawData) => {
      const message = JSON.parse(raw.toString()) as Message;
      if (message.type !== expectedType) return;
      cleanup();
      resolve(message);
    };

    const cleanup = () => {
      clearTimeout(timeout);
      ws.off('message', onMessage);
      ws.off('error', onError);
    };
    const onError = (error: Error) => {
      cleanup();
      reject(error);
    };

    ws.on('message', onMessage);
    ws.on('error', onError);
  });
}

async function connect(url: string): Promise<WebSocket> {
  const ws = new WebSocket(url);
  await new Promise<void>((resolve, reject) => {
    ws.once('open', resolve);
    ws.once('error', reject);
  });
  return ws;
}

async function main(): Promise<void> {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });
  const manager = new RoomManager();
  const sockets: WebSocket[] = [];
  wss.on('connection', ws => manager.handleConnection(ws));

  try {
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind to a TCP port');
    const url = `ws://127.0.0.1:${address.port}/ws`;

    const host = await connect(url);
    sockets.push(host);
    const created = waitForMessage(host, 'ROOM_CREATED');
    host.send(JSON.stringify({
      type: 'HOST_ROOM',
      payload: { playerName: 'Host', avatar: 'dog', selectedGame: 'bingo' }
    }));
    const room = (await created).payload.room;
    if (!room) throw new Error('Host did not receive a room');

    for (let index = 1; index < 5; index++) {
      const player = await connect(url);
      sockets.push(player);
      const joined = waitForMessage(player, 'ROOM_JOINED');
      player.send(JSON.stringify({
        type: 'JOIN_ROOM',
        payload: { roomCode: room.code, playerName: `Player ${index}`, avatar: 'parrot' }
      }));
      await joined;
    }

    const sixthPlayer = await connect(url);
    sockets.push(sixthPlayer);
    const rejectedJoin = waitForMessage(sixthPlayer, 'ERROR');
    sixthPlayer.send(JSON.stringify({
      type: 'JOIN_ROOM',
      payload: { roomCode: room.code, playerName: 'Player 6', avatar: 'hamster' }
    }));
    const error = await rejectedJoin;
    if (!error.payload.message?.includes('maximum capacity of 5')) {
      throw new Error(`Unexpected capacity rejection: ${error.payload.message}`);
    }

    const started = waitForMessage(host, 'GAME_STARTED');
    host.send(JSON.stringify({ type: 'START_GAME' }));
    const startMessage = await started;
    const cards = startMessage.payload.room?.gameState?.cards;
    if (!cards || Object.keys(cards).length !== 5) {
      throw new Error('The server did not start a five-player Bingo match');
    }
    console.log('✓ Room capacity rejects player 6 and starts Bingo with exactly 5 players');
  } finally {
    for (const socket of sockets) socket.terminate();
    await new Promise(resolve => setTimeout(resolve, 100));
    wss.close();
    server.close();
  }
}

main().then(() => {
  process.exit(0);
}).catch(error => {
  console.error('Player capacity test failed:', error);
  process.exit(1);
});
