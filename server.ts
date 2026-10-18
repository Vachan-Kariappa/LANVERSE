import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { getServerNetworkInfo } from './server/network';
import { RoomManager } from './server/roomManager';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3000', 10);
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  const advertisedNetwork = getServerNetworkInfo(PORT);
  const roomManager = new RoomManager(PORT, advertisedNetwork.primaryIp);
  wss.on('connection', (ws, request) => {
    console.info(`[ws] accepted remote=${request.socket.remoteAddress || 'unknown'}`);
    roomManager.handleConnection(ws);
  });
  server.on('close', () => {
    roomManager.shutdown();
    console.info('[server] shutdown complete');
  });
  server.on('error', error => {
    console.error('[server] error:', error);
  });

  app.use(express.json());

  // API Route: Local network discovery information
  app.get('/api/network-info', (_req, res) => {
    const info = getServerNetworkInfo(PORT);
    res.json(info);
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'LANVERSE', version: '1.0.0' });
  });

  // Mount Vite in dev mode, or static dist in production
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const candidates = [
      path.resolve(__dirname, 'dist'),
      path.resolve(__dirname, '../dist'),
      path.resolve(process.cwd(), 'dist'),
      path.resolve(process.cwd(), 'resources/app/dist'),
      path.resolve(process.cwd(), 'resources/dist')
    ];
    const distPath = candidates.find(dir => fs.existsSync(dir) && fs.existsSync(path.join(dir, 'index.html'))) || candidates[0];
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    const netInfo = getServerNetworkInfo(PORT);
    console.info(`[server] started port=${PORT} host=0.0.0.0`);
    console.log(`\n==============================================`);
    console.log(`🚀 LANVERSE Server Listening on port ${PORT}`);
    console.log(`📡 Localhost:     http://localhost:${PORT}`);
    console.log(`🌐 LAN Address:   http://${netInfo.primaryIp}:${PORT}`);
    console.log(`🔌 WebSocket:     ws://${netInfo.primaryIp}:${PORT}/ws`);
    console.log(`==============================================\n`);
  });

  let shuttingDown = false;
  const shutdown = (signal: NodeJS.Signals) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.info(`[server] shutdown requested signal=${signal}`);
    roomManager.shutdown();
    for (const client of wss.clients) {
      client.close(1001, 'LANVERSE server is shutting down');
    }
    wss.close(() => {
      server.close();
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  process.once('exit', () => {
    console.info('[server] process exiting');
  });
}

startServer().catch((err) => {
  console.error('Failed to start LANVERSE server:', err);
  process.exit(1);
});
