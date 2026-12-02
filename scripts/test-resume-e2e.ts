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
  let ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
  let roomCode = '';
  let playerId = '';
  let resumeToken = '';
  let rotatedResumeToken = '';
  let unauthorizedResumeRejected = false;
  let completed = false;

  ws.on('open', () => {
    ws.send(JSON.stringify({
      type: 'HOST_ROOM',
      payload: { playerName: 'ResumeHost', avatar: 'dog', selectedGame: 'connect4' }
    }));
  });

  ws.on('message', data => {
    const msg = JSON.parse(data.toString());
    if (msg.type === 'ROOM_CREATED') {
      roomCode = msg.payload.room.code;
      playerId = msg.payload.playerId;
      resumeToken = msg.payload.resumeToken;
      if (!resumeToken || 'resumeToken' in msg.payload.room) {
        console.error('Resume credential was missing or leaked into the room snapshot.');
        process.exit(1);
      }
      ws.close();
      setTimeout(() => {
        ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
        ws.on('open', () => {
          ws.send(JSON.stringify({
            type: 'RESUME_ROOM',
            payload: { roomCode, playerId, resumeToken: '0'.repeat(64) }
          }));
        });
        ws.on('message', resumeData => {
          const resumeMsg = JSON.parse(resumeData.toString());
          if (resumeMsg.type === 'ROOM_RESUMED' && !completed) {
            rotatedResumeToken = resumeMsg.payload.resumeToken;
            if (rotatedResumeToken === resumeToken || 'resumeToken' in resumeMsg.payload.room) {
              console.error('Resume credential did not rotate or was leaked into the room snapshot.');
              process.exit(1);
            }
            completed = true;
            const staleSocket = new WebSocket(`ws://127.0.0.1:${port}/ws`);
            staleSocket.on('open', () => {
              staleSocket.send(JSON.stringify({
                type: 'RESUME_ROOM',
                payload: { roomCode, playerId, resumeToken }
              }));
            });
            let takeoverCompleted = false;
            staleSocket.on('message', staleData => {
              if (takeoverCompleted) return;
              const staleMsg = JSON.parse(staleData.toString());
              if (staleMsg.type === 'ERROR' && staleMsg.payload.code === 'SESSION_NOT_FOUND') {
                staleSocket.send(JSON.stringify({
                  type: 'RESUME_ROOM',
                  payload: { roomCode, playerId, resumeToken: rotatedResumeToken }
                }));
                return;
              }
              if (staleMsg.type === 'ROOM_UPDATE') {
                return;
              }
              if (staleMsg.type !== 'ROOM_RESUMED' || staleMsg.payload.resumeToken === rotatedResumeToken) {
                console.error('A valid credential failed to replace the previous active connection:', staleMsg);
                process.exit(1);
              }
              takeoverCompleted = true;
              console.log('Reconnect authentication, token rotation, replay rejection, and single-session ownership passed');
              staleSocket.close();
              ws.close();
              server.close(() => process.exit(0));
            });
            staleSocket.on('error', err => {
              console.error(err);
              process.exit(1);
            });
          } else if (resumeMsg.type === 'ERROR' && !unauthorizedResumeRejected) {
            if (resumeMsg.payload.code !== 'SESSION_NOT_FOUND') {
              console.error('Unexpected error for invalid resume credential.');
              process.exit(1);
            }
            unauthorizedResumeRejected = true;
            ws.send(JSON.stringify({
              type: 'RESUME_ROOM',
              payload: { roomCode, playerId, resumeToken }
            }));
          } else if (resumeMsg.type === 'ERROR') {
            console.error(resumeMsg.payload.message);
            process.exit(1);
          }
        });
      }, 100);
    }
  });
});
