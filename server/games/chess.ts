import { Chess } from 'chess.js';
import { ChessGameState, ChessTimeControl, Player } from '../../src/types/game';

const TIME_LIMITS: Record<ChessTimeControl, number> = {
  '3min': 3 * 60 * 1000,
  '10min': 10 * 60 * 1000,
  '15min': 15 * 60 * 1000,
  '25min': 25 * 60 * 1000,
  'classic': 0
};

export class ServerChessGame {
  private chess: Chess;
  private timeControl: ChessTimeControl;
  private whitePlayerId: string;
  private blackPlayerId: string;
  private whiteRemainingMs: number;
  private blackRemainingMs: number;
  private activeColor: 'w' | 'b' | null;
  private lastUpdateTimestamp: number;
  private capturedWhite: string[] = [];
  private capturedBlack: string[] = [];
  private winner: string | null = null;
  private winReason: string | null = null;

  constructor(players: Player[], timeControl: ChessTimeControl = '10min', startedAt: number = Date.now()) {
    this.chess = new Chess();
    this.timeControl = timeControl;
    this.whitePlayerId = players[0]?.id || '';
    this.blackPlayerId = players[1]?.id || '';
    const initialTime = TIME_LIMITS[timeControl];
    this.whiteRemainingMs = initialTime;
    this.blackRemainingMs = initialTime;
    this.activeColor = timeControl === 'classic' ? null : 'w';
    this.lastUpdateTimestamp = startedAt;
  }

  public updateClock(serverNow: number = Date.now()): void {
    if (this.timeControl === 'classic' || this.winner || !this.activeColor) {
      return;
    }

    const now = Math.max(serverNow, this.lastUpdateTimestamp);
    const elapsed = now - this.lastUpdateTimestamp;
    this.lastUpdateTimestamp = now;

    if (this.activeColor === 'w') {
      this.whiteRemainingMs = Math.max(0, this.whiteRemainingMs - elapsed);
      if (this.whiteRemainingMs <= 0) {
        this.winner = this.blackPlayerId;
        this.winReason = 'White ran out of time!';
        this.activeColor = null;
      }
    } else {
      this.blackRemainingMs = Math.max(0, this.blackRemainingMs - elapsed);
      if (this.blackRemainingMs <= 0) {
        this.winner = this.whitePlayerId;
        this.winReason = 'Black ran out of time!';
        this.activeColor = null;
      }
    }
  }

  public makeMove(
    playerId: string,
    from: string,
    to: string,
    promotion: string = 'q',
    acceptedAt: number = Date.now()
  ): { success: boolean; message?: string } {
    this.updateClock(acceptedAt);

    if (this.winner) {
      return { success: false, message: 'Game has already ended' };
    }

    // Verify player turn
    const currentTurn = this.chess.turn();
    const expectedPlayerId = currentTurn === 'w' ? this.whitePlayerId : this.blackPlayerId;
    if (playerId !== expectedPlayerId) {
      return { success: false, message: 'It is not your turn' };
    }

    try {
      const move = this.chess.move({
        from,
        to,
        promotion: promotion || 'q'
      });

      if (!move) {
        return { success: false, message: 'Invalid chess move' };
      }

      // Track captured pieces
      if (move.captured) {
        if (move.color === 'w') {
          this.capturedBlack.push(move.captured);
        } else {
          this.capturedWhite.push(move.captured);
        }
      }

      // Switch clock
      if (this.timeControl !== 'classic') {
        this.activeColor = this.chess.turn();
        this.lastUpdateTimestamp = Math.max(acceptedAt, this.lastUpdateTimestamp);
      }

      // Check game over
      if (this.chess.isCheckmate()) {
        this.winner = currentTurn === 'w' ? this.whitePlayerId : this.blackPlayerId;
        this.winReason = 'Checkmate!';
        this.activeColor = null;
      } else if (this.chess.isDraw()) {
        let reason = 'Draw';
        if (this.chess.isStalemate()) reason = 'Stalemate';
        else if (this.chess.isThreefoldRepetition()) reason = 'Threefold repetition';
        else if (this.chess.isInsufficientMaterial()) reason = 'Insufficient material';
        this.winReason = reason;
        this.activeColor = null;
        this.winner = 'draw';
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, message: err.message || 'Invalid move' };
    }
  }

  public resign(playerId: string): void {
    if (this.winner) return;
    this.updateClock();
    if (playerId === this.whitePlayerId) {
      this.winner = this.blackPlayerId;
      this.winReason = 'White resigned';
    } else if (playerId === this.blackPlayerId) {
      this.winner = this.whitePlayerId;
      this.winReason = 'Black resigned';
    }
    this.activeColor = null;
  }

  public getWinner(): { winner: string | null; reason?: string } {
    return { winner: this.winner, reason: this.winReason || undefined };
  }

  public getState(serverNow: number = Date.now()): ChessGameState {
    this.updateClock(serverNow);

    return {
      fen: this.chess.fen(),
      turn: this.chess.turn(),
      history: this.chess.history(),
      capturedWhite: [...this.capturedWhite],
      capturedBlack: [...this.capturedBlack],
      isCheck: this.chess.inCheck(),
      isCheckmate: this.chess.isCheckmate(),
      isDraw: this.chess.isDraw(),
      drawReason: this.winReason || undefined,
      clock: {
        whiteRemainingMs: this.whiteRemainingMs,
        blackRemainingMs: this.blackRemainingMs,
        activeColor: this.activeColor,
        lastUpdateTimestamp: this.lastUpdateTimestamp,
        isTimed: this.timeControl !== 'classic',
        timeControl: this.timeControl
      },
      players: {
        white: this.whitePlayerId,
        black: this.blackPlayerId
      }
    };
  }
}
