import { LudoGameState, LudoToken, Player } from '../../src/types/game';

const COLORS: ('red' | 'green' | 'yellow' | 'blue')[] = ['red', 'green', 'yellow', 'blue'];
const START_OFFSETS: Record<'red' | 'green' | 'yellow' | 'blue', number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39
};
const SAFE_SQUARES = [0, 8, 13, 21, 26, 34, 39, 47]; // Star squares

export class ServerLudoGame {
  private players: Player[];
  private playerColors: Record<string, 'red' | 'green' | 'yellow' | 'blue'> = {};
  private tokens: Record<string, LudoToken[]> = {};
  private currentTurnIndex: number = 0;
  private currentDiceRoll: number | null = null;
  private hasRolled: boolean = false;
  private winner: string | null = null;

  constructor(players: Player[]) {
    this.players = players;
    players.forEach((p, idx) => {
      const color = COLORS[idx % COLORS.length];
      this.playerColors[p.id] = color;
      this.tokens[p.id] = [0, 1, 2, 3].map(id => ({
        id,
        color,
        position: -1, // in yard
        isFinished: false
      }));
    });
  }

  public rollDice(playerId: string): { success: boolean; roll?: number; eligibleTokens?: number[]; message?: string } {
    if (this.winner) return { success: false, message: 'Game has ended' };

    const currentPid = this.players[this.currentTurnIndex]?.id;
    if (playerId !== currentPid) return { success: false, message: 'Not your turn to roll' };
    if (this.hasRolled) return { success: false, message: 'Already rolled! Move a token or pass' };

    const roll = Math.floor(Math.random() * 6) + 1;
    this.currentDiceRoll = roll;
    this.hasRolled = true;

    const eligible = this.getEligibleTokens(playerId, roll);

    // If no token can move, turn passes automatically (unless rolled 6, which doesn't apply if none can move anyway)
    if (eligible.length === 0) {
      setTimeout(() => {
        this.advanceTurn(false);
      }, 900);
    }

    return { success: true, roll, eligibleTokens: eligible };
  }

  public moveToken(playerId: string, tokenId: number): { success: boolean; message?: string } {
    if (this.winner) return { success: false, message: 'Game has ended' };
    if (!this.hasRolled || this.currentDiceRoll === null) {
      return { success: false, message: 'Roll the dice first' };
    }

    const currentPid = this.players[this.currentTurnIndex]?.id;
    if (playerId !== currentPid) return { success: false, message: 'Not your turn' };

    const playerTokens = this.tokens[playerId];
    const token = playerTokens?.find(t => t.id === tokenId);
    if (!token) return { success: false, message: 'Token not found' };

    const eligible = this.getEligibleTokens(playerId, this.currentDiceRoll);
    if (!eligible.includes(tokenId)) {
      return { success: false, message: 'This token cannot make a valid move' };
    }

    const roll = this.currentDiceRoll;
    let grantExtraRoll = roll === 6;

    if (token.position === -1) {
      // Emerge from base onto start position
      token.position = 0; // Relative to player's track
    } else {
      token.position += roll;
      if (token.position >= 57) {
        token.position = 57;
        token.isFinished = true;
        grantExtraRoll = true; // Finishing a token grants bonus roll!
      }
    }

    // Check capture if token is on shared main track (relative positions 0 to 51)
    if (!token.isFinished && token.position >= 0 && token.position <= 51) {
      const globalPos = this.toGlobalPosition(token.color, token.position);

      if (!SAFE_SQUARES.includes(globalPos)) {
        // Check collision with other players' tokens
        for (const otherPid of this.players.map(p => p.id)) {
          if (otherPid === playerId) continue;
          for (const otherToken of this.tokens[otherPid] || []) {
            if (!otherToken.isFinished && otherToken.position >= 0 && otherToken.position <= 51) {
              const otherGlobalPos = this.toGlobalPosition(otherToken.color, otherToken.position);
              if (otherGlobalPos === globalPos) {
                // Capture!
                otherToken.position = -1;
                grantExtraRoll = true; // Capturing grants bonus roll!
              }
            }
          }
        }
      }
    }

    // Check win condition: all 4 tokens finished
    if (playerTokens.every(t => t.isFinished)) {
      this.winner = playerId;
      return { success: true };
    }

    this.advanceTurn(grantExtraRoll);
    return { success: true };
  }

  private toGlobalPosition(color: 'red' | 'green' | 'yellow' | 'blue', relativePos: number): number {
    const offset = START_OFFSETS[color];
    return (relativePos + offset) % 52;
  }

  private getEligibleTokens(playerId: string, roll: number): number[] {
    const pTokens = this.tokens[playerId] || [];
    const eligible: number[] = [];

    for (const t of pTokens) {
      if (t.isFinished) continue;

      if (t.position === -1) {
        // Needs 6 to emerge
        if (roll === 6) eligible.push(t.id);
      } else {
        // Within track or home stretch
        if (t.position + roll <= 57) {
          eligible.push(t.id);
        }
      }
    }

    return eligible;
  }

  private advanceTurn(keepTurn: boolean): void {
    this.hasRolled = false;
    this.currentDiceRoll = null;

    if (!keepTurn && !this.winner) {
      this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;
    }
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public getState(): LudoGameState {
    const currentPid = this.players[this.currentTurnIndex]?.id || '';
    const currentColor = this.playerColors[currentPid] || 'red';
    const eligible = (this.hasRolled && this.currentDiceRoll)
      ? this.getEligibleTokens(currentPid, this.currentDiceRoll)
      : [];

    return {
      playerColors: { ...this.playerColors },
      tokens: JSON.parse(JSON.stringify(this.tokens)),
      currentTurnColor: currentColor,
      currentTurnPlayerId: currentPid,
      currentDiceRoll: this.currentDiceRoll,
      hasRolled: this.hasRolled,
      eligibleTokens: eligible,
      winner: this.winner
    };
  }
}
