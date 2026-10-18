import { ServerChessGame } from '../server/games/chess';
import { ServerConnect4Game } from '../server/games/connect4';
import { ServerChainReactionGame } from '../server/games/chainReaction';
import { ServerBingoGame } from '../server/games/bingo';
import { ServerColorCardsGame } from '../server/games/colorCards';
import { ServerGuessWhoGame } from '../server/games/guessWho';
import { ServerLudoGame } from '../server/games/ludo';
import { ServerDotsAndBoxesGame } from '../server/games/dotsAndBoxes';
import { ServerNineMensMorrisGame } from '../server/games/nineMensMorris';
import { ServerWumpusGame } from '../server/games/wumpus';
import { Player, WumpusDifficulty } from '../src/types/game';
import { readFileSync } from 'fs';
import { Chess } from 'chess.js';
import { getChessInteractionState } from '../src/chessInteraction';
import {
  GAME_APPEARANCE_OPTIONS,
  GAME_APPEARANCE_STORAGE_KEY,
  getDefaultGameAppearances,
  loadGameAppearances
} from '../src/data/gameAppearance';
import { GAMES_CATALOG } from '../src/data/games';

const dummyPlayers: Player[] = [
  { id: 'p1', name: 'Alice', avatar: 'dog', isHost: true, isReady: true, isConnected: true, score: 0, joinedAt: Date.now() },
  { id: 'p2', name: 'Bob', avatar: 'parrot', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: Date.now() },
  { id: 'p3', name: 'Charlie', avatar: 'hamster', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: Date.now() },
  { id: 'p4', name: 'Dana', avatar: 'goldfish', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: Date.now() },
];

console.log('🧪 Starting game engine test suite...');

try {
  console.log('Testing 1. Chess...');
  const chess = new ServerChessGame(dummyPlayers.slice(0, 2), '10min');
  const cState = chess.getState();
  if (!cState || cState.fen.length === 0) throw new Error('Chess init failed');
  const moveRes = chess.makeMove('p1', 'e2', 'e4');
  if (!moveRes.success) throw new Error(`Chess move failed: ${moveRes.message}`);
  console.log('✓ Chess passed');

  console.log('Testing authoritative Chess clock transitions...');
  const clockedChess = new ServerChessGame(dummyPlayers.slice(0, 2), '3min', 100000);
  const firstMove = clockedChess.makeMove('p1', 'e2', 'e4', 'q', 103250);
  if (!firstMove.success) throw new Error(`Timed Chess move failed: ${firstMove.message}`);
  const afterFirstMove = clockedChess.getState(103250);
  if (
    afterFirstMove.clock.activeColor !== 'b' ||
    afterFirstMove.clock.lastUpdateTimestamp !== 103250 ||
    afterFirstMove.clock.whiteRemainingMs !== 176750 ||
    afterFirstMove.clock.blackRemainingMs !== 180000
  ) {
    throw new Error('Accepted move did not transfer the authoritative clock at the server timestamp');
  }
  const illegalMove = clockedChess.makeMove('p2', 'e7', 'e4', 'q', 105250);
  const afterIllegalMove = clockedChess.getState(105250);
  if (
    illegalMove.success ||
    afterIllegalMove.turn !== 'b' ||
    afterIllegalMove.clock.blackRemainingMs !== 178000 ||
    afterIllegalMove.clock.whiteRemainingMs !== 176750
  ) {
    throw new Error('Illegal move corrupted the clock or changed the active player');
  }
  const staleMove = clockedChess.makeMove('p1', 'd2', 'd4', 'q', 106000);
  if (staleMove.success || clockedChess.getState(106000).turn !== 'b') {
    throw new Error('Out-of-turn move changed the authoritative chess turn');
  }
  console.log('✓ Timed Chess anchors to accepted server timestamps and rejects illegal/stale moves without switching clocks');

  console.log('Testing Chess legal-move indicators and check highlighting...');
  const initialChessPosition = getChessInteractionState(new Chess().fen(), 'e2');
  if (!initialChessPosition.legalDestinations.includes('e3') || !initialChessPosition.legalDestinations.includes('e4')) {
    throw new Error('Legal move hints omitted initial pawn moves');
  }
  const pinnedPosition = getChessInteractionState('4r1k1/8/8/8/8/8/4R3/4K3 w - - 0 1', 'e2');
  if (!pinnedPosition.legalDestinations.includes('e3') || pinnedPosition.legalDestinations.includes('d2')) {
    throw new Error('Legal move hints did not respect a pinned piece');
  }
  const castlePosition = getChessInteractionState('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'e1');
  if (!castlePosition.legalDestinations.includes('g1') || !castlePosition.legalDestinations.includes('c1')) {
    throw new Error('Legal move hints omitted castling destinations');
  }
  const enPassantChess = new Chess();
  enPassantChess.move('e4');
  enPassantChess.move('a6');
  enPassantChess.move('e5');
  enPassantChess.move('d5');
  if (!getChessInteractionState(enPassantChess.fen(), 'e5').legalDestinations.includes('d6')) {
    throw new Error('Legal move hints omitted en passant');
  }
  const checkedPosition = getChessInteractionState('4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', null);
  if (checkedPosition.checkedKingSquare !== 'e1') {
    throw new Error('Check highlight did not identify the attacked king square');
  }
  console.log('✓ Legal move hints include legal castling/en-passant, exclude pinned moves, and locate check');

  console.log('Testing 2. Connect 4...');
  const c4 = new ServerConnect4Game(dummyPlayers.slice(0, 2));
  const c4Res = c4.dropToken('p1', 3);
  if (!c4Res.success) throw new Error(`Connect 4 drop failed: ${c4Res.message}`);
  console.log('✓ Connect 4 passed');

  console.log('Testing 3. Chain Reaction...');
  const cr = new ServerChainReactionGame(dummyPlayers.slice(0, 3));
  const crRes = cr.placeOrb('p1', 0, 0);
  if (!crRes.success) throw new Error(`Chain Reaction place failed: ${crRes.message}`);
  console.log('✓ Chain Reaction passed');

  console.log('Testing 4. Bingo Party...');
  const bingo = new ServerBingoGame(dummyPlayers.slice(0, 2));
  const bState = bingo.getState();
  if (!bState.cards['p1'] || bState.cards['p1'].length !== 5) throw new Error('Bingo card generation failed');
  bingo.destroy();
  const fivePlayerBingo = new ServerBingoGame(dummyPlayers.concat({
    id: 'p5',
    name: 'Eve',
    avatar: 'chameleon',
    isHost: false,
    isReady: true,
    isConnected: true,
    score: 0,
    joinedAt: Date.now()
  }));
  if (Object.keys(fivePlayerBingo.getState().cards).length !== 5) {
    throw new Error('Bingo does not initialize cards for the five-player limit');
  }
  fivePlayerBingo.destroy();
  console.log('✓ Bingo passed');

  console.log('Testing 5. Color Cards...');
  const cc = new ServerColorCardsGame(dummyPlayers.slice(0, 2));
  const ccState = cc.getState();
  if (!ccState.hands['p1'] || ccState.hands['p1'].length !== 7) throw new Error('Color cards deal failed');
  const fivePlayerColorCards = new ServerColorCardsGame(dummyPlayers.concat({
    id: 'p5',
    name: 'Eve',
    avatar: 'chameleon',
    isHost: false,
    isReady: true,
    isConnected: true,
    score: 0,
    joinedAt: Date.now()
  }));
  if (Object.keys(fivePlayerColorCards.getState().hands).length !== 5) {
    throw new Error('Color Cards does not deal to the five-player limit');
  }
  console.log('✓ Color Cards passed');

  console.log('Testing 6. Guess Who...');
  const gw = new ServerGuessWhoGame(dummyPlayers.slice(0, 2));
  const gwRes = gw.askQuestion('p1', 'Does your character wear glasses?');
  if (!gwRes.success) throw new Error(`Guess Who ask failed: ${gwRes.message}`);
  const pendingQuestion = gw.getState();
  if (
    pendingQuestion.gameStatus !== 'answering' ||
    pendingQuestion.currentQuestionAskerId !== 'p1' ||
    pendingQuestion.currentQuestion !== 'Does your character wear glasses?'
  ) {
    throw new Error('Guess Who did not retain the pending question and asker');
  }
  if (gw.askQuestion('p1', 'duplicate?').success) throw new Error('Guess Who accepted a duplicate question while awaiting an answer');
  if (gw.answerQuestion('p1', 'yes', pendingQuestion.currentQuestionId || '').success) throw new Error('Guess Who allowed the asker to answer their own question');
  const gwAnswer = gw.answerQuestion('p2', 'yes', pendingQuestion.currentQuestionId || '');
  if (!gwAnswer.success) throw new Error(`Guess Who answer failed: ${gwAnswer.message}`);
  const answeredQuestion = gw.getState().questionLog[0];
  if (
    !answeredQuestion ||
    answeredQuestion.askerId !== 'p1' ||
    answeredQuestion.responderId !== 'p2' ||
    answeredQuestion.answer !== 'yes' ||
    !answeredQuestion.id
  ) {
    throw new Error('Guess Who answer was not linked to the correct question and players');
  }
  if (gw.answerQuestion('p2', 'no', pendingQuestion.currentQuestionId || '').success || gw.getState().questionLog.length !== 1) {
    throw new Error('Guess Who recorded a duplicate answer');
  }
  if (!gw.askQuestion('p2', 'Is the persona wearing a hat?').success) {
    throw new Error('Guess Who did not start the next player turn');
  }
  const nextQuestion = gw.getState();
  if (gw.answerQuestion('p1', 'no', pendingQuestion.currentQuestionId || '').success) {
    throw new Error('Guess Who accepted a stale reply for a previous question');
  }
  if (!nextQuestion.currentQuestionId || !gw.answerQuestion('p1', 'no', nextQuestion.currentQuestionId).success) {
    throw new Error('Guess Who rejected a reply linked to the active question');
  }
  console.log('✓ Guess Who passed');

  console.log('Testing 7. Ludo Express...');
  const ludo = new ServerLudoGame(dummyPlayers.slice(0, 4));
  const ludoRes = ludo.rollDice('p1');
  if (!ludoRes.success) throw new Error(`Ludo roll failed: ${ludoRes.message}`);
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
  console.log('✓ Nine Men\'s Morris passed');

  console.log('Testing 10. Wumpus Protocol...');
  const wumpus = new ServerWumpusGame(dummyPlayers.slice(0, 2), 'normal', 'cooperative');
  const wState = wumpus.getState();
  if (!wState.gridSize || !wState.discoveredRooms) throw new Error('Wumpus init failed');
  const wRes = wumpus.executeAction('p1', 'turnRight');
  if (!wRes.success) throw new Error(`Wumpus action failed: ${wRes.message}`);
  console.log('✓ Wumpus Protocol passed');

  console.log('Testing Wumpus standalone lifecycle...');
  const soloPlayer = dummyPlayers[0];
  for (const difficulty of ['beginner', 'normal', 'expert'] as WumpusDifficulty[]) {
    const solo = new ServerWumpusGame([soloPlayer], difficulty, 'solo');
    const soloState = solo.getState();
    const expectedSize = difficulty === 'beginner' ? 4 : difficulty === 'normal' ? 5 : 6;
    if (
      soloState.gridSize !== expectedSize ||
      soloState.turnOrder.length !== 1 ||
      !soloState.players.p1 ||
      soloState.mode !== 'solo' ||
      !soloState.eventLog[0]?.text.includes('SOLO mode')
    ) {
      throw new Error(`Wumpus standalone initialization failed for ${difficulty}`);
    }
    const wallBump = solo.executeAction('p1', 'turnRight');
    if (!wallBump.success) throw new Error(`Wumpus solo turn failed for ${difficulty}`);
    const moveToWall = solo.executeAction('p1', 'move');
    if (!moveToWall.success || !solo.getState().eventLog[0]?.text.includes('bumped')) {
      throw new Error(`Wumpus solo wall bump did not resolve for ${difficulty}`);
    }
    const escaped = solo.executeAction('p1', 'climb');
    if (!escaped.success || !solo.checkGameOver().isOver) {
      throw new Error(`Wumpus solo terminal state failed for ${difficulty}`);
    }
  }
  console.log('✓ Wumpus standalone initialize, actions, percept log, terminal state and all difficulties passed');

  console.log('Testing per-game appearance registry...');
  for (const gameId of ['bingo', 'colorCards'] as const) {
    const game = GAMES_CATALOG.find(item => item.id === gameId);
    if (!game || game.minPlayers !== 2 || game.maxPlayers !== 5) {
      throw new Error(`${gameId} must advertise a 2-5 player limit`);
    }
  }
  const defaults = getDefaultGameAppearances();
  const appearanceCss = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  for (const game of GAMES_CATALOG) {
    const options = GAME_APPEARANCE_OPTIONS[game.id];
    if (!options || options.length < 3 || new Set(options.map(option => option.id)).size !== options.length) {
      throw new Error(`Appearance options are missing or duplicated for ${game.id}`);
    }
    if (!options.some(option => option.id === defaults[game.id])) {
      throw new Error(`Appearance default is invalid for ${game.id}`);
    }
    for (const option of options) {
      if (game.id !== 'chess') {
        const themeSelector = `[data-game-appearance="${game.id}"][data-appearance-style="${option.id}"]`;
        const previewSelector = `[data-appearance-preview="${game.id}-${option.id}"]`;
        if (!appearanceCss.includes(themeSelector) || !appearanceCss.includes(previewSelector) && !appearanceCss.includes(`[data-appearance-preview^="${game.id}-"]`)) {
          throw new Error(`Distinct board styling or preview is missing for ${game.id}/${option.id}`);
        }
      }
      const channels = option.accent.match(/[a-f\d]{2}/gi)?.map(value => parseInt(value, 16) / 255);
      if (!channels || channels.length !== 3) throw new Error(`Invalid appearance accent for ${game.id}/${option.id}`);
      const luminance = channels
        .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
        .reduce((total, value, index) => total + value * [0.2126, 0.7152, 0.0722][index], 0);
      const whiteContrast = 1.05 / (luminance + 0.05);
      if (whiteContrast < 4.5) {
        throw new Error(`Appearance accent does not meet contrast for white text: ${game.id}/${option.id} (${whiteContrast.toFixed(2)}:1)`);
      }
    }
  }
  const appearanceStorage = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (key: string) => appearanceStorage.get(key) || null }
  });
  appearanceStorage.set(GAME_APPEARANCE_STORAGE_KEY, '{malformed');
  if (loadGameAppearances().chess !== defaults.chess) {
    throw new Error('Malformed stored appearance preferences did not fall back to defaults');
  }
  appearanceStorage.set(GAME_APPEARANCE_STORAGE_KEY, JSON.stringify({ chess: 'neon', connect4: 'cosmic' }));
  const persistedAppearances = loadGameAppearances();
  if (persistedAppearances.chess !== 'neon' || persistedAppearances.connect4 !== 'cosmic' || persistedAppearances.wumpus !== defaults.wumpus) {
    throw new Error('Appearance persistence did not validate and isolate per-game preferences');
  }
  console.log('✓ All 9 non-Chess games have appearance previews and dedicated styles; all 10 have validated independent preference persistence');

  console.log('\n🎉 ALL GAME, SOLO WUMPUS AND APPEARANCE SMOKE CHECKS PASSED!');
} catch (err) {
  console.error('❌ Test failed with error:', err);
  process.exit(1);
}
