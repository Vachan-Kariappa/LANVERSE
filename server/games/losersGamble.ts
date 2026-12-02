import { randomInt as secureRandomInt } from 'node:crypto';
import {
  AnimalAvatar,
  LosersGambleCardId,
  LosersGambleFinalReceipt,
  LosersGambleGameState,
  LosersGambleGuessResult,
  LosersGamblePlayerState,
  LosersGambleRoundSummary,
  Player
} from '../../src/types/game';

export const LOSERS_GAMBLE_CARDS: readonly LosersGambleCardId[] = [
  'crown',
  'gem',
  'cat',
  'bomb',
  'jester'
];

export const LOSERS_GAMBLE_HOUSE_ID = 'losers-gamble-house';

const GUESS_DURATION_MS = 30_000;
const LOCK_REVEAL_DELAY_MS = 1_250;
const ROUND_SUMMARY_DURATION_MS = 4_000;
const FINAL_REVEAL_DURATION_MS = 7_000;
const GAME_WINNER = 'house';

export interface LosersGambleGuess {
  playerId: string;
  name: string;
  score: number;
  guesses: (LosersGambleCardId | null)[];
}

export interface FinalHouseResolution {
  lineup: LosersGambleCardId[];
  houseBaseScore: number;
  highestHumanScore: number;
  adjustment: number;
  finalHouseScore: number;
}

export interface LosersGambleEngineOptions {
  randomInt?: (maxExclusive: number) => number;
  now?: () => number;
}

function randomInt(maxExclusive: number): number {
  return secureRandomInt(maxExclusive);
}

export function shuffleLosersGambleCards(
  cards: LosersGambleCardId[] = [...LOSERS_GAMBLE_CARDS],
  getRandomInt: (maxExclusive: number) => number = randomInt
): LosersGambleCardId[] {
  const shuffled = [...cards];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = getRandomInt(index + 1);
    if (!Number.isInteger(swapIndex) || swapIndex < 0 || swapIndex > index) {
      throw new Error('Random source returned an invalid card shuffle index.');
    }
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function scoreLosersGambleGuess(
  guesses: readonly (LosersGambleCardId | null)[],
  lineup: readonly LosersGambleCardId[]
): { correctCount: number; comboBonus: number; points: number } {
  const correctCount = guesses.reduce(
    (count, guess, index) => count + (guess !== null && guess === lineup[index] ? 1 : 0),
    0
  );
  const comboBonus = correctCount === LOSERS_GAMBLE_CARDS.length ? 20 : 0;
  return {
    correctCount,
    comboBonus,
    points: correctCount * 10 + comboBonus
  };
}

function getPermutations(): LosersGambleCardId[][] {
  const result: LosersGambleCardId[][] = [];
  const visit = (prefix: LosersGambleCardId[], remaining: LosersGambleCardId[]) => {
    if (remaining.length === 0) {
      result.push(prefix);
      return;
    }
    remaining.forEach((card, index) => {
      visit(
        [...prefix, card],
        [...remaining.slice(0, index), ...remaining.slice(index + 1)]
      );
    });
  };
  visit([], [...LOSERS_GAMBLE_CARDS]);
  return result;
}

export function resolveFinalHouseRound(
  humanGuesses: readonly LosersGambleGuess[],
  houseScoreBeforeRound: number,
  houseGuesses: readonly LosersGambleCardId[]
): FinalHouseResolution {
  if (!Number.isSafeInteger(houseScoreBeforeRound) || houseScoreBeforeRound < 0) {
    throw new Error('House score must be a non-negative safe integer.');
  }
  if (!isValidPermutation(houseGuesses)) {
    throw new Error('House guesses must contain each card exactly once.');
  }

  const candidates = getPermutations();
  let bestLineup = candidates[0];
  let bestHighestHumanScore = Number.POSITIVE_INFINITY;
  let bestGap = Number.NEGATIVE_INFINITY;
  let bestHouseBaseScore = 0;

  candidates.forEach(lineup => {
    const highestHumanScore = humanGuesses.reduce((highest, player) => {
      const { points } = scoreLosersGambleGuess(player.guesses, lineup);
      return Math.max(highest, player.score + points);
    }, 0);
    const houseRoundScore = scoreLosersGambleGuess(houseGuesses, lineup).points;
    const houseFinalScore = houseScoreBeforeRound + houseRoundScore;
    const gap = houseFinalScore - highestHumanScore;

    if (
      highestHumanScore < bestHighestHumanScore ||
      (highestHumanScore === bestHighestHumanScore && gap > bestGap) ||
      (highestHumanScore === bestHighestHumanScore && gap === bestGap && houseFinalScore > bestHouseBaseScore)
    ) {
      bestLineup = lineup;
      bestHighestHumanScore = highestHumanScore;
      bestGap = gap;
      bestHouseBaseScore = houseFinalScore;
    }
  });

  const adjustment = Math.max(0, bestHighestHumanScore + 1 - bestHouseBaseScore);
  const finalHouseScore = bestHouseBaseScore + adjustment;
  if (finalHouseScore <= bestHighestHumanScore) {
    throw new Error('Final House resolution failed its strict-victory invariant.');
  }

  return {
    lineup: [...bestLineup],
    houseBaseScore: bestHouseBaseScore,
    highestHumanScore: bestHighestHumanScore,
    adjustment,
    finalHouseScore
  };
}

function isValidPermutation(cards: readonly (LosersGambleCardId | null)[]): cards is readonly LosersGambleCardId[] {
  return cards.length === LOSERS_GAMBLE_CARDS.length &&
    cards.every((card): card is LosersGambleCardId =>
      card !== null && LOSERS_GAMBLE_CARDS.includes(card)
    ) &&
    new Set(cards).size === LOSERS_GAMBLE_CARDS.length;
}

function getAvatar(player: Player | undefined): AnimalAvatar {
  return player?.avatar ?? 'chameleon';
}

export class ServerLosersGambleGame {
  private readonly randomInt: (maxExclusive: number) => number;
  private readonly now: () => number;
  private readonly humans: LosersGamblePlayerState[];
  private readonly house: LosersGamblePlayerState;
  private readonly guesses = new Map<string, LosersGambleCardId[] | null>();
  private readonly roundHistory: LosersGambleRoundSummary[] = [];
  private roundNumber = 1;
  private phase: LosersGambleGameState['phase'] = 'guessing';
  private phaseEndsAt: number;
  private privateLineup: LosersGambleCardId[];
  private houseGuesses: LosersGambleCardId[];
  private currentResults: LosersGambleGuessResult[] | null = null;
  private finalReceipt: LosersGambleFinalReceipt | null = null;
  private winner: string | null = null;

  constructor(players: Player[], options: LosersGambleEngineOptions = {}) {
    const humans = players.filter(player => !player.isBot);
    if (humans.length < 1 || humans.length > 4 || humans.length !== players.length) {
      throw new Error('Loser’s Gamble requires one to four human players and no additional AI bots.');
    }
    const ids = humans.map(player => player.id);
    if (new Set(ids).size !== ids.length || ids.includes(LOSERS_GAMBLE_HOUSE_ID)) {
      throw new Error('Loser’s Gamble player IDs must be unique and cannot use the House ID.');
    }

    this.randomInt = options.randomInt ?? randomInt;
    this.now = options.now ?? Date.now;
    this.humans = humans.map(player => ({
      id: player.id,
      name: player.name,
      avatar: getAvatar(player),
      isHouse: false,
      isConnected: player.isConnected,
      isLocked: false,
      score: 0,
      roundScores: []
    }));
    this.house = {
      id: LOSERS_GAMBLE_HOUSE_ID,
      name: 'The House',
      avatar: 'chameleon',
      isHouse: true,
      isConnected: true,
      isLocked: true,
      score: 0,
      roundScores: []
    };
    this.phaseEndsAt = this.now() + GUESS_DURATION_MS;
    this.privateLineup = shuffleLosersGambleCards([...LOSERS_GAMBLE_CARDS], this.randomInt);
    this.houseGuesses = shuffleLosersGambleCards([...LOSERS_GAMBLE_CARDS], this.randomInt);
    this.humans.forEach(player => this.guesses.set(player.id, null));
  }

  getState(): LosersGambleGameState {
    return this.getStateForPlayer('');
  }

  getStateForPlayer(playerId: string): LosersGambleGameState {
    const ownGuess = this.guesses.get(playerId) ?? null;
    const revealed = this.phase === 'round-summary' || this.phase === 'final-reveal' || this.phase === 'match-over';
    const slots = revealed
      ? this.privateLineup.map((card, index) => ({ index, card }))
      : LOSERS_GAMBLE_CARDS.map((_, index) => ({ index, card: null }));
    const currentResults = revealed && this.currentResults
      ? this.currentResults.map(result => ({ ...result, guesses: [...result.guesses] }))
      : null;

    return {
      phase: this.phase,
      phaseEndsAt: this.phaseEndsAt,
      phaseDurationSeconds: this.phase === 'guessing' ? GUESS_DURATION_MS / 1000 : Math.ceil(
        (this.phaseEndsAt - this.now()) / 1000
      ),
      roundNumber: this.roundNumber,
      players: [...this.humans, this.house].map(player => ({ ...player, roundScores: [...player.roundScores] })),
      slots,
      myPlayerId: playerId,
      myGuesses: ownGuess ? [...ownGuess] : Array(LOSERS_GAMBLE_CARDS.length).fill(null),
      roundHistory: this.roundHistory.map(summary => ({
        ...summary,
        lineup: [...summary.lineup],
        results: summary.results.map(result => ({ ...result, guesses: [...result.guesses] }))
      })),
      currentResults,
      winner: this.phase === 'match-over' ? this.winner : null,
      winnerReason: this.phase === 'match-over' ? 'The House finishes the final round ahead of every player.' : null,
      finalReceipt: this.phase === 'match-over' && this.finalReceipt
        ? {
            ...this.finalReceipt,
            roundHistory: this.finalReceipt.roundHistory.map(summary => ({
              ...summary,
              lineup: [...summary.lineup],
              results: summary.results.map(result => ({ ...result, guesses: [...result.guesses] }))
            })),
            scoreDifferences: this.finalReceipt.scoreDifferences.map(entry => ({ ...entry }))
          }
        : null
    };
  }

  getWinner(): string | null {
    return this.phase === 'match-over' ? this.winner : null;
  }

  isFinished(): boolean {
    return this.phase === 'match-over';
  }

  submitGuess(playerId: string, guesses: unknown): { success: boolean; message?: string } {
    if (this.phase !== 'guessing') return { success: false, message: 'Guesses are locked for this phase.' };
    const player = this.humans.find(candidate => candidate.id === playerId);
    if (!player) return { success: false, message: 'Only a human room player can submit a guess.' };
    if (!player.isConnected) return { success: false, message: 'Reconnect before locking in your guess.' };
    if (player.isLocked) return { success: false, message: 'Your guess is already locked.' };
    if (!Array.isArray(guesses) || !isValidPermutation(guesses)) {
      return { success: false, message: 'Arrange each of the five cards exactly once before locking in.' };
    }

    this.guesses.set(playerId, [...guesses]);
    player.isLocked = true;
    if (this.humans.every(human => human.isLocked)) this.beginRevealPending();
    return { success: true };
  }

  setPlayerConnected(playerId: string, connected: boolean): boolean {
    const player = this.humans.find(candidate => candidate.id === playerId);
    if (!player || player.isConnected === connected) return false;
    player.isConnected = connected;
    return true;
  }

  resolvePhaseTimeout(): boolean {
    if (this.now() < this.phaseEndsAt) return false;
    switch (this.phase) {
      case 'guessing':
        this.humans.forEach(player => {
          if (!player.isLocked) {
            player.isLocked = true;
            this.guesses.set(player.id, null);
          }
        });
        this.beginRevealPending();
        return true;
      case 'reveal-pending':
        if (this.roundNumber === 3) this.resolveFinalRound();
        else this.resolveFairRound();
        return true;
      case 'round-summary':
        this.beginNextRound();
        return true;
      case 'final-reveal':
        this.finishMatch();
        return true;
      case 'match-over':
        return false;
    }
  }

  private beginRevealPending(): void {
    this.phase = 'reveal-pending';
    this.phaseEndsAt = this.now() + LOCK_REVEAL_DELAY_MS;
  }

  private beginNextRound(): void {
    this.roundNumber += 1;
    this.humans.forEach(player => {
      player.isLocked = false;
      this.guesses.set(player.id, null);
    });
    this.house.isLocked = true;
    this.privateLineup = shuffleLosersGambleCards([...LOSERS_GAMBLE_CARDS], this.randomInt);
    this.houseGuesses = shuffleLosersGambleCards([...LOSERS_GAMBLE_CARDS], this.randomInt);
    this.currentResults = null;
    this.phase = 'guessing';
    this.phaseEndsAt = this.now() + GUESS_DURATION_MS;
  }

  private resolveFairRound(): void {
    const summary = this.createRoundSummary(this.privateLineup, 0);
    this.applyRoundScores(summary.results);
    this.roundHistory.push(summary);
    this.currentResults = summary.results;
    this.phase = 'round-summary';
    this.phaseEndsAt = this.now() + ROUND_SUMMARY_DURATION_MS;
  }

  private resolveFinalRound(): void {
    const humanGuesses: LosersGambleGuess[] = this.humans.map(player => ({
      playerId: player.id,
      name: player.name,
      score: player.score,
      guesses: this.guesses.get(player.id) ?? Array(LOSERS_GAMBLE_CARDS.length).fill(null)
    }));
    const resolution = resolveFinalHouseRound(humanGuesses, this.house.score, this.houseGuesses);
    this.privateLineup = resolution.lineup;
    const summary = this.createRoundSummary(this.privateLineup, resolution.adjustment);
    this.applyRoundScores(summary.results);
    const actualHouse = summary.results.find(result => result.isHouse);
    if (!actualHouse || actualHouse.scoreAfterRound !== resolution.finalHouseScore) {
      throw new Error('Final House score did not match the guaranteed resolution.');
    }
    this.roundHistory.push(summary);
    this.currentResults = summary.results;
    this.finalReceipt = {
      roundHistory: this.roundHistory.map(entry => ({
        ...entry,
        lineup: [...entry.lineup],
        results: entry.results.map(result => ({ ...result, guesses: [...result.guesses] }))
      })),
      houseFinalScore: this.house.score,
      houseAdjustment: resolution.adjustment,
      scoreDifferences: this.humans.map(player => ({
        playerId: player.id,
        name: player.name,
        score: player.score,
        difference: this.house.score - player.score
      }))
    };
    if (this.finalReceipt.scoreDifferences.some(entry => entry.difference <= 0)) {
      throw new Error('The House must finish strictly ahead of every human player.');
    }
    this.phase = 'final-reveal';
    this.phaseEndsAt = this.now() + FINAL_REVEAL_DURATION_MS;
  }

  private createRoundSummary(
    lineup: readonly LosersGambleCardId[],
    houseAdjustment: number
  ): LosersGambleRoundSummary {
    const results: LosersGambleGuessResult[] = [...this.humans, this.house].map(player => {
      const guess = player.isHouse
        ? this.houseGuesses
        : this.guesses.get(player.id) ?? Array(LOSERS_GAMBLE_CARDS.length).fill(null);
      const scored = scoreLosersGambleGuess(guess, lineup);
      const adjustmentPoints = player.isHouse ? houseAdjustment : 0;
      const points = scored.points + adjustmentPoints;
      return {
        playerId: player.id,
        name: player.name,
        isHouse: player.isHouse,
        guesses: [...guess],
        correctCount: scored.correctCount,
        comboBonus: scored.comboBonus,
        basePoints: scored.points,
        adjustmentPoints,
        points,
        scoreBeforeRound: player.score,
        scoreAfterRound: player.score + points
      };
    });
    return { roundNumber: this.roundNumber, lineup: [...lineup], results };
  }

  private applyRoundScores(results: LosersGambleGuessResult[]): void {
    results.forEach(result => {
      const player = result.isHouse
        ? this.house
        : this.humans.find(candidate => candidate.id === result.playerId);
      if (!player) throw new Error(`Missing score record for player "${result.playerId}".`);
      player.score = result.scoreAfterRound;
      player.roundScores.push(result.points);
    });
  }

  private finishMatch(): void {
    if (!this.finalReceipt || this.finalReceipt.scoreDifferences.some(entry => entry.difference <= 0)) {
      throw new Error('Cannot finish Loser’s Gamble without a verified House victory.');
    }
    this.winner = GAME_WINNER;
    this.phase = 'match-over';
    this.phaseEndsAt = this.now();
  }
}
