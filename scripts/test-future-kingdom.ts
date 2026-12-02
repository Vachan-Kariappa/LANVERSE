import assert from 'node:assert/strict';
import {
  FUTURE_KINGDOM_NORMAL_CHAMPIONS,
  FUTURE_KINGDOM_MATCHUP_MATRIX,
  FUTURE_KINGDOM_NEUTRAL_PAIRS
} from '../src/data/futureKingdom';
import { FutureKingdomChampion, Player } from '../src/types/game';
import { ServerFutureKingdomGame } from '../server/games/futureKingdom';

const dummyPlayers: Player[] = [
  { id: 'p1', name: 'Kingmaker', avatar: 'dog', isHost: true, isReady: true, isConnected: true, score: 0, joinedAt: 1 },
  { id: 'p2', name: 'Regent', avatar: 'parrot', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: 2 },
  { id: 'p3', name: 'Chancellor', avatar: 'hamster', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: 3 }
];

for (const champion of FUTURE_KINGDOM_NORMAL_CHAMPIONS) {
  let wins = 0;
  let losses = 0;
  let neutral = 0;
  for (const rival of FUTURE_KINGDOM_NORMAL_CHAMPIONS) {
    if (rival === champion) {
      assert.equal(FUTURE_KINGDOM_MATCHUP_MATRIX[champion][rival], 0);
      continue;
    }
    const value = FUTURE_KINGDOM_MATCHUP_MATRIX[champion][rival];
    assert.equal(value + FUTURE_KINGDOM_MATCHUP_MATRIX[rival][champion], 0, `${champion}/${rival} must be skew-symmetric`);
    if (value === 1) wins++;
    if (value === -1) losses++;
    if (value === 0) neutral++;
  }
  assert.equal(wins, 4);
  assert.equal(losses, 4);
  assert.equal(neutral, 1);
}

for (const [a, b] of FUTURE_KINGDOM_NEUTRAL_PAIRS) {
  assert.equal(FUTURE_KINGDOM_MATCHUP_MATRIX[a][b], 0);
  assert.equal(FUTURE_KINGDOM_MATCHUP_MATRIX[b][a], 0);
}

for (const champion of FUTURE_KINGDOM_NORMAL_CHAMPIONS) {
  assert.equal(FUTURE_KINGDOM_MATCHUP_MATRIX['mighty-eagle'][champion], 1);
  assert.equal(FUTURE_KINGDOM_MATCHUP_MATRIX[champion]['mighty-eagle'], -1);
}
assert.equal(FUTURE_KINGDOM_MATCHUP_MATRIX['mighty-eagle']['mighty-eagle'], 0);

const handA: FutureKingdomChampion[] = ['king', 'queen', 'minister', 'soldier', 'archer'];
const handB: FutureKingdomChampion[] = ['monk', 'farmer', 'beggar', 'jeweller', 'elephant'];

const game = new ServerFutureKingdomGame(dummyPlayers.slice(0, 3), {
  now: () => 1000,
  randomInt: max => 0,
  draftDurationSeconds: 20
});

assert.equal(game.getState().phase, 'drafting');
assert.equal(game.getState().players.length, 3);
assert.equal(game.getState().phaseEndsAt, 21000);

assert.equal(game.sealDecree('p1', handA, null).success, true);
assert.equal(game.sealDecree('p1', handA, null).success, false);
assert.equal(game.sealDecree('p2', handB, null).success, true);
assert.equal(game.sealDecree('p3', ['king', 'king', 'queen', 'soldier', 'farmer'], null).success, false);
assert.equal(game.sealDecree('p3', handA, null).success, true);

assert.equal(game.getState().phase, 'reveal');
const revealP1 = game.getStateForPlayer('p1');
assert.ok(revealP1.players.find(player => player.id === 'p1')?.hand.length === 5);
assert.ok(revealP1.players.find(player => player.id === 'p2')?.hand.length === 5);
assert.equal(revealP1.myPlayerId, 'p1');

assert.equal(game.resolvePhaseTimeout(), true);
const resolved = game.getState();
assert.ok(resolved.combatResults.length > 0);
assert.equal(resolved.phase, 'round-summary');
assert.ok(resolved.events.some(event => event.type === 'glory'));
assert.ok(resolved.events.some(event => event.type === 'damage' || event.type === 'heal'));

const round12 = new ServerFutureKingdomGame(dummyPlayers.slice(0, 2));
(round12 as any).roundNumber = 12;
assert.equal(round12.sealDecree('p1', handA, null).success, true);
assert.equal(round12.sealDecree('p2', handA, null).success, true);
round12.resolvePhaseTimeout();
const state12 = round12.getState();
assert.ok(state12.phase !== 'drafting');
assert.ok(state12.players.every(player => player.hearts <= 3));

const privateGame = new ServerFutureKingdomGame(dummyPlayers.slice(0, 2));
privateGame.sealDecree('p1', handA, null);
const draftingP1 = privateGame.getStateForPlayer('p1');
const draftingP2 = privateGame.getStateForPlayer('p2');
assert.deepEqual(draftingP1.players.find(player => player.id === 'p1')?.selected, handA);
assert.deepEqual(draftingP1.players.find(player => player.id === 'p2')?.selected, []);
assert.deepEqual(draftingP2.players.find(player => player.id === 'p1')?.selected, []);

console.log('✓ Future Kingdom matrix invariants passed');
console.log('✓ Future Kingdom draft/reveal/combat/private-state passed');
