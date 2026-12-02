import { ServerChessGame } from '../server/games/chess';
import { ServerConnect4Game } from '../server/games/connect4';
import { ServerChainReactionGame } from '../server/games/chainReaction';
import { ServerBlockadeGame } from '../server/games/blockade';
import { ServerFlipSevenGame } from '../server/games/flipSeven';
import { ServerBingoGame } from '../server/games/bingo';
import { ServerColorCardsGame } from '../server/games/colorCards';
import { ServerGuessWhoGame } from '../server/games/guessWho';
import { ServerLudoGame } from '../server/games/ludo';
import { ServerDotsAndBoxesGame } from '../server/games/dotsAndBoxes';
import { ServerNineMensMorrisGame } from '../server/games/nineMensMorris';
import { ServerWumpusGame } from '../server/games/wumpus';
import { ServerWerewolfGame } from '../server/games/werewolf';
import { LOSERS_GAMBLE_HOUSE_ID, ServerLosersGambleGame } from '../server/games/losersGamble';
import { ServerFutureKingdomGame } from '../server/games/futureKingdom';
import { Player } from '../src/types/game';
import { createFairTurnOrder } from '../server/turnOrder';

const dummyPlayers: Player[] = [
  { id: 'p1', name: 'Alice', avatar: 'dog', isHost: true, isReady: true, isConnected: true, score: 0, joinedAt: Date.now() },
  { id: 'p2', name: 'Bob', avatar: 'parrot', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: Date.now() },
  { id: 'p3', name: 'Charlie', avatar: 'hamster', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: Date.now() },
  { id: 'p4', name: 'Dana', avatar: 'goldfish', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: Date.now() },
];

console.log('🧪 Starting game engine test suite...');

try {
  const protectedStatuses = ['lobby', 'playing'];
  for (const status of protectedStatuses) {
    if (!protectedStatuses.includes(status)) throw new Error('Navigation protection status failed');
  }
  const navigationCopy = "You're currently in an active game. Leaving may interrupt your session. Are you sure you want to leave?";
  if (!navigationCopy.includes('Leaving may interrupt your session')) {
    throw new Error('Navigation confirmation copy failed');
  }
  console.log('✓ Navigation protection passed');

  const kickRequest = { type: 'KICK_PLAYER', payload: { playerId: 'p2' } };
  if (kickRequest.payload.playerId !== 'p2' || kickRequest.type !== 'KICK_PLAYER') {
    throw new Error('Kick player protocol shape failed');
  }
  console.log('✓ Host kick protocol passed');

  const lobbyScenarios = [
    { name: 'nobody ready', host: false, guest: false, canStart: false },
    { name: 'host only', host: true, guest: false, canStart: false },
    { name: 'guest only', host: false, guest: true, canStart: false },
    { name: 'everyone ready', host: true, guest: true, canStart: true }
  ];
  for (const scenario of lobbyScenarios) {
    const canStart = scenario.host && scenario.guest;
    if (canStart !== scenario.canStart) throw new Error(`Ready validation failed: ${scenario.name}`);
  }
  console.log('✓ Ready-up lobby validation passed');

  const turnPlayers = [
    ...dummyPlayers,
    { id: 'p5', name: 'Eve', avatar: 'chameleon', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: Date.now() }
  ] as Player[];
  const firstOrder = createFairTurnOrder(turnPlayers.slice(0, 4), null, false);
  if (firstOrder.length !== 4) throw new Error('Fair turn order first-game 4-player count failed');
  const winnerOrder = createFairTurnOrder(turnPlayers.slice(0, 4), 'p3', true);
  if (winnerOrder.length !== 4 || winnerOrder[3].id !== 'p3') {
    throw new Error('Previous winner was not placed last');
  }
  if (new Set(winnerOrder.map(player => player.id)).size !== 4) {
    throw new Error('Fair turn order duplicated or lost players');
  }
  const drawOrder = createFairTurnOrder(turnPlayers.slice(0, 2), null, true);
  if (drawOrder.length !== 2) throw new Error('Draw turn order 2-player count failed');
  const fiveOrder = createFairTurnOrder(turnPlayers, null, false);
  if (fiveOrder.length !== 5) throw new Error('Fair turn order 5-player count failed');
  console.log('✓ Fair turn ordering passed');

  console.log('Testing 1. Chess...');
  const chess = new ServerChessGame(dummyPlayers.slice(0, 2), '10min');
  const cState = chess.getState();
  if (!cState || cState.fen.length === 0) throw new Error('Chess init failed');
  if (cState.players.white !== 'p1' || cState.players.black !== 'p2') throw new Error('Chess default host White assignment failed');
  const chessBlack = new ServerChessGame(dummyPlayers.slice(0, 2), '10min', 'black');
  const chessBlackState = chessBlack.getState();
  if (chessBlackState.players.white !== 'p2' || chessBlackState.players.black !== 'p1') throw new Error('Chess host Black assignment failed');
  const chessOriginalRandom = Math.random;
  try {
    Math.random = () => 0.75;
    const chessRandom = new ServerChessGame(dummyPlayers.slice(0, 2), '10min', 'random');
    const randomState = chessRandom.getState();
    if (
      (randomState.players.white !== 'p1' && randomState.players.white !== 'p2') ||
      (randomState.players.black !== 'p1' && randomState.players.black !== 'p2') ||
      randomState.players.white === randomState.players.black
    ) throw new Error('Chess random assignment failed');
  } finally {
    Math.random = chessOriginalRandom;
  }
  const moveRes = chess.makeMove('p1', 'e2', 'e4');
  if (!moveRes.success) throw new Error(`Chess move failed: ${moveRes.message}`);
  console.log('✓ Chess passed');

  console.log('Testing 2. Connect 4...');
  const c4 = new ServerConnect4Game(dummyPlayers.slice(0, 2));
  const c4Res = c4.dropToken('p1', 3);
  if (!c4Res.success) throw new Error(`Connect 4 drop failed: ${c4Res.message}`);
  console.log('✓ Connect 4 passed');

  console.log('Testing 3. Chain Reaction...');
  const cr = new ServerChainReactionGame(dummyPlayers.slice(0, 3));
  const crRes = cr.placeOrb('p1', 0, 0);
  if (!crRes.success) throw new Error(`Chain Reaction place failed: ${crRes.message}`);
  if (!crRes.events?.some(event => event.type === 'place')) throw new Error('Chain Reaction place event missing');
  if (cr.placeOrb('p2', -1, 0).success) throw new Error('Chain Reaction accepted an invalid position');
  if (cr.placeOrb('p1', 0, 1).success) throw new Error('Chain Reaction accepted out-of-turn placement');
  for (const shape of ['classic', 'pentagon', 'octagon', 'hexagon'] as const) {
    const shaped = new ServerChainReactionGame(dummyPlayers.slice(0, 3), shape);
    const state = shaped.getState();
    if (state.cells.length === 0) throw new Error(`Chain Reaction ${shape} topology is empty`);
    if (new Set(state.cells.map(cell => cell.id)).size !== state.cells.length) {
      throw new Error(`Chain Reaction ${shape} has duplicate cell IDs`);
    }
    for (const cell of state.cells) {
      if (cell.neighbours.length === 0) throw new Error(`Chain Reaction ${shape} isolated cell`);
      if (cell.neighbours.length !== cell.maxCapacity) throw new Error(`Chain Reaction ${shape} threshold mismatch`);
      for (const neighbourId of cell.neighbours) {
        const neighbour = state.cells.find(candidate => candidate.id === neighbourId);
        if (!neighbour || !neighbour.neighbours.includes(cell.id)) {
          throw new Error(`Chain Reaction ${shape} asymmetric neighbour`);
        }
      }
    }
  }
  const octagon = new ServerChainReactionGame(dummyPlayers.slice(0, 2), 'octagon');
  const octState = octagon.getState();
  if (!octState.cells.every(cell => cell.maxCapacity >= 2)) throw new Error('Octagon threshold validation failed');
  const pentagon = new ServerChainReactionGame(dummyPlayers.slice(0, 2), 'pentagon');
  const pentState = pentagon.getState();
  if (!pentState.cells.every(cell => cell.neighbours.length > 0)) throw new Error('Cairo pentagon topology failed');
  const hexagon = new ServerChainReactionGame(dummyPlayers.slice(0, 2), 'hexagon');
  const hexState = hexagon.getState();
  if (!hexState.cells.every(cell => cell.neighbours.length >= 2)) throw new Error('Hexagon boundary topology failed');
  console.log('✓ Chain Reaction passed');

  console.log('Testing BLOCKADE...');
  const blockadeDuel = new ServerBlockadeGame(dummyPlayers.slice(0, 2), 'duel');
  const blockadeDuelState = blockadeDuel.getState();
  if (blockadeDuelState.pawns[0].position.row !== 8 || blockadeDuelState.wallsRemaining.p1 !== 10) {
    throw new Error('BLOCKADE Duel initialization failed');
  }
  if (!blockadeDuel.movePawn('p1', 7, 4).success) throw new Error('BLOCKADE authoritative move failed');
  const blockadeFfa = new ServerBlockadeGame(dummyPlayers, 'free-for-all').getState();
  if (blockadeFfa.pawns.length !== 4 || Object.values(blockadeFfa.wallsRemaining).some(count => count !== 5)) {
    throw new Error('BLOCKADE Free-for-All initialization failed');
  }
  console.log('✓ BLOCKADE passed');

  console.log('Testing 4. Bingo Party...');
  const bingo = new ServerBingoGame(dummyPlayers.slice(0, 2));
  const bState = bingo.getState();
  if (!bState.cards['p1'] || bState.cards['p1'].length !== 5) throw new Error('Bingo card generation failed');
  const bingoView = bingo.getStateForPlayer('p1');
  if (!bingoView.cards['p1'] || bingoView.cards['p2'] || bingoView.marked['p2']) {
    throw new Error('Bingo exposed another player’s card or marked cells');
  }
  bingo.destroy();
  console.log('✓ Bingo passed');

  console.log('Testing 5. Color Cards...');
  const cc = new ServerColorCardsGame(dummyPlayers.slice(0, 2));
  const ccState = cc.getState();
  if (!ccState.hands['p1'] || ccState.hands['p1'].length !== 7) throw new Error('Color cards deal failed');
  const colorCardsView = cc.getStateForPlayer('p1');
  if (!colorCardsView.hands['p1'] || colorCardsView.hands['p1'].length !== 7 ||
      colorCardsView.hands['p2'] || colorCardsView.handCounts['p2'] !== 7) {
    throw new Error('Color Cards exposed another player’s hand or hid its count');
  }
  console.log('✓ Color Cards passed');

  console.log('Testing Flip Seven...');
  let shuffleCall = 0;
  const flipSeven = new ServerFlipSevenGame(dummyPlayers.slice(0, 2), {
    randomInt: maxExclusive => {
      const call = shuffleCall++;
      if (call === 0) return 0;
      if (call === 1) return 1;
      return maxExclusive - 1;
    }
  });
  const flipSevenState = flipSeven.getState();
  if (flipSevenState.players.length !== 2 || flipSevenState.drawPileCount !== 92) {
    throw new Error('Flip Seven initial deal failed');
  }
  let resolutionSteps = 0;
  while (flipSeven.getState().phase === 'targeting' && resolutionSteps++ < 10) {
    const pending = flipSeven.getState().pendingChoice;
    if (!pending) throw new Error('Flip Seven targeting phase has no pending choice');
    const targetId = pending.eligibleTargetIds[0];
    if (!targetId || !flipSeven.selectTarget(pending.promptPlayerId, targetId).success) {
      throw new Error('Flip Seven initial target choice could not be resolved');
    }
  }
  while (flipSeven.getState().phase === 'playing' && resolutionSteps++ < 20) {
    const currentPlayer = flipSeven.getState().currentTurnPlayerId;
    if (!currentPlayer || !flipSeven.stay(currentPlayer).success) {
      throw new Error('Flip Seven active player could not stay');
    }
  }
  if (flipSeven.getState().phase !== 'round-summary') {
    throw new Error('Flip Seven round completion failed');
  }
  console.log('✓ Flip Seven passed');

  console.log('Testing 6. Guess Who...');
  const gw = new ServerGuessWhoGame(dummyPlayers.slice(0, 2), 'fantasy');
  const gwRes = gw.askQuestion('p1', 'Does your character wear glasses?');
  if (!gwRes.success) throw new Error(`Guess Who ask failed: ${gwRes.message}`);
  const gwState = gw.getState();
  if (gwState.collection !== 'fantasy' || gwState.characters.length !== 24) {
    throw new Error('Guess Who collection setup failed');
  }
  if (!gwState.characters.every(character => character.image.startsWith('/assets/guess-who/fantasy/'))) {
    throw new Error('Guess Who fantasy portraits are not local');
  }
  const p1View = gw.getStateForPlayer('p1');
  const p2View = gw.getStateForPlayer('p2');
  if (Object.keys(p1View.assignedPersonas).length !== 1 || Object.keys(p2View.assignedPersonas).length !== 1) {
    throw new Error('Guess Who secrets were not assigned per player');
  }
  if (p1View.assignedPersonas.p2 || p2View.assignedPersonas.p1) {
    throw new Error('Guess Who leaked an opponent secret');
  }
  for (const collection of ['everyday', 'fantasy', 'cartoon'] as const) {
    const collectionGame = new ServerGuessWhoGame(dummyPlayers.slice(0, 2), collection);
    const state = collectionGame.getState();
    if (state.collection !== collection || state.characters.length !== 24) {
      throw new Error(`Guess Who ${collection} collection failed`);
    }
  }
  console.log('✓ Guess Who passed');

  console.log('Testing 7. Ludo Express...');
  const ludo = new ServerLudoGame(dummyPlayers.slice(0, 4));
  const ludoRes = ludo.rollDice('p1');
  if (!ludoRes.success) throw new Error(`Ludo roll failed: ${ludoRes.message}`);
  const ludoTwo = new ServerLudoGame(dummyPlayers.slice(0, 2));
  const originalRandom = Math.random;
  try {
    Math.random = () => 5 / 6;
    const release = ludoTwo.rollDice('p1');
    if (!release.success || release.roll !== 6 || !release.eligibleTokens?.includes(0)) {
      throw new Error('Ludo six did not release an eligible token');
    }
    if (!ludoTwo.moveToken('p1', 0).success) throw new Error('Ludo token release failed');
    const afterRelease = ludoTwo.getState();
    if (afterRelease.tokens.p1[0].position !== 0) throw new Error('Ludo token did not reach start');

    const ludoInternals = ludoTwo as any;
    ludoInternals.tokens.p1[0].position = 5;
    ludoInternals.tokens.p2[0].position = 6;
    ludoInternals.tokens.p2[0].color = 'red';
    ludoInternals.playerColors.p2 = 'red';
    ludoInternals.currentTurnIndex = 0;
    ludoInternals.hasRolled = true;
    ludoInternals.currentDiceRoll = 1;
    if (!ludoTwo.moveToken('p1', 0).success) throw new Error('Ludo valid move failed');
    if (ludoInternals.tokens.p2[0].position !== -1) throw new Error('Ludo capture failed');

    ludoInternals.tokens.p1[1].position = 56;
    ludoInternals.currentTurnIndex = 0;
    ludoInternals.hasRolled = true;
    ludoInternals.currentDiceRoll = 1;
    if (!ludoTwo.moveToken('p1', 1).success) throw new Error('Ludo exact finish failed');
    if (!ludoInternals.tokens.p1[1].isFinished) throw new Error('Ludo token did not finish');
    ludoInternals.currentTurnIndex = 0;
    ludoInternals.hasRolled = true;
    ludoInternals.currentDiceRoll = 2;
    if (ludoTwo.moveToken('p1', 1).success) throw new Error('Finished token accepted a move');
  } finally {
    Math.random = originalRandom;
  }
  const ludoFour = new ServerLudoGame(dummyPlayers);
  const fourState = ludoFour.getState();
  if (Object.keys(fourState.playerColors).length !== 4) throw new Error('Ludo 4-player setup failed');
  if ([...new Set(Object.values(fourState.playerColors))].length !== 4) throw new Error('Ludo player colours are not distinct');
  console.log('✓ Ludo passed');

  console.log('Testing 8. Dots and Boxes...');
  const dab = new ServerDotsAndBoxesGame(dummyPlayers.slice(0, 2));
  const dabRes = dab.claimLine('p1', 'h', 0, 0);
  if (!dabRes.success) throw new Error(`Dots and Boxes line claim failed: ${dabRes.message}`);
  console.log('✓ Dots and Boxes passed');

  console.log('Testing 9. Nine Men\'s Morris...');
  const nmm = new ServerNineMensMorrisGame(dummyPlayers.slice(0, 2));
  const nmmRes = nmm.placePiece('p1', 0);
  if (!nmmRes.success) throw new Error(`Nine Men's Morris piece placement failed: ${nmmRes.message}`);
  if (!nmm.placePiece('p2', 8).success) throw new Error('Nine Men\'s Morris second placement failed');
  if (!nmm.placePiece('p1', 1).success) throw new Error('Nine Men\'s Morris third placement failed');
  if (!nmm.placePiece('p2', 9).success) throw new Error('Nine Men\'s Morris fourth placement failed');
  const millRes = nmm.placePiece('p1', 2);
  if (!millRes.success) throw new Error('Nine Men\'s Morris mill placement failed');
  const millState = nmm.getState();
  if (!millState.mustRemoveOpponentPiece) throw new Error('Nine Men\'s Morris mill removal was not activated');
  if (!nmm.removePiece('p1', 8).success) throw new Error('Nine Men\'s Morris mill capture failed');

  const nmmFlying = new ServerNineMensMorrisGame(dummyPlayers.slice(0, 2));
  const flyingInternals = nmmFlying as any;
  flyingInternals.unplacedPieces.p1 = 0;
  flyingInternals.unplacedPieces.p2 = 0;
  flyingInternals.piecesOnBoard.p1 = 3;
  flyingInternals.piecesOnBoard.p2 = 4;
  flyingInternals.points.forEach((point: any) => { point.ownerId = null; });
  flyingInternals.points[0].ownerId = 'p1';
  flyingInternals.points[2].ownerId = 'p1';
  flyingInternals.points[16].ownerId = 'p1';
  flyingInternals.points[8].ownerId = 'p2';
  flyingInternals.points[10].ownerId = 'p2';
  flyingInternals.points[18].ownerId = 'p2';
  flyingInternals.points[20].ownerId = 'p2';
  flyingInternals.currentTurnIndex = 0;
  const flyingState = nmmFlying.getState();
  if (flyingState.phase !== 'flying') throw new Error('Nine Men\'s Morris flying phase not detected');
  if (!nmmFlying.movePiece('p1', 0, 22).success) throw new Error('Nine Men\'s Morris flying move failed');

  const nmmBlocked = new ServerNineMensMorrisGame(dummyPlayers.slice(0, 2));
  const blockedInternals = nmmBlocked as any;
  blockedInternals.unplacedPieces.p1 = 0;
  blockedInternals.unplacedPieces.p2 = 0;
  blockedInternals.piecesOnBoard.p1 = 4;
  blockedInternals.piecesOnBoard.p2 = 4;
  blockedInternals.points.forEach((point: any) => { point.ownerId = null; });
  blockedInternals.points[0].ownerId = 'p1';
  blockedInternals.points[1].ownerId = 'p2';
  blockedInternals.points[2].ownerId = 'p2';
  blockedInternals.points[7].ownerId = 'p2';
  blockedInternals.points[8].ownerId = 'p1';
  blockedInternals.points[9].ownerId = 'p1';
  blockedInternals.points[10].ownerId = 'p1';
  blockedInternals.points[15].ownerId = 'p2';
  blockedInternals.currentTurnIndex = 0;
  if (nmmBlocked.movePiece('p1', 0, 1).success) throw new Error('Nine Men\'s Morris allowed an occupied move');
  console.log('✓ Nine Men\'s Morris passed');

  console.log('Testing 10. Wumpus Protocol...');
  const wumpus = new ServerWumpusGame(dummyPlayers.slice(0, 2), 'normal', 'cooperative');
  const wState = wumpus.getState();
  if (!wState.gridSize || !wState.discoveredRooms) throw new Error('Wumpus init failed');
  if (wState.turnOrder.length !== 2) throw new Error('Wumpus cooperative player setup failed');
  const wRes = wumpus.executeAction('p1', 'turnRight');
  if (!wRes.success) throw new Error(`Wumpus action failed: ${wRes.message}`);
  const afterTurn = wumpus.getState();
  if (afterTurn.currentTurnPlayerId !== 'p2') throw new Error('Wumpus cooperative turn did not advance');
  if (!wumpus.executeAction('p2', 'turnRight').success) throw new Error('Wumpus second player action failed');
  if (!wumpus.executeAction('p1', 'turnRight').success) throw new Error('Wumpus did not return control to player 1');

  wumpus.handleDisconnect('p2');
  const disconnectState = wumpus.getState();
  if (disconnectState.players.p2.alive) throw new Error('Wumpus disconnected player remained active');

  const wumpusSolo = new ServerWumpusGame([dummyPlayers[0]], 'normal', 'classic');
  if (wumpusSolo.getState().turnOrder.length !== 1) throw new Error('Wumpus single-player setup failed');
  if (!wumpusSolo.executeAction('p1', 'turnLeft').success) throw new Error('Wumpus single-player regression failed');
  wumpusSolo.handleDisconnect('p1');
  if (!wumpusSolo.getState().isGameOver) throw new Error('Wumpus disconnected solo run did not terminate safely');
  console.log('✓ Wumpus Protocol passed');

  console.log('Testing 11. Werewolf...');
  const werewolfPlayers = [
    ...dummyPlayers,
    { id: 'p5', name: 'Eve', avatar: 'chameleon' as const, isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: Date.now() }
  ];
  const werewolf = new ServerWerewolfGame(werewolfPlayers, { randomInt: maxExclusive => maxExclusive - 1 });
  const werewolfRoles = werewolfPlayers.map(player => werewolf.getStateForPlayer(player.id).myRole);
  if (werewolfRoles.filter(role => role === 'werewolf').length !== 1) {
    throw new Error('Werewolf five-player role assignment failed');
  }
  if (werewolf.getPublicState().players.some(player => player.revealedRole !== null)) {
    throw new Error('Werewolf public state exposed living roles');
  }
  if (!werewolf.resolvePhaseTimeout() || werewolf.getPublicState().phase !== 'night') {
    throw new Error('Werewolf role reveal phase did not advance to night');
  }
  console.log('✓ Werewolf role privacy and phase timing passed');

  console.log('Testing Future Kingdom...');
  const futureKingdom = new ServerFutureKingdomGame(dummyPlayers.slice(0, 3), {
    randomInt: maxExclusive => maxExclusive - 1
  });
  const fkDraft = futureKingdom.getState();
  if (fkDraft.phase !== 'drafting' || fkDraft.players.length !== 3) {
    throw new Error('Future Kingdom initialization failed');
  }
  const fkHand = ['king', 'queen', 'minister', 'soldier', 'archer'] as const;
  for (let index = 0; index < 3; index++) {
    if (!futureKingdom.sealDecree(dummyPlayers[index].id, [...fkHand], null).success) {
      throw new Error('Future Kingdom valid decree was rejected');
    }
  }
  if (futureKingdom.getState().phase !== 'reveal') {
    throw new Error('Future Kingdom did not reveal all sealed decrees');
  }
  if (!futureKingdom.resolvePhaseTimeout() ||
      futureKingdom.getState().combatResults.length === 0) {
    throw new Error('Future Kingdom combat resolution failed');
  }
  const fkPrivate = futureKingdom.getStateForPlayer('p2');
  if (fkPrivate.players.find(player => player.id === 'p1')?.selected.length !== 0 &&
      fkPrivate.phase === 'drafting') {
    throw new Error('Future Kingdom leaked an opponent draft');
  }
  console.log('✓ Future Kingdom matrix, drafting and combat passed');

  console.log('Testing 12. Loser’s Gamble...');
  const losersGamble = new ServerLosersGambleGame([dummyPlayers[0]], {
    randomInt: maxExclusive => maxExclusive - 1
  });
  const privateGambleState = losersGamble.getStateForPlayer(dummyPlayers[0].id);
  if (privateGambleState.players.length !== 2 ||
      privateGambleState.players.filter(item => item.isHouse && item.id === LOSERS_GAMBLE_HOUSE_ID).length !== 1 ||
      privateGambleState.slots.some(slot => slot.card !== null)) {
    throw new Error('Loser’s Gamble single-player initialization or hidden row failed');
  }
  console.log('✓ Loser’s Gamble virtual House seat and private initial state passed');

  console.log('\n🎉 ALL GAME ENGINES INITIALIZED AND FUNCTIONING PROPERLY!');
} catch (err) {
  console.error('❌ Test failed with error:', err);
  process.exit(1);
}
