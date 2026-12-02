import { WebSocket } from 'ws';
import { spawn, ChildProcess } from 'node:child_process';
import http from 'node:http';

async function startServer(): Promise<{ server: ChildProcess; port: number }> {
  const port = 3102;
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
  throw new Error('LANVERSE server did not become healthy for chess bot test.');
}

async function runChessBotTest() {
  console.log('♟️ Starting Chess Bot Automation Test...');

  const { server: serverProcess, port } = await startServer();
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);

  await new Promise<void>((resolve, reject) => {
    ws.on('open', resolve);
    ws.on('error', reject);
  });

  // Host Chess room
  ws.send(JSON.stringify({
    type: 'HOST_ROOM',
    payload: { playerName: 'Grandmaster', avatar: 'dog', selectedGame: 'chess', chessTimeControl: '10min' }
  }));

  const promise = new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Chess bot test timed out'));
    }, 8000);

    let botAdded = false;

    ws.on('message', (raw: string) => {
      try {
        const msg = JSON.parse(raw.toString());

        if (msg.type === 'ROOM_CREATED') {
          console.log(`✅ Room Created: ${msg.payload.room.code}`);
          ws.send(JSON.stringify({ type: 'SET_READY', payload: { isReady: true } }));
          ws.send(JSON.stringify({ type: 'ADD_BOT', payload: { name: 'DeepBot' } }));
        }

        if (msg.type === 'ROOM_UPDATE') {
          const room = msg.payload.room;
          if (room.players.length === 2 && !botAdded) {
            botAdded = true;
            console.log(`✅ DeepBot Joined! Starting game...`);
            setTimeout(() => {
              ws.send(JSON.stringify({ type: 'START_GAME' }));
            }, 300);
          }
        }

        if (msg.type === 'GAME_STARTED') {
          console.log('✅ Chess Match Started!');
          // White move (human is White)
          console.log('♟️ White plays e2 to e4...');
          setTimeout(() => {
            ws.send(JSON.stringify({
              type: 'GAME_ACTION',
              payload: { action: 'MOVE', data: { from: 'e2', to: 'e4' } }
            }));
          }, 300);
        }

        if (msg.type === 'GAME_UPDATE') {
          const state = msg.payload.gameState;
          console.log(`🔄 Chess move completed! History:`, state.history);
          if (state.history.length >= 2) {
            console.log(`🎉 Black (DeepBot) successfully replied with move: ${state.history[1]}`);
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
  console.log('🏁 Chess Bot Automation test PASSED!');
}

runChessBotTest()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Chess Bot test failed:', err);
    process.exitCode = 1;
    setTimeout(() => process.exit(1), 100);
  });
