import { NineMensMorrisGameState, NineMensPoint, Player } from '../../src/types/game';

// The 16 possible mills (3-in-a-row)
export const MILLS: [number, number, number][] = [
  // Outer square
  [0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 0],
  // Middle square
  [8, 9, 10], [10, 11, 12], [12, 13, 14], [14, 15, 8],
  // Inner square
  [16, 17, 18], [18, 19, 20], [20, 21, 22], [22, 23, 16],
  // Connecting lines
  [1, 9, 17], [3, 11, 19], [5, 13, 21], [7, 15, 23]
];

// Adjacency graph for moving phase
export const ADJACENCY: Record<number, number[]> = {
  0: [1, 7],
  1: [0, 2, 9],
  2: [1, 3],
  3: [2, 4, 11],
  4: [3, 5],
  5: [4, 6, 13],
  6: [5, 7],
  7: [6, 0, 15],
  8: [9, 15],
  9: [8, 10, 1, 17],
  10: [9, 11],
  11: [10, 12, 3, 19],
  12: [11, 13],
  13: [12, 14, 5, 21],
  14: [13, 15],
  15: [14, 8, 7, 23],
  16: [17, 23],
  17: [16, 18, 9],
  18: [17, 19],
  19: [18, 20, 11],
  20: [19, 21],
  21: [20, 22, 13],
  22: [21, 23],
  23: [22, 16, 15]
};

export class ServerNineMensMorrisGame {
  private points: NineMensPoint[];
  private players: Player[];
  private currentTurnIndex: number = 0;
  private unplacedPieces: Record<string, number> = {};
  private piecesOnBoard: Record<string, number> = {};
  private mustRemoveOpponentPiece: boolean = false;
  private winner: string | null = null;
  private lastMillFormed: boolean = false;

  constructor(players: Player[]) {
    this.players = players;
    this.points = Array.from({ length: 24 }, (_, i) => ({
      id: i,
      ring: Math.floor(i / 8),
      position: i % 8,
      ownerId: null
    }));

    players.forEach(p => {
      this.unplacedPieces[p.id] = 9;
      this.piecesOnBoard[p.id] = 0;
    });
  }

  public placePiece(playerId: string, pointId: number): { success: boolean; message?: string } {
    if (this.winner) return { success: false, message: 'Game has already ended' };

    const currentPid = this.players[this.currentTurnIndex]?.id;
    if (playerId !== currentPid) return { success: false, message: 'It is not your turn' };
    if (this.mustRemoveOpponentPiece) return { success: false, message: 'You formed a mill! You must remove an opponent piece first.' };
    if ((this.unplacedPieces[playerId] || 0) <= 0) return { success: false, message: 'All your pieces are already placed. Make a move instead.' };

    const point = this.points[pointId];
    if (!point || point.ownerId !== null) return { success: false, message: 'Intersection is already occupied or invalid' };

    point.ownerId = playerId;
    this.unplacedPieces[playerId] -= 1;
    this.piecesOnBoard[playerId] += 1;

    // Check if a mill was formed
    const formedMill = this.isMillFormedAt(pointId, playerId);
    if (formedMill) {
      this.lastMillFormed = true;
      this.mustRemoveOpponentPiece = true;
      return { success: true };
    }

    this.advanceTurn();
    return { success: true };
  }

  public movePiece(playerId: string, fromId: number, toId: number): { success: boolean; message?: string } {
    if (this.winner) return { success: false, message: 'Game has already ended' };

    const currentPid = this.players[this.currentTurnIndex]?.id;
    if (playerId !== currentPid) return { success: false, message: 'It is not your turn' };
    if (this.mustRemoveOpponentPiece) return { success: false, message: 'You must remove an opponent piece first.' };
    if ((this.unplacedPieces[playerId] || 0) > 0) return { success: false, message: 'Still in placing phase!' };

    const fromPt = this.points[fromId];
    const toPt = this.points[toId];
    if (!fromPt || !toPt) return { success: false, message: 'Invalid point coordinates' };
    if (fromPt.ownerId !== playerId) return { success: false, message: 'You do not own the source piece' };
    if (toPt.ownerId !== null) return { success: false, message: 'Destination is already occupied' };

    const isFlying = this.piecesOnBoard[playerId] === 3;
    const isAdjacent = ADJACENCY[fromId]?.includes(toId);

    if (!isFlying && !isAdjacent) {
      return { success: false, message: 'Piece can only move to adjacent intersections' };
    }

    // Execute move
    fromPt.ownerId = null;
    toPt.ownerId = playerId;

    // Check if new mill formed at destination
    const formedMill = this.isMillFormedAt(toId, playerId);
    if (formedMill) {
      this.lastMillFormed = true;
      this.mustRemoveOpponentPiece = true;
      return { success: true };
    }

    this.advanceTurn();
    return { success: true };
  }

  public removePiece(playerId: string, pointId: number): { success: boolean; message?: string } {
    if (!this.mustRemoveOpponentPiece) return { success: false, message: 'No mill removal active' };

    const currentPid = this.players[this.currentTurnIndex]?.id;
    if (playerId !== currentPid) return { success: false, message: 'Not your turn' };

    const pt = this.points[pointId];
    if (!pt || pt.ownerId === null || pt.ownerId === playerId) {
      return { success: false, message: 'Must select an opponent piece to remove' };
    }

    const opponentId = pt.ownerId;

    // Rule: Cannot remove piece in a mill unless ALL opponent pieces are in mills
    const inMill = this.isMillFormedAt(pointId, opponentId);
    if (inMill) {
      const allInMill = this.areAllPiecesInMills(opponentId);
      if (!allInMill) {
        return { success: false, message: 'Cannot remove a piece from a mill when other non-mill pieces are available.' };
      }
    }

    pt.ownerId = null;
    this.piecesOnBoard[opponentId] -= 1;
    this.mustRemoveOpponentPiece = false;
    this.lastMillFormed = false;

    // Check win condition on opponent:
    // If placing phase done and opponent has < 3 pieces on board -> win
    const opponentUnplaced = this.unplacedPieces[opponentId] || 0;
    if (opponentUnplaced === 0 && this.piecesOnBoard[opponentId] < 3) {
      this.winner = playerId;
      return { success: true };
    }

    this.advanceTurn();
    return { success: true };
  }

  private isMillFormedAt(pointId: number, ownerId: string): boolean {
    return MILLS.some(m => m.includes(pointId) && m.every(pt => this.points[pt].ownerId === ownerId));
  }

  private areAllPiecesInMills(ownerId: string): boolean {
    const ownerPoints = this.points.filter(p => p.ownerId === ownerId).map(p => p.id);
    return ownerPoints.every(pt => this.isMillFormedAt(pt, ownerId));
  }

  private advanceTurn(): void {
    if (this.winner) return;

    this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;
    const nextPid = this.players[this.currentTurnIndex]?.id;

    // Check if next player has any legal moves when placing phase is over
    if (nextPid && (this.unplacedPieces[nextPid] || 0) === 0) {
      if (this.piecesOnBoard[nextPid] < 3) {
        // Less than 3 pieces remaining
        this.winner = this.players.find(p => p.id !== nextPid)?.id || null;
      } else if (this.piecesOnBoard[nextPid] > 3) {
        // Must have at least 1 adjacent empty space
        const hasMoves = this.hasAnyLegalMoves(nextPid);
        if (!hasMoves) {
          // Trapped!
          this.winner = this.players.find(p => p.id !== nextPid)?.id || null;
        }
      }
    }
  }

  private hasAnyLegalMoves(playerId: string): boolean {
    const playerPoints = this.points.filter(p => p.ownerId === playerId).map(p => p.id);
    return playerPoints.some(pt => {
      const neighbors = ADJACENCY[pt] || [];
      return neighbors.some(n => this.points[n].ownerId === null);
    });
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public getState(): NineMensMorrisGameState {
    const currentPid = this.players[this.currentTurnIndex]?.id || '';
    let phase: 'placing' | 'moving' | 'flying' = 'placing';

    const unplacedTotal = Object.values(this.unplacedPieces).reduce((a, b) => a + b, 0);
    if (unplacedTotal > 0) {
      phase = 'placing';
    } else if (this.piecesOnBoard[currentPid] === 3) {
      phase = 'flying';
    } else {
      phase = 'moving';
    }

    return {
      points: this.points.map(p => ({ ...p })),
      phase,
      unplacedPieces: { ...this.unplacedPieces },
      piecesOnBoard: { ...this.piecesOnBoard },
      currentTurn: currentPid,
      mustRemoveOpponentPiece: this.mustRemoveOpponentPiece,
      winner: this.winner,
      lastMillFormed: this.lastMillFormed
    };
  }
}
