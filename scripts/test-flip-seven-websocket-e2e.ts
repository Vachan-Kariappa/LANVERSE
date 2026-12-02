import http from 'http';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { RoomManager } from '../server/roomManager';
import { FlipSevenGameState } from '../src/types/game';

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
const roomManager = new RoomManager(3000, maxExclusive => maxExclusive - 1);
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
      if (waiterIndex >= 0) {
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
  if (messageIndex >= 0) return Promise.resolve(client.messages.splice(messageIndex, 1)[0]);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      client.waiters = client.waiters.filter(waiter => waiter.timer !== timer);
      reject(new Error('Timed out waiting for Flip Seven WebSocket message.'));
    }, timeoutMs);
    client.waiters.push({ predicate, resolve, reject, timer });
  });
}

function waitForClose(client: Client): Promise<void> {
  if (client.socket.readyState === WebSocket.CLOSED) return Promise.resolve();
  return new Promise(resolve => client.socket.once('close', () => resolve()));
}

const send = (client: Client, type: string, payload: unknown = {}) => {
  if (client.socket.readyState !== WebSocket.OPEN) {
    throw new Error(`Cannot send ${type}: the WebSocket client is not connected.`);
  }
  client.socket.send(JSON.stringify({ type, payload }));
};

function requireClient(idToClient: Map<string, Client>, playerId: string): Client {
  const client = idToClient.get(playerId);
  if (!client || client.socket.readyState !== WebSocket.OPEN) {
    throw new Error(`No connected WebSocket client exists for player ${playerId}.`);
  }
  return client;
}

function assertClientsHaveNoGameUpdate(clientList: Client[]): void {
  if (clientList.some(client => client.messages.some(message => message.type === 'GAME_UPDATE'))) {
    throw new Error('Rejected Flip Seven action unexpectedly changed the public game state.');
  }
}

async function run(): Promise<void> {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as any;
  const host = await createClient(address.port);
  const createdWait = waitFor(host, message => message.type === 'ROOM_CREATED');
  send(host, 'HOST_ROOM', {
    playerName: 'Flip Seven Host',
    avatar: 'dog',
    selectedGame: 'flipSeven'
  });
  const created = await createdWait;
  const roomCode = created.payload.room.code;
  const hostId = created.payload.playerId;
  const hostResumeToken = created.payload.resumeToken;

  const hostReady = waitFor(host, message =>
    message.type === 'ROOM_UPDATE' &&
    message.payload.room.players.some((player: any) => player.id === hostId && player.isReady)
  );
  send(host, 'SET_READY', { isReady: true });
  await hostReady;
  const tooFewPlayers = waitFor(host, message => message.type === 'ERROR');
  send(host, 'START_GAME');
  const tooFewError = await tooFewPlayers;
  if (!String(tooFewError.payload.message).includes('2 to 8')) {
    throw new Error('Flip Seven allowed a match to start with fewer than two players.');
  }

  const guest = await createClient(address.port);
  const joinedWait = waitFor(guest, message => message.type === 'ROOM_JOINED');
  send(guest, 'JOIN_ROOM', { roomCode, playerName: 'Flip Seven Guest', avatar: 'parrot' });
  const joined = await joinedWait;
  const guestId = joined.payload.playerId;
  const guestResumeToken = joined.payload.resumeToken;
  const allClients = [host, guest];
  const readyState = (message: any) => message.type === 'ROOM_UPDATE' &&
    message.payload.room.players.length === 2 &&
    message.payload.room.players.every((player: any) => player.isReady);
  const readyUpdates = allClients.map(client => waitFor(client, readyState));
  send(guest, 'SET_READY', { isReady: true });
  await Promise.all(readyUpdates);

  const startedMessages = allClients.map(client => waitFor(client, message => message.type === 'GAME_STARTED'));
  send(host, 'START_GAME');
  const started = await Promise.all(startedMessages);
  const initialStates = started.map(message => message.payload.room.gameState as FlipSevenGameState);
  if (!initialStates.every(state => JSON.stringify(state) === JSON.stringify(initialStates[0]))) {
    throw new Error('Host and guest received different initial Flip Seven states.');
  }
  if (initialStates[0].players.length !== 2 ||
      initialStates[0].drawPileCount < 92 || initialStates[0].drawPileCount > 93 ||
      'drawPile' in initialStates[0] ||
      initialStates[0].phase !== 'playing' ||
      ![hostId, guestId].includes(initialStates[0].currentTurnPlayerId || '')) {
    throw new Error('The server did not deal two players privately without exposing the draw order.');
  }

  const idToClient = new Map([[hostId, host], [guestId, guest]]);
  let state = initialStates[0];
  const resolvePendingChoices = async (startingState: FlipSevenGameState): Promise<FlipSevenGameState> => {
    let current = startingState;
    let choiceNumber = 0;
    while (current.phase === 'targeting' && current.pendingChoice) {
      const { promptPlayerId, eligibleTargetIds } = current.pendingChoice;
      const targetId = eligibleTargetIds[0];
      const promptClient = idToClient.get(promptPlayerId);
      if (!targetId || !promptClient) throw new Error('Flip Seven exposed an unresolvable target prompt.');
      const updates = allClients.map(client => waitFor(client, message => message.type === 'GAME_UPDATE'));
      send(promptClient, 'GAME_ACTION', {
        action: 'SELECT_TARGET',
        data: { targetId },
        requestId: `flip-seven-e2e-target-${choiceNumber++}`
      });
      const messages = await Promise.all(updates);
      const states = messages.map(message => message.payload.gameState as FlipSevenGameState);
      if (!states.every(next => JSON.stringify(next) === JSON.stringify(states[0]))) {
        throw new Error('Clients diverged while resolving a Flip Seven target prompt.');
      }
      current = states[0];
    }
    return current;
  };
  state = await resolvePendingChoices(state);
  if (state.phase !== 'playing' || !state.currentTurnPlayerId ||
      !idToClient.has(state.currentTurnPlayerId)) {
    throw new Error('Flip Seven did not reach a valid player turn after resolving opening choices.');
  }
  const wrongTurnId = state.currentTurnPlayerId === hostId ? guestId : hostId;
  const wrongTurnClient = requireClient(idToClient, wrongTurnId);
  const wrongTurnError = waitFor(wrongTurnClient, message => message.type === 'ERROR');
  send(wrongTurnClient, 'GAME_ACTION', { action: 'HIT', data: {} });
  if (!String((await wrongTurnError).payload.message).toLowerCase().includes('turn')) {
    throw new Error('Flip Seven rejected the wrong-turn action for an unexpected reason.');
  }
  assertClientsHaveNoGameUpdate(allClients);

  const activeClient = requireClient(idToClient, state.currentTurnPlayerId);
  const actionUpdates = allClients.map(client => waitFor(client, message => message.type === 'GAME_UPDATE'));
  const duplicateError = waitFor(activeClient, message =>
    message.type === 'ERROR' && message.payload.code === 'DUPLICATE_ACTION'
  );
  const stay = {
    action: 'STAY',
    data: {},
    requestId: 'flip-seven-e2e-stay-once'
  };
  send(activeClient, 'GAME_ACTION', stay);
  const firstUpdate = await Promise.all(actionUpdates);
  const firstStates = firstUpdate.map(message => message.payload.gameState as FlipSevenGameState);
  if (!firstStates.every(current => JSON.stringify(current) === JSON.stringify(firstStates[0]))) {
    throw new Error('Clients diverged after the first Flip Seven action.');
  }
  state = firstStates[0];
  send(activeClient, 'GAME_ACTION', stay);
  await duplicateError;

  if (state.phase !== 'playing' || !state.currentTurnPlayerId ||
      !idToClient.has(state.currentTurnPlayerId)) {
    throw new Error('Flip Seven did not advance to a valid next-player turn.');
  }
  const nextClient = requireClient(idToClient, state.currentTurnPlayerId);
  const roundUpdates = allClients.map(client => waitFor(client, message => message.type === 'GAME_UPDATE'));
  send(nextClient, 'GAME_ACTION', { action: 'STAY', data: {}, requestId: 'flip-seven-e2e-stay-next' });
  const roundMessages = await Promise.all(roundUpdates);
  const roundStates = roundMessages.map(message => message.payload.gameState as FlipSevenGameState);
  if (!roundStates.every(current => JSON.stringify(current) === JSON.stringify(roundStates[0])) ||
      roundStates[0].phase !== 'round-summary') {
    throw new Error('Flip Seven round completion did not synchronize to every client.');
  }

  const nextRoundUpdates = allClients.map(client => waitFor(client, message => message.type === 'GAME_UPDATE'));
  send(host, 'GAME_ACTION', { action: 'NEXT_ROUND', data: {}, requestId: 'flip-seven-e2e-next-round' });
  const nextRoundMessages = await Promise.all(nextRoundUpdates);
  const nextRoundStates = nextRoundMessages.map(message => message.payload.gameState as FlipSevenGameState);
  if (!nextRoundStates.every(current => JSON.stringify(current) === JSON.stringify(nextRoundStates[0]))) {
    throw new Error('Flip Seven clients diverged while starting the next round.');
  }
  const resolvedNextRound = await resolvePendingChoices(nextRoundStates[0]);
  if (resolvedNextRound.phase !== 'playing' || resolvedNextRound.roundNumber !== 2) {
    throw new Error('Flip Seven next-round state did not synchronize.');
  }

  const disconnectedPlayerId = resolvedNextRound.currentTurnPlayerId === hostId ? guestId : hostId;
  const retainedPlayerId = disconnectedPlayerId === hostId ? guestId : hostId;
  const disconnectedClient = requireClient(idToClient, disconnectedPlayerId);
  const retainedClient = requireClient(idToClient, retainedPlayerId);
  const resumeToken = disconnectedPlayerId === hostId ? hostResumeToken : guestResumeToken;
  retainedClient.messages = retainedClient.messages.filter(message => message.type !== 'ROOM_UPDATE');
  const disconnectUpdates = [
    waitFor(retainedClient, message => message.type === 'ROOM_UPDATE' &&
      message.payload.room.players.some((player: any) => player.id === disconnectedPlayerId && !player.isConnected)),
    waitForClose(disconnectedClient)
  ];
  disconnectedClient.socket.close();
  await Promise.all(disconnectUpdates);

  const reconnectedPlayer = await createClient(address.port);
  const resumedWait = waitFor(reconnectedPlayer, message => message.type === 'ROOM_RESUMED');
  send(reconnectedPlayer, 'RESUME_ROOM', {
    roomCode,
    playerId: disconnectedPlayerId,
    resumeToken
  });
  const resumed = await resumedWait;
  const rotatedResumeToken = resumed.payload.resumeToken;
  const resumedRoom = resumed.payload.room;
  const resumedGuestState = resumedRoom.gameState as FlipSevenGameState;
  const mismatchedStateKeys = Object.keys(resolvedNextRound).filter(key =>
    JSON.stringify(resumedGuestState[key as keyof FlipSevenGameState]) !==
    JSON.stringify(resolvedNextRound[key as keyof FlipSevenGameState])
  );
  const reconnectChecks = {
    tokenRotated: Boolean(rotatedResumeToken && rotatedResumeToken !== resumeToken),
    tokenNotInRoom: !('resumeToken' in resumedRoom),
    phaseRestored: resumedGuestState.phase === 'playing',
    stateRestored: mismatchedStateKeys.length === 0,
    playerConnected: resumedRoom.players.some((player: any) => player.id === disconnectedPlayerId && player.isConnected)
  };
  if (Object.values(reconnectChecks).some(check => !check)) {
    throw new Error(`Flip Seven reconnect validation failed: ${JSON.stringify(reconnectChecks)}; differing state keys: ${mismatchedStateKeys.join(', ')}`);
  }
  const retainedAfterResume = await waitFor(retainedClient, message => message.type === 'ROOM_UPDATE' &&
    message.payload.room.players.some((player: any) => player.id === disconnectedPlayerId && player.isConnected));
  if (JSON.stringify(retainedAfterResume.payload.room.gameState) !== JSON.stringify(resumedGuestState)) {
    throw new Error('Flip Seven retained and reconnecting clients received different public game states.');
  }
  allClients[disconnectedPlayerId === hostId ? 0 : 1] = reconnectedPlayer;
  idToClient.set(disconnectedPlayerId, reconnectedPlayer);

  const lobbyUpdates = allClients.map(client => waitFor(client, message =>
    message.type === 'ROOM_UPDATE' &&
    message.payload.room.status === 'lobby' &&
    message.payload.room.gameState === null
  ));
  send(requireClient(idToClient, hostId), 'RESTART_GAME');
  await Promise.all(lobbyUpdates);
  console.log('✓ Flip Seven deterministic deal, turn validation, duplicate rejection, reconnect, synchronized state and restart passed');
}

async function closeTestServer(): Promise<void> {
  clients.forEach(client => {
    client.waiters.forEach(waiter => clearTimeout(waiter.timer));
    if (client.socket.readyState === WebSocket.OPEN) client.socket.close();
    else if (client.socket.readyState === WebSocket.CONNECTING) client.socket.terminate();
  });
  await new Promise<void>(resolve => wss.close(() => resolve()));
  if (server.listening) await new Promise<void>(resolve => server.close(() => resolve()));
}

run().then(async () => {
  await closeTestServer();
}).catch(async error => {
  console.error(error);
  await closeTestServer();
  process.exitCode = 1;
});
