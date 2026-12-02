import http from 'http';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { RoomManager } from '../server/roomManager';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const roomManager = new RoomManager();
wss.on('connection', ws => roomManager.handleConnection(ws));

server.listen(0, '127.0.0.1', () => {
  const port = (server.address() as any).port;
  const sockets: WebSocket[] = [];
  let roomsCreated = 0;

  for (let i = 0; i < 5; i++) {
    const host = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    sockets.push(host);
    host.on('open', () => {
      host.send(JSON.stringify({
        type: 'HOST_ROOM',
        payload: { playerName: `Host${i}`, avatar: 'dog', selectedGame: 'connect4' }
      }));
    });
    host.on('message', data => {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'ROOM_CREATED') {
        roomsCreated++;
        for (let action = 0; action < 20; action++) {
          host.send(JSON.stringify({
            type: 'PING',
            payload: { timestamp: Date.now() + action }
          }));
        }
        if (roomsCreated === 5) {
          setTimeout(() => {
            for (const socket of sockets) socket.close();
            setTimeout(() => {
              server.close(() => {
                console.log(`Bounded stress passed: ${roomsCreated} simultaneous rooms, 100 ping bursts`);
                process.exit(0);
              });
            }, 100);
          }, 250);
        }
      }
    });
  }

  setTimeout(() => {
    console.error('Bounded stress timed out');
    process.exit(1);
  }, 10_000);
});
