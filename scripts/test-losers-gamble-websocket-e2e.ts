import http from 'http';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { RoomManager } from '../server/roomManager';
import { LosersGambleGameState } from '../src/types/game';

interface Client {
  socket: WebSocket;
  messages: any[];
  waiters: {
    predicate: (message: any) => boolean;
    resolve: (message: any) => void;
    reject: (error: Error) => void;
    timer: NodeJS.Timeout;
  }[];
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

function waitFor(client: Client, predicate: (message: any) => boolean, timeoutMs = 8000): Promise<any> {
  const index = client.messages.findIndex(predicate);
  if (index >= 0) return Promise.resolve(client.messages.splice(index, 1)[0]);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      client.waiters = client.waiters.filter(waiter => waiter.timer !== timer);
      reject(new Error('Timed out waiting for Loser’s Gamble WebSocket message.'));
    }, timeoutMs);
    client.waiters.push({ predicate, resolve, reject, timer });
  });
}

const send = (client: Client, type: string, payload: unknown = {}) =>
  client.socket.send(JSON.stringify({ type, payload }));

function visibleRoundState(state: LosersGambleGameState): string {
  return JSON.stringify({
    phase: state.phase,
    roundNumber: state.roundNumber,
    players: state.players,
    slots: state.slots,
    roundHistory: state.roundHistory,
    currentResults: state.currentResults,
    winner: state.winner,
    finalReceipt: state.finalReceipt
  });
}

async function run(): Promise<void> {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as { port: number };
  const host = await createClient(address.port);
  const roomCreated = waitFor(host, message => message.type === 'ROOM_CREATED');
  send(host, 'HOST_ROOM', {
    playerName: 'House Test Host',
    avatar: 'dog',
    selectedGame: 'chess'
  });
  const created = await roomCreated;
  const roomCode = created.payload.room.code;
  const hostId = created.payload.playerId;

  const gameSelection = waitFor(host, message =>
    message.type === 'ROOM_UPDATE' &&
    message.payload.room.selectedGame === 'losersGamble'
  );
  send(host, 'SELECT_GAME', { gameId: 'losersGamble' });
  await gameSelection;
  const botError = waitFor(host, message => message.type === 'ERROR');
  send(host, 'ADD_BOT');
  if (!String((await botError).payload.message).includes('server-controlled House')) {
    throw new Error('Loser’s Gamble allowed an extra AI bot alongside its virtual House seat.');
  }

  const hostReady = waitFor(host, message =>
    message.type === 'ROOM_UPDATE' &&
    message.payload.room.players.some((player: any) => player.id === hostId && player.isReady)
  );
  send(host, 'SET_READY', { isReady: true });
  await hostReady;
  const soloStart = waitFor(host, message => message.type === 'GAME_STARTED');
  send(host, 'START_GAME');
  const soloStartMessage = await soloStart;
  const soloRoom = soloStartMessage.payload.room;
  const soloState = soloRoom.gameState as LosersGambleGameState;
  if (soloRoom.players.length !== 1 || soloState.players.length !== 2 ||
      soloState.players.filter((player: any) => player.isHouse).length !== 1 ||
      soloState.myPlayerId !== hostId || soloState.slots.some(slot => slot.card !== null)) {
    throw new Error('The one-human lobby did not start with one hidden virtual House seat.');
  }

  const soloRestart = waitFor(host, message =>
    message.type === 'ROOM_UPDATE' && message.payload.room.status === 'lobby'
  );
  send(host, 'RESTART_GAME');
  await soloRestart;

  const guest = await createClient(address.port);
  const guestJoined = waitFor(guest, message => message.type === 'ROOM_JOINED');
  send(guest, 'JOIN_ROOM', { roomCode, playerName: 'House Test Guest', avatar: 'parrot' });
  const joined = await guestJoined;
  const guestId = joined.payload.playerId;
  if (joined.payload.room.selectedGame !== 'losersGamble') {
    throw new Error('The host’s game selection was not synchronized to the joining guest.');
  }
  const allClients = [host, guest];
  const readyState = (message: any) =>
    message.type === 'ROOM_UPDATE' &&
    message.payload.room.players.length === 2 &&
    message.payload.room.players.every((player: any) => player.isReady);
  const readyUpdates = allClients.map(client => waitFor(client, readyState));
  send(host, 'SET_READY', { isReady: true });
  send(guest, 'SET_READY', { isReady: true });
  await Promise.all(readyUpdates);

  const starts = allClients.map(client => waitFor(client, message => message.type === 'GAME_STARTED'));
  send(host, 'START_GAME');
  const startMessages = await Promise.all(starts);
  const startStates = startMessages.map(message => message.payload.room.gameState as LosersGambleGameState);
  if (startStates.some(state =>
    state.phase !== 'guessing' ||
    state.players.length !== 3 ||
    state.players.filter(player => player.isHouse).length !== 1 ||
    state.slots.some(slot => slot.card !== null)
  )) {
    throw new Error('Two clients received an invalid or prematurely revealed initial state.');
  }
  if (startStates[0].myPlayerId !== hostId || startStates[1].myPlayerId !== guestId) {
    throw new Error('Initial game snapshots were not personalized to their recipient.');
  }

  const hostGuess = ['crown', 'gem', 'cat', 'bomb', 'jester'];
  const invalidGuessError = waitFor(host, message => message.type === 'ERROR');
  send(host, 'GAME_ACTION', {
    action: 'LOCK_GUESS',
    data: { guesses: ['crown', 'crown', 'cat', 'bomb', 'jester'] },
    requestId: 'losers-invalid-guess'
  });
  await invalidGuessError;

  const hostLockUpdates = allClients.map(client => waitFor(client, message => message.type === 'GAME_UPDATE'));
  const hostLockDuplicate = waitFor(host, message =>
    message.type === 'ERROR' && message.payload.code === 'DUPLICATE_ACTION'
  );
  const hostLockAction = {
    action: 'LOCK_GUESS',
    data: { guesses: hostGuess },
    requestId: 'losers-host-lock-once'
  };
  send(host, 'GAME_ACTION', hostLockAction);
  const hostLockMessages = await Promise.all(hostLockUpdates);
  const hostViews = hostLockMessages.map(message => message.payload.gameState as LosersGambleGameState);
  if (JSON.stringify(hostViews[0].myGuesses) !== JSON.stringify(hostGuess) ||
      hostViews[1].myGuesses.some(card => card !== null) ||
      hostViews.some(state => state.players.find(player => player.id === hostId)?.isLocked !== true)) {
    throw new Error('A private host guess leaked to the guest or was not locked consistently.');
  }
  send(host, 'GAME_ACTION', hostLockAction);
  await hostLockDuplicate;

  const guestGuess = ['jester', 'bomb', 'cat', 'gem', 'crown'];
  const guestLockUpdates = allClients.map(client => waitFor(client, message => message.type === 'GAME_UPDATE'));
  send(guest, 'GAME_ACTION', {
    action: 'LOCK_GUESS',
    data: { guesses: guestGuess },
    requestId: 'losers-guest-lock-once'
  });
  const guestLockMessages = await Promise.all(guestLockUpdates);
  const guestViews = guestLockMessages.map(message => message.payload.gameState as LosersGambleGameState);
  if (guestViews.some(state => state.phase !== 'reveal-pending') ||
      JSON.stringify(guestViews[0].myGuesses) !== JSON.stringify(hostGuess) ||
      JSON.stringify(guestViews[1].myGuesses) !== JSON.stringify(guestGuess) ||
      visibleRoundState(guestViews[0]) !== visibleRoundState(guestViews[1])) {
    throw new Error('Locked guesses leaked or public client state diverged before reveal.');
  }

  const revealUpdates = allClients.map(client => waitFor(client, message =>
    message.type === 'GAME_UPDATE' && message.payload.gameState.phase === 'round-summary'
  ));
  const revealMessages = await Promise.all(revealUpdates);
  const revealedStates = revealMessages.map(message => message.payload.gameState as LosersGambleGameState);
  if (visibleRoundState(revealedStates[0]) !== visibleRoundState(revealedStates[1]) ||
      revealedStates.some(state =>
        state.roundHistory.length !== 1 ||
        state.slots.some(slot => slot.card === null) ||
        state.currentResults?.length !== 3
      )) {
    throw new Error('The first round reveal did not synchronize the arrangement and scores.');
  }

  const lobbyUpdates = allClients.map(client => waitFor(client, message =>
    message.type === 'ROOM_UPDATE' &&
    message.payload.room.status === 'lobby' &&
    message.payload.room.gameState === null
  ));
  send(host, 'RESTART_GAME');
  await Promise.all(lobbyUpdates);
  console.log('✓ Loser’s Gamble single-player setup, private guesses, duplicate rejection, synchronized reveal and restart passed');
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
