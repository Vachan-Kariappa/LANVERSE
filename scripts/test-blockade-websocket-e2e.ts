import http from 'http';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { RoomManager } from '../server/roomManager';
import { BlockadeGameState, Player } from '../src/types/game';

interface Client {
  socket: WebSocket;
  messages: any[];
  waiters: { predicate: (message: any) => boolean; resolve: (message: any) => void; reject: (error: Error) => void; timer: NodeJS.Timeout }[];
}

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const roomManager = new RoomManager();
const clients: Client[] = [];

wss.on('connection', socket => roomManager.handleConnection(socket));

function createClient(port: number): Promise<Client> {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    const client: Client = { socket, messages: [], waiters: [] };
    clients.push(client);
    socket.on('open', () => resolve(client));
    socket.on('error', reject);
    socket.on('message', data => {
      const message = JSON.parse(data.toString());
      const waiterIndex = client.waiters.findIndex(waiter => waiter.predicate(message));
      if (waiterIndex !== -1) {
        const [waiter] = client.waiters.splice(waiterIndex, 1);
        clearTimeout(waiter.timer);
        waiter.resolve(message);
      } else {
        client.messages.push(message);
      }
    });
  });
}

function waitFor(client: Client, predicate: (message: any) => boolean, timeoutMs = 7000): Promise<any> {
  const messageIndex = client.messages.findIndex(predicate);
  if (messageIndex !== -1) return Promise.resolve(client.messages.splice(messageIndex, 1)[0]);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      client.waiters = client.waiters.filter(waiter => waiter.timer !== timer);
      reject(new Error('Timed out waiting for WebSocket message.'));
    }, timeoutMs);
    client.waiters.push({ predicate, resolve, reject, timer });
  });
}

const send = (client: Client, type: string, payload: unknown = {}) =>
  client.socket.send(JSON.stringify({ type, payload }));
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function run(): Promise<void> {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as any;
  const host = await createClient(address.port);
  const createdWait = waitFor(host, message => message.type === 'ROOM_CREATED');
  send(host, 'HOST_ROOM', { playerName: 'Blockade Host', avatar: 'dog', selectedGame: 'blockade' });
  const created = await createdWait;
  const roomCode = created.payload.room.code;
  const guestPromises = Array.from({ length: 1 }, async (_, index) => {
    const guest = await createClient(address.port);
    const joinedWait = waitFor(guest, message => message.type === 'ROOM_JOINED');
    send(guest, 'JOIN_ROOM', { roomCode, playerName: `Guest ${index + 1}`, avatar: 'parrot' });
    const joined = await joinedWait;
    return { client: guest, playerId: joined.payload.playerId };
  });
  const joinedGuests = await Promise.all(guestPromises);
  const guests = joinedGuests.map(guest => guest.client);
  const playerIds = [created.payload.playerId, ...joinedGuests.map(guest => guest.playerId)];
  const allClients = [host, ...guests];

  const guestModeSync = guests.map(client => waitFor(client, message =>
    message.type === 'ROOM_UPDATE' && message.payload.room.config.blockadeMode === 'free-for-all'
  ));
  send(host, 'SET_BLOCKADE_CONFIG', { mode: 'free-for-all' });
  await Promise.all(guestModeSync);

  const duelSync = guests.map(client => waitFor(client, message =>
    message.type === 'ROOM_UPDATE' && message.payload.room.config.blockadeMode === 'duel'
  ));
  send(host, 'SET_BLOCKADE_CONFIG', { mode: 'duel' });
  await Promise.all(duelSync);

  for (const client of allClients) send(client, 'SET_READY', { isReady: true });
  const readyState = (message: any) => message.type === 'ROOM_UPDATE' &&
    message.payload.room.players.length === 2 &&
    message.payload.room.players.every((player: Player) => player.isReady);
  await Promise.all(allClients.map(client => waitFor(client, readyState)));

  const startedMessages = allClients.map(client => waitFor(client, message => message.type === 'GAME_STARTED'));
  send(host, 'START_GAME');
  const started = await Promise.all(startedMessages);
  const initialStates = started.map(message => message.payload.room.gameState);
  if (!initialStates.every(state => JSON.stringify(state) === JSON.stringify(initialStates[0]))) {
    throw new Error('Clients received different initial Blockade states.');
  }
  const initial = initialStates[0] as BlockadeGameState;
  if (initial.mode !== 'duel' || initial.wallsRemaining[initial.turnOrder[0]] !== 10) {
    throw new Error('Server did not initialize selected Blockade Duel mode.');
  }

  const idToClient = new Map<string, Client>(playerIds.map((id, index) => [id, allClients[index]]));
  let state = initial;
  let sentDuplicate = false;
  for (let turn = 0; turn < 40 && !state.winner; turn++) {
    const activeClient = idToClient.get(state.currentTurnPlayerId);
    if (!activeClient) throw new Error('Current player has no connected client.');
    const pawn = state.pawns.find(candidate => candidate.playerId === state.currentTurnPlayerId);
    if (!pawn || state.legalMoves.length === 0) throw new Error('Blockade state contains no legal move.');
    const distance = (move: { row: number; col: number }) => {
      switch (pawn.goal) {
        case 'north': return move.row;
        case 'south': return 8 - move.row;
        case 'east': return 8 - move.col;
        case 'west': return move.col;
      }
    };
    const chosen = [...state.legalMoves].sort((a, b) => distance(a) - distance(b))[0];
    if (!chosen) throw new Error('Unable to choose legal path move.');

    const updates = allClients.map(client => waitFor(client, message =>
      message.type === 'GAME_UPDATE' || message.type === 'GAME_OVER'
    ));
    send(activeClient, 'GAME_ACTION', { action: 'MOVE', data: chosen });
    let duplicateError: Promise<any> | null = null;
    if (!sentDuplicate) {
      duplicateError = waitFor(activeClient, message => message.type === 'ERROR');
      send(activeClient, 'GAME_ACTION', { action: 'MOVE', data: chosen });
      sentDuplicate = true;
    }

    const responses = await Promise.all(updates);
    if (duplicateError) {
      const error = await duplicateError;
      if (!String(error.payload.message).toLowerCase().includes('turn')) {
        throw new Error('Duplicate action did not receive an out-of-turn rejection.');
      }
    }
    const states = responses.map(message => message.type === 'GAME_OVER'
      ? message.payload.room.gameState
      : message.payload.gameState);
    if (!states.every(current => JSON.stringify(current) === JSON.stringify(states[0]))) {
      throw new Error('Clients diverged while synchronizing Blockade turns.');
    }
    state = states[0] as BlockadeGameState;
  }

  if (!state.winner) throw new Error('Blockade E2E match did not reach a goal within the move limit.');
  const lobbyUpdates = allClients.map(client => waitFor(client, message =>
    message.type === 'ROOM_UPDATE' && message.payload.room.status === 'lobby' && message.payload.room.gameState === null
  ));
  send(host, 'RESTART_GAME');
  await Promise.all(lobbyUpdates);

  for (const client of allClients) send(client, 'SET_READY', { isReady: true });
  await Promise.all(allClients.map(client => waitFor(client, readyState)));
  const restartedMessages = allClients.map(client => waitFor(client, message => message.type === 'GAME_STARTED'));
  send(host, 'START_GAME');
  const restarted = await Promise.all(restartedMessages);
  const restartedStates = restarted.map(message => message.payload.room.gameState as BlockadeGameState);
  if (!restartedStates.every(current => JSON.stringify(current) === JSON.stringify(restartedStates[0]))) {
    throw new Error('Clients received different restarted Blockade states.');
  }
  if (restartedStates[0].turnNumber !== 0 || restartedStates[0].walls.length !== 0 ||
      Object.values(restartedStates[0].wallsRemaining).some(count => count !== 10)) {
    throw new Error('Restart did not create a clean authoritative Blockade board.');
  }

  console.log('✓ Blockade mode selection, multiplayer turns, duplicate rejection, identical states, victory and restart passed');
}

run().then(() => {
  clients.forEach(client => client.socket.close());
  wss.close();
  server.close(() => process.exit(0));
}).catch(error => {
  console.error(error);
  clients.forEach(client => client.socket.close());
  wss.close();
  server.close(() => process.exit(1));
});
