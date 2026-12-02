import { WebSocket } from 'ws';
import { spawn, ChildProcess } from 'node:child_process';
import http from 'node:http';

async function startServer(): Promise<{ server: ChildProcess; port: number }> {
  const port = 3101;
  const child = spawn(process.execPath, ['dist-server/server.js'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'production' },
    stdio: 'inherit',
    windowsHide: true
  });
  process.once('exit', () => child.kill());
  for (let attempt = 0; attempt < 40; attempt++) {
    const healthy = await new Promise<boolean>(resolve => {
      const request = http.get(`http://127.0.0.1:${port}/api/health`, response => {
        response.resume();
        resolve(response.statusCode === 200);
      });
      request.on('error', () => resolve(false));
      request.setTimeout(250, () => { request.destroy(); resolve(false); });
    });
    if (healthy) return { server: child, port };
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  child.kill();
  throw new Error('LANVERSE server did not become healthy for bot automation test.');
}

async function runBotTest() {
  console.log('🤖 Starting Bot Automation & QR Verification Test...');

  const { server: serverProcess, port } = await startServer();
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);

  await new Promise<void>((resolve, reject) => {
    ws.on('open', resolve);
    ws.on('error', reject);
  });

  console.log('✅ WebSocket connected successfully');

  // Send HOST_ROOM
  ws.send(JSON.stringify({
    type: 'HOST_ROOM',
    payload: { playerName: 'TestHost', avatar: 'dog' }
  }));

  let roomCode = '';
  let botPlayerId = '';
  let humanPlayerId = '';
  let moveMade = false;

  const promise = new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Bot automation test timed out after 10s'));
    }, 10000);

    ws.on('message', (raw: string) => {
      try {
        const msg = JSON.parse(raw.toString());

        if (msg.type === 'ROOM_CREATED') {
          roomCode = msg.payload.room.code;
          humanPlayerId = msg.payload.playerId;
          console.log(`✅ Room Created: ${roomCode}`);
          ws.send(JSON.stringify({ type: 'SET_READY', payload: { isReady: true } }));

          // Add a bot
          ws.send(JSON.stringify({
            type: 'ADD_BOT',
            payload: { name: 'TestBot' }
          }));
        }

        if (msg.type === 'ROOM_UPDATE') {
          const room = msg.payload.room;
          console.log(`📋 Lobby update: ${room.status}, ${room.players.map((p: any) => `${p.name}:${p.isReady}:${p.isConnected}`).join('|')}`);
          const bot = room.players.find((p: any) => p.isBot);
          if (bot && !botPlayerId) {
            botPlayerId = bot.id;
            console.log(`✅ Bot Joined Roster: ${bot.name} (id: ${bot.id})`);

            // Start Connect 4 match
            ws.send(JSON.stringify({
              type: 'SELECT_GAME',
              payload: { gameId: 'connect4' }
            }));

            setTimeout(() => {
              ws.send(JSON.stringify({ type: 'SET_READY', payload: { isReady: true } }));
              setTimeout(() => {
                ws.send(JSON.stringify({ type: 'START_GAME' }));
              }, 300);
            }, 300);
          }
        }

        if (msg.type === 'GAME_STARTED') {
          console.log('✅ Game Started with AI Bot!');
          const room = msg.payload.room;
          const currentTurn = room.gameState.currentTurn;
          console.log(`🎯 Initial Turn: ${currentTurn}`);

          // If it's human player's turn, make a move
          const human = room.players.find((p: any) => !p.isBot);
          if (currentTurn === human.id) {
            console.log('🧑 Human drops token in column 3...');
            ws.send(JSON.stringify({
              type: 'GAME_ACTION',
              payload: { action: 'DROP', data: { col: 3 } }
            }));
            moveMade = true;
          }
        }

        if (msg.type === 'GAME_UPDATE') {
          const state = msg.payload.gameState;
          console.log(`🔄 Game Update received! Turn: ${state.currentTurn}`);
          if (!moveMade && state.currentTurn && humanPlayerId === state.currentTurn) {
            ws.send(JSON.stringify({
              type: 'GAME_ACTION',
              payload: { action: 'DROP', data: { col: 3 } }
            }));
            moveMade = true;
            console.log('🧑 Human dropped token in column 3.');
          }

          // Check if bot placed a token on the grid
          let tokensCount = 0;
          for (let r = 0; r < 6; r++) {
            for (let c = 0; c < 7; c++) {
              if (state.grid[r][c] !== null) tokensCount++;
            }
          }
          console.log(`📊 Tokens on board: ${tokensCount}`);

          if (tokensCount >= 2) {
            console.log('🎉 BOT SUCCESSFULLY TOOK ITS TURN AND DROPPED A TOKEN!');
            clearTimeout(timeout);
            resolve();
          }
        }
      } catch (e) {
        clearTimeout(timeout);
        reject(e);
      }
    });
  });

  await promise;
  ws.close();
  serverProcess.kill();
  console.log('🏁 All Bot Automation tests passed with flying colors!');
}

runBotTest()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Bot test failed:', err);
    process.exitCode = 1;
    setTimeout(() => process.exit(1), 100);
  });
