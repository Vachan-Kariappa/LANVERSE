import { ChainReactionCell, ChainReactionGameState, Player } from '../../src/types/game';

export class ServerChainReactionGame {
  private rows = 9;
  private cols = 6;
  private grid: ChainReactionCell[][];
  private turnOrder: string[];
  private currentTurnIndex: number = 0;
  private eliminatedPlayerIds: Set<string> = new Set();
  private winner: string | null = null;
  private movesMade: number = 0;

  constructor(players: Player[]) {
    this.turnOrder = players.map(p => p.id);
    this.grid = Array.from({ length: this.rows }, (_, r) =>
      Array.from({ length: this.cols }, (_, c) => {
        let maxCapacity = 4;
        const isRowEdge = r === 0 || r === this.rows - 1;
        const isColEdge = c === 0 || c === this.cols - 1;
        if (isRowEdge && isColEdge) maxCapacity = 2; // Corner
        else if (isRowEdge || isColEdge) maxCapacity = 3; // Edge
        return {
          count: 0,
          ownerId: null,
          maxCapacity
        };
      })
    );
  }

  public placeOrb(playerId: string, r: number, c: number): { success: boolean; message?: string } {
    if (this.winner) {
      return { success: false, message: 'Game has already ended' };
    }

    const currentPlayerId = this.turnOrder[this.currentTurnIndex];
    if (playerId !== currentPlayerId) {
      return { success: false, message: 'It is not your turn' };
    }

    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) {
      return { success: false, message: 'Invalid cell position' };
    }

    const cell = this.grid[r][c];
    if (cell.ownerId !== null && cell.ownerId !== playerId) {
      return { success: false, message: 'Cannot place orb on an opponent cell' };
    }

    // Place orb and execute potential chain explosions
    cell.ownerId = playerId;
    cell.count += 1;
    this.movesMade += 1;

    // Process explosions queue
    this.resolveExplosions(playerId);

    // After all players have had at least 1 move, check eliminations
    if (this.movesMade >= this.turnOrder.length) {
      this.checkEliminations();
    }

    // Advance turn
    this.advanceTurn();

    return { success: true };
  }

  private resolveExplosions(placingPlayerId: string): void {
    const explosionQueue: [number, number][] = [];

    // Check cells that reached or exceeded critical mass
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c].count >= this.grid[r][c].maxCapacity) {
          explosionQueue.push([r, c]);
        }
      }
    }

    let iterations = 0;
    const maxIterations = 200; // Prevent infinite loops in edge-case balance

    while (explosionQueue.length > 0 && iterations < maxIterations) {
      iterations++;
      const [r, c] = explosionQueue.shift()!;
      const cell = this.grid[r][c];

      if (cell.count < cell.maxCapacity) continue;

      cell.count -= cell.maxCapacity;
      if (cell.count === 0) {
        cell.ownerId = null;
      }

      // Orthogonal neighbors
      const neighbors: [number, number][] = [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1]
      ];

      for (const [nr, nc] of neighbors) {
        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
          const nCell = this.grid[nr][nc];
          nCell.count += 1;
          nCell.ownerId = placingPlayerId; // Converted!

          if (nCell.count >= nCell.maxCapacity) {
            explosionQueue.push([nr, nc]);
          }
        }
      }
    }
  }

  private checkEliminations(): void {
    const activeOwners = new Set<string>();
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c].ownerId) {
          activeOwners.add(this.grid[r][c].ownerId!);
        }
      }
    }

    // Any player who has moved but has 0 orbs on the board is eliminated
    for (const pid of this.turnOrder) {
      if (!activeOwners.has(pid) && !this.eliminatedPlayerIds.has(pid)) {
        this.eliminatedPlayerIds.add(pid);
      }
    }

    // Check winner: only 1 remaining player
    const remaining = this.turnOrder.filter(pid => !this.eliminatedPlayerIds.has(pid));
    if (remaining.length === 1 && this.movesMade >= this.turnOrder.length) {
      this.winner = remaining[0];
    }
  }

  private advanceTurn(): void {
    if (this.winner) return;

    let attempts = 0;
    do {
      this.currentTurnIndex = (this.currentTurnIndex + 1) % this.turnOrder.length;
      attempts++;
    } while (
      this.eliminatedPlayerIds.has(this.turnOrder[this.currentTurnIndex]) &&
      attempts <= this.turnOrder.length
    );
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public getState(): ChainReactionGameState {
    return {
      rows: this.rows,
      cols: this.cols,
      grid: this.grid.map(row => row.map(cell => ({ ...cell }))),
      turnOrder: [...this.turnOrder],
      currentTurnIndex: this.currentTurnIndex,
      eliminatedPlayerIds: Array.from(this.eliminatedPlayerIds),
      winner: this.winner,
      movesMade: this.movesMade
    };
  }
}
