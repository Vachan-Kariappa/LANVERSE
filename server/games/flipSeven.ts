import { randomInt as secureRandomInt } from 'node:crypto';
import {
  FlipSevenActionCard,
  FlipSevenCard,
  FlipSevenChoiceKind,
  FlipSevenGameEvent,
  FlipSevenGameState,
  FlipSevenModifier,
  FlipSevenPendingChoice,
  FlipSevenPlayerState,
  FlipSevenRoundSummary,
  Player
} from '../../src/types/game';

const MODIFIER_VALUES: Record<FlipSevenModifier, number> = {
  plus2: 2,
  plus4: 4,
  plus6: 6,
  plus8: 8,
  plus10: 10,
  multiplier2: 0
};

const EVENT_LIMIT = 128;
const MATCH_TARGET = 200;

interface ForcedDraw {
  playerId: string;
  remaining: number;
}

export interface FlipSevenEngineOptions {
  randomInt?: (maxExclusive: number) => number;
}

export function createFlipSevenDeck(): FlipSevenCard[] {
  const cards: FlipSevenCard[] = [];

  cards.push({ id: 'number-0-1', kind: 'number', value: 0 });
  for (let value = 1; value <= 12; value++) {
    for (let copy = 1; copy <= value; copy++) {
      cards.push({ id: `number-${value}-${copy}`, kind: 'number', value });
    }
  }

  (['plus2', 'plus4', 'plus6', 'plus8', 'plus10', 'multiplier2'] as const).forEach((modifier, index) => {
    cards.push({ id: `modifier-${modifier}`, kind: 'modifier', modifier, artVariant: index });
  });

  (['freeze', 'flipThree', 'secondChance'] as const).forEach(action => {
    for (let copy = 1; copy <= 3; copy++) {
      cards.push({
        id: `action-${action}-${copy}`,
        kind: 'action',
        action,
        artVariant: copy - 1
      });
    }
  });

  return cards;
}

export function shuffleFlipSevenCards(
  cards: FlipSevenCard[],
  randomInt: (maxExclusive: number) => number = secureRandomInt
): void {
  for (let index = cards.length - 1; index > 0; index--) {
    const swapIndex = randomInt(index + 1);
    if (!Number.isInteger(swapIndex) || swapIndex < 0 || swapIndex > index) {
      throw new Error('Random source returned an invalid shuffle index.');
    }
    [cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]];
  }
}

export function refillFlipSevenDrawPile(
  drawPile: FlipSevenCard[],
  discardPile: FlipSevenCard[],
  randomInt: (maxExclusive: number) => number = secureRandomInt
): boolean {
  if (drawPile.length > 0 || discardPile.length === 0) return false;
  drawPile.push(...discardPile.splice(0));
  shuffleFlipSevenCards(drawPile, randomInt);
  return drawPile.length > 0;
}

export class ServerFlipSevenGame {
  private readonly randomInt: (maxExclusive: number) => number;
  private readonly players: FlipSevenPlayerState[];
  private readonly turnOrder: string[];
  private readonly playerById = new Map<string, FlipSevenPlayerState>();
  private readonly activeRoundPlayers = new Set<string>();
  private readonly secondChanceCards = new Map<string, FlipSevenCard>();
  private drawPile: FlipSevenCard[] = [];
  private discardPile: FlipSevenCard[] = [];
  private initialDealQueue: string[] = [];
  private forcedDraws: ForcedDraw[] = [];
  private pendingChoice: FlipSevenPendingChoice | null = null;
  private pendingSecondChanceCard: FlipSevenCard | null = null;
  private turnOwnerId: string | null = null;
  private phase: FlipSevenGameState['phase'] = 'dealing';
  private roundNumber = 0;
  private tiebreaker = false;
  private lastRoundSummary: FlipSevenRoundSummary | null = null;
  private winner: string | null = null;
  private winnerReason: string | null = null;
  private nextRound: { tiebreaker: boolean; participants: string[] } | null = null;
  private events: FlipSevenGameEvent[] = [];
  private eventSequence = 0;

  constructor(players: Player[], options: FlipSevenEngineOptions = {}) {
    if (players.length < 2 || players.length > 8) {
      throw new Error('Flip Seven requires between 2 and 8 players.');
    }
    if (new Set(players.map(player => player.id)).size !== players.length) {
      throw new Error('Flip Seven player IDs must be unique.');
    }

    this.randomInt = options.randomInt || secureRandomInt;
    this.turnOrder = players.map(player => player.id);
    this.players = players.map(player => ({
      id: player.id,
      name: player.name,
      avatar: player.avatar,
      score: 0,
      cards: [],
      status: 'active',
      secondChance: false,
      roundScore: 0,
      scoreBanked: false,
      completedFlipSeven: false,
      tiebreakerEliminated: false
    }));
    this.players.forEach(player => this.playerById.set(player.id, player));
    this.startRound(false, this.turnOrder, false);
  }

  public hit(playerId: string): { success: boolean; message?: string } {
    if (this.phase !== 'playing' || this.pendingChoice || this.forcedDraws.length > 0) {
      return { success: false, message: 'A card resolution is already in progress.' };
    }
    if (this.turnOwnerId !== playerId) return { success: false, message: 'It is not your turn.' };
    const player = this.playerById.get(playerId);
    if (!player || player.status !== 'active') return { success: false, message: 'You are not active this round.' };

    const card = this.drawCard();
    if (!card) {
      this.markStayed(playerId, 'The draw pile is empty; your turn is banked.');
      this.settleResolution();
      return { success: true };
    }
    this.resolveDrawnCard(playerId, card);
    this.settleResolution();
    return { success: true };
  }

  public stay(playerId: string): { success: boolean; message?: string } {
    if (this.phase !== 'playing' || this.pendingChoice || this.forcedDraws.length > 0) {
      return { success: false, message: 'A card resolution is already in progress.' };
    }
    if (this.turnOwnerId !== playerId) return { success: false, message: 'It is not your turn.' };
    const player = this.playerById.get(playerId);
    if (!player || player.status !== 'active') return { success: false, message: 'You are not active this round.' };

    this.markStayed(playerId, `${player.name} stayed and will bank their round score.`);
    this.settleResolution();
    return { success: true };
  }

  public selectTarget(playerId: string, targetId: string): { success: boolean; message?: string } {
    const pending = this.pendingChoice;
    if (!pending || this.phase !== 'targeting') {
      return { success: false, message: 'There is no target selection pending.' };
    }
    if (pending.promptPlayerId !== playerId) {
      return { success: false, message: 'Only the prompted player may choose a target.' };
    }
    if (!pending.eligibleTargetIds.includes(targetId)) {
      return { success: false, message: 'That player is not an eligible target.' };
    }

    const target = this.playerById.get(targetId);
    if (!target || target.status !== 'active') {
      return { success: false, message: 'That player is no longer active.' };
    }
    const secondChanceCard = this.pendingSecondChanceCard;
    if (pending.kind === 'second-chance' && !secondChanceCard) {
      return { success: false, message: 'The Second Chance card is no longer available.' };
    }

    const kind = pending.kind;
    this.pendingChoice = null;
    if (kind === 'freeze') {
      this.freezePlayer(targetId, pending.sourcePlayerId);
    } else if (kind === 'flip-three') {
      this.forcedDraws.push({ playerId: targetId, remaining: 3 });
      this.recordEvent('flip-three', pending.sourcePlayerId, targetId, undefined, 3,
        `${this.playerName(pending.sourcePlayerId)} sent ${target.name} into a three-card run.`);
    } else {
      this.secondChanceCards.set(targetId, secondChanceCard!);
      target.secondChance = true;
      this.pendingSecondChanceCard = null;
      this.recordEvent('second-chance-gifted', pending.sourcePlayerId, targetId, undefined, undefined,
        `${target.name} received a Second Chance shield.`);
    }

    this.settleResolution();
    return { success: true };
  }

  public beginNextRound(playerId: string): { success: boolean; message?: string } {
    if (this.phase !== 'round-summary' || !this.nextRound) {
      return { success: false, message: 'There is no round waiting to begin.' };
    }
    if (!this.playerById.has(playerId)) {
      return { success: false, message: 'Player is not part of this match.' };
    }
    const next = this.nextRound;
    this.nextRound = null;
    this.startRound(next.tiebreaker, next.participants, true);
    return { success: true };
  }

  public autoResolveIdle(playerId: string): { success: boolean; message?: string } {
    if (this.pendingChoice?.promptPlayerId === playerId) {
      const targetId = this.pendingChoice.kind === 'second-chance'
        ? this.pendingChoice.eligibleTargetIds[0]
        : this.pendingChoice.eligibleTargetIds.find(id => id !== this.pendingChoice?.sourcePlayerId) ||
          this.pendingChoice.eligibleTargetIds[0];
      if (!targetId) return { success: false, message: 'No eligible target remains.' };
      return this.selectTarget(playerId, targetId);
    }
    if (this.phase === 'playing' && this.turnOwnerId === playerId) {
      return this.stay(playerId);
    }
    return { success: false, message: 'This player has no pending Flip Seven decision.' };
  }

  public handleDisconnect(playerId: string): boolean {
    if (this.pendingChoice?.promptPlayerId === playerId) {
      return this.autoResolveIdle(playerId).success;
    }
    if (this.phase === 'playing' && this.turnOwnerId === playerId) {
      return this.autoResolveIdle(playerId).success;
    }
    return false;
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public getState(): FlipSevenGameState {
    return {
      players: this.players.map(player => ({
        ...player,
        cards: player.cards.map(card => ({ ...card }))
      })),
      turnOrder: [...this.turnOrder],
      currentTurnPlayerId: this.pendingChoice?.promptPlayerId ||
        (this.phase === 'flip-three' ? this.forcedDraws[this.forcedDraws.length - 1]?.playerId || null : this.turnOwnerId),
      phase: this.phase,
      pendingChoice: this.pendingChoice ? {
        ...this.pendingChoice,
        eligibleTargetIds: [...this.pendingChoice.eligibleTargetIds]
      } : null,
      roundNumber: this.roundNumber,
      tiebreaker: this.tiebreaker,
      targetScore: MATCH_TARGET,
      drawPileCount: this.drawPile.length,
      discardCount: this.discardPile.length,
      lastRoundSummary: this.lastRoundSummary ? {
        ...this.lastRoundSummary,
        scores: { ...this.lastRoundSummary.scores },
        statuses: { ...this.lastRoundSummary.statuses }
      } : null,
      winner: this.winner,
      winnerReason: this.winnerReason,
      events: this.events.map(event => ({ ...event, card: event.card ? { ...event.card } : undefined }))
    };
  }

  private startRound(tiebreaker: boolean, participants: string[], incrementRound: boolean): void {
    if (incrementRound) this.roundNumber += 1;
    else this.roundNumber = 1;
    this.tiebreaker = tiebreaker;
    this.activeRoundPlayers.clear();
    participants.forEach(id => this.activeRoundPlayers.add(id));
    this.secondChanceCards.clear();
    this.pendingChoice = null;
    this.pendingSecondChanceCard = null;
    this.forcedDraws = [];
    this.turnOwnerId = null;
    this.drawPile = createFlipSevenDeck().map(card => ({
      ...card,
      id: `round-${this.roundNumber}-${card.id}`
    }));
    shuffleFlipSevenCards(this.drawPile, this.randomInt);
    this.discardPile = [];

    for (const player of this.players) {
      player.cards = [];
      player.status = this.activeRoundPlayers.has(player.id) ? 'active' : 'stayed';
      player.secondChance = false;
      player.roundScore = 0;
      player.scoreBanked = !this.activeRoundPlayers.has(player.id);
      player.completedFlipSeven = false;
      player.tiebreakerEliminated = tiebreaker && !this.activeRoundPlayers.has(player.id);
    }
    this.initialDealQueue = this.turnOrder.filter(id => this.activeRoundPlayers.has(id));
    this.phase = 'dealing';
    this.recordEvent('round-started', undefined, undefined, undefined, undefined,
      tiebreaker ? 'A tiebreaker round begins.' : `Round ${this.roundNumber} begins.`);
    this.settleResolution();
  }

  private settleResolution(): void {
    while (!this.pendingChoice && !this.winner && this.phase !== 'round-summary') {
      if (this.forcedDraws.length > 0) {
        const forced = this.forcedDraws[this.forcedDraws.length - 1];
        const target = this.playerById.get(forced.playerId);
        if (!target || target.status !== 'active' || forced.remaining <= 0) {
          this.forcedDraws.pop();
          continue;
        }

        forced.remaining -= 1;
        const card = this.drawCard();
        if (!card) {
          this.markStayed(forced.playerId, `${target.name} had no cards left and banked their score.`);
          this.forcedDraws.pop();
          continue;
        }
        this.resolveDrawnCard(forced.playerId, card);
        continue;
      }

      if (this.initialDealQueue.length > 0) {
        const playerId = this.initialDealQueue.shift()!;
        const player = this.playerById.get(playerId);
        if (!player || player.status !== 'active') continue;
        const card = this.drawCard();
        if (!card) {
          this.markStayed(playerId, `${player.name} had no cards left during the deal.`);
          continue;
        }
        this.resolveDrawnCard(playerId, card);
        continue;
      }
      break;
    }

    if (this.winner || this.phase === 'match-over' || this.phase === 'round-summary') return;
    if (this.pendingChoice) {
      this.phase = 'targeting';
      return;
    }
    if (this.forcedDraws.length > 0) {
      this.phase = 'flip-three';
      return;
    }
    if (this.initialDealQueue.length > 0) {
      this.phase = 'dealing';
      return;
    }
    if (this.noActivePlayersRemain()) {
      this.finishRound('all-players-finished');
      return;
    }
    if (!this.turnOwnerId || this.playerById.get(this.turnOwnerId)?.status !== 'active') {
      this.turnOwnerId = this.findNextActive(this.turnOwnerId);
    }
    this.phase = 'playing';
  }

  private resolveDrawnCard(playerId: string, card: FlipSevenCard): void {
    const player = this.playerById.get(playerId);
    if (!player || player.status !== 'active') {
      this.discardPile.push(card);
      return;
    }

    this.recordEvent('card-drawn', playerId, undefined, card, undefined,
      `${player.name} drew ${this.describeCard(card)}.`);

    if (card.kind === 'number') {
      const duplicate = player.cards.some(existing => existing.kind === 'number' && existing.value === card.value);
      if (duplicate) {
        if (player.secondChance) {
          player.secondChance = false;
          const heldShield = this.secondChanceCards.get(playerId);
          if (heldShield) this.discardPile.push(heldShield);
          this.secondChanceCards.delete(playerId);
          this.discardPile.push(card);
          this.recordEvent('duplicate-saved', playerId, undefined, card, undefined,
            `${player.name}'s Second Chance shield stopped a duplicate ${card.value}.`);
        } else {
          player.cards.push(card);
          player.status = 'busted';
          this.recordEvent('bust', playerId, undefined, card, undefined,
            `${player.name} busted on a second ${card.value}; their round score is zero.`);
        }
      } else {
        player.cards.push(card);
        if (player.cards.filter(existing => existing.kind === 'number').length === 7) {
          player.completedFlipSeven = true;
          player.status = 'stayed';
          this.recordEvent('flip-seven', playerId, undefined, card, 15,
            `${player.name} completed Flip Seven and ended the round with a 15-point bonus!`);
          this.finishRound('flip-seven');
          return;
        }
      }
      this.endRoundIfNoPlayersRemain();
      return;
    }

    if (card.kind === 'modifier') {
      player.cards.push(card);
      this.recordEvent('modifier', playerId, undefined, card, MODIFIER_VALUES[card.modifier],
        card.modifier === 'multiplier2' ? `${player.name} activated the ×2 multiplier.` :
          `${player.name} collected a +${MODIFIER_VALUES[card.modifier]} modifier.`);
      return;
    }

    if (card.action === 'secondChance') {
      if (!player.secondChance) {
        player.secondChance = true;
        this.secondChanceCards.set(playerId, card);
        this.recordEvent('second-chance-held', playerId, undefined, card, undefined,
          `${player.name} gained a Second Chance shield.`);
        return;
      }

      const eligible = this.getActivePlayers()
        .filter(candidate => !candidate.secondChance)
        .map(candidate => candidate.id);
      if (eligible.length === 0) {
        this.discardPile.push(card);
        this.recordEvent('second-chance-held', playerId, undefined, card, undefined,
          'No active player could accept the extra Second Chance; it was discarded.');
        return;
      }
      this.requestChoice('second-chance', playerId, eligible);
      this.pendingSecondChanceCard = card;
      return;
    }

    this.discardPile.push(card);
    const kind: FlipSevenChoiceKind = card.action === 'freeze' ? 'freeze' : 'flip-three';
    const eligible = this.getActivePlayers().map(candidate => candidate.id);
    if (eligible.length === 0) {
      this.endRoundIfNoPlayersRemain();
      return;
    }
    this.requestChoice(kind, playerId, eligible);
  }

  private requestChoice(kind: FlipSevenChoiceKind, sourcePlayerId: string, eligibleTargetIds: string[]): void {
    this.pendingChoice = {
      kind,
      sourcePlayerId,
      promptPlayerId: sourcePlayerId,
      eligibleTargetIds: [...eligibleTargetIds]
    };
    this.recordEvent('target-required', sourcePlayerId, undefined, undefined, undefined,
      kind === 'second-chance' ? 'Choose an active player to receive the extra shield.' :
        `Choose an active player for ${kind === 'freeze' ? 'Freeze' : 'Flip Three'}.`);
  }

  private freezePlayer(targetId: string, sourceId: string): void {
    const target = this.playerById.get(targetId);
    if (!target || target.status !== 'active') return;
    target.status = 'frozen';
    this.bankPlayerScore(target);
    this.recordEvent('freeze', sourceId, targetId, undefined, target.roundScore,
      `${target.name} was frozen and banked ${target.roundScore} points.`);
    this.endRoundIfNoPlayersRemain();
  }

  private markStayed(playerId: string, message: string): void {
    const player = this.playerById.get(playerId);
    if (!player || player.status !== 'active') return;
    player.status = 'stayed';
    this.recordEvent('stay', playerId, undefined, undefined, undefined, message);
  }

  private endRoundIfNoPlayersRemain(): void {
    if (this.noActivePlayersRemain()) this.finishRound('all-players-finished');
  }

  private noActivePlayersRemain(): boolean {
    return this.players.every(player =>
      !this.activeRoundPlayers.has(player.id) || player.status !== 'active'
    );
  }

  private finishRound(reason: FlipSevenRoundSummary['reason']): void {
    if (this.phase === 'round-summary' || this.phase === 'match-over') return;
    this.phase = 'round-summary';

    for (const player of this.players) {
      if (!this.activeRoundPlayers.has(player.id)) continue;
      if (!player.scoreBanked) this.bankPlayerScore(player);
      if (player.status === 'active') player.status = 'stayed';
    }

    const scores = Object.fromEntries(this.players.map(player => [player.id, player.roundScore]));
    const statuses = Object.fromEntries(this.players.map(player => [player.id, player.status]));
    this.lastRoundSummary = {
      roundNumber: this.roundNumber,
      reason,
      tiebreaker: this.tiebreaker,
      scores,
      statuses
    };
    this.recordEvent('round-ended', undefined, undefined, undefined, undefined,
      reason === 'flip-seven' ? 'Flip Seven ended the round.' : 'All active players finished; round scores were banked.');
    this.turnOwnerId = null;

    if (this.tiebreaker) {
      const maxScore = Math.max(...[...this.activeRoundPlayers].map(id => this.playerById.get(id)!.score));
      const leaders = [...this.activeRoundPlayers].filter(id => this.playerById.get(id)!.score === maxScore);
      if (leaders.length === 1) {
        this.declareWinner(leaders[0], 'Tiebreaker round winner.');
        return;
      }
      this.nextRound = { tiebreaker: true, participants: leaders };
      return;
    }

    const qualifying = this.players.filter(player => player.score >= MATCH_TARGET);
    if (qualifying.length > 0) {
      const highScore = Math.max(...qualifying.map(player => player.score));
      const leaders = qualifying.filter(player => player.score === highScore).map(player => player.id);
      if (leaders.length === 1) {
        this.declareWinner(leaders[0], `${this.playerName(leaders[0])} reached ${MATCH_TARGET} points.`);
      } else {
        this.nextRound = { tiebreaker: true, participants: leaders };
      }
      return;
    }

    this.nextRound = { tiebreaker: false, participants: [...this.turnOrder] };
  }

  private bankPlayerScore(player: FlipSevenPlayerState): void {
    if (player.scoreBanked) return;
    const numbers = player.cards
      .filter((card): card is Extract<FlipSevenCard, { kind: 'number' }> => card.kind === 'number')
      .map(card => card.value);
    const uniqueNumberTotal = [...new Set(numbers)].reduce((sum, value) => sum + value, 0);
    const flatModifiers = player.cards
      .filter((card): card is Extract<FlipSevenCard, { kind: 'modifier' }> => card.kind === 'modifier')
      .reduce((sum, card) => sum + MODIFIER_VALUES[card.modifier], 0);
    const multiplier = player.cards.some(card => card.kind === 'modifier' && card.modifier === 'multiplier2') ? 2 : 1;
    const flipSevenBonus = player.completedFlipSeven ? 15 : 0;
    player.roundScore = player.status === 'busted'
      ? 0
      : uniqueNumberTotal * multiplier + flatModifiers + flipSevenBonus;
    player.score += player.roundScore;
    player.scoreBanked = true;
  }

  private declareWinner(playerId: string, reason: string): void {
    this.winner = playerId;
    this.winnerReason = reason;
    this.phase = 'match-over';
    this.turnOwnerId = null;
    this.pendingChoice = null;
    this.forcedDraws = [];
    this.recordEvent('match-won', playerId, undefined, undefined, undefined,
      `${this.playerName(playerId)} wins Flip Seven!`);
  }

  private drawCard(): FlipSevenCard | null {
    if (this.drawPile.length === 0) {
      refillFlipSevenDrawPile(this.drawPile, this.discardPile, this.randomInt);
    }
    return this.drawPile.pop() || null;
  }

  private getActivePlayers(): FlipSevenPlayerState[] {
    return this.players.filter(player =>
      this.activeRoundPlayers.has(player.id) && player.status === 'active'
    );
  }

  private findNextActive(afterPlayerId: string | null): string | null {
    const startIndex = afterPlayerId ? this.turnOrder.indexOf(afterPlayerId) : -1;
    for (let step = 1; step <= this.turnOrder.length; step++) {
      const id = this.turnOrder[(startIndex + step + this.turnOrder.length) % this.turnOrder.length];
      const player = this.playerById.get(id);
      if (this.activeRoundPlayers.has(id) && player?.status === 'active') return id;
    }
    return null;
  }

  private playerName(playerId: string): string {
    return this.playerById.get(playerId)?.name || 'A player';
  }

  private describeCard(card: FlipSevenCard): string {
    if (card.kind === 'number') return `number ${card.value}`;
    if (card.kind === 'modifier') {
      return card.modifier === 'multiplier2' ? 'the ×2 multiplier' : `+${MODIFIER_VALUES[card.modifier]}`;
    }
    return card.action === 'flipThree' ? 'Flip Three' :
      card.action === 'secondChance' ? 'Second Chance' : 'Freeze';
  }

  private recordEvent(
    type: FlipSevenGameEvent['type'],
    playerId: string | undefined,
    targetId: string | undefined,
    card: FlipSevenCard | undefined,
    amount: number | undefined,
    message: string
  ): void {
    this.events.push({
      id: ++this.eventSequence,
      type,
      playerId,
      targetId,
      card: card ? { ...card } : undefined,
      amount,
      message
    });
    if (this.events.length > EVENT_LIMIT) this.events.splice(0, this.events.length - EVENT_LIMIT);
  }
}
