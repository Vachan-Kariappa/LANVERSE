import {
  AnimalAvatar,
  ChessTimeControl,
  ClientMessage,
  GameId,
  ServerMessage,
  WerewolfVoteMode
} from '../types/game';

export type ConnectionState = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'ERROR';

type MessageHandler = (msg: ServerMessage) => void;
type ConnectionStateListener = (state: ConnectionState, detail?: string) => void;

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
  private resumeSession: { roomCode: string; playerId: string; resumeToken: string } | null = null;
  private gameActionSequence = 0;

  constructor() {}

  public getState(): ConnectionState {
    return this.state;
  }

  public getConnectedTarget(): { host: string; port: number } {
    return { host: this.currentHost, port: this.currentPort };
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
          this.socket.close();
          this.socket = null;
        }

        const ws = new WebSocket(wsUrl);
        this.socket = ws;

        const timeout = setTimeout(() => {
          if (ws.readyState !== WebSocket.OPEN) {
            ws.close();
            this.setState('ERROR', `Connection to ${host}:${port} timed out after 7s.`);
            reject(new Error(`Connection to ${host}:${port} timed out`));
          }
        }, 7000);

        ws.onopen = () => {
          clearTimeout(timeout);
          this.reconnectAttempts = 0;
          this.setState('CONNECTED');
          this.startPinging();
          if (this.resumeSession) {
            this.send({
              type: 'RESUME_ROOM',
              payload: this.resumeSession
            });
          }
          resolve();
        };

        ws.onmessage = (event) => {
          try {
            const data: ServerMessage = JSON.parse(event.data);
            for (const handler of this.messageHandlers) {
              handler(data);
            }
          } catch (err) {
            console.error('Failed to parse socket message:', err);
          }
        };

        ws.onerror = (_event) => {
          clearTimeout(timeout);
          this.setState('ERROR', `Could not reach LANVERSE server at ${host}:${port}`);
        };

        ws.onclose = () => {
          clearTimeout(timeout);
          this.stopPinging();
          if (!this.isManuallyClosed) {
            this.handleAutoReconnect();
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
    wumpusMode?: any,
    wumpusDifficulty?: any,
    hostAddress?: string,
    hostPort?: number
  ): void {
    this.resumeSession = null;
    this.send({
      type: 'HOST_ROOM',
      payload: { playerName, avatar, selectedGame, chessTimeControl, wumpusMode, wumpusDifficulty, hostAddress, hostPort }
    });
  }

  public joinRoom(roomCode: string, playerName: string, avatar: AnimalAvatar): void {
    this.resumeSession = null;
    this.send({
      type: 'JOIN_ROOM',
      payload: { roomCode, playerName, avatar }
    });
  }

  public setResumeSession(roomCode: string, playerId: string, resumeToken: string): void {
    this.resumeSession = { roomCode, playerId, resumeToken };
  }

  public clearResumeSession(): void {
    this.resumeSession = null;
  }

  public setReady(isReady: boolean): void {
    this.send({ type: 'SET_READY', payload: { isReady } });
  }

  public selectGame(gameId: GameId, chessTimeControl?: ChessTimeControl, wumpusMode?: any, wumpusDifficulty?: any): void {
    this.send({ type: 'SELECT_GAME', payload: { gameId, chessTimeControl, wumpusMode, wumpusDifficulty } });
  }

  public setChessConfig(timeControl: ChessTimeControl, colourChoice?: 'white' | 'black' | 'random'): void {
    this.send({ type: 'SET_CHESS_CONFIG', payload: { timeControl, colourChoice } });
  }

  public setWumpusConfig(mode?: any, difficulty?: any): void {
    this.send({ type: 'SET_WUMPUS_CONFIG', payload: { mode, difficulty } });
  }

  public setGuessWhoConfig(collection: 'everyday' | 'fantasy' | 'cartoon'): void {
    this.send({ type: 'SET_GUESS_WHO_CONFIG', payload: { collection } });
  }

  public setChainReactionConfig(boardShape: 'classic' | 'pentagon' | 'octagon' | 'hexagon'): void {
    this.send({ type: 'SET_CHAIN_REACTION_CONFIG', payload: { boardShape } });
  }

  public setBlockadeConfig(mode: 'duel' | 'free-for-all'): void {
    this.send({ type: 'SET_BLOCKADE_CONFIG', payload: { mode } });
  }

  public setWerewolfConfig(discussionSeconds?: number, voteMode?: WerewolfVoteMode): void {
    this.send({ type: 'SET_WEREWOLF_CONFIG', payload: { discussionSeconds, voteMode } });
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
    this.gameActionSequence = (this.gameActionSequence + 1) % Number.MAX_SAFE_INTEGER;
    const requestId = `${Date.now().toString(36)}-${this.gameActionSequence.toString(36)}`;
    this.send({ type: 'GAME_ACTION', payload: { action, data, requestId } });
  }

  public sendChat(text: string): void {
    this.send({ type: 'SEND_CHAT', payload: { text } });
  }

  public sendWerewolfChat(text: string): void {
    this.send({ type: 'WEREWOLF_CHAT', payload: { text } });
  }

  public sendReaction(emoji: string): void {
    this.send({ type: 'SEND_REACTION', payload: { emoji } });
  }

  public addBot(name?: string): void {
    this.send({ type: 'ADD_BOT', payload: { name } });
  }

  public removeBot(botId: string): void {
    this.send({ type: 'REMOVE_BOT', payload: { botId } });
  }

  public kickPlayer(playerId: string): void {
    this.send({ type: 'KICK_PLAYER', payload: { playerId } });
  }

  public leaveRoom(): void {
    this.send({ type: 'LEAVE_ROOM' });
  }
}

export const socketService = new SocketService();
