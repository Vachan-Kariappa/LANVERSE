import { ServerBlockadeGame } from '../server/games/blockade';
import { BlockadePawn, BlockadeWall, Player } from '../src/types/game';

const players: Player[] = [
  { id: 'p1', name: 'North', avatar: 'dog', isHost: true, isReady: true, isConnected: true, score: 0, joinedAt: 1 },
  { id: 'p2', name: 'South', avatar: 'parrot', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: 2 },
  { id: 'p3', name: 'East', avatar: 'hamster', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: 3 },
  { id: 'p4', name: 'West', avatar: 'goldfish', isHost: false, isReady: true, isConnected: true, score: 0, joinedAt: 4 }
];

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function internals(game: ServerBlockadeGame): {
  pawns: BlockadePawn[];
  walls: BlockadeWall[];
  wallsRemaining: Record<string, number>;
  currentTurnIndex: number;
} {
  return game as unknown as {
    pawns: BlockadePawn[];
    walls: BlockadeWall[];
    wallsRemaining: Record<string, number>;
    currentTurnIndex: number;
  };
}

console.log('Testing Blockade engine...');

const duel = new ServerBlockadeGame(players.slice(0, 2), 'duel');
const duelState = duel.getState();
assert(duelState.pawns[0].position.row === 8 && duelState.pawns[0].position.col === 4, 'Duel player 1 start incorrect');
assert(duelState.pawns[1].position.row === 0 && duelState.pawns[1].position.col === 4, 'Duel player 2 start incorrect');
assert(duelState.wallsRemaining.p1 === 10 && duelState.wallsRemaining.p2 === 10, 'Duel wall inventory incorrect');
assert(duelState.currentTurnPlayerId === 'p1', 'Duel turn order is not deterministic');
assert(new ServerBlockadeGame(players.slice(0, 2), 'duel').getState().currentTurnPlayerId === 'p1', 'Duel turn order changed between restarts');
let wrongTurn = duel.movePawn('p2', 1, 4);
assert(!wrongTurn.success, 'Out-of-turn move was accepted');
assert(duel.movePawn('p1', 7, 4).success, 'Normal orthogonal move failed');
assert(duel.movePawn('p1', 6, 4).success === false, 'Duplicate/out-of-turn action was accepted');

const ffa = new ServerBlockadeGame(players, 'free-for-all');
const ffaState = ffa.getState();
assert(ffaState.pawns[0].position.row === 0 && ffaState.pawns[0].position.col === 4 && ffaState.pawns[0].goal === 'south', 'North player setup incorrect');
assert(ffaState.pawns[1].position.row === 8 && ffaState.pawns[1].position.col === 4 && ffaState.pawns[1].goal === 'north', 'South player setup incorrect');
assert(ffaState.pawns[2].position.row === 4 && ffaState.pawns[2].position.col === 8 && ffaState.pawns[2].goal === 'west', 'East player setup incorrect');
assert(ffaState.pawns[3].position.row === 4 && ffaState.pawns[3].position.col === 0 && ffaState.pawns[3].goal === 'east', 'West player setup incorrect');
assert(Object.values(ffaState.wallsRemaining).every(count => count === 5), 'Free-for-All wall inventory incorrect');
assert(ffaState.pawns.every(pawn => pawn.color), 'Player colours were not assigned');
let rejectedCount = false;
try {
  new ServerBlockadeGame(players.slice(0, 3), 'duel');
} catch {
  rejectedCount = true;
}
assert(rejectedCount, 'Duel accepted an invalid player count');

const jump = new ServerBlockadeGame(players.slice(0, 2), 'duel');
const jumpInternal = internals(jump);
jumpInternal.pawns[0].position = { row: 4, col: 4 };
jumpInternal.pawns[1].position = { row: 3, col: 4 };
assert(jump.getLegalMoves('p1').some(move => move.row === 2 && move.col === 4), 'Straight jump was not offered');
assert(jump.movePawn('p1', 2, 4).success, 'Straight jump failed');

const boundarySidestep = new ServerBlockadeGame(players.slice(0, 2), 'duel');
const boundaryInternal = internals(boundarySidestep);
boundaryInternal.pawns[0].position = { row: 1, col: 4 };
boundaryInternal.pawns[1].position = { row: 0, col: 4 };
const boundaryMoves = boundarySidestep.getLegalMoves('p1');
assert(boundaryMoves.some(move => move.row === 0 && move.col === 3), 'Boundary diagonal sidestep left missing');
assert(boundaryMoves.some(move => move.row === 0 && move.col === 5), 'Boundary diagonal sidestep right missing');

const wallSidestep = new ServerBlockadeGame(players.slice(0, 2), 'duel');
const wallSidestepInternal = internals(wallSidestep);
wallSidestepInternal.pawns[0].position = { row: 4, col: 4 };
wallSidestepInternal.pawns[1].position = { row: 3, col: 4 };
wallSidestepInternal.walls.push({ id: 'blocking-jump', playerId: 'p2', orientation: 'horizontal', row: 2, col: 4 });
const sideMoves = wallSidestep.getLegalMoves('p1');
assert(sideMoves.some(move => move.row === 3 && move.col === 3), 'Wall-blocked jump did not allow left sidestep');
assert(sideMoves.some(move => move.row === 3 && move.col === 5), 'Wall-blocked jump did not allow right sidestep');

const multiplePawns = new ServerBlockadeGame(players, 'free-for-all');
const multipleInternal = internals(multiplePawns);
multipleInternal.pawns[0].position = { row: 4, col: 4 };
multipleInternal.pawns[1].position = { row: 3, col: 4 };
multipleInternal.pawns[2].position = { row: 4, col: 3 };
const multipleMoves = multiplePawns.getLegalMoves('p1');
assert(multipleMoves.some(move => move.row === 2 && move.col === 4), 'Jump over first adjacent pawn failed');
assert(multipleMoves.some(move => move.row === 4 && move.col === 2), 'Jump over second adjacent pawn failed');

const wallGame = new ServerBlockadeGame(players.slice(0, 2), 'duel');
assert(wallGame.placeWall('p1', 'horizontal', 4, 4).success, 'Valid horizontal wall rejected');
assert(wallGame.getState().wallsRemaining.p1 === 9, 'Wall inventory was not decremented');
assert(!wallGame.placeWall('p2', 'horizontal', 4, 5).success, 'Overlapping horizontal wall accepted');
assert(!wallGame.placeWall('p2', 'vertical', 4, 4).success, 'Crossing wall accepted');
assert(!wallGame.placeWall('p2', 'vertical', 8, 0).success, 'Out-of-board wall accepted');
assert(!wallGame.placeWall('p2', 'horizontal', 0, 8).success, 'Out-of-board wall accepted');

const blockedMove = new ServerBlockadeGame(players.slice(0, 2), 'duel');
const blockedInternal = internals(blockedMove);
blockedInternal.walls.push({ id: 'block-start', playerId: 'p2', orientation: 'horizontal', row: 7, col: 4 });
assert(!blockedMove.getLegalMoves('p1').some(move => move.row === 7 && move.col === 4), 'Wall collision did not block movement');

const inventory = new ServerBlockadeGame(players.slice(0, 2), 'duel');
internals(inventory).wallsRemaining.p1 = 0;
assert(!inventory.placeWall('p1', 'horizontal', 0, 0).success, 'Player with no walls placed a wall');

const route = new ServerBlockadeGame(players.slice(0, 2), 'duel');
for (const [index, col] of [0, 2, 4, 6].entries()) {
  assert(route.placeWall('p1', 'horizontal', 7, col).success, `Path setup wall ${index} rejected`);
  assert(route.movePawn('p2', index + 1, 4).success, `Path setup opposing move ${index} failed`);
}
const routeDenied = route.placeWall('p1', 'vertical', 7, 7);
assert(!routeDenied.success && routeDenied.message?.includes('route'), 'BFS did not reject a wall that traps a player');

const opponentsRoute = new ServerBlockadeGame(players.slice(0, 2), 'duel');
for (const col of [0, 2, 4, 6]) {
  assert(opponentsRoute.placeWall('p1', 'horizontal', 0, col).success, 'Opponent-route wall setup rejected');
  assert(opponentsRoute.placeWall('p2', 'horizontal', 4, col).success, 'Opponent turn advance wall rejected');
}
const trapOpponent = opponentsRoute.placeWall('p1', 'vertical', 0, 7);
assert(!trapOpponent.success && trapOpponent.message?.includes('route'), 'BFS did not check a non-active player route');

for (let index = 0; index < 4; index++) {
  const game = new ServerBlockadeGame(players, 'free-for-all');
  const state = internals(game);
  state.currentTurnIndex = index;
  const pawn = state.pawns[index];
  const safePositions = [{ row: 1, col: 1 }, { row: 1, col: 7 }, { row: 7, col: 1 }, { row: 7, col: 7 }];
  state.pawns.forEach((otherPawn, otherIndex) => {
    if (otherIndex !== index) otherPawn.position = safePositions[otherIndex];
  });
  const destination = pawn.goal === 'north' ? { row: 0, col: 4 }
    : pawn.goal === 'south' ? { row: 8, col: 4 }
      : pawn.goal === 'east' ? { row: 4, col: 8 }
        : { row: 4, col: 0 };
  pawn.position = pawn.goal === 'north' ? { row: 1, col: 4 }
    : pawn.goal === 'south' ? { row: 7, col: 4 }
      : pawn.goal === 'east' ? { row: 4, col: 7 }
        : { row: 4, col: 1 };
  assert(game.movePawn(pawn.playerId, destination.row, destination.col).success, `${pawn.goal} edge goal move failed`);
  assert(game.getWinner() === pawn.playerId, `${pawn.goal} edge victory not detected`);
  assert(!game.movePawn(pawn.playerId, destination.row, destination.col).success, 'Action after victory was accepted');
}

const cloneTest = new ServerBlockadeGame(players.slice(0, 2), 'duel');
const snapshot = cloneTest.getState();
snapshot.pawns[0].position.row = 0;
snapshot.wallsRemaining.p1 = 0;
assert(cloneTest.getState().pawns[0].position.row === 8, 'Serialized state leaked pawn mutation');
assert(cloneTest.getState().wallsRemaining.p1 === 10, 'Serialized state leaked inventory mutation');
const restarted = new ServerBlockadeGame(players.slice(0, 2), 'duel').getState();
assert(restarted.walls.length === 0 && restarted.wallsRemaining.p1 === 10 && restarted.turnNumber === 0, 'Restart state was not clean');

console.log('✓ Blockade duel, Free-for-All, moves, jumps, sidesteps, walls, BFS, victory, serialization and restart passed');
