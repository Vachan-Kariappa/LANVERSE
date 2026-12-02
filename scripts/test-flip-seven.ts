import assert from 'node:assert/strict';
import {
  createFlipSevenDeck,
  refillFlipSevenDrawPile,
  ServerFlipSevenGame,
  shuffleFlipSevenCards
} from '../server/games/flipSeven';
import { AnimalAvatar, FlipSevenCard, Player } from '../src/types/game';

function players(count = 2): Player[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `p${index + 1}`,
    name: `Player ${index + 1}`,
    avatar: (['dog', 'parrot', 'hamster', 'goldfish', 'chameleon'] as AnimalAvatar[])[index % 5],
    isHost: index === 0,
    isReady: true,
    isConnected: true,
    score: 0,
    joinedAt: index
  }));
}

function numberId(value: number, copy = 1): string {
  return `number-${value}-${copy}`;
}

function modifierId(modifier: string): string {
  return `modifier-${modifier}`;
}

function actionId(action: string, copy = 1): string {
  return `action-${action}-${copy}`;
}

function shufflePlan(drawOrder: string[]): number[] {
  const source = createFlipSevenDeck();
  const drawn = new Set(drawOrder);
  assert.equal(drawn.size, drawOrder.length, 'Test draw order must not use a physical card twice.');
  const canonicalIds = new Set(source.map(card => card.id));
  assert.ok(drawOrder.every(id => canonicalIds.has(id)), 'Test sequence must use cards from the real deck.');
  const desired = [
    ...source.filter(card => !drawn.has(card.id)),
    ...[...drawOrder].reverse().map(id => source.find(card => card.id === id)!)
  ];
  const working = [...source];
  const swaps: number[] = [];

  for (let index = working.length - 1; index > 0; index--) {
    const targetId = desired[index].id;
    const swapIndex = working.findIndex((card, candidate) => candidate <= index && card.id === targetId);
    assert.notEqual(swapIndex, -1, `Could not produce card order for ${targetId}.`);
    swaps.push(swapIndex);
    [working[index], working[swapIndex]] = [working[swapIndex], working[index]];
  }
  assert.deepEqual(working.map(card => card.id), desired.map(card => card.id));
  return swaps;
}

function scriptedRandom(plans: number[][]): (maxExclusive: number) => number {
  const planQueue = plans.map(plan => [...plan]);
  let activePlan: number[] = [];
  return maxExclusive => {
    if (maxExclusive === 94) activePlan = planQueue.shift() || [];
    return activePlan.shift() ?? maxExclusive - 1;
  };
}

function makeEngine(drawOrder: string[], count = 2, extraPlans: string[][] = []): ServerFlipSevenGame {
  return new ServerFlipSevenGame(players(count), {
    randomInt: scriptedRandom([drawOrder, ...extraPlans].map(shufflePlan))
  });
}

function playerState(game: ServerFlipSevenGame, id: string) {
  return game.getState().players.find(player => player.id === id)!;
}

function successful(result: { success: boolean; message?: string }): void {
  assert.equal(result.success, true, result.message);
}

function scoreRound(game: ServerFlipSevenGame, finishWithPlayer = 'p2'): void {
  successful(game.stay(finishWithPlayer));
  assert.equal(game.getState().phase, 'round-summary');
}

console.log('Testing Flip Seven deck and engine...');

const deck = createFlipSevenDeck();
assert.equal(deck.length, 94, 'Complete deck must contain 94 cards.');
assert.equal(new Set(deck.map(card => card.id)).size, 94, 'Every physical card must have a unique ID.');
const numberCards = deck.filter((card): card is Extract<FlipSevenCard, { kind: 'number' }> => card.kind === 'number');
assert.equal(numberCards.length, 79);
for (let value = 0; value <= 12; value++) {
  assert.equal(numberCards.filter(card => card.value === value).length, value === 0 ? 1 : value);
}
assert.equal(deck.filter(card => card.kind === 'modifier').length, 6);
assert.equal(deck.filter(card => card.kind === 'action').length, 9);

const shuffledDeck = [...deck];
shuffleFlipSevenCards(shuffledDeck, () => 0);
assert.notDeepEqual(shuffledDeck.map(card => card.id), deck.map(card => card.id));
const reshuffleDiscard = [deck[0], deck[1], deck[2]];
const reshuffledDraw: FlipSevenCard[] = [];
assert.equal(refillFlipSevenDrawPile(reshuffledDraw, reshuffleDiscard, max => max - 1), true);
assert.equal(reshuffleDiscard.length, 0);
assert.deepEqual(new Set(reshuffledDraw.map(card => card.id)), new Set(deck.slice(0, 3).map(card => card.id)));
assert.equal(refillFlipSevenDrawPile(reshuffledDraw, [deck[3]], max => max - 1), false);

const initial = makeEngine([numberId(5), numberId(9)]);
assert.equal(initial.getState().phase, 'playing');
assert.equal(initial.getState().currentTurnPlayerId, 'p1');
assert.equal(playerState(initial, 'p1').cards[0].kind, 'number');
assert.equal((playerState(initial, 'p1').cards[0] as Extract<FlipSevenCard, { kind: 'number' }>).value, 5);
assert.equal(initial.getState().drawPileCount, 92);
assert.equal('drawPile' in initial.getState(), false, 'The public state must not expose future draw order.');
assert.equal(JSON.stringify(initial.getState()).includes('round-1-number-12-12'), false);
const beforeInvalid = initial.getState().drawPileCount;
assert.equal(initial.hit('p2').success, false, 'Out-of-turn hit must be rejected.');
assert.equal(initial.getState().drawPileCount, beforeInvalid);

const eightPlayerDeal = makeEngine([
  numberId(0), numberId(1), numberId(2), numberId(3),
  numberId(4), numberId(5), numberId(6), numberId(7)
], 8);
assert.equal(eightPlayerDeal.getState().players.length, 8);
assert.equal(eightPlayerDeal.getState().currentTurnPlayerId, 'p1');
assert.equal(eightPlayerDeal.getState().drawPileCount, 86);

const initialAction = makeEngine([
  actionId('freeze'), numberId(1), numberId(2), numberId(3),
  numberId(4), numberId(5), numberId(6), numberId(7)
], 8);
assert.equal(initialAction.getState().phase, 'targeting', 'Initial action cards must pause the deal for validated targeting.');
assert.equal(initialAction.getState().pendingChoice?.kind, 'freeze');
successful(initialAction.selectTarget('p1', 'p2'));
assert.equal(playerState(initialAction, 'p2').status, 'frozen');
assert.equal(initialAction.getState().phase, 'playing');
assert.equal(initialAction.getState().currentTurnPlayerId, 'p1');

const bust = makeEngine([numberId(2, 1), numberId(3), numberId(2, 2)]);
successful(bust.hit('p1'));
assert.equal(playerState(bust, 'p1').status, 'busted');
assert.equal(bust.getState().currentTurnPlayerId, 'p2');
successful(bust.stay('p2'));
assert.equal(bust.getState().phase, 'round-summary');
assert.equal(playerState(bust, 'p1').score, 0);
assert.equal(playerState(bust, 'p2').score, 3);

const secondChance = makeEngine([
  actionId('secondChance'), numberId(2), numberId(3, 1), numberId(3, 2)
]);
assert.equal(playerState(secondChance, 'p1').secondChance, true);
successful(secondChance.hit('p1'));
successful(secondChance.hit('p1'));
assert.equal(playerState(secondChance, 'p1').status, 'active');
assert.equal(playerState(secondChance, 'p1').secondChance, false);
assert.equal(playerState(secondChance, 'p1').cards.filter(card => card.kind === 'number').length, 1);
assert.ok(secondChance.getState().events.some(event => event.type === 'duplicate-saved'));

const giftedShield = makeEngine([
  actionId('secondChance', 1), numberId(2), actionId('secondChance', 2)
]);
successful(giftedShield.hit('p1'));
const pendingGift = giftedShield.getState().pendingChoice;
assert.equal(pendingGift?.kind, 'second-chance');
assert.deepEqual(pendingGift?.eligibleTargetIds, ['p2']);
assert.equal(giftedShield.selectTarget('p2', 'p2').success, false, 'Only the prompted player may choose a recipient.');
successful(giftedShield.selectTarget('p1', 'p2'));
assert.equal(playerState(giftedShield, 'p1').secondChance, true);
assert.equal(playerState(giftedShield, 'p2').secondChance, true);

const freeze = makeEngine([
  modifierId('plus4'), numberId(3), numberId(2), actionId('freeze')
]);
successful(freeze.hit('p1'));
successful(freeze.hit('p1'));
assert.equal(freeze.getState().pendingChoice?.kind, 'freeze');
assert.equal(freeze.selectTarget('p1', 'missing').success, false, 'Invalid Freeze targets must be rejected.');
successful(freeze.selectTarget('p1', 'p2'));
assert.equal(playerState(freeze, 'p2').status, 'frozen');
assert.equal(playerState(freeze, 'p2').score, 3, 'Freeze immediately banks the target’s current score.');
assert.equal(playerState(freeze, 'p2').scoreBanked, true);
scoreRound(freeze, 'p1');
assert.equal(playerState(freeze, 'p1').score, 6);
assert.equal(playerState(freeze, 'p2').score, 3, 'Round completion must not bank a frozen player twice.');

const flipThree = makeEngine([
  numberId(2), numberId(3), actionId('flipThree'), numberId(4), numberId(5), modifierId('plus2')
]);
successful(flipThree.hit('p1'));
assert.equal(flipThree.getState().pendingChoice?.kind, 'flip-three');
successful(flipThree.selectTarget('p1', 'p2'));
assert.equal(playerState(flipThree, 'p2').cards.filter(card => card.kind === 'number').length, 3);
assert.ok(playerState(flipThree, 'p2').cards.some(card => card.kind === 'modifier' && card.modifier === 'plus2'));
assert.equal(flipThree.getState().currentTurnPlayerId, 'p1', 'The original turn resumes after the forced draws.');
assert.equal(flipThree.getState().phase, 'playing');
const flipThreeEvent = flipThree.getState().events.find(event => event.type === 'flip-three')!;
assert.equal(
  flipThree.getState().events.filter(event =>
    event.type === 'card-drawn' && event.playerId === 'p2' && event.id > flipThreeEvent.id
  ).length,
  3
);

const scoring = makeEngine([
  numberId(6), numberId(0),
  modifierId('plus2'), modifierId('plus4'), modifierId('plus6'), modifierId('plus8'),
  modifierId('plus10'), modifierId('multiplier2'), numberId(7)
]);
for (let i = 0; i < 7; i++) successful(scoring.hit('p1'));
successful(scoring.stay('p1'));
scoreRound(scoring);
assert.equal(playerState(scoring, 'p1').roundScore, 56);
assert.equal(playerState(scoring, 'p1').score, 56);
assert.equal(playerState(scoring, 'p2').score, 0);

const flipSeven = makeEngine([
  numberId(0), numberId(12), numberId(1), numberId(2), numberId(3), numberId(4), numberId(5), numberId(6)
]);
for (let i = 0; i < 6; i++) successful(flipSeven.hit('p1'));
assert.equal(flipSeven.getState().phase, 'round-summary');
assert.equal(playerState(flipSeven, 'p1').completedFlipSeven, true);
assert.equal(playerState(flipSeven, 'p1').roundScore, 36);
assert.equal(playerState(flipSeven, 'p1').score, 36);
assert.equal(playerState(flipSeven, 'p2').score, 12);

const afk = makeEngine([numberId(4), numberId(7)]);
assert.equal(afk.handleDisconnect('p1'), true);
assert.equal(playerState(afk, 'p1').status, 'stayed');
assert.equal(afk.getState().currentTurnPlayerId, 'p2');

const maxDraw = [
  numberId(6), numberId(0),
  modifierId('plus2'), modifierId('plus4'), modifierId('plus6'),
  modifierId('plus8'), modifierId('plus10'), modifierId('multiplier2'),
  numberId(7), numberId(8), numberId(9), numberId(10), numberId(11), numberId(12)
];
const secondMaxDraw = [
  numberId(0), numberId(6),
  modifierId('plus2'), modifierId('plus4'), modifierId('plus6'),
  modifierId('plus8'), modifierId('plus10'), modifierId('multiplier2'),
  numberId(7), numberId(8), numberId(9), numberId(10), numberId(11), numberId(12)
];
const tieRound = [
  numberId(1), numberId(0),
  numberId(2, 1), numberId(3, 1), numberId(4, 1), numberId(7), numberId(12, 1),
  numberId(2, 2), numberId(3, 2), numberId(4, 2), numberId(8), numberId(12, 2)
];
const tieBreakRound = [numberId(1), numberId(0), numberId(2), numberId(3), numberId(4)];
const thresholdGame = makeEngine(maxDraw, 2, [secondMaxDraw, tieRound, tieBreakRound]);
for (let i = 0; i < 12; i++) successful(thresholdGame.hit('p1'));
assert.equal(playerState(thresholdGame, 'p1').score, 171);
successful(thresholdGame.beginNextRound('p1'));
successful(thresholdGame.stay('p1'));
for (let i = 0; i < 12; i++) successful(thresholdGame.hit('p2'));
assert.equal(playerState(thresholdGame, 'p2').score, 171);
successful(thresholdGame.beginNextRound('p2'));
for (let i = 0; i < 5; i++) successful(thresholdGame.hit('p1'));
successful(thresholdGame.stay('p1'));
for (let i = 0; i < 5; i++) successful(thresholdGame.hit('p2'));
successful(thresholdGame.stay('p2'));
assert.equal(thresholdGame.getState().phase, 'round-summary');
assert.equal(thresholdGame.getState().tiebreaker, false);
assert.equal(playerState(thresholdGame, 'p1').score, 200);
assert.equal(playerState(thresholdGame, 'p2').score, 200);
successful(thresholdGame.beginNextRound('p1'));
assert.equal(thresholdGame.getState().tiebreaker, true);
for (let i = 0; i < 3; i++) successful(thresholdGame.hit('p1'));
successful(thresholdGame.stay('p1'));
successful(thresholdGame.stay('p2'));
assert.equal(thresholdGame.getWinner(), 'p1');
assert.equal(thresholdGame.getState().phase, 'match-over');
assert.equal(thresholdGame.getState().winnerReason, 'Tiebreaker round winner.');

const restarted = makeEngine([numberId(1), numberId(2)]);
assert.equal(playerState(restarted, 'p1').score, 0);
assert.equal(restarted.getState().roundNumber, 1);

console.log('✓ Flip Seven deck distribution, private draw order, actions, scoring, AFK, reshuffle and tiebreaker tests passed');
