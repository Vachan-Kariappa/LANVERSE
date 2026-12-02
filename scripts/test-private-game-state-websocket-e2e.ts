import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { RoomManager } from '../server/roomManager';

interface Waiter {
  predicate: (message: any) => boolean;
  resolve: (message: any) => void;
  reject: (error: Error) => void;
  timer: NodeJS.Timeout;
}

interface Client {
  socket: WebSocket;
  messages: any[];
  waiters: Waiter[];
}

const server = http.createServer(express());
const wss = new WebSocketServer({ server, path: '/ws' });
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
      } else {
        client.messages.push(message);
      }
    });
  });
}

function waitFor(client: Client, predicate: (message: any) => boolean): Promise<any> {
  const index = client.messages.findIndex(predicate);
  if (index >= 0) return Promise.resolve(client.messages.splice(index, 1)[0]);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      client.waiters = client.waiters.filter(waiter => waiter.timer !== timer);
      reject(new Error('Timed out waiting for private game state update.'));
    }, 8000);
    client.waiters.push({ predicate, resolve, reject, timer });
  });
}

function send(client: Client, type: string, payload: unknown = {}): void {
  client.socket.send(JSON.stringify({ type, payload }));
}

function assertPrivateState(gameId: string, room: any, ownId: string, otherId: string): void {
  const state = room.gameState;
  if (gameId === 'bingo') {
    assert.ok(state.cards[ownId], 'Player must receive their own Bingo card.');
    assert.equal(state.cards[otherId], undefined, 'Opponent Bingo card must remain private.');
    assert.equal(state.marked[otherId], undefined, 'Opponent Bingo marks must remain private.');
  } else if (gameId === 'colorCards') {
    assert.ok(state.hands[ownId], 'Player must receive their own card hand.');
    assert.equal(state.handCounts[ownId], state.hands[ownId].length);
    assert.equal(state.hands[otherId], undefined, 'Opponent card identities must remain private.');
    assert.ok(Number.isInteger(state.handCounts[otherId]) && state.handCounts[otherId] >= 7,
      'Opponent hand size should remain visible.');
  } else {
    assert.ok(state.assignedPersonas[ownId], 'Player must receive their own Guess Who secret.');
    assert.equal(state.assignedPersonas[otherId], undefined, 'Opponent Guess Who secret must remain private.');
  }
}

async function runGame(port: number, gameId: 'bingo' | 'colorCards' | 'guessWho'): Promise<void> {
  const host = await connect(port);
  const hostCreated = waitFor(host, message => message.type === 'ROOM_CREATED');
  send(host, 'HOST_ROOM', { playerName: 'Private Host', avatar: 'dog', selectedGame: gameId });
  const created = await hostCreated;
  const guest = await connect(port);
  const guestJoined = waitFor(guest, message => message.type === 'ROOM_JOINED');
  send(guest, 'JOIN_ROOM', { roomCode: created.payload.room.code, playerName: 'Private Guest', avatar: 'parrot' });
  const joined = await guestJoined;
  const hostId = created.payload.playerId;
  const guestId = joined.payload.playerId;

  const readyState = (message: any) =>
    message.type === 'ROOM_UPDATE' &&
    message.payload.room.players.length === 2 &&
    message.payload.room.players.every((player: any) => player.isReady);
  const readyWaits = [waitFor(host, readyState), waitFor(guest, readyState)];
  send(host, 'SET_READY', { isReady: true });
  send(guest, 'SET_READY', { isReady: true });
  await Promise.all(readyWaits);

  const startWaits = [waitFor(host, message => message.type === 'GAME_STARTED'),
    waitFor(guest, message => message.type === 'GAME_STARTED')];
  send(host, 'START_GAME');
  const [hostStarted, guestStarted] = await Promise.all(startWaits);
  assertPrivateState(gameId, hostStarted.payload.room, hostId, guestId);
  assertPrivateState(gameId, guestStarted.payload.room, guestId, hostId);
  if (gameId === 'colorCards') {
    assert.equal(hostStarted.payload.room.gameState.handCounts[hostId], 7);
    assert.equal(guestStarted.payload.room.gameState.handCounts[guestId], 7);
    assert.equal(hostStarted.payload.room.gameState.handCounts[guestId], 7);
    assert.equal(guestStarted.payload.room.gameState.handCounts[hostId], 7);
  }

  const updateWaits = [waitFor(host, message => message.type === 'GAME_UPDATE'),
    waitFor(guest, message => message.type === 'GAME_UPDATE')];
  if (gameId === 'colorCards') {
    const initialState = hostStarted.payload.room.gameState;
    const activeIndex = initialState.currentTurnIndex;
    const activeId = initialState.turnOrder[activeIndex];
    send(activeId === hostId ? host : guest, 'GAME_ACTION', { action: 'DRAW_CARD' });
  } else if (gameId === 'guessWho') {
    const characterId = hostStarted.payload.room.gameState.characters[0].id;
    send(host, 'GAME_ACTION', { action: 'FLIP', data: { characterId } });
  }
  const [hostUpdate, guestUpdate] = await Promise.all(updateWaits);
  assertPrivateState(gameId, { gameState: hostUpdate.payload.gameState }, hostId, guestId);
  assertPrivateState(gameId, { gameState: guestUpdate.payload.gameState }, guestId, hostId);

  const lobbyUpdate = waitFor(host, message =>
    message.type === 'ROOM_UPDATE' && message.payload.room.status === 'lobby'
  );
  send(host, 'RETURN_TO_LOBBY');
  await lobbyUpdate;
  host.socket.close();
  guest.socket.close();
  console.log(`✓ ${gameId} secrets stayed player-specific in initial and live snapshots`);
}

async function run(): Promise<void> {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  for (const gameId of ['bingo', 'colorCards', 'guessWho'] as const) {
    await runGame(address.port, gameId);
  }
}

run().then(() => {
  for (const client of clients) client.socket.close();
  server.close(() => process.exit(0));
}).catch(error => {
  console.error(error);
  for (const client of clients) client.socket.close();
  server.close(() => process.exit(1));
});
