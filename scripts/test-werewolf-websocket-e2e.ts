import assert from 'node:assert/strict';
import http from 'http';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { RoomManager } from '../server/roomManager';
import { Player, WerewolfGameState } from '../src/types/game';

interface PendingWaiter {
  predicate: (message: any) => boolean;
  resolve: (message: any) => void;
  reject: (error: Error) => void;
  timer: NodeJS.Timeout;
}

interface Client {
  socket: WebSocket;
  messages: any[];
  waiters: PendingWaiter[];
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

function waitFor(client: Client, predicate: (message: any) => boolean, timeoutMs = 8000): Promise<any> {
  const messageIndex = client.messages.findIndex(predicate);
  if (messageIndex !== -1) return Promise.resolve(client.messages.splice(messageIndex, 1)[0]);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      client.waiters = client.waiters.filter(waiter => waiter.timer !== timer);
      reject(new Error('Timed out waiting for Werewolf WebSocket message.'));
    }, timeoutMs);
    client.waiters.push({ predicate, resolve, reject, timer });
  });
}

const send = (client: Client, type: string, payload: unknown = {}) =>
  client.socket.send(JSON.stringify({ type, payload }));
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function checkPrivateSnapshot(state: WerewolfGameState, playerId: string): void {
  assert.equal(state.myPlayerId, playerId);
  assert.ok(state.myRole, 'Each connected player must receive their own role.');
  assert.ok(state.players.every(player => player.revealedRole === null), 'Living roles must stay hidden.');
  if (state.myRole === 'werewolf') {
    assert.ok(state.wolfTeammates.every(teammate => teammate.id !== playerId));
  } else {
    assert.equal(state.wolfTeammates.length, 0, 'Non-wolves must not receive the wolf teammate list.');
  }
}

async function run(): Promise<void> {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as any;
  const host = await createClient(address.port);
  const createdWait = waitFor(host, message => message.type === 'ROOM_CREATED');
  send(host, 'HOST_ROOM', {
    playerName: 'Werewolf Host',
    avatar: 'dog',
    selectedGame: 'werewolf'
  });
  const created = await createdWait;
  const roomCode = created.payload.room.code;
  const hostId = created.payload.playerId;
  const resumeTokens = [created.payload.resumeToken];

  const guests: Client[] = [];
  const playerIds = [hostId];
  for (let index = 0; index < 4; index++) {
    const guest = await createClient(address.port);
    const joinedWait = waitFor(guest, message => message.type === 'ROOM_JOINED');
    send(guest, 'JOIN_ROOM', { roomCode, playerName: `Wolf Guest ${index + 1}`, avatar: 'parrot' });
    const joined = await joinedWait;
    guests.push(guest);
    playerIds.push(joined.payload.playerId);
    resumeTokens.push(joined.payload.resumeToken);
  }

  const allClients = [host, ...guests];
  const configUpdates = guests.map(client => waitFor(client, message =>
    message.type === 'ROOM_UPDATE' &&
    message.payload.room.config.werewolfDiscussionSeconds === 90 &&
    message.payload.room.config.werewolfVoteMode === 'anonymous'
  ));
  send(host, 'SET_WEREWOLF_CONFIG', { discussionSeconds: 90, voteMode: 'anonymous' });
  await Promise.all(configUpdates);

  for (const client of allClients) send(client, 'SET_READY', { isReady: true });
  const readyState = (message: any) => message.type === 'ROOM_UPDATE' &&
    message.payload.room.status === 'lobby' &&
    message.payload.room.players.length === 5 &&
    message.payload.room.players.every((player: Player) => player.isReady);
  await Promise.all(allClients.map(client => waitFor(client, readyState)));

  const startWaiters = allClients.map(client => waitFor(client, message => message.type === 'GAME_STARTED'));
  send(host, 'START_GAME');
  const started = await Promise.all(startWaiters);
  const initialStates = started.map(message => message.payload.room.gameState as WerewolfGameState);
  for (let index = 0; index < initialStates.length; index++) {
    checkPrivateSnapshot(initialStates[index], playerIds[index]);
    assert.equal(initialStates[index].phase, 'role-reveal');
    assert.equal(initialStates[index].phaseDurationSeconds, 10);
    assert.equal(started[index].payload.room.config.werewolfVoteMode, 'anonymous');
  }
  assert.equal(
    initialStates.filter(state => state.myRole === 'werewolf').length,
    1,
    'Five-player mode must assign one Werewolf.'
  );

  const guestToResumeIndex = 0;
  const disconnectedGuest = guests[guestToResumeIndex];
  disconnectedGuest.socket.close();
  await sleep(100);
  const resumedGuest = await createClient(address.port);
  const connectedDuringResume = [
    { client: host, playerId: playerIds[0] },
    ...guests.slice(1).map((client, index) => ({ client, playerId: playerIds[index + 2] })),
    { client: resumedGuest, playerId: playerIds[guestToResumeIndex + 1] }
  ];
  const roomProjectionWaiters = connectedDuringResume.map(({ client }) => waitFor(client, message =>
    message.type === 'ROOM_UPDATE' &&
    message.payload.room.status === 'playing' &&
    message.payload.room.gameState?.phase === 'role-reveal'
  ));
  const resumedWait = waitFor(resumedGuest, message => message.type === 'ROOM_RESUMED');
  send(resumedGuest, 'RESUME_ROOM', {
    roomCode,
    playerId: playerIds[guestToResumeIndex + 1],
    resumeToken: resumeTokens[guestToResumeIndex + 1]
  });
  const resumed = await resumedWait;
  resumeTokens[guestToResumeIndex + 1] = resumed.payload.resumeToken;
  const resumedState = resumed.payload.room.gameState as WerewolfGameState;
  checkPrivateSnapshot(resumedState, playerIds[guestToResumeIndex + 1]);
  const roomProjections = await Promise.all(roomProjectionWaiters);
  for (let index = 0; index < roomProjections.length; index++) {
    checkPrivateSnapshot(
      roomProjections[index].payload.room.gameState as WerewolfGameState,
      connectedDuringResume[index].playerId
    );
  }
  guests[guestToResumeIndex] = resumedGuest;
  allClients[guestToResumeIndex + 1] = resumedGuest;

  const globalChatError = waitFor(host, message => message.type === 'ERROR');
  send(host, 'SEND_CHAT', { text: 'This must not enter the general room chat.' });
  const blockedChat = await globalChatError;
  assert.match(blockedChat.payload.message, /Werewolf chat channel/i);

  const nightWaiters = allClients.map(client => waitFor(client, message =>
    message.type === 'GAME_UPDATE' && message.payload.gameState.phase === 'night',
    15_000
  ));
  const nightUpdates = await Promise.all(nightWaiters);
  const nightStates = nightUpdates.map(message => message.payload.gameState as WerewolfGameState);
  const wolfIndex = nightStates.findIndex(state => state.myRole === 'werewolf');
  const seerIndex = nightStates.findIndex(state => state.myRole === 'seer');
  const doctorIndex = nightStates.findIndex(state => state.myRole === 'doctor');
  const targetIndex = nightStates.findIndex(state => state.myRole === 'villager');
  assert.ok(wolfIndex >= 0 && seerIndex >= 0 && doctorIndex >= 0 && targetIndex >= 0);

  const wolf = allClients[wolfIndex];
  const secretText = 'pack-only message';
  const wolfChatWait = waitFor(wolf, message =>
    message.type === 'WEREWOLF_CHAT_MESSAGE' && message.payload.message.text === secretText
  );
  send(wolf, 'WEREWOLF_CHAT', { text: secretText });
  const wolfChat = await wolfChatWait;
  assert.equal(wolfChat.payload.message.channel, 'wolves');
  await sleep(150);
  for (let index = 0; index < allClients.length; index++) {
    if (index === wolfIndex) continue;
    assert.equal(
      allClients[index].messages.some(message =>
        message.type === 'WEREWOLF_CHAT_MESSAGE' && message.payload.message.text === secretText
      ),
      false,
      'Private Wolf chat must not be sent to a non-Werewolf.'
    );
  }

  const targetId = playerIds[targetIndex];
  const wolfActionUpdate = waitFor(wolf, message =>
    message.type === 'GAME_UPDATE' &&
    message.payload.gameState.phase === 'night' &&
    message.payload.gameState.hasSubmittedAction
  );
  const wolfRequestId = 'werewolf-wolf-vote-once';
  send(wolf, 'GAME_ACTION', {
    action: 'NIGHT_ACTION',
    data: { kind: 'attack', targetId },
    requestId: wolfRequestId
  });
  const submittedWolfState = (await wolfActionUpdate).payload.gameState as WerewolfGameState;
  assert.equal(submittedWolfState.myActionTargetId, targetId);

  const duplicateError = waitFor(wolf, message =>
    message.type === 'ERROR' && /duplicate/i.test(message.payload.message)
  );
  send(wolf, 'GAME_ACTION', {
    action: 'NIGHT_ACTION',
    data: { kind: 'attack', targetId },
    requestId: wolfRequestId
  });
  await duplicateError;

  const otherNightStates = await Promise.all(allClients.map((client, index) =>
    index === wolfIndex
      ? Promise.resolve(submittedWolfState)
      : waitFor(client, message =>
        message.type === 'GAME_UPDATE' &&
        message.payload.gameState.phase === 'night' &&
        message.payload.gameState.players.some((player: any) => player.hasSubmittedAction === false)
      ).then(message => message.payload.gameState as WerewolfGameState)
  ));
  for (let index = 0; index < otherNightStates.length; index++) {
    if (index !== wolfIndex) assert.equal(otherNightStates[index].myActionTargetId, null);
  }

  const dawnWaiters = allClients.map(client => waitFor(client, message =>
    message.type === 'GAME_UPDATE' && message.payload.gameState.phase === 'dawn'
  ));
  send(allClients[doctorIndex], 'GAME_ACTION', {
    action: 'NIGHT_ACTION',
    data: { kind: 'protect', targetId },
    requestId: 'doctor-protection'
  });
  send(allClients[seerIndex], 'GAME_ACTION', {
    action: 'NIGHT_ACTION',
    data: { kind: 'investigate', targetId: playerIds[wolfIndex] },
    requestId: 'seer-investigation'
  });
  const dawnMessages = await Promise.all(dawnWaiters);
  const dawnStates = dawnMessages.map(message => message.payload.gameState as WerewolfGameState);
  const canonicalPlayers = JSON.stringify(dawnStates[0].players);
  assert.ok(dawnStates.every(state => JSON.stringify(state.players) === canonicalPlayers));
  assert.ok(dawnStates.every(state => state.phase === 'dawn'));
  assert.ok(dawnStates.every(state => state.players.every(player => player.isAlive)));
  assert.equal(dawnStates[seerIndex].investigationResults.length, 1);
  for (let index = 0; index < dawnStates.length; index++) {
    if (index !== seerIndex) assert.equal(dawnStates[index].investigationResults.length, 0);
    assert.equal(dawnStates[index].myActionTargetId, null, 'Night action targets must not persist to public state.');
  }

  const lobbyUpdates = allClients.map(client => waitFor(client, message =>
    message.type === 'ROOM_UPDATE' &&
    message.payload.room.status === 'lobby' &&
    message.payload.room.gameState === null
  ));
  send(host, 'RESTART_GAME');
  await Promise.all(lobbyUpdates);
  for (const client of allClients) send(client, 'SET_READY', { isReady: true });
  await Promise.all(allClients.map(client => waitFor(client, readyState)));
  const restartedWaiters = allClients.map(client => waitFor(client, message => message.type === 'GAME_STARTED'));
  send(host, 'START_GAME');
  const restarted = await Promise.all(restartedWaiters);
  for (let index = 0; index < restarted.length; index++) {
    const state = restarted[index].payload.room.gameState as WerewolfGameState;
    checkPrivateSnapshot(state, playerIds[index]);
    assert.equal(state.phase, 'role-reveal');
    assert.equal(state.investigationResults.length, 0);
  }

  console.log('✓ Werewolf lobby sync, private roles, Wolf chat isolation, action deduplication, Seer privacy, reconnect and restart passed');
}

run().then(() => {
  clients.forEach(client => {
    if (client.socket.readyState < WebSocket.CLOSING) client.socket.close();
  });
  wss.close();
  server.close(() => process.exit(0));
}).catch(error => {
  console.error(error);
  clients.forEach(client => {
    if (client.socket.readyState < WebSocket.CLOSING) client.socket.close();
  });
  wss.close();
  server.close(() => process.exit(1));
});
