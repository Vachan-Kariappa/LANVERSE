import { Connect4GameState, Player } from '../../src/types/game';

export class ServerConnect4Game {
  private rows = 6;
  private cols = 7;
  private grid: (string | null)[][];
  private players: Player[];
  private currentTurnIndex: number = 0;
  private winner: string | null = null;
  private winningLine: [number, number][] | null = null;
  private isDraw: boolean = false;
  private playerColors: Record<string, string> = {};

  constructor(players: Player[]) {
    this.players = players;
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    const colors = ['#E8CC78', '#D98270']; // Yellow / Coral
    players.forEach((p, i) => {
      this.playerColors[p.id] = colors[i % colors.length];
    });
  }

  public dropToken(playerId: string, col: number): { success: boolean; message?: string } {
    if (this.winner || this.isDraw) {
      return { success: false, message: 'Game has already ended' };
    }

    if (this.players[this.currentTurnIndex]?.id !== playerId) {
      return { success: false, message: 'It is not your turn' };
    }

    if (col < 0 || col >= this.cols) {
      return { success: false, message: 'Invalid column' };
    }

    // Find lowest empty row in that column
    let targetRow = -1;
    for (let r = this.rows - 1; r >= 0; r--) {
      if (!this.grid[r][col]) {
        targetRow = r;
        break;
      }
    }

    if (targetRow === -1) {
      return { success: false, message: 'Column is full' };
    }

    this.grid[targetRow][col] = playerId;

    // Check for win
    const winResult = this.checkWin(targetRow, col, playerId);
    if (winResult) {
      this.winner = playerId;
      this.winningLine = winResult;
      return { success: true };
    }

    // Check for draw (full board)
    const isFull = this.grid[0].every(cell => cell !== null);
    if (isFull) {
      this.isDraw = true;
      return { success: true };
    }

    // Switch turn
    this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;
    return { success: true };
  }

  private checkWin(row: number, col: number, playerId: string): [number, number][] | null {
    const directions: [number, number][] = [
      [0, 1],  // Horizontal
      [1, 0],  // Vertical
      [1, 1],  // Diagonal down-right
      [1, -1]  // Diagonal down-left
    ];

    for (const [dr, dc] of directions) {
      const line: [number, number][] = [[row, col]];

      // Check positive direction
      let r = row + dr;
      let c = col + dc;
      while (r >= 0 && r < this.rows && c >= 0 && c < this.cols && this.grid[r][c] === playerId) {
        line.push([r, c]);
        r += dr;
        c += dc;
      }

      // Check negative direction
      r = row - dr;
      c = col - dc;
      while (r >= 0 && r < this.rows && c >= 0 && c < this.cols && this.grid[r][c] === playerId) {
        line.push([r, c]);
        r -= dr;
        c -= dc;
      }

      if (line.length >= 4) {
        return line;
      }
    }

    return null;
  }

  public getWinner(): string | null {
    return this.winner || (this.isDraw ? 'draw' : null);
  }

  public getState(): Connect4GameState {
    return {
      grid: this.grid.map(row => [...row]),
      currentTurn: this.players[this.currentTurnIndex]?.id || '',
      winner: this.winner,
      winningLine: this.winningLine,
      isDraw: this.isDraw,
      playerColors: { ...this.playerColors }
    };
  }
}
