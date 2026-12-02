import assert from 'node:assert/strict';
import {
  LOSERS_GAMBLE_CARDS,
  LOSERS_GAMBLE_HOUSE_ID,
  ServerLosersGambleGame,
  resolveFinalHouseRound,
  scoreLosersGambleGuess,
  shuffleLosersGambleCards
} from '../server/games/losersGamble';
import { LosersGambleCardId, Player } from '../src/types/game';

function makePlayer(id: string, isBot = false): Player {
  return {
    id,
    name: id.toUpperCase(),
    avatar: 'dog',
    isHost: id === 'p1',
    isReady: true,
    isConnected: true,
    isBot,
    score: 0,
    joinedAt: 0
  };
}

let now = 100_000;
const game = new ServerLosersGambleGame(
  [makePlayer('p1'), makePlayer('p2')],
  { randomInt: () => 0, now: () => now }
);
const fixedLineup: LosersGambleCardId[] = ['gem', 'cat', 'bomb', 'jester', 'crown'];

assert.deepEqual([...LOSERS_GAMBLE_CARDS].sort(), ['bomb', 'cat', 'crown', 'gem', 'jester']);
assert.deepEqual(
  shuffleLosersGambleCards([...LOSERS_GAMBLE_CARDS], () => 0),
  fixedLineup
);
assert.throws(() => shuffleLosersGambleCards([...LOSERS_GAMBLE_CARDS], () => Number.NaN));

assert.deepEqual(scoreLosersGambleGuess(fixedLineup, fixedLineup), {
  correctCount: 5,
  comboBonus: 20,
  points: 70
});
assert.deepEqual(scoreLosersGambleGuess([...fixedLineup.slice(0, 4), fixedLineup[0]], fixedLineup), {
  correctCount: 4,
  comboBonus: 0,
  points: 40
});
assert.deepEqual(scoreLosersGambleGuess([null, null, null, null, null], fixedLineup), {
  correctCount: 0,
  comboBonus: 0,
  points: 0
});

for (let seed = 0; seed < 80; seed++) {
  const guesses = Array.from({ length: 4 }, (_, playerIndex) => {
    const lineup = shuffleLosersGambleCards([...LOSERS_GAMBLE_CARDS], max => (seed + playerIndex) % max);
    return {
      playerId: `p${playerIndex}`,
      name: `Player ${playerIndex}`,
      score: seed * (playerIndex + 1),
      guesses: lineup
    };
  });
  const houseGuess = shuffleLosersGambleCards([...LOSERS_GAMBLE_CARDS], max => (seed + 2) % max);
  const resolution = resolveFinalHouseRound(guesses, seed * 3, houseGuess);
  assert.equal(new Set(resolution.lineup).size, LOSERS_GAMBLE_CARDS.length);
  assert.ok(resolution.finalHouseScore > resolution.highestHumanScore);
  assert.equal(
    resolution.adjustment,
    Math.max(0, resolution.highestHumanScore + 1 - resolution.houseBaseScore)
  );
}

assert.throws(() => new ServerLosersGambleGame([makePlayer('p1'), makePlayer('bot', true)]));
assert.throws(() => new ServerLosersGambleGame([]));
const soloGame = new ServerLosersGambleGame([makePlayer('solo')], { randomInt: () => 0, now: () => now });
assert.equal(soloGame.getState().players.length, 2);
assert.equal(soloGame.getState().players.find(player => player.isHouse)?.id, LOSERS_GAMBLE_HOUSE_ID);

assert.deepEqual(game.getStateForPlayer('p1').slots, fixedLineup.map((_, index) => ({ index, card: null })));
assert.equal(game.getStateForPlayer('p1').players.length, 3);
assert.ok(game.submitGuess('p1', ['gem', 'gem', 'bomb', 'jester', 'crown']).success === false);
assert.equal(game.getStateForPlayer('p1').players.find(player => player.id === 'p1')?.isLocked, false);
assert.equal(game.submitGuess('not-a-player', fixedLineup).success, false);

assert.equal(game.setPlayerConnected('p2', false), true);
assert.equal(game.submitGuess('p2', fixedLineup).success, false);
assert.equal(game.setPlayerConnected('p2', true), true);
assert.equal(game.submitGuess('p1', fixedLineup).success, true);
const hostView = game.getStateForPlayer('p1');
const guestView = game.getStateForPlayer('p2');
assert.deepEqual(hostView.myGuesses, fixedLineup);
assert.deepEqual(guestView.myGuesses, [null, null, null, null, null]);
assert.equal('guesses' in (guestView.players.find(player => player.id === 'p1') || {}), false);
assert.ok(hostView.slots.every(slot => slot.card === null));
assert.equal(game.submitGuess('p1', fixedLineup).success, false);
assert.equal(game.submitGuess('p2', [...fixedLineup].reverse()).success, true);
assert.equal(game.getState().phase, 'reveal-pending');
assert.ok(game.getStateForPlayer('p2').slots.every(slot => slot.card === null));

const advance = (milliseconds: number) => {
  now += milliseconds;
  assert.equal(game.resolvePhaseTimeout(), true);
};

advance(1_500);
assert.equal(game.getState().phase, 'round-summary');
assert.equal(game.getStateForPlayer('p1').roundHistory.length, 1);
assert.deepEqual(game.getStateForPlayer('p1').slots.map(slot => slot.card), fixedLineup);
assert.ok(game.getStateForPlayer('p2').currentResults?.some(result => result.playerId === 'p1' && result.points === 70));

advance(4_500);
assert.equal(game.getState().phase, 'guessing');
assert.equal(game.getState().roundNumber, 2);
game.submitGuess('p1', fixedLineup);
game.submitGuess('p2', fixedLineup);
advance(1_500);
assert.equal(game.getState().phase, 'round-summary');
advance(4_500);
assert.equal(game.getState().roundNumber, 3);
game.submitGuess('p1', fixedLineup);
game.submitGuess('p2', [...fixedLineup].reverse());
advance(1_500);
assert.equal(game.getState().phase, 'final-reveal');
assert.equal(game.getWinner(), null);
assert.equal(game.getStateForPlayer('p1').finalReceipt, null);
assert.ok(game.getStateForPlayer('p1').currentResults?.find(result => result.isHouse)?.adjustmentPoints !== undefined);
advance(7_500);
assert.equal(game.getState().phase, 'match-over');
assert.equal(game.getWinner(), 'house');
const settledState = game.getStateForPlayer('p1');
assert.equal(settledState.finalReceipt?.roundHistory.length, 3);
assert.ok(settledState.finalReceipt?.scoreDifferences.every(entry => entry.difference > 0));
assert.equal(settledState.players.find(player => player.isHouse)?.score, settledState.finalReceipt?.houseFinalScore);

now += 40_000;
assert.equal(game.resolvePhaseTimeout(), false);

let timeoutNow = 500;
const timeoutGame = new ServerLosersGambleGame([makePlayer('timeout')], {
  randomInt: () => 0,
  now: () => timeoutNow
});
assert.equal(timeoutGame.setPlayerConnected('timeout', false), true);
timeoutNow += 31_000;
assert.equal(timeoutGame.resolvePhaseTimeout(), true);
assert.equal(timeoutGame.getState().phase, 'reveal-pending');
assert.equal(timeoutGame.getStateForPlayer('timeout').myGuesses.every(card => card === null), true);
assert.equal(timeoutGame.getStateForPlayer('timeout').players.find(player => player.id === 'timeout')?.isLocked, true);

console.log('✓ Loser’s Gamble scoring, private projections, timeout, round progression and guaranteed House settlement passed');
