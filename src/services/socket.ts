import {
  AnimalAvatar,
  ChessTimeControl,
  ClientMessage,
  GameId,
  ServerMessage,
  WumpusDifficulty,
  WumpusMode
} from '../types/game';

export type ConnectionState = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'ERROR';

type MessageHandler = (msg: ServerMessage) => void;
type ConnectionStateListener = (state: ConnectionState, detail?: string) => void;

interface RoomSession {
  roomCode: string;
  playerId: string;
}

class SocketService {
  private socket: WebSocket | null = null;
  private currentHost: string = '';
  private currentPort: number = 3000;
  private state: ConnectionState = 'DISCONNECTED';
  private messageHandlers: Set<MessageHandler> = new Set();
  private stateListeners: Set<ConnectionStateListener> = new Set();
  private reconnectTimer: NodeJS.Timeout | null = null;
  private pingTimer: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private isManuallyClosed = false;
  private serverClockOffsetMs = 0;
  private roomSession: RoomSession | null = null;
  private pendingJoin: { resolve: () => void; reject: (error: Error) => void; timeout: NodeJS.Timeout } | null = null;

  constructor() {}

  public getState(): ConnectionState {
    return this.state;
  }

  public getConnectedTarget(): { host: string; port: number } {
    return { host: this.currentHost, port: this.currentPort };
  }

  public getServerTime(): number {
    return Date.now() + this.serverClockOffsetMs;
  }

  public isAwaitingJoinResponse(): boolean {
    return this.pendingJoin !== null;
  }

  public onMessage(handler: MessageHandler): () => void {
    this.messageHandlers.add(handler);
    return () => {
      this.messageHandlers.delete(handler);
    };
  }

  public onStateChange(listener: ConnectionStateListener): () => void {
    this.stateListeners.add(listener);
    listener(this.state);
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  private setState(newState: ConnectionState, detail?: string): void {
    this.state = newState;
    for (const listener of this.stateListeners) {
      try {
        listener(newState, detail);
      } catch (e) {
        console.error('Error in state listener:', e);
      }
    }
  }

  public connect(hostAddress?: string, port: number = 3000): Promise<void> {
    return new Promise((resolve, reject) => {
      this.isManuallyClosed = false;
      this.clearTimers();

      let host = hostAddress?.trim();
      if (!host) {
        if (typeof window !== 'undefined') {
          host = window.location.hostname || 'localhost';
        } else {
          host = 'localhost';
        }
      }

      // Remove any trailing slashes or http/https protocol if user pasted a full URL
      host = host.replace(/^https?:\/\//i, '').replace(/^wss?:\/\//i, '').replace(/\/.*$/, '');
      if (host.includes(':')) {
        const parts = host.split(':');
        host = parts[0];
        if (parts[1]) port = parseInt(parts[1], 10) || port;
      }

      const isSameTarget = host === this.currentHost && port === this.currentPort;
      const isReconnectAttempt = this.reconnectAttempts > 0;
      if (this.socket?.readyState === WebSocket.OPEN && isSameTarget) {
        resolve();
        return;
      }
      this.currentHost = host;
      this.currentPort = port;

      // Determine ws vs wss
      const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
      const isLocal = host === 'localhost' || host === '127.0.0.1';
      const protocol = (isHttps && !isLocal) ? 'wss:' : 'ws:';
      
      // If we are in the cloud run environment and connecting to same origin, use current port/path
      let wsUrl = '';
      if (typeof window !== 'undefined' && (host === window.location.hostname || host === window.location.host)) {
        wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`;
      } else {
        wsUrl = `${protocol}//${host}:${port}/ws`;
      }

      this.setState('CONNECTING');

      try {
        if (this.socket) {
          this.socket.onopen = null;
          this.socket.onmessage = null;
          this.socket.onerror = null;
          this.socket.onclose = null;
          this.socket.close();
          this.socket = null;
        }

        const ws = new WebSocket(wsUrl);
        this.socket = ws;
        let hasOpened = false;
        let settled = false;
        const settleFailure = (error: Error) => {
          if (settled) return;
          settled = true;
          reject(error);
        };

        const timeout = setTimeout(() => {
          if (ws.readyState !== WebSocket.OPEN && this.socket === ws) {
            this.socket = null;
            ws.close();
            const message = `Could not reach the LANVERSE server at ${host}:${port} (connection timed out). Check the host address, port, and that the host server is running.`;
            this.setState('ERROR', message);
            settleFailure(new Error(message));
            if (isReconnectAttempt && !this.isManuallyClosed) this.handleAutoReconnect();
          }
        }, 7000);

        ws.onopen = () => {
          clearTimeout(timeout);
          hasOpened = true;
          this.reconnectAttempts = 0;
          this.setState('CONNECTED');
          if (this.roomSession) {
            ws.send(JSON.stringify({
              type: 'RESUME_ROOM',
              payload: this.roomSession
            }));
          }
          this.startPinging();
          this.send({ type: 'PING', payload: { timestamp: Date.now() } });
          settled = true;
          resolve();
        };

        ws.onmessage = (event) => {
          try {
            const data: ServerMessage = JSON.parse(event.data);
            if (data.type === 'ROOM_CREATED' || data.type === 'ROOM_JOINED' || data.type === 'ROOM_RESUMED') {
              this.roomSession = {
                roomCode: data.payload.room.code,
                playerId: data.payload.playerId
              };
            } else if (data.type === 'ROOM_CLOSED' && this.roomSession?.roomCode === data.payload.roomCode) {
              this.roomSession = null;
            } else if (data.type === 'ERROR' && data.payload.code === 'SESSION_NOT_FOUND') {
              this.roomSession = null;
            } else if (data.type === 'PONG') {
              const receivedAt = Date.now();
              const roundTripMs = Math.max(0, receivedAt - data.payload.timestamp);
              this.serverClockOffsetMs = data.payload.serverTimestamp - (data.payload.timestamp + roundTripMs / 2);
            }
            for (const handler of this.messageHandlers) {
              handler(data);
            }
            if (this.pendingJoin && data.type === 'ROOM_JOINED') {
              this.finishPendingJoin();
            } else if (this.pendingJoin && data.type === 'ERROR') {
              this.finishPendingJoin(new Error(data.payload.message));
            }
          } catch (err) {
            console.error('Failed to parse socket message:', err);
          }
        };

        ws.onerror = () => {
          clearTimeout(timeout);
          if (this.socket !== ws) return;
          const message = `Could not reach the LANVERSE server at ${host}:${port}. Check the host address, port, and that the host server is running.`;
          this.setState('ERROR', message);
          settleFailure(new Error(message));
        };

        ws.onclose = () => {
          clearTimeout(timeout);
          if (this.socket !== ws) return;
          this.socket = null;
          this.stopPinging();
          if (this.pendingJoin) {
            this.finishPendingJoin(new Error('The connection closed before the room join was confirmed.'));
          }
          if (!this.isManuallyClosed && (hasOpened || this.reconnectAttempts > 0)) {
            this.handleAutoReconnect();
          } else if (!this.isManuallyClosed && !hasOpened) {
            const message = `Could not connect to the LANVERSE server at ${host}:${port}.`;
            this.setState('ERROR', message);
            settleFailure(new Error(message));
          } else {
            this.setState('DISCONNECTED');
          }
        };
      } catch (err: any) {
        this.setState('ERROR', err.message || 'Failed to initialize WebSocket');
        reject(err);
      }
    });
  }

  private handleAutoReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      this.setState('RECONNECTING', `Attempt ${this.reconnectAttempts} of ${this.maxReconnectAttempts}`);
      this.reconnectTimer = setTimeout(() => {
        this.connect(this.currentHost, this.currentPort).catch(() => {});
      }, 2000);
    } else {
      this.roomSession = null;
      this.setState('DISCONNECTED', 'Connection lost. Please reconnect.');
    }
  }

  private startPinging(): void {
    this.stopPinging();
    this.pingTimer = setInterval(() => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        this.send({ type: 'PING', payload: { timestamp: Date.now() } });
      }
    }, 15000);
  }

  private stopPinging(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private clearTimers(): void {
    this.stopPinging();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private finishPendingJoin(error?: Error): void {
    if (!this.pendingJoin) return;
    const pending = this.pendingJoin;
    this.pendingJoin = null;
    clearTimeout(pending.timeout);
    if (error) pending.reject(error);
    else pending.resolve();
  }

  public disconnect(): void {
    this.isManuallyClosed = true;
    this.clearTimers();
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.setState('DISCONNECTED');
  }

  public send(msg: ClientMessage): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(msg));
    } else {
      console.warn('Cannot send message: Socket is not open', msg);
    }
  }

  // High-level convenience helpers
  public hostRoom(
    playerName: string,
    avatar: AnimalAvatar,
    selectedGame?: GameId,
    chessTimeControl?: ChessTimeControl,
    wumpusMode?: WumpusMode,
    wumpusDifficulty?: WumpusDifficulty
  ): void {
    this.send({
      type: 'HOST_ROOM',
      payload: { playerName, avatar, selectedGame, chessTimeControl, wumpusMode, wumpusDifficulty }
    });
  }

  public setReady(isReady: boolean): void {
    this.send({ type: 'SET_READY', payload: { isReady } });
  }

  public selectGame(gameId: GameId, chessTimeControl?: ChessTimeControl, wumpusMode?: WumpusMode, wumpusDifficulty?: WumpusDifficulty): void {
    this.send({ type: 'SELECT_GAME', payload: { gameId, chessTimeControl, wumpusMode, wumpusDifficulty } });
  }

  public setChessConfig(timeControl: ChessTimeControl): void {
    this.send({ type: 'SET_CHESS_CONFIG', payload: { timeControl } });
  }

  public setWumpusConfig(mode?: WumpusMode, difficulty?: WumpusDifficulty): void {
    this.send({ type: 'SET_WUMPUS_CONFIG', payload: { mode, difficulty } });
  }

  public startGame(): void {
    this.send({ type: 'START_GAME' });
  }

  public restartGame(): void {
    this.send({ type: 'RESTART_GAME' });
  }

  public returnToLobby(): void {
    this.send({ type: 'RETURN_TO_LOBBY' });
  }

  public sendGameAction(action: string, data?: any): void {
    this.send({ type: 'GAME_ACTION', payload: { action, data } });
  }

  public sendChat(text: string): void {
    this.send({ type: 'SEND_CHAT', payload: { text } });
  }

  public sendReaction(emoji: string): void {
    this.send({ type: 'SEND_REACTION', payload: { emoji } });
  }

  public leaveRoom(): void {
    this.send({ type: 'LEAVE_ROOM' });
    this.roomSession = null;
    this.finishPendingJoin(new Error('Room join cancelled.'));
  }

  public joinRoom(roomCode: string, playerName: string, avatar: AnimalAvatar): Promise<void> {
    this.finishPendingJoin(new Error('A newer room join was started.'));
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.finishPendingJoin(new Error('The host did not confirm the room join. Try again.'));
      }, 10000);
      this.pendingJoin = { resolve, reject, timeout };
      this.send({
        type: 'JOIN_ROOM',
        payload: { roomCode, playerName, avatar }
      });
    });
  }
}

export const socketService = new SocketService();
