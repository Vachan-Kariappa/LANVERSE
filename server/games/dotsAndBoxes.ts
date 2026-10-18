import { DotsAndBoxesBox, DotsAndBoxesGameState, DotsAndBoxesLine, Player } from '../../src/types/game';

export class ServerDotsAndBoxesGame {
  private gridSize = 4; // 4x4 dots = 3x3 = 9 boxes
  private players: Player[];
  private currentTurnIndex: number = 0;
  private horizontalLines: DotsAndBoxesLine[][];
  private verticalLines: DotsAndBoxesLine[][];
  private boxes: DotsAndBoxesBox[][];
  private scores: Record<string, number> = {};
  private winner: string | null = null;

  constructor(players: Player[]) {
    this.players = players;
    players.forEach(p => {
      this.scores[p.id] = 0;
    });

    // Horizontal lines: gridSize rows, (gridSize - 1) cols
    this.horizontalLines = Array.from({ length: this.gridSize }, (_, r) =>
      Array.from({ length: this.gridSize - 1 }, (_, c) => ({
        id: `h-${r}-${c}`,
        type: 'h',
        r,
        c,
        claimedBy: null
      }))
    );

    // Vertical lines: (gridSize - 1) rows, gridSize cols
    this.verticalLines = Array.from({ length: this.gridSize - 1 }, (_, r) =>
      Array.from({ length: this.gridSize }, (_, c) => ({
        id: `v-${r}-${c}`,
        type: 'v',
        r,
        c,
        claimedBy: null
      }))
    );

    // Boxes: (gridSize - 1) rows x (gridSize - 1) cols
    this.boxes = Array.from({ length: this.gridSize - 1 }, (_, r) =>
      Array.from({ length: this.gridSize - 1 }, (_, c) => ({
        r,
        c,
        claimedBy: null
      }))
    );
  }

  public claimLine(playerId: string, type: 'h' | 'v', r: number, c: number): { success: boolean; message?: string } {
    if (this.winner) return { success: false, message: 'Game has already ended' };

    const currentPid = this.players[this.currentTurnIndex]?.id;
    if (playerId !== currentPid) return { success: false, message: 'It is not your turn' };

    let line: DotsAndBoxesLine | undefined;
    if (type === 'h') {
      line = this.horizontalLines[r]?.[c];
    } else {
      line = this.verticalLines[r]?.[c];
    }

    if (!line) return { success: false, message: 'Invalid line coordinates' };
    if (line.claimedBy !== null) return { success: false, message: 'Line is already claimed' };

    line.claimedBy = playerId;

    // Check if any box completed
    let boxesCompletedCount = 0;
    const numBoxes = this.gridSize - 1;

    for (let br = 0; br < numBoxes; br++) {
      for (let bc = 0; bc < numBoxes; bc++) {
        const box = this.boxes[br][bc];
        if (box.claimedBy === null) {
          // Check top, bottom, left, right lines of this box
          const top = this.horizontalLines[br][bc].claimedBy !== null;
          const bottom = this.horizontalLines[br + 1][bc].claimedBy !== null;
          const left = this.verticalLines[br][bc].claimedBy !== null;
          const right = this.verticalLines[br][bc + 1].claimedBy !== null;

          if (top && bottom && left && right) {
            box.claimedBy = playerId;
            this.scores[playerId] = (this.scores[playerId] || 0) + 1;
            boxesCompletedCount++;
          }
        }
      }
    }

    // Check if all boxes are claimed
    const totalBoxes = numBoxes * numBoxes;
    const claimedBoxes = Object.values(this.scores).reduce((a, b) => a + b, 0);

    if (claimedBoxes >= totalBoxes) {
      // Game Over: Highest score wins
      let maxScore = -1;
      let topPlayer = '';
      let isDraw = false;

      for (const [pid, score] of Object.entries(this.scores)) {
        if (score > maxScore) {
          maxScore = score;
          topPlayer = pid;
          isDraw = false;
        } else if (score === maxScore) {
          isDraw = true;
        }
      }

      this.winner = isDraw ? 'draw' : topPlayer;
      return { success: true };
    }

    // If player completed a box, they keep their turn! Otherwise switch turn.
    if (boxesCompletedCount === 0) {
      this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;
    }

    return { success: true };
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public getState(): DotsAndBoxesGameState {
    return {
      gridSize: this.gridSize,
      horizontalLines: this.horizontalLines.map(row => row.map(l => ({ ...l }))),
      verticalLines: this.verticalLines.map(row => row.map(l => ({ ...l }))),
      boxes: this.boxes.map(row => row.map(b => ({ ...b }))),
      currentTurn: this.players[this.currentTurnIndex]?.id || '',
      scores: { ...this.scores },
      winner: this.winner
    };
  }
}
