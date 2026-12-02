import assert from 'node:assert/strict';
import { ServerWerewolfGame } from '../server/games/werewolf';
import { AnimalAvatar, Player, WerewolfRole } from '../src/types/game';

function players(count: number): Player[] {
  const avatars: AnimalAvatar[] = ['dog', 'parrot', 'hamster', 'goldfish', 'chameleon'];
  return Array.from({ length: count }, (_, index) => ({
    id: `p${index + 1}`,
    name: `Player ${index + 1}`,
    avatar: avatars[index % avatars.length],
    isHost: index === 0,
    isReady: true,
    isConnected: true,
    score: 0,
    joinedAt: index
  }));
}

function makeGame(count = 5, voteMode: 'public' | 'anonymous' = 'public'): ServerWerewolfGame {
  return new ServerWerewolfGame(players(count), {
    randomInt: maxExclusive => maxExclusive - 1,
    now: () => 1_000_000,
    discussionSeconds: 75,
    voteMode
  });
}

function roleMap(game: ServerWerewolfGame): Map<string, WerewolfRole> {
  const state = game.getPublicState();
  return new Map(state.players.map(player => [
    player.id,
    game.getStateForPlayer(player.id).myRole!
  ]));
}

function doAllNightActions(
  game: ServerWerewolfGame,
  roles: Map<string, WerewolfRole>,
  attackTargetId: string,
  protectedTargetId: string,
  investigationTargetId: string
): void {
  const wolfId = [...roles].find(([, role]) => role === 'werewolf')![0];
  const seerId = [...roles].find(([, role]) => role === 'seer')![0];
  const doctorId = [...roles].find(([, role]) => role === 'doctor')![0];
  assert.equal(game.submitNightAction(wolfId, 'attack', attackTargetId).success, true);
  assert.equal(game.submitNightAction(doctorId, 'protect', protectedTargetId).success, true);
  assert.equal(game.submitNightAction(seerId, 'investigate', investigationTargetId).success, true);
}

function advanceToVoting(game: ServerWerewolfGame): void {
  assert.equal(game.getPublicState().phase, 'dawn');
  assert.equal(game.resolvePhaseTimeout(), true);
  assert.equal(game.getPublicState().phase, 'day-discussion');
  assert.equal(game.resolvePhaseTimeout(), true);
  assert.equal(game.getPublicState().phase, 'day-voting');
}

console.log('Testing Werewolf authoritative engine and private projections...');

assert.throws(() => makeGame(4), /between 5 and 8/);
assert.throws(() => makeGame(9), /between 5 and 8/);

const expectedRoles: Record<number, Record<WerewolfRole, number>> = {
  5: { werewolf: 1, seer: 1, doctor: 1, hunter: 0, villager: 2 },
  6: { werewolf: 1, seer: 1, doctor: 1, hunter: 1, villager: 2 },
  7: { werewolf: 2, seer: 1, doctor: 1, hunter: 1, villager: 2 },
  8: { werewolf: 2, seer: 1, doctor: 1, hunter: 1, villager: 3 }
};

for (let count = 5; count <= 8; count++) {
  const game = makeGame(count);
  const roles = roleMap(game);
  for (const role of Object.keys(expectedRoles[count]) as WerewolfRole[]) {
    assert.equal([...roles.values()].filter(candidate => candidate === role).length, expectedRoles[count][role]);
  }
  const publicState = game.getPublicState();
  assert.equal(publicState.myRole, null);
  assert.equal(publicState.wolfTeammates.length, 0);
  assert.ok(publicState.players.every(player => player.revealedRole === null));
  for (const [playerId, role] of roles) {
    const privateState = game.getStateForPlayer(playerId);
    assert.equal(privateState.myRole, role);
    assert.equal(privateState.myPlayerId, playerId);
    assert.ok(privateState.players.every(player => player.revealedRole === null));
    if (role === 'werewolf') {
      const expectedTeammates = [...roles].filter(([id, candidate]) => id !== playerId && candidate === 'werewolf').length;
      assert.equal(privateState.wolfTeammates.length, expectedTeammates);
    } else {
      assert.equal(privateState.wolfTeammates.length, 0);
    }
  }
}

const protectedGame = makeGame(5);
const fiveRoles = roleMap(protectedGame);
const fiveWolf = [...fiveRoles].find(([, role]) => role === 'werewolf')![0];
const fiveSeer = [...fiveRoles].find(([, role]) => role === 'seer')![0];
const fiveDoctor = [...fiveRoles].find(([, role]) => role === 'doctor')![0];
const protectedVillager = [...fiveRoles].find(([id, role]) => id !== fiveWolf && role === 'villager')![0];

assert.equal(protectedGame.resolvePhaseTimeout(), true);
assert.equal(protectedGame.getPublicState().phase, 'night');
assert.equal(protectedGame.submitNightAction(fiveSeer, 'attack', protectedVillager).success, false);
assert.equal(protectedGame.submitNightAction(fiveWolf, 'attack', fiveWolf).success, false);
assert.equal(protectedGame.submitNightAction(fiveWolf, 'attack', protectedVillager).success, true);
assert.equal(protectedGame.submitNightAction(fiveWolf, 'attack', protectedVillager).success, false);
assert.equal(protectedGame.submitNightAction(fiveDoctor, 'protect', protectedVillager).success, true);
assert.equal(protectedGame.submitNightAction(fiveSeer, 'investigate', fiveWolf).success, true);
assert.equal(protectedGame.getPublicState().phase, 'dawn');
assert.equal(protectedGame.getPublicState().players.every(player => player.isAlive), true);
assert.equal(protectedGame.getStateForPlayer(fiveSeer).investigationResults[0].result, 'WEREWOLF');
assert.equal(protectedGame.getStateForPlayer(fiveWolf).investigationResults.length, 0);
assert.equal(protectedGame.getStateForPlayer(fiveDoctor).investigationResults.length, 0);
assert.equal(protectedGame.getStateForPlayer(fiveSeer).phaseDurationSeconds, 8);

advanceToVoting(protectedGame);
const firstVictim = [...fiveRoles].find(([id]) => id !== fiveWolf && id !== fiveDoctor)![0];
const secondVictim = [...fiveRoles].find(([id]) => id !== fiveWolf && id !== fiveDoctor && id !== firstVictim)![0];
for (const [index, player] of protectedGame.getPublicState().players.entries()) {
  const targetId = index < 2 ? firstVictim : index < 4 ? secondVictim : 'skip';
  assert.equal(protectedGame.submitDayVote(player.id, targetId).success, true);
  if (index === 0) {
    assert.ok(protectedGame.getStateForPlayer(fiveWolf).publicVotes?.some(vote => vote.voterId === player.id));
  }
}
assert.equal(protectedGame.getPublicState().phase, 'night');
assert.equal(protectedGame.getPublicState().lastEliminatedPlayerId, null);
assert.equal(protectedGame.getPublicState().voteTally?.[firstVictim], 2);
assert.equal(protectedGame.getPublicState().voteTally?.[secondVictim], 2);

const repeatDoctorGame = makeGame(5);
const repeatRoles = roleMap(repeatDoctorGame);
const repeatWolfId = [...repeatRoles].find(([, role]) => role === 'werewolf')![0];
const repeatSeerId = [...repeatRoles].find(([, role]) => role === 'seer')![0];
const repeatDoctorId = [...repeatRoles].find(([, role]) => role === 'doctor')![0];
const repeatTargetId = [...repeatRoles].find(([id, role]) => id !== repeatWolfId && role === 'villager')![0];
repeatDoctorGame.resolvePhaseTimeout();
doAllNightActions(repeatDoctorGame, repeatRoles, repeatTargetId, repeatTargetId, repeatWolfId);
advanceToVoting(repeatDoctorGame);
for (const player of repeatDoctorGame.getPublicState().players) {
  assert.equal(repeatDoctorGame.submitDayVote(player.id, 'skip').success, true);
}
assert.equal(repeatDoctorGame.getPublicState().phase, 'night');
assert.equal(repeatDoctorGame.submitNightAction(repeatDoctorId, 'protect', repeatTargetId).success, false);
assert.equal(repeatDoctorGame.getStateForPlayer(repeatDoctorId).hasSubmittedAction, false);
assert.equal(repeatDoctorGame.submitNightAction(repeatSeerId, 'investigate', repeatWolfId).success, true);

const revengeGame = makeGame(6);
const revengeRoles = roleMap(revengeGame);
const revengeWolf = [...revengeRoles].find(([, role]) => role === 'werewolf')![0];
const revengeHunter = [...revengeRoles].find(([, role]) => role === 'hunter')![0];
const revengeSeer = [...revengeRoles].find(([, role]) => role === 'seer')![0];
const revengeDoctor = [...revengeRoles].find(([, role]) => role === 'doctor')![0];
const revengeProtected = [...revengeRoles].find(([id, role]) =>
  ![revengeWolf, revengeHunter, revengeDoctor, revengeSeer].includes(id) && role === 'villager'
)![0];
revengeGame.resolvePhaseTimeout();
assert.equal(revengeGame.submitNightAction(revengeWolf, 'attack', revengeHunter).success, true);
assert.equal(revengeGame.submitNightAction(revengeDoctor, 'protect', revengeProtected).success, true);
assert.equal(revengeGame.submitNightAction(revengeSeer, 'investigate', revengeWolf).success, true);
assert.equal(revengeGame.getPublicState().phase, 'dawn');
revengeGame.resolvePhaseTimeout();
assert.equal(revengeGame.getPublicState().phase, 'hunter-revenge');
assert.ok(revengeGame.getStateForPlayer(revengeHunter).eligibleTargetIds.includes(revengeWolf));
assert.equal(revengeGame.submitHunterRevenge(revengeHunter, revengeWolf).success, true);
assert.equal(revengeGame.getPublicState().winnerTeam, 'village');
assert.ok(revengeGame.getPublicState().players.every(player => player.revealedRole));

const dayRevengeGame = makeGame(6);
const dayRevengeRoles = roleMap(dayRevengeGame);
const dayRevengeWolf = [...dayRevengeRoles].find(([, role]) => role === 'werewolf')![0];
const dayRevengeHunter = [...dayRevengeRoles].find(([, role]) => role === 'hunter')![0];
dayRevengeGame.resolvePhaseTimeout();
dayRevengeGame.resolvePhaseTimeout();
dayRevengeGame.resolvePhaseTimeout();
dayRevengeGame.resolvePhaseTimeout();
assert.equal(dayRevengeGame.getPublicState().phase, 'day-voting');
for (const player of dayRevengeGame.getPublicState().players) {
  assert.equal(dayRevengeGame.submitDayVote(player.id, dayRevengeHunter).success, true);
}
assert.equal(dayRevengeGame.getPublicState().phase, 'hunter-revenge');
assert.equal(dayRevengeGame.getPublicState().phaseDurationSeconds, 12);
assert.equal(dayRevengeGame.submitHunterRevenge(dayRevengeHunter, dayRevengeWolf).success, true);
assert.equal(dayRevengeGame.getPublicState().winnerTeam, 'village');

const victoryGame = makeGame(5);
const victoryRoles = roleMap(victoryGame);
const victoryWolf = [...victoryRoles].find(([, role]) => role === 'werewolf')![0];
victoryGame.resolvePhaseTimeout();
victoryGame.resolvePhaseTimeout();
victoryGame.resolvePhaseTimeout();
victoryGame.resolvePhaseTimeout();
assert.equal(victoryGame.getPublicState().phase, 'day-voting');
for (const player of victoryGame.getPublicState().players) {
  assert.equal(victoryGame.submitDayVote(player.id, victoryWolf).success, true);
}
assert.equal(victoryGame.getPublicState().winnerTeam, 'village');
assert.equal(victoryGame.getPublicState().phase, 'match-over');
assert.equal(victoryGame.submitDayVote(victoryWolf, 'skip').success, false);

const anonymousGame = makeGame(5, 'anonymous');
const anonymousRoles = roleMap(anonymousGame);
anonymousGame.resolvePhaseTimeout();
anonymousGame.resolvePhaseTimeout();
anonymousGame.resolvePhaseTimeout();
anonymousGame.resolvePhaseTimeout();
assert.equal(anonymousGame.getPublicState().phase, 'day-voting');
const anonTarget = [...anonymousRoles].find(([, role]) => role === 'villager')![0];
assert.equal(anonymousGame.submitDayVote('p1', anonTarget).success, true);
assert.equal(anonymousGame.getStateForPlayer('p2').publicVotes, null);
assert.equal(anonymousGame.getStateForPlayer('p2').players.find(player => player.id === 'p1')?.hasSubmittedAction, false);

const afkVoteGame = makeGame(5);
afkVoteGame.resolvePhaseTimeout();
afkVoteGame.resolvePhaseTimeout();
afkVoteGame.resolvePhaseTimeout();
afkVoteGame.resolvePhaseTimeout();
assert.equal(afkVoteGame.getPublicState().phase, 'day-voting');
assert.equal(afkVoteGame.resolvePhaseTimeout(), true);
assert.equal(afkVoteGame.getPublicState().voteTally?.skip, 5);
assert.equal(afkVoteGame.getPublicState().lastEliminatedPlayerId, null);

const disconnectGame = makeGame(5);
const disconnectRoles = roleMap(disconnectGame);
const disconnected = [...disconnectRoles].find(([, role]) => role === 'seer')![0];
assert.equal(disconnectGame.setPlayerConnected(disconnected, false), true);
assert.equal(disconnectGame.expireDisconnectedPlayer(disconnected), true);
const disconnectedState = disconnectGame.getPublicState();
assert.equal(disconnectedState.players.find(player => player.id === disconnected)?.isAlive, false);
assert.equal(disconnectedState.players.find(player => player.id === disconnected)?.revealedRole, 'seer');
assert.equal(disconnectGame.expireDisconnectedPlayer(disconnected), false);

const packVictoryGame = makeGame(5);
const packVictoryRoles = roleMap(packVictoryGame);
for (let round = 0; round < 3; round++) {
  const state = packVictoryGame.getPublicState();
  if (state.phase === 'role-reveal') packVictoryGame.resolvePhaseTimeout();
  if (packVictoryGame.getPublicState().phase === 'night') packVictoryGame.resolvePhaseTimeout();
  if (packVictoryGame.getPublicState().phase === 'dawn') packVictoryGame.resolvePhaseTimeout();
  if (packVictoryGame.getPublicState().phase === 'day-discussion') packVictoryGame.resolvePhaseTimeout();
  assert.equal(packVictoryGame.getPublicState().phase, 'day-voting');
  const target = packVictoryGame.getPublicState().players.find(player =>
    player.isAlive && packVictoryRoles.get(player.id) !== 'werewolf'
  );
  assert.ok(target, `Expected a living non-Werewolf for pack victory round ${round}.`);
  const targetId = target.id;
  for (const player of packVictoryGame.getPublicState().players.filter(candidate => candidate.isAlive)) {
    assert.equal(packVictoryGame.submitDayVote(player.id, targetId).success, true);
  }
}
assert.equal(packVictoryGame.getPublicState().winnerTeam, 'werewolves');
assert.equal(packVictoryGame.getPublicState().players.filter(player => player.isAlive).length, 2);

console.log('✓ Werewolf role scaling, private state, night actions, protection, votes, revenge, wins and disconnects passed');
