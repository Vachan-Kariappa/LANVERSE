import http from 'http';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { RoomManager } from '../server/roomManager';
import { ServerMessage } from '../src/types/game';

function waitForMessage<T extends ServerMessage['type']>(
  ws: WebSocket,
  expectedType: T,
  predicate: (message: Extract<ServerMessage, { type: T }>) => boolean = () => true
): Promise<Extract<ServerMessage, { type: T }>> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error(`Timed out waiting for ${expectedType}`));
    }, 5000);

    const onMessage = (raw: WebSocket.RawData) => {
      const message = JSON.parse(raw.toString()) as ServerMessage;
      if (message.type !== expectedType || !predicate(message as Extract<ServerMessage, { type: T }>)) return;
      cleanup();
      resolve(message as Extract<ServerMessage, { type: T }>);
    };
    const onError = (error: Error) => {
      cleanup();
      reject(error);
    };
    const cleanup = () => {
      clearTimeout(timeout);
      ws.off('message', onMessage);
      ws.off('error', onError);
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

function send(ws: WebSocket, type: string, payload?: unknown): void {
  ws.send(JSON.stringify({ type, payload }));
}

async function main(): Promise<void> {
  const server = http.createServer(express());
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
    const pongPromise = waitForMessage(host, 'PONG');
    const pingTimestamp = Date.now();
    send(host, 'PING', { timestamp: pingTimestamp });
    const pong = await pongPromise;
    if (pong.payload.timestamp !== pingTimestamp || !Number.isFinite(pong.payload.serverTimestamp)) {
      throw new Error('The server did not provide an authoritative clock synchronization timestamp');
    }
    const createdPromise = waitForMessage(host, 'ROOM_CREATED');
    send(host, 'HOST_ROOM', { playerName: 'Host', avatar: 'dog', selectedGame: 'chess' });
    const created = await createdPromise;
    const originalCode = created.payload.room.code;
    const hostId = created.payload.playerId;

    const join = async (name: string) => {
      const guest = await connect(url);
      sockets.push(guest);
      const joinedPromise = waitForMessage(guest, 'ROOM_JOINED');
      send(guest, 'JOIN_ROOM', { roomCode: originalCode, playerName: name, avatar: 'parrot' });
      const joined = await joinedPromise;
      if (joined.payload.room.code !== originalCode) throw new Error('A rejoin changed the host room code');
      return { socket: guest, playerId: joined.payload.playerId };
    };
    const startMatch = async (guest: WebSocket) => {
      const hostStarted = waitForMessage(host, 'GAME_STARTED');
      const guestStarted = waitForMessage(guest, 'GAME_STARTED');
      send(host, 'START_GAME');
      const [hostGame, guestGame] = await Promise.all([hostStarted, guestStarted]);
      if (hostGame.payload.room.code !== originalCode || guestGame.payload.room.code !== originalCode) {
        throw new Error('The room code changed when starting a match');
      }
      return hostGame;
    };
    const returnToLobby = async () => {
      const update = waitForMessage(host, 'ROOM_UPDATE', message => message.payload.room.status === 'lobby');
      send(host, 'RETURN_TO_LOBBY');
      await update;
    };
    const leaveGuest = async (guest: WebSocket) => {
      const update = waitForMessage(host, 'ROOM_UPDATE', message =>
        message.payload.room.status === 'lobby' &&
        message.payload.room.players.every(player => player.id !== guestId)
      );
      send(guest, 'LEAVE_ROOM');
      await update;
    };

    let guestSession = await join('Phone');
    let guest = guestSession.socket;
    let guestId = guestSession.playerId;
    const firstMatch = await startMatch(guest);
    const firstGameState = firstMatch.payload.room.gameState;
    if (!firstGameState || !('fen' in firstGameState)) throw new Error('Chess match did not provide its starting position');
    const acceptedMove = waitForMessage(host, 'GAME_UPDATE', message =>
      'history' in message.payload.gameState && message.payload.gameState.history.length === 1
    );
    const staleMoveRejected = waitForMessage(guest, 'ERROR');
    send(host, 'GAME_ACTION', {
      action: 'MOVE',
      data: { from: 'e2', to: 'e4', expectedFen: firstGameState.fen }
    });
    send(guest, 'GAME_ACTION', {
      action: 'MOVE',
      data: { from: 'e7', to: 'e5', expectedFen: firstGameState.fen }
    });
    const accepted = await acceptedMove;
    const staleError = await staleMoveRejected;
    if (!('clock' in accepted.payload.gameState) || accepted.payload.gameState.clock.activeColor !== 'b') {
      throw new Error('The accepted Chess move did not transfer the synchronized clock to Black');
    }
    if (!staleError.payload.message.includes('board changed') && !staleError.payload.message.includes('turn')) {
      throw new Error('A simultaneous stale Chess move was not clearly rejected');
    }
    const firstGameOver = waitForMessage(host, 'GAME_OVER');
    send(guest, 'GAME_ACTION', { action: 'RESIGN' });
    const finished = await firstGameOver;
    if (finished.payload.room.status !== 'game_over') throw new Error('Chess completion did not enter game_over state');
    await returnToLobby();
    await leaveGuest(guest);
    guest.close();
    console.log('✓ Chess match completion and guest leave preserve the host room');

    guestSession = await join('Phone');
    guest = guestSession.socket;
    guestId = guestSession.playerId;
    await startMatch(guest);
    await leaveGuest(guest);
    guest.close();
    console.log('✓ Guest departure during a match removes only the guest and resets the match');

    guestSession = await join('Phone');
    guest = guestSession.socket;
    guestId = guestSession.playerId;
    const selectedConnect4 = waitForMessage(host, 'ROOM_UPDATE', message =>
      message.payload.room.selectedGame === 'connect4'
    );
    send(host, 'SELECT_GAME', { gameId: 'connect4' });
    await selectedConnect4;
    await startMatch(guest);
    const firstMove = waitForMessage(guest, 'GAME_UPDATE');
    send(host, 'GAME_ACTION', { action: 'DROP', data: { col: 3 } });
    await firstMove;

    const disconnectedState = waitForMessage(host, 'ROOM_UPDATE', message =>
      message.payload.room.players.some(player => player.id === guestId && !player.isConnected) &&
      message.payload.room.status === 'lobby'
    );
    guest.terminate();
    await disconnectedState;
    const restored = await connect(url);
    sockets.push(restored);
    const resumedPromise = waitForMessage(restored, 'ROOM_RESUMED');
    send(restored, 'RESUME_ROOM', { roomCode: originalCode, playerId: guestId });
    const resumed = await resumedPromise;
    if (resumed.payload.playerId !== guestId) throw new Error('Reconnect did not restore the original player identity');
    guest = restored;
    const selectedChess = waitForMessage(host, 'ROOM_UPDATE', message =>
      message.payload.room.selectedGame === 'chess' && message.payload.room.status === 'lobby'
    );
    send(host, 'SELECT_GAME', { gameId: 'chess' });
    await selectedChess;
    await startMatch(guest);
    const secondGameOver = waitForMessage(host, 'GAME_OVER');
    send(guest, 'GAME_ACTION', { action: 'RESIGN' });
    await secondGameOver;
    await returnToLobby();
    await leaveGuest(guest);
    guest.close();
    console.log('✓ Connect Four, unexpected disconnect, session resume, and subsequent Chess match pass');

    const bingoGuest = await join('Bingo player');
    guest = bingoGuest.socket;
    guestId = bingoGuest.playerId;
    const selectedBingo = waitForMessage(host, 'ROOM_UPDATE', message =>
      message.payload.room.selectedGame === 'bingo'
    );
    send(host, 'SELECT_GAME', { gameId: 'bingo' });
    await selectedBingo;
    await startMatch(guest);
    await returnToLobby();
    await leaveGuest(guest);
    guest.close();
    console.log('✓ Bingo can be played in the same room');

    guestSession = await join('Questioner');
    guest = guestSession.socket;
    guestId = guestSession.playerId;
    const selectedGuessWho = waitForMessage(host, 'ROOM_UPDATE', message =>
      message.payload.room.selectedGame === 'guessWho'
    );
    send(host, 'SELECT_GAME', { gameId: 'guessWho' });
    await selectedGuessWho;
    await startMatch(guest);

    const hostQuestion = waitForMessage(host, 'GAME_UPDATE', message =>
      'gameStatus' in message.payload.gameState && message.payload.gameState.gameStatus === 'answering'
    );
    const guestQuestion = waitForMessage(guest, 'GAME_UPDATE', message =>
      'gameStatus' in message.payload.gameState && message.payload.gameState.gameStatus === 'answering'
    );
    send(host, 'GAME_ACTION', { action: 'ASK', data: { question: 'Does your persona wear glasses?' } });
    const [hostPending, guestPending] = await Promise.all([hostQuestion, guestQuestion]);
    const hostQuestionState = hostPending.payload.gameState;
    const guestQuestionState = guestPending.payload.gameState;
    if (
      !('gameStatus' in hostQuestionState) ||
      !('gameStatus' in guestQuestionState) ||
      hostQuestionState.currentQuestion !== 'Does your persona wear glasses?' ||
      guestQuestionState.currentQuestionAskerId !== hostId ||
      !guestQuestionState.currentQuestionId
    ) {
      throw new Error('The pending Guess Who question was not delivered to both players');
    }

    const hostAnswerPromise = waitForMessage(host, 'GAME_UPDATE', message =>
      'questionLog' in message.payload.gameState && message.payload.gameState.questionLog.length === 1
    );
    const guestAnswerPromise = waitForMessage(guest, 'GAME_UPDATE', message =>
      'questionLog' in message.payload.gameState && message.payload.gameState.questionLog.length === 1
    );
    send(guest, 'GAME_ACTION', {
      action: 'ANSWER',
      data: { answer: 'yes', questionId: guestQuestionState.currentQuestionId }
    });
    const [hostAnswer, guestAnswer] = await Promise.all([hostAnswerPromise, guestAnswerPromise]);
    const hostAnswerState = hostAnswer.payload.gameState;
    const guestAnswerState = guestAnswer.payload.gameState;
    if (!('questionLog' in hostAnswerState) || !('questionLog' in guestAnswerState)) {
      throw new Error('Guess Who answer updates omitted question history');
    }
    const loggedAnswer = hostAnswerState.questionLog[0];
    const duplicateRejectedPromise = waitForMessage(guest, 'ERROR');
    send(guest, 'GAME_ACTION', {
      action: 'ANSWER',
      data: { answer: 'no', questionId: guestQuestionState.currentQuestionId }
    });
    const duplicateRejected = await duplicateRejectedPromise;
    if (
      !loggedAnswer.id ||
      loggedAnswer.askerId !== hostId ||
      loggedAnswer.responderId !== guestId ||
      loggedAnswer.answer !== 'yes' ||
      guestAnswerState.questionLog[0].id !== loggedAnswer.id ||
      !duplicateRejected.payload.message
    ) {
      throw new Error('Guess Who answer was lost, duplicated, or associated with the wrong players');
    }
    await returnToLobby();
    await leaveGuest(guest);
    guest.close();
    console.log('✓ Guess Who questions and answers reach both players once and reject duplicate replies');

    const closingGuest = await join('Closing guest');
    guest = closingGuest.socket;
    const closedPromise = waitForMessage(guest, 'ROOM_CLOSED');
    send(host, 'LEAVE_ROOM');
    const closed = await closedPromise;
    if (closed.payload.roomCode !== originalCode) throw new Error('Host closure notified the wrong room');
    const freshCreated = waitForMessage(host, 'ROOM_CREATED');
    send(host, 'HOST_ROOM', { playerName: 'Host', avatar: 'dog', selectedGame: 'chess' });
    const freshRoom = await freshCreated;
    if (!freshRoom.payload.room.code) throw new Error('A fresh room was not created after host closure');
    const freshGuest = await connect(url);
    sockets.push(freshGuest);
    const freshJoined = waitForMessage(freshGuest, 'ROOM_JOINED');
    send(freshGuest, 'JOIN_ROOM', {
      roomCode: freshRoom.payload.room.code,
      playerName: 'Fresh guest',
      avatar: 'hamster'
    });
    await freshJoined;
    const freshClosedPromise = waitForMessage(freshGuest, 'ROOM_CLOSED');
    send(host, 'LEAVE_ROOM');
    await freshClosedPromise;

    const probe = await connect(url);
    sockets.push(probe);
    const oldRoomError = waitForMessage(probe, 'ERROR');
    send(probe, 'JOIN_ROOM', { roomCode: originalCode, playerName: 'Probe', avatar: 'dog' });
    const missing = await oldRoomError;
    if (missing.payload.code !== 'ROOM_NOT_FOUND') throw new Error(`Expected an explicit missing-room error, got: ${missing.payload.message}`);
    probe.close();
    console.log('✓ Host closure deletes the old room and permits a fresh room');
  } finally {
    manager.shutdown();
    for (const socket of sockets) {
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) socket.terminate();
    }
    await new Promise<void>(resolve => wss.close(() => server.close(() => resolve())));
  }
}

main().then(() => {
  console.log('🎉 WebSocket room lifecycle test passed');
}).catch(error => {
  console.error('WebSocket room lifecycle test failed:', error);
  process.exitCode = 1;
});
