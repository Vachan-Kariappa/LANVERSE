import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { RoomManager } from '../server/roomManager';
import { FutureKingdomChampion } from '../src/types/game';

interface Client {
  socket: WebSocket;
  messages: any[];
  waiters: { predicate: (message: any) => boolean; resolve: (message: any) => void; timer: NodeJS.Timeout }[];
}

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 256 * 1024 });
const roomManager = new RoomManager();
const clients: Client[] = [];
wss.on('connection', socket => roomManager.handleConnection(socket));

function connect(port: number): Promise<Client> {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    const client: Client = { socket, messages: [], waiters: [] };
    clients.push(client);
    socket.on('open', () => resolve(client));
    socket.on('error', reject);
    socket.on('message', data => {
      const message = JSON.parse(data.toString());
      const index = client.waiters.findIndex(waiter => waiter.predicate(message));
      if (index >= 0) {
        const [waiter] = client.waiters.splice(index, 1);
        clearTimeout(waiter.timer);
        waiter.resolve(message);
      } else client.messages.push(message);
    });
  });
}

function waitFor(client: Client, predicate: (message: any) => boolean): Promise<any> {
  const index = client.messages.findIndex(predicate);
  if (index >= 0) return Promise.resolve(client.messages.splice(index, 1)[0]);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out waiting for Future Kingdom WebSocket message.')), 8000);
    client.waiters.push({
      predicate,
      resolve,
      timer
    });
  });
}

function send(client: Client, type: string, payload: unknown = {}) {
  client.socket.send(JSON.stringify({ type, payload }));
}

async function run(): Promise<void> {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const host = await connect(address.port);
  const createdWait = waitFor(host, message => message.type === 'ROOM_CREATED');
  send(host, 'HOST_ROOM', { playerName: 'King Host', avatar: 'dog', selectedGame: 'futureKingdom' });
  const created = await createdWait;
  const roomCode = created.payload.room.code;
  const hostId = created.payload.playerId;

  const guest = await connect(address.port);
  const joinedWait = waitFor(guest, message => message.type === 'ROOM_JOINED');
  send(guest, 'JOIN_ROOM', { roomCode, playerName: 'Royal Guest', avatar: 'parrot' });
  const joined = await joinedWait;
  const guestId = joined.payload.playerId;

  const readyWaits = [waitFor(host, message =>
    message.type === 'ROOM_UPDATE' && message.payload.room.players.every((player: any) => player.isReady)
  ), waitFor(guest, message =>
    message.type === 'ROOM_UPDATE' && message.payload.room.players.every((player: any) => player.isReady)
  )];
  send(host, 'SET_READY', { isReady: true });
  send(guest, 'SET_READY', { isReady: true });
  await Promise.all(readyWaits);

  const startWaits = [waitFor(host, message => message.type === 'GAME_STARTED'),
    waitFor(guest, message => message.type === 'GAME_STARTED')];
  send(host, 'START_GAME');
  const [hostStarted, guestStarted] = await Promise.all(startWaits);
  assert.equal(hostStarted.payload.room.gameState.phase, 'drafting');
  assert.equal(guestStarted.payload.room.gameState.phase, 'drafting');

  const hostHand: FutureKingdomChampion[] = ['king', 'queen', 'minister', 'soldier', 'archer'];
  const guestHand: FutureKingdomChampion[] = ['monk', 'farmer', 'beggar', 'jeweller', 'elephant'];
  const updateWait = waitFor(guest, message =>
    message.type === 'GAME_UPDATE' &&
    message.payload.gameState.phase === 'drafting'
  );
  send(host, 'GAME_ACTION', { action: 'SEAL_DECREE', data: { champions: hostHand, primaryCombo: null } });
  const hostUpdated = await updateWait;
  const hostView = hostUpdated.payload.gameState.players.find((player: any) => player.id === hostId);
  const guestViewOfHost = hostUpdated.payload.gameState.players.find((player: any) => player.id === hostId);
  assert.ok(hostView.locked);
  assert.deepEqual(guestViewOfHost.selected, []);

  const revealWaits = [waitFor(host, message =>
    message.type === 'GAME_UPDATE' && message.payload.gameState.phase === 'reveal'
  ), waitFor(guest, message =>
    message.type === 'GAME_UPDATE' && message.payload.gameState.phase === 'reveal'
  )];
  send(guest, 'GAME_ACTION', { action: 'SEAL_DECREE', data: { champions: guestHand, primaryCombo: null } });
  const [hostReveal, guestReveal] = await Promise.all(revealWaits);
  assert.equal(hostReveal.payload.gameState.phase, 'reveal');
  assert.equal(guestReveal.payload.gameState.phase, 'reveal');
  assert.equal(hostReveal.payload.gameState.players.find((player: any) => player.id === guestId)?.hand.length, 5);

  for (const client of clients) client.socket.close();
  console.log('✓ Future Kingdom lobby, private drafting and simultaneous reveal passed');
}

run().then(() => {
  server.close(() => process.exit(0));
}).catch(error => {
  console.error(error);
  for (const client of clients) client.socket.close();
  server.close(() => process.exit(1));
});
