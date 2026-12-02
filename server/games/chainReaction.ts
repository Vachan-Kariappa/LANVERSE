import {
  ChainReactionBoardShape,
  ChainReactionCell,
  ChainReactionExplosionEvent,
  ChainReactionGameState,
  Player
} from '../../src/types/game';

export interface ChainReactionMoveResult {
  success: boolean;
  message?: string;
  events?: ChainReactionExplosionEvent[];
}

export function validateChainReactionTopology(cells: ChainReactionCell[]): boolean {
  if (cells.length === 0) return false;
  const byId = new Map(cells.map(cell => [cell.id, cell]));
  if (byId.size !== cells.length) return false;

  for (const cell of cells) {
    if (cell.neighbours.length === 0) return false;
    if (new Set(cell.neighbours).size !== cell.neighbours.length) return false;
    if (cell.neighbours.length !== cell.maxCapacity) return false;
    for (const neighbourId of cell.neighbours) {
      const neighbour = byId.get(neighbourId);
      if (!neighbour || !neighbour.neighbours.includes(cell.id)) return false;
    }
  }
  return true;
}

export class ServerChainReactionGame {
  private rows: number;
  private cols: number;
  private grid: ChainReactionCell[][];
  private cells: ChainReactionCell[];
  private turnOrder: string[];
  private currentTurnIndex = 0;
  private eliminatedPlayerIds = new Set<string>();
  private winner: string | null = null;
  private movesMade = 0;
  private revision = 0;
  private shape: ChainReactionBoardShape;
  private lastMoveEvents: ChainReactionExplosionEvent[] = [];

  constructor(players: Player[], shape: ChainReactionBoardShape = 'classic') {
    this.shape = ['classic', 'pentagon', 'octagon', 'hexagon'].includes(shape) ? shape : 'classic';
    this.turnOrder = players.map(player => player.id);

    if (this.shape === 'classic') {
      this.rows = 9;
      this.cols = 6;
      const neighbours = (r: number, c: number) => {
        const ids: string[] = [];
        for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
          if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) ids.push(`c-${nr}-${nc}`);
        }
        return ids;
      };
      this.cells = Array.from({ length: this.rows * this.cols }, (_, index) => {
        const r = Math.floor(index / this.cols);
        const c = index % this.cols;
        const list = neighbours(r, c);
        return { id: `c-${r}-${c}`, count: 0, ownerId: null, maxCapacity: list.length, neighbours: list, row: r, col: c };
      });
    } else if (this.shape === 'hexagon') {
      this.rows = 8;
      this.cols = 7;
      this.cells = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const id = `h-${r}-${c}`;
          const list: string[] = [];
          const directions = r % 2 === 0
            ? [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]]
            : [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]];
          for (const [dr, dc] of directions) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) list.push(`h-${nr}-${nc}`);
          }
          this.cells.push({ id, count: 0, ownerId: null, maxCapacity: list.length, neighbours: list, row: r, col: c });
        }
      }
    } else {
      this.rows = 6;
      this.cols = 6;
      this.cells = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const id = `${this.shape === 'pentagon' ? 'p' : 'o'}-${r}-${c}`;
          const list: string[] = [];
          const prefix = this.shape === 'pentagon' ? 'p' : 'o';

          if (this.shape === 'octagon') {
            for (const [dr, dc] of [
              [-1, -1], [-1, 0], [-1, 1],
              [0, -1], [0, 1],
              [1, -1], [1, 0], [1, 1]
            ]) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) list.push(`${prefix}-${nr}-${nc}`);
            }
          } else {
            // Cairo-period pattern: alternating edge connections and diagonal links.
            // This preserves the 6-neighbour periodic Cairo face graph topology.
            for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) list.push(`${prefix}-${nr}-${nc}`);
            }
            const diagonal = (r + c) % 2 === 0 ? [[-1, -1], [1, 1]] : [[-1, 1], [1, -1]];
            for (const [dr, dc] of diagonal) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) list.push(`${prefix}-${nr}-${nc}`);
            }
          }
          this.cells.push({ id, count: 0, ownerId: null, maxCapacity: list.length, neighbours: list, row: r, col: c });
        }
      }
    }

    this.grid = Array.from({ length: this.rows }, (_, r) =>
      Array.from({ length: this.cols }, (_, c) => this.cells.find(cell => cell.row === r && cell.col === c)!)
    );

    if (!validateChainReactionTopology(this.cells)) {
      throw new Error(`Invalid ${this.shape} Chain Reaction topology`);
    }
  }

  public placeOrb(playerId: string, r: number, c: number): ChainReactionMoveResult {
    if (this.winner) return { success: false, message: 'Game has already ended' };
    if (playerId !== this.turnOrder[this.currentTurnIndex]) return { success: false, message: 'It is not your turn' };
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return { success: false, message: 'Invalid cell position' };

    const cell = this.grid[r][c];
    if (cell.ownerId !== null && cell.ownerId !== playerId) return { success: false, message: 'Cannot place orb on an opponent cell' };

    const events: ChainReactionExplosionEvent[] = [];
    cell.ownerId = playerId;
    cell.count += 1;
    this.movesMade += 1;
    this.revision += 1;
    events.push({ type: 'place', cellId: cell.id, playerId, countAfter: cell.count });

    const queue: string[] = [];
    if (cell.count >= cell.maxCapacity) {
      queue.push(cell.id);
    }

    let iterations = 0;
    const maxIterations = 1000;
    while (queue.length > 0 && iterations < maxIterations) {
      iterations++;
      const cellId = queue.shift()!;
      const source = this.cells.find(candidate => candidate.id === cellId)!;
      if (source.count < source.maxCapacity) continue;

      events.push({ type: 'threshold', cellId: source.id, count: source.count });
      source.count -= source.maxCapacity;
      if (source.count === 0) source.ownerId = null;
      events.push({ type: 'explode', cellId: source.id, playerId, neighbourIds: [...source.neighbours] });

      for (const neighbourId of source.neighbours) {
        const neighbour = this.cells.find(candidate => candidate.id === neighbourId)!;
        neighbour.count += 1;
        neighbour.ownerId = playerId;
        events.push({ type: 'travel', cellId: source.id, neighbourId, playerId, countAfter: neighbour.count });
        if (neighbour.count >= neighbour.maxCapacity && !queue.includes(neighbour.id)) queue.push(neighbour.id);
      }
    }

    if (iterations >= maxIterations) {
      return { success: false, message: 'Chain reaction exceeded safety iteration limit' };
    }

    if (this.movesMade >= this.turnOrder.length) this.checkEliminations();
    if (this.winner) events.push({ type: 'winningMove', playerId: this.winner });
    this.lastMoveEvents = events;
    this.revision += 1;
    if (!this.winner) this.advanceTurn();

    return { success: true, events };
  }

  private checkEliminations(): void {
    const activeOwners = new Set(this.cells.map(cell => cell.ownerId).filter((owner): owner is string => owner !== null));
    for (const playerId of this.turnOrder) {
      if (!activeOwners.has(playerId)) this.eliminatedPlayerIds.add(playerId);
    }
    const remaining = this.turnOrder.filter(playerId => !this.eliminatedPlayerIds.has(playerId));
    if (remaining.length === 1 && this.movesMade >= this.turnOrder.length) this.winner = remaining[0];
  }

  private advanceTurn(): void {
    let attempts = 0;
    do {
      this.currentTurnIndex = (this.currentTurnIndex + 1) % this.turnOrder.length;
      attempts++;
    } while (this.eliminatedPlayerIds.has(this.turnOrder[this.currentTurnIndex]) && attempts <= this.turnOrder.length);
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public getLastMoveEvents(): ChainReactionExplosionEvent[] {
    return this.lastMoveEvents.map(event => ({ ...event }));
  }

  public getState(): ChainReactionGameState {
    return {
      rows: this.rows,
      cols: this.cols,
      grid: this.grid.map(row => row.map(cell => ({ ...cell, neighbours: [...cell.neighbours] }))),
      cells: this.cells.map(cell => ({ ...cell, neighbours: [...cell.neighbours] })),
      shape: this.shape,
      turnOrder: [...this.turnOrder],
      currentTurnIndex: this.currentTurnIndex,
      eliminatedPlayerIds: Array.from(this.eliminatedPlayerIds),
      winner: this.winner,
      movesMade: this.movesMade,
      lastMoveEvents: this.lastMoveEvents.map(event => ({ ...event })),
      revision: this.revision
    };
  }
}
