import { ColorCardsGameState, Player, UnoCard, UnoColor, UnoValue } from '../../src/types/game';

export class ServerColorCardsGame {
  private hands: Record<string, UnoCard[]> = {};
  private drawPile: UnoCard[] = [];
  private discardPile: UnoCard[] = [];
  private currentColor: 'red' | 'blue' | 'green' | 'yellow' = 'red';
  private turnOrder: string[];
  private currentTurnIndex: number = 0;
  private direction: 1 | -1 = 1;
  private hasDrawnCard: boolean = false;
  private unoCalledBy: Set<string> = new Set();
  private winner: string | null = null;
  private lastActionMessage: string = 'Game started!';

  constructor(players: Player[]) {
    this.turnOrder = players.map(p => p.id);
    this.buildDeck();
    this.shuffle(this.drawPile);

    // Deal 7 cards to each player
    for (const pid of this.turnOrder) {
      this.hands[pid] = [];
      for (let i = 0; i < 7; i++) {
        if (this.drawPile.length > 0) {
          this.hands[pid].push(this.drawPile.pop()!);
        }
      }
    }

    // Flip first card (ensure it's not a wild4)
    let top = this.drawPile.pop()!;
    while (top.value === 'wild4' || top.value === 'wild') {
      this.drawPile.unshift(top);
      this.shuffle(this.drawPile);
      top = this.drawPile.pop()!;
    }

    this.discardPile.push(top);
    this.currentColor = top.color as 'red' | 'blue' | 'green' | 'yellow';
  }

  private buildDeck(): void {
    const colors: ('red' | 'blue' | 'green' | 'yellow')[] = ['red', 'blue', 'green', 'yellow'];
    let idCounter = 1;

    for (const color of colors) {
      // One 0
      this.drawPile.push({ id: `c-${idCounter++}`, color, value: '0' });

      // Two of 1-9
      for (let num = 1; num <= 9; num++) {
        const val = num.toString() as UnoValue;
        this.drawPile.push({ id: `c-${idCounter++}`, color, value: val });
        this.drawPile.push({ id: `c-${idCounter++}`, color, value: val });
      }

      // Two of each action
      for (const action of ['skip', 'reverse', 'draw2'] as UnoValue[]) {
        this.drawPile.push({ id: `c-${idCounter++}`, color, value: action });
        this.drawPile.push({ id: `c-${idCounter++}`, color, value: action });
      }
    }

    // 4 Wild and 4 Wild Draw 4
    for (let i = 0; i < 4; i++) {
      this.drawPile.push({ id: `c-${idCounter++}`, color: 'wild', value: 'wild' });
      this.drawPile.push({ id: `c-${idCounter++}`, color: 'wild', value: 'wild4' });
    }
  }

  private shuffle(array: UnoCard[]): void {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  private drawCardForPlayer(playerId: string): UnoCard | null {
    if (this.drawPile.length === 0) {
      // Reshuffle discard pile except top card
      if (this.discardPile.length <= 1) return null;
      const top = this.discardPile.pop()!;
      this.drawPile = this.discardPile;
      this.discardPile = [top];
      this.shuffle(this.drawPile);
    }
    const card = this.drawPile.pop() || null;
    if (card) {
      this.hands[playerId].push(card);
    }
    return card;
  }

  public playCard(
    playerId: string,
    cardId: string,
    chosenColor?: 'red' | 'blue' | 'green' | 'yellow'
  ): { success: boolean; message?: string } {
    if (this.winner) return { success: false, message: 'Game has already ended' };

    const currentPlayerId = this.turnOrder[this.currentTurnIndex];
    if (playerId !== currentPlayerId) {
      return { success: false, message: 'It is not your turn' };
    }

    const hand = this.hands[playerId];
    const cardIndex = hand.findIndex(c => c.id === cardId);
    if (cardIndex === -1) {
      return { success: false, message: 'Card not in hand' };
    }

    const card = hand[cardIndex];
    const topCard = this.discardPile[this.discardPile.length - 1];

    // Card matching rule: Match current color, match value/symbol, or is wild
    const isColorMatch = card.color === this.currentColor;
    const isValueMatch = card.value === topCard.value;
    const isWild = card.color === 'wild';

    if (!isColorMatch && !isValueMatch && !isWild) {
      return { success: false, message: `Cannot play ${card.color} ${card.value} on ${this.currentColor}` };
    }

    // Play card
    hand.splice(cardIndex, 1);
    this.discardPile.push(card);
    this.hasDrawnCard = false;

    // Handle wild color choice
    if (isWild) {
      this.currentColor = chosenColor || 'red';
    } else {
      this.currentColor = card.color as 'red' | 'blue' | 'green' | 'yellow';
    }

    // Check winner
    if (hand.length === 0) {
      this.winner = playerId;
      this.lastActionMessage = `Player shed all cards and won!`;
      return { success: true };
    }

    // Check if player failed to call UNO when holding 1 card
    if (hand.length === 1 && !this.unoCalledBy.has(playerId)) {
      // 2 penalty cards for not calling UNO!
      this.drawCardForPlayer(playerId);
      this.drawCardForPlayer(playerId);
      this.lastActionMessage = `UNO penalty! +2 cards for failing to call UNO.`;
    }

    // Handle action effects
    let skipNext = false;
    if (card.value === 'reverse') {
      if (this.turnOrder.length === 2) {
        skipNext = true; // In 2-player, reverse acts as skip
      } else {
        this.direction = (this.direction * -1) as 1 | -1;
      }
      this.lastActionMessage = `Direction reversed!`;
    } else if (card.value === 'skip') {
      skipNext = true;
      this.lastActionMessage = `Next player skipped!`;
    } else if (card.value === 'draw2') {
      const nextIndex = this.getNextPlayerIndex(1);
      const nextPid = this.turnOrder[nextIndex];
      this.drawCardForPlayer(nextPid);
      this.drawCardForPlayer(nextPid);
      skipNext = true;
      this.lastActionMessage = `+2 cards drawn! Next player skipped.`;
    } else if (card.value === 'wild4') {
      const nextIndex = this.getNextPlayerIndex(1);
      const nextPid = this.turnOrder[nextIndex];
      for (let i = 0; i < 4; i++) {
        this.drawCardForPlayer(nextPid);
      }
      skipNext = true;
      this.lastActionMessage = `Wild Draw 4! Color is ${this.currentColor.toUpperCase()}. Next player draws 4 and skips.`;
    }

    // Advance turn
    this.currentTurnIndex = this.getNextPlayerIndex(skipNext ? 2 : 1);
    return { success: true };
  }

  public drawCard(playerId: string): { success: boolean; message?: string } {
    if (this.winner) return { success: false, message: 'Game has already ended' };

    const currentPlayerId = this.turnOrder[this.currentTurnIndex];
    if (playerId !== currentPlayerId) {
      return { success: false, message: 'It is not your turn' };
    }

    if (this.hasDrawnCard) {
      // Pass turn
      this.hasDrawnCard = false;
      this.currentTurnIndex = this.getNextPlayerIndex(1);
      this.lastActionMessage = `Player passed turn.`;
      return { success: true };
    }

    const drawn = this.drawCardForPlayer(playerId);
    this.hasDrawnCard = true;
    this.lastActionMessage = `Drew a card. Play it or pass.`;
    return { success: true, message: drawn ? `Drew ${drawn.color} ${drawn.value}` : 'No cards left' };
  }

  public callUno(playerId: string): { success: boolean; message: string } {
    const hand = this.hands[playerId];
    if (!hand) return { success: false, message: 'Hand not found' };

    if (hand.length <= 2) {
      this.unoCalledBy.add(playerId);
      this.lastActionMessage = `UNO shouted by player!`;
      return { success: true, message: 'UNO successfully called!' };
    }

    return { success: false, message: 'You can only call UNO when you have 1 or 2 cards remaining!' };
  }

  private getNextPlayerIndex(step: number = 1): number {
    const n = this.turnOrder.length;
    return (this.currentTurnIndex + step * this.direction + n * 10) % n;
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public getState(): ColorCardsGameState {
    return {
      hands: { ...this.hands },
      handCounts: Object.fromEntries(
        Object.entries(this.hands).map(([playerId, hand]) => [playerId, hand.length])
      ),
      drawPileCount: this.drawPile.length,
      discardTopCard: this.discardPile[this.discardPile.length - 1],
      currentColor: this.currentColor,
      turnOrder: [...this.turnOrder],
      currentTurnIndex: this.currentTurnIndex,
      direction: this.direction,
      hasDrawnCard: this.hasDrawnCard,
      unoCalledBy: Array.from(this.unoCalledBy),
      winner: this.winner,
      lastActionMessage: this.lastActionMessage
    };
  }

  public getStateForPlayer(playerId: string): ColorCardsGameState {
    const state = this.getState();
    return {
      ...state,
      hands: this.hands[playerId] ? { [playerId]: [...this.hands[playerId]] } : {}
    };
  }
}
