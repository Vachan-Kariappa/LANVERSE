import { BingoGameState, Player } from '../../src/types/game';

export class ServerBingoGame {
  private cards: Record<string, number[][]> = {};
  private marked: Record<string, boolean[][]> = {};
  private calledNumbers: number[] = [];
  private availableNumbers: number[] = [];
  private currentNumber: number | null = null;
  private callIntervalMs: number = 3500;
  private winner: string | null = null;
  private winningLines: Record<string, string[]> = {};
  private callTimer: NodeJS.Timeout | null = null;

  constructor(players: Player[]) {
    // Fill numbers 1-75
    this.availableNumbers = Array.from({ length: 75 }, (_, i) => i + 1);
    this.shuffle(this.availableNumbers);

    // Generate unique valid 5x5 card for each player
    for (const player of players) {
      const card = this.generateBingoCard();
      const mark = Array.from({ length: 5 }, () => Array(5).fill(false));
      mark[2][2] = true; // Free center space!
      this.cards[player.id] = card;
      this.marked[player.id] = mark;
    }

    // Call first number immediately and start interval
    this.callNextNumber();
    this.startCalling();
  }

  private shuffle(array: number[]): void {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  private generateBingoCard(): number[][] {
    const card: number[][] = Array.from({ length: 5 }, () => Array(5).fill(0));
    // Col 0: B (1-15), Col 1: I (16-30), Col 2: N (31-45), Col 3: G (46-60), Col 4: O (61-75)
    for (let col = 0; col < 5; col++) {
      const min = col * 15 + 1;
      const max = min + 14;
      const colNums = Array.from({ length: 15 }, (_, i) => min + i);
      this.shuffle(colNums);
      for (let row = 0; row < 5; row++) {
        if (row === 2 && col === 2) {
          card[row][col] = 0; // FREE
        } else {
          card[row][col] = colNums[row];
        }
      }
    }
    return card;
  }

  public startCalling(): void {
    if (this.callTimer) clearInterval(this.callTimer);
    this.callTimer = setInterval(() => {
      if (this.winner || this.availableNumbers.length === 0) {
        this.stopCalling();
        return;
      }
      this.callNextNumber();
    }, this.callIntervalMs);
  }

  public stopCalling(): void {
    if (this.callTimer) {
      clearInterval(this.callTimer);
      this.callTimer = null;
    }
  }

  public callNextNumber(): number | null {
    if (this.availableNumbers.length === 0) return null;
    const num = this.availableNumbers.pop()!;
    this.calledNumbers.push(num);
    this.currentNumber = num;
    return num;
  }

  public markCell(playerId: string, r: number, c: number): { success: boolean; message?: string } {
    if (this.winner) return { success: false, message: 'Game has already ended' };

    const card = this.cards[playerId];
    const mark = this.marked[playerId];
    if (!card || !mark) return { success: false, message: 'Player card not found' };

    if (r === 2 && c === 2) {
      mark[2][2] = true;
      return { success: true };
    }

    const cellVal = card[r][c];
    if (!this.calledNumbers.includes(cellVal)) {
      return { success: false, message: `Number ${cellVal} has not been called yet` };
    }

    mark[r][c] = !mark[r][c];
    return { success: true };
  }

  public claimBingo(playerId: string): { success: boolean; isBingo: boolean; message: string } {
    if (this.winner) {
      return { success: false, isBingo: false, message: 'Game already won' };
    }

    const card = this.cards[playerId];
    const mark = this.marked[playerId];
    if (!card || !mark) return { success: false, isBingo: false, message: 'Card not found' };

    // Verify all marked numbers have legitimately been called
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (r === 2 && c === 2) continue; // Free center
        if (mark[r][c] && !this.calledNumbers.includes(card[r][c])) {
          mark[r][c] = false; // Unmark invalid cheat
        }
      }
    }

    const lines: string[] = [];

    // Check rows
    for (let r = 0; r < 5; r++) {
      if (mark[r].every(v => v)) {
        lines.push(`Row ${r + 1}`);
      }
    }

    // Check columns
    for (let c = 0; c < 5; c++) {
      if ([0, 1, 2, 3, 4].every(r => mark[r][c])) {
        lines.push(`Column ${['B', 'I', 'N', 'G', 'O'][c]}`);
      }
    }

    // Check diagonals
    if ([0, 1, 2, 3, 4].every(i => mark[i][i])) {
      lines.push('Main Diagonal');
    }
    if ([0, 1, 2, 3, 4].every(i => mark[i][4 - i])) {
      lines.push('Anti-Diagonal');
    }

    // Check 4 corners
    if (mark[0][0] && mark[0][4] && mark[4][0] && mark[4][4]) {
      lines.push('4 Corners');
    }

    if (lines.length > 0) {
      this.winner = playerId;
      this.winningLines[playerId] = lines;
      this.stopCalling();
      return { success: true, isBingo: true, message: `BINGO! (${lines.join(', ')})` };
    }

    return { success: false, isBingo: false, message: 'No valid Bingo line completed yet.' };
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public destroy(): void {
    this.stopCalling();
  }

  public getState(): BingoGameState {
    return {
      cards: { ...this.cards },
      marked: { ...this.marked },
      calledNumbers: [...this.calledNumbers],
      currentNumber: this.currentNumber,
      callIntervalMs: this.callIntervalMs,
      winner: this.winner,
      winningLines: { ...this.winningLines }
    };
  }

  public getStateForPlayer(playerId: string): BingoGameState {
    const state = this.getState();
    return {
      ...state,
      cards: this.cards[playerId] ? { [playerId]: this.cards[playerId].map(row => [...row]) } : {},
      marked: this.marked[playerId] ? { [playerId]: this.marked[playerId].map(row => [...row]) } : {}
    };
  }
}
