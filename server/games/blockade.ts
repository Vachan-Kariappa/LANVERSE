import {
  BlockadeGameState,
  BlockadeMode,
  BlockadePawn,
  BlockadePosition,
  BlockadeWall,
  BlockadeWallOrientation,
  Player
} from '../../src/types/game';

const BOARD_SIZE = 9;
const PAWN_COLORS = ['#FF2A85', '#FF9F1C', '#9B5CFF', '#00D9FF'];

const positionKey = ({ row, col }: BlockadePosition) => `${row},${col}`;
const edgeKey = (a: BlockadePosition, b: BlockadePosition) =>
  [positionKey(a), positionKey(b)].sort().join('|');

export class ServerBlockadeGame {
  private mode: BlockadeMode;
  private pawns: BlockadePawn[];
  private walls: BlockadeWall[] = [];
  private wallsRemaining: Record<string, number>;
  private turnOrder: string[];
  private currentTurnIndex = 0;
  private winner: string | null = null;
  private turnNumber = 0;
  private lastAction: 'move' | 'wall' | null = null;

  constructor(players: Player[], mode: BlockadeMode = 'duel') {
    if (mode !== 'duel' && mode !== 'free-for-all') {
      throw new Error('Unsupported Blockade mode.');
    }
    const requiredPlayers = mode === 'duel' ? 2 : 4;
    if (players.length !== requiredPlayers) {
      throw new Error(`Blockade ${mode === 'duel' ? 'Duel' : 'Free-for-All'} requires exactly ${requiredPlayers} players.`);
    }

    this.mode = mode;
    this.turnOrder = players.map(player => player.id);
    this.pawns = this.createPawns(this.turnOrder);
    this.wallsRemaining = Object.fromEntries(
      this.turnOrder.map(playerId => [playerId, mode === 'duel' ? 10 : 5])
    );
  }

  private createPawns(playerIds: string[]): BlockadePawn[] {
    const starts: { position: BlockadePosition; goal: BlockadePawn['goal'] }[] = this.mode === 'duel'
      ? [
          { position: { row: 8, col: 4 }, goal: 'north' },
          { position: { row: 0, col: 4 }, goal: 'south' }
        ]
      : [
          { position: { row: 0, col: 4 }, goal: 'south' },
          { position: { row: 8, col: 4 }, goal: 'north' },
          { position: { row: 4, col: 8 }, goal: 'west' },
          { position: { row: 4, col: 0 }, goal: 'east' }
        ];
    return playerIds.map((playerId, index) => ({
      playerId,
      position: { ...starts[index].position },
      goal: starts[index].goal,
      color: PAWN_COLORS[index]
    }));
  }

  private isInside(position: BlockadePosition): boolean {
    return position.row >= 0 && position.row < BOARD_SIZE && position.col >= 0 && position.col < BOARD_SIZE;
  }

  private blockedEdges(extraWall?: BlockadeWall): Set<string> {
    const blocked = new Set<string>();
    for (const wall of extraWall ? [...this.walls, extraWall] : this.walls) {
      if (wall.orientation === 'horizontal') {
        blocked.add(edgeKey({ row: wall.row, col: wall.col }, { row: wall.row + 1, col: wall.col }));
        blocked.add(edgeKey({ row: wall.row, col: wall.col + 1 }, { row: wall.row + 1, col: wall.col + 1 }));
      } else {
        blocked.add(edgeKey({ row: wall.row, col: wall.col }, { row: wall.row, col: wall.col + 1 }));
        blocked.add(edgeKey({ row: wall.row + 1, col: wall.col }, { row: wall.row + 1, col: wall.col + 1 }));
      }
    }
    return blocked;
  }

  private isGoal(position: BlockadePosition, goal: BlockadePawn['goal']): boolean {
    switch (goal) {
      case 'north': return position.row === 0;
      case 'south': return position.row === BOARD_SIZE - 1;
      case 'east': return position.col === BOARD_SIZE - 1;
      case 'west': return position.col === 0;
    }
  }

  private neighbours(position: BlockadePosition, blocked: Set<string>): BlockadePosition[] {
    return [
      { row: position.row - 1, col: position.col },
      { row: position.row + 1, col: position.col },
      { row: position.row, col: position.col - 1 },
      { row: position.row, col: position.col + 1 }
    ].filter(next => this.isInside(next) && !blocked.has(edgeKey(position, next)));
  }

  private hasRoute(pawn: BlockadePawn, blocked: Set<string>): boolean {
    const queue = [pawn.position];
    const visited = new Set([positionKey(pawn.position)]);
    for (let index = 0; index < queue.length; index++) {
      const current = queue[index];
      if (this.isGoal(current, pawn.goal)) return true;
      for (const next of this.neighbours(current, blocked)) {
        const key = positionKey(next);
        if (!visited.has(key)) {
          visited.add(key);
          queue.push(next);
        }
      }
    }
    return false;
  }

  public getLegalMoves(playerId: string): BlockadePosition[] {
    const pawn = this.pawns.find(candidate => candidate.playerId === playerId);
    if (!pawn) return [];
    const occupied = new Map(this.pawns.map(candidate => [positionKey(candidate.position), candidate]));
    const blocked = this.blockedEdges();
    const legal = new Map<string, BlockadePosition>();

    for (const adjacent of this.neighbours(pawn.position, blocked)) {
      const adjacentPawn = occupied.get(positionKey(adjacent));
      if (!adjacentPawn) {
        legal.set(positionKey(adjacent), adjacent);
        continue;
      }

      const dr = adjacent.row - pawn.position.row;
      const dc = adjacent.col - pawn.position.col;
      const behind = { row: adjacent.row + dr, col: adjacent.col + dc };
      if (this.isInside(behind) && !occupied.has(positionKey(behind)) && !blocked.has(edgeKey(adjacent, behind))) {
        legal.set(positionKey(behind), behind);
        continue;
      }

      const sidesteps = dr === 0
        ? [{ row: adjacent.row - 1, col: adjacent.col }, { row: adjacent.row + 1, col: adjacent.col }]
        : [{ row: adjacent.row, col: adjacent.col - 1 }, { row: adjacent.row, col: adjacent.col + 1 }];
      for (const side of sidesteps) {
        if (
          this.isInside(side) &&
          !occupied.has(positionKey(side)) &&
          !blocked.has(edgeKey(adjacent, side))
        ) {
          legal.set(positionKey(side), side);
        }
      }
    }
    return Array.from(legal.values());
  }

  public movePawn(playerId: string, row: number, col: number): { success: boolean; message?: string } {
    const validation = this.validateTurn(playerId);
    if (validation) return { success: false, message: validation };
    if (!Number.isInteger(row) || !Number.isInteger(col)) return { success: false, message: 'Choose a valid board cell.' };
    const pawn = this.pawns.find(candidate => candidate.playerId === playerId)!;
    const destination = { row, col };
    if (!this.getLegalMoves(playerId).some(move => positionKey(move) === positionKey(destination))) {
      return { success: false, message: 'That move is blocked or outside the legal move range.' };
    }

    pawn.position = destination;
    this.turnNumber++;
    this.lastAction = 'move';
    if (this.isGoal(destination, pawn.goal)) {
      this.winner = playerId;
      return { success: true };
    }
    this.advanceTurn();
    return { success: true };
  }

  public placeWall(
    playerId: string,
    orientation: BlockadeWallOrientation,
    row: number,
    col: number
  ): { success: boolean; message?: string } {
    const validation = this.validateTurn(playerId);
    if (validation) return { success: false, message: validation };
    if (orientation !== 'horizontal' && orientation !== 'vertical') {
      return { success: false, message: 'Choose a horizontal or vertical wall.' };
    }
    if (!Number.isInteger(row) || !Number.isInteger(col) || row < 0 || col < 0 || row >= 8 || col >= 8) {
      return { success: false, message: 'Wall must fit within the board.' };
    }
    if (this.wallsRemaining[playerId] <= 0) return { success: false, message: 'You have no walls remaining.' };

    const wall: BlockadeWall = {
      id: `wall-${this.turnNumber}-${playerId}`,
      playerId,
      orientation,
      row,
      col
    };
    if (this.walls.some(existing => this.wallsConflict(existing, wall))) {
      return { success: false, message: 'Walls cannot overlap, cross, or intersect.' };
    }

    const blocked = this.blockedEdges(wall);
    if (!this.pawns.every(pawn => this.hasRoute(pawn, blocked))) {
      return { success: false, message: 'That wall would block a player’s route to their goal.' };
    }

    this.walls.push(wall);
    this.wallsRemaining[playerId]--;
    this.turnNumber++;
    this.lastAction = 'wall';
    this.advanceTurn();
    return { success: true };
  }

  private wallsConflict(a: BlockadeWall, b: BlockadeWall): boolean {
    if (a.orientation === b.orientation) {
      if (a.orientation === 'horizontal') {
        return a.row === b.row && Math.abs(a.col - b.col) <= 1;
      }
      return a.col === b.col && Math.abs(a.row - b.row) <= 1;
    }
    return a.row === b.row && a.col === b.col;
  }

  private validateTurn(playerId: string): string | null {
    if (this.winner) return 'The game has already ended.';
    if (!this.turnOrder.includes(playerId)) return 'You are not a player in this game.';
    if (this.turnOrder[this.currentTurnIndex] !== playerId) return 'It is not your turn.';
    return null;
  }

  private advanceTurn(): void {
    this.currentTurnIndex = (this.currentTurnIndex + 1) % this.turnOrder.length;
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public getState(): BlockadeGameState {
    return {
      boardSize: BOARD_SIZE,
      mode: this.mode,
      pawns: this.pawns.map(pawn => ({ ...pawn, position: { ...pawn.position } })),
      walls: this.walls.map(wall => ({ ...wall })),
      wallsRemaining: { ...this.wallsRemaining },
      turnOrder: [...this.turnOrder],
      currentTurnPlayerId: this.turnOrder[this.currentTurnIndex],
      winner: this.winner,
      turnNumber: this.turnNumber,
      legalMoves: this.getLegalMoves(this.turnOrder[this.currentTurnIndex]).map(position => ({ ...position })),
      lastAction: this.lastAction
    };
  }
}
