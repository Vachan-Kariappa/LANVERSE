import { randomInt as secureRandomInt } from 'node:crypto';
import {
  AnimalAvatar,
  Player,
  WerewolfChatMessage,
  WerewolfGameEvent,
  WerewolfGameState,
  WerewolfInvestigationResult,
  WerewolfPhase,
  WerewolfRole,
  WerewolfTeam,
  WerewolfVoteMode
} from '../../src/types/game';

const ROLE_COUNTS: Record<number, Record<WerewolfRole, number>> = {
  5: { werewolf: 1, seer: 1, doctor: 1, hunter: 0, villager: 2 },
  6: { werewolf: 1, seer: 1, doctor: 1, hunter: 1, villager: 2 },
  7: { werewolf: 2, seer: 1, doctor: 1, hunter: 1, villager: 2 },
  8: { werewolf: 2, seer: 1, doctor: 1, hunter: 1, villager: 3 }
};

const PHASE_DURATIONS: Record<WerewolfPhase, number> = {
  'role-reveal': 10,
  night: 25,
  dawn: 8,
  'hunter-revenge': 12,
  'day-discussion': 60,
  'day-voting': 25,
  'match-over': 0
};
const EVENT_LIMIT = 100;

interface WerewolfEngineOptions {
  randomInt?: (maxExclusive: number) => number;
  now?: () => number;
  discussionSeconds?: number;
  voteMode?: WerewolfVoteMode;
}

interface NightChoice {
  targetId: string;
}

export class ServerWerewolfGame {
  private readonly randomInt: (maxExclusive: number) => number;
  private readonly now: () => number;
  private readonly players: {
    id: string;
    name: string;
    avatar: AnimalAvatar;
    isAlive: boolean;
    isConnected: boolean;
  }[];
  private readonly playerById = new Map<string, ServerWerewolfGame['players'][number]>();
  private readonly roles = new Map<string, WerewolfRole>();
  private readonly seerResults = new Map<string, WerewolfInvestigationResult[]>();
  private readonly nightActions = new Map<string, NightChoice>();
  private readonly wolfVotes = new Map<string, string>();
  private readonly dayVotes = new Map<string, string>();
  private readonly hunterRevengeUsed = new Set<string>();
  private readonly events: WerewolfGameEvent[] = [];
  private phase: WerewolfPhase = 'role-reveal';
  private phaseEndsAt: number;
  private phaseDurationSeconds = PHASE_DURATIONS['role-reveal'];
  private nightNumber = 0;
  private eventSequence = 0;
  private lastDoctorTargetId: string | null = null;
  private pendingAttackTargetId: string | null = null;
  private pendingHunterId: string | null = null;
  private revengeReturnPhase: 'day-discussion' | 'night' = 'day-discussion';
  private lastEliminatedPlayerId: string | null = null;
  private voteTally: Record<string, number> | null = null;
  private winnerTeam: WerewolfTeam | null = null;
  private winnerReason: string | null = null;
  private readonly discussionSeconds: number;
  private readonly voteMode: WerewolfVoteMode;

  constructor(players: Player[], options: WerewolfEngineOptions = {}) {
    if (players.length < 5 || players.length > 8) {
      throw new Error('Werewolf requires between 5 and 8 players.');
    }
    if (new Set(players.map(player => player.id)).size !== players.length) {
      throw new Error('Werewolf player IDs must be unique.');
    }

    this.randomInt = options.randomInt || secureRandomInt;
    this.now = options.now || Date.now;
    this.discussionSeconds = Number.isInteger(options.discussionSeconds) &&
      options.discussionSeconds! >= 60 && options.discussionSeconds! <= 90
      ? options.discussionSeconds!
      : 60;
    this.voteMode = options.voteMode === 'anonymous' ? 'anonymous' : 'public';
    this.players = players.map(player => ({
      id: player.id,
      name: player.name,
      avatar: player.avatar,
      isAlive: true,
      isConnected: player.isConnected
    }));
    this.players.forEach(player => this.playerById.set(player.id, player));
    this.assignRoles(players.length);
    this.phaseEndsAt = this.now() + this.phaseDurationSeconds * 1000;
    this.recordEvent('phase', 'The village gathers. Your role is known only to you.');
  }

  public getPublicState(): WerewolfGameState {
    return this.createSnapshot('', []);
  }

  public getStateForPlayer(playerId: string, chatMessages: WerewolfChatMessage[] = []): WerewolfGameState {
    if (!this.playerById.has(playerId)) throw new Error('Player is not part of this Werewolf match.');
    return this.createSnapshot(playerId, chatMessages);
  }

  public submitNightAction(
    playerId: string,
    action: 'attack' | 'investigate' | 'protect',
    targetId: string
  ): { success: boolean; message?: string } {
    if (this.phase !== 'night') return this.reject('Night actions are not currently being accepted.');
    const actor = this.playerById.get(playerId);
    const target = this.playerById.get(targetId);
    if (!actor || !actor.isAlive || !actor.isConnected) return this.reject('Only connected living players may act.');
    if (!target || !target.isAlive) return this.reject('That target is not alive.');

    const role = this.roles.get(playerId);
    if (action === 'attack') {
      if (role !== 'werewolf') return this.reject('Only living Werewolves may vote for a night target.');
      if (this.roles.get(targetId) === 'werewolf') return this.reject('Werewolves cannot target another Werewolf.');
      if (this.wolfVotes.has(playerId)) return this.reject('Your Werewolf vote has already been submitted.');
      this.wolfVotes.set(playerId, targetId);
    } else if (action === 'investigate') {
      if (role !== 'seer') return this.reject('Only the Seer may investigate a player.');
      if (this.nightActions.has(playerId)) return this.reject('Your night action has already been submitted.');
      this.nightActions.set(playerId, { targetId });
      this.seerResults.set(playerId, [
        ...(this.seerResults.get(playerId) || []),
        {
          targetId,
          targetName: target.name,
          result: this.roles.get(targetId) === 'werewolf' ? 'WEREWOLF' : 'VILLAGE',
          night: this.nightNumber
        }
      ]);
    } else {
      if (role !== 'doctor') return this.reject('Only the Doctor may protect a player.');
      if (this.nightActions.has(playerId)) return this.reject('Your night action has already been submitted.');
      if (targetId === this.lastDoctorTargetId) {
        return this.reject('The Doctor cannot protect the same player on consecutive nights.');
      }
      this.nightActions.set(playerId, { targetId });
      this.lastDoctorTargetId = targetId;
    }

    if (this.areNightActionsComplete()) this.resolveNight();
    return { success: true };
  }

  public submitDayVote(playerId: string, targetId: string | 'skip'): { success: boolean; message?: string } {
    if (this.phase !== 'day-voting') return this.reject('Day voting is not currently open.');
    const voter = this.playerById.get(playerId);
    if (!voter || !voter.isAlive || !voter.isConnected) return this.reject('Only connected living players may vote.');
    if (this.dayVotes.has(playerId)) return this.reject('Your vote has already been submitted.');
    if (targetId !== 'skip') {
      const target = this.playerById.get(targetId);
      if (!target || !target.isAlive) return this.reject('That voting target is not alive.');
    }
    this.dayVotes.set(playerId, targetId);
    if (this.areDayVotesComplete()) this.resolveDayVotes();
    return { success: true };
  }

  public submitHunterRevenge(playerId: string, targetId: string): { success: boolean; message?: string } {
    if (this.phase !== 'hunter-revenge' || playerId !== this.pendingHunterId) {
      return this.reject('You do not have a Hunter revenge action pending.');
    }
    const hunter = this.playerById.get(playerId);
    const target = this.playerById.get(targetId);
    if (this.roles.get(playerId) !== 'hunter' || !hunter?.isConnected) {
      return this.reject('Only the connected eliminated Hunter may take revenge.');
    }
    if (!target || !target.isAlive || targetId === playerId) {
      return this.reject('Choose a different living player.');
    }

    this.pendingHunterId = null;
    this.eliminate(targetId, 'The Hunter chose them during revenge.');
    this.finishRevenge();
    return { success: true };
  }

  public resolvePhaseTimeout(): boolean {
    if (this.phase === 'match-over') return false;
    switch (this.phase) {
      case 'role-reveal':
        this.beginNight();
        return true;
      case 'night':
        this.resolveNight();
        return true;
      case 'dawn':
        if (this.pendingHunterId) this.beginHunterRevenge('day-discussion');
        else if (this.getVictoryTeam()) this.declareWinner(this.getVictoryTeam()!, 'The village balance was decided at dawn.');
        else this.beginDiscussion();
        return true;
      case 'hunter-revenge':
        this.pendingHunterId = null;
        this.finishRevenge();
        return true;
      case 'day-discussion':
        this.beginDayVoting();
        return true;
      case 'day-voting':
        this.resolveDayVotes();
        return true;
      default:
        return false;
    }
  }

  public setPlayerConnected(playerId: string, isConnected: boolean): boolean {
    const player = this.playerById.get(playerId);
    if (!player || player.isConnected === isConnected) return false;
    player.isConnected = isConnected;
    this.recordEvent('disconnect', `${player.name} ${isConnected ? 'reconnected' : 'disconnected'}.`, playerId);
    return true;
  }

  public expireDisconnectedPlayer(playerId: string): boolean {
    const player = this.playerById.get(playerId);
    if (!player || player.isConnected || !player.isAlive || this.phase === 'match-over') return false;
    this.eliminate(playerId, `${player.name} was eliminated after disconnecting.`);
    const winner = this.getVictoryTeam();
    if (winner) {
      this.declareWinner(winner, 'The teams reached a victory condition after a disconnect.');
      return true;
    }

    if (this.phase === 'hunter-revenge' && this.pendingHunterId === playerId) {
      this.pendingHunterId = null;
      this.finishRevenge();
    } else if (this.phase === 'night' && this.areNightActionsComplete()) {
      this.resolveNight();
    } else if (this.phase === 'day-voting' && this.areDayVotesComplete()) {
      this.resolveDayVotes();
    }
    return true;
  }

  public getAllowedChatChannel(playerId: string): 'village' | 'wolves' | 'ghosts' | null {
    const player = this.playerById.get(playerId);
    if (!player || !player.isConnected || this.phase === 'match-over') return null;
    if (!player.isAlive) return 'ghosts';
    if (this.phase === 'night' && this.roles.get(playerId) === 'werewolf') return 'wolves';
    if (this.phase === 'day-discussion') return 'village';
    return null;
  }

  public getWinnerTeam(): WerewolfTeam | null {
    return this.winnerTeam;
  }

  public destroy(): void {
    this.pendingHunterId = null;
    this.pendingAttackTargetId = null;
    this.phase = 'match-over';
    this.phaseEndsAt = 0;
    this.phaseDurationSeconds = 0;
  }

  private createSnapshot(playerId: string, chatMessages: WerewolfChatMessage[]): WerewolfGameState {
    const ownRole = this.roles.get(playerId) || null;
    const ownNightAction = this.nightActions.get(playerId);
    const ownVote = this.dayVotes.get(playerId);
    const ownWolfVote = this.wolfVotes.get(playerId);
    const revengeTarget = this.phase === 'hunter-revenge' && this.pendingHunterId === playerId;
    const hasSubmittedAction = Boolean(
      ownNightAction || ownVote !== undefined || ownWolfVote
    );
    const publicVotes = this.phase === 'day-voting' && this.voteMode === 'public'
      ? [...this.dayVotes].map(([voterId, targetId]) => ({ voterId, targetId }))
      : null;
    const players = this.players.map(player => {
      const revealedRole = !player.isAlive || this.phase === 'match-over'
        ? this.roles.get(player.id) || null
        : null;
      return {
        ...player,
        revealedRole,
        hasSubmittedAction: this.phase === 'day-voting' && this.voteMode === 'public'
          ? this.dayVotes.has(player.id)
          : player.id === playerId && hasSubmittedAction
      };
    });

    let eligibleTargetIds: string[] = [];
    if (this.phase === 'night' && ownRole === 'werewolf') {
      eligibleTargetIds = this.players
        .filter(player => player.isAlive && this.roles.get(player.id) !== 'werewolf')
        .map(player => player.id);
    } else if (this.phase === 'night' && ownRole === 'seer') {
      eligibleTargetIds = this.players.filter(player => player.isAlive).map(player => player.id);
    } else if (this.phase === 'night' && ownRole === 'doctor') {
      eligibleTargetIds = this.players
        .filter(player => player.isAlive && player.id !== this.lastDoctorTargetId)
        .map(player => player.id);
    } else if (revengeTarget) {
      eligibleTargetIds = this.players.filter(player => player.isAlive).map(player => player.id);
    }

    const wolfTeammates = ownRole === 'werewolf'
      ? players.filter(player => player.id !== playerId && this.roles.get(player.id) === 'werewolf')
        .map(({ id, name, avatar }) => ({ id, name, avatar }))
      : [];
    const resultTarget = ownWolfVote || ownNightAction?.targetId ||
      (typeof ownVote === 'string' && ownVote !== 'skip' ? ownVote : null);

    return {
      phase: this.phase,
      phaseEndsAt: this.phaseEndsAt,
      phaseDurationSeconds: this.phaseDurationSeconds,
      nightNumber: this.nightNumber,
      players,
      myPlayerId: playerId,
      myRole: ownRole,
      wolfTeammates,
      investigationResults: [...(this.seerResults.get(playerId) || [])],
      eligibleTargetIds,
      hasSubmittedAction,
      myActionTargetId: resultTarget || null,
      voteMode: this.voteMode,
      publicVotes,
      voteTally: this.voteTally ? { ...this.voteTally } : null,
      lastEliminatedPlayerId: this.lastEliminatedPlayerId,
      winnerTeam: this.winnerTeam,
      winnerReason: this.winnerReason,
      chatMessages: chatMessages.map(message => ({ ...message })),
      events: this.events.map(event => ({ ...event }))
    };
  }

  private assignRoles(playerCount: number): void {
    const counts = ROLE_COUNTS[playerCount];
    const roles: WerewolfRole[] = [];
    (Object.keys(counts) as WerewolfRole[]).forEach(role => {
      for (let count = 0; count < counts[role]; count++) roles.push(role);
    });
    for (let index = roles.length - 1; index > 0; index--) {
      const swapIndex = this.randomInt(index + 1);
      if (!Number.isInteger(swapIndex) || swapIndex < 0 || swapIndex > index) {
        throw new Error('Random source returned an invalid Werewolf role shuffle index.');
      }
      [roles[index], roles[swapIndex]] = [roles[swapIndex], roles[index]];
    }
    this.players.forEach((player, index) => this.roles.set(player.id, roles[index]));
  }

  private areNightActionsComplete(): boolean {
    const living = this.players.filter(player => player.isAlive && player.isConnected);
    const livingWolves = living.filter(player => this.roles.get(player.id) === 'werewolf');
    const seer = living.find(player => this.roles.get(player.id) === 'seer');
    const doctor = living.find(player => this.roles.get(player.id) === 'doctor');
    return livingWolves.every(player => this.wolfVotes.has(player.id)) &&
      (!seer || this.nightActions.has(seer.id)) &&
      (!doctor || this.nightActions.has(doctor.id));
  }

  private resolveNight(): void {
    if (this.phase !== 'night') return;
    const counts = new Map<string, number>();
    this.wolfVotes.forEach(targetId => counts.set(targetId, (counts.get(targetId) || 0) + 1));
    const highest = Math.max(0, ...counts.values());
    const tiedTargets = [...counts].filter(([, votes]) => votes === highest && highest > 0).map(([id]) => id);
    this.pendingAttackTargetId = tiedTargets.length
      ? tiedTargets[this.randomInt(tiedTargets.length)]
      : null;

    const doctor = this.players.find(player =>
      player.isAlive && this.roles.get(player.id) === 'doctor'
    );
    const protectedTarget = doctor ? this.nightActions.get(doctor.id)?.targetId : undefined;
    const attackedId = this.pendingAttackTargetId;
    this.pendingHunterId = null;
    this.lastEliminatedPlayerId = null;

    if (attackedId && attackedId !== protectedTarget && this.playerById.get(attackedId)?.isAlive) {
      this.eliminate(attackedId, 'The village wakes to an attack.');
      if (this.roles.get(attackedId) === 'hunter' && !this.hunterRevengeUsed.has(attackedId)) {
        this.hunterRevengeUsed.add(attackedId);
        this.pendingHunterId = attackedId;
      }
    } else if (attackedId && attackedId === protectedTarget) {
      this.recordEvent('protected', 'A protective force stopped the night attack.');
    } else {
      this.recordEvent('phase', 'The village wakes without casualties.');
    }

    this.pendingAttackTargetId = null;
    this.wolfVotes.clear();
    this.nightActions.clear();
    this.phaseDurationSeconds = PHASE_DURATIONS.dawn;
    this.setPhase('dawn', 'Dawn breaks. The village sees what the night has left behind.');
  }

  private beginHunterRevenge(returnPhase: 'day-discussion' | 'night'): void {
    if (!this.pendingHunterId) return;
    this.revengeReturnPhase = returnPhase;
    this.phaseDurationSeconds = PHASE_DURATIONS['hunter-revenge'];
    this.setPhase('hunter-revenge', 'The Hunter has one final shot.');
  }

  private finishRevenge(): void {
    this.pendingHunterId = null;
    const winner = this.getVictoryTeam();
    if (winner) {
      this.declareWinner(winner, 'The teams reached a victory condition after the Hunter’s Revenge.');
      return;
    }
    if (this.revengeReturnPhase === 'night') this.beginNight();
    else this.beginDiscussion();
  }

  private beginDiscussion(): void {
    this.pendingHunterId = null;
    this.phaseDurationSeconds = this.discussionSeconds;
    this.setPhase('day-discussion', 'Day discussion begins. Debate before the vote.');
  }

  private beginDayVoting(): void {
    this.dayVotes.clear();
    this.voteTally = null;
    this.phaseDurationSeconds = PHASE_DURATIONS['day-voting'];
    this.setPhase('day-voting', 'Day voting is open. Choose a player or Skip.');
    if (this.areDayVotesComplete()) this.resolveDayVotes();
  }

  private areDayVotesComplete(): boolean {
    return this.players
      .filter(player => player.isAlive && player.isConnected)
      .every(player => this.dayVotes.has(player.id));
  }

  private resolveDayVotes(): void {
    if (this.phase !== 'day-voting') return;
    for (const player of this.players) {
      if (player.isAlive && !this.dayVotes.has(player.id)) {
        this.dayVotes.set(player.id, 'skip');
      }
    }
    const tally: Record<string, number> = {};
    this.dayVotes.forEach(targetId => {
      tally[targetId] = (tally[targetId] || 0) + 1;
    });
    this.voteTally = tally;
    const highCount = Math.max(0, ...Object.values(tally));
    const leaders = Object.keys(tally).filter(targetId => tally[targetId] === highCount && highCount > 0);
    const eliminatedId = leaders.length === 1 && leaders[0] !== 'skip' ? leaders[0] : null;
    this.lastEliminatedPlayerId = eliminatedId;
    if (!eliminatedId) {
      this.recordEvent('vote-result', leaders.length > 1
        ? 'The vote was tied. No one was eliminated.'
        : 'The village chose to skip the vote.');
      this.beginNight();
      return;
    }

    this.eliminate(eliminatedId, 'The village voted to eliminate this player.');
    const targetRole = this.roles.get(eliminatedId);
    if (targetRole === 'hunter' && !this.hunterRevengeUsed.has(eliminatedId)) {
      this.hunterRevengeUsed.add(eliminatedId);
      if (this.playerById.get(eliminatedId)?.isConnected) {
        this.pendingHunterId = eliminatedId;
        this.beginHunterRevenge('night');
        return;
      }
    }
    const winner = this.getVictoryTeam();
    if (winner) this.declareWinner(winner, 'The village vote decided the match.');
    else this.beginNight();
  }

  private beginNight(): void {
    const winner = this.getVictoryTeam();
    if (winner) {
      this.declareWinner(winner, 'The teams reached a victory condition.');
      return;
    }
    this.nightNumber += 1;
    this.lastEliminatedPlayerId = null;
    this.wolfVotes.clear();
    this.nightActions.clear();
    this.dayVotes.clear();
    this.phaseDurationSeconds = PHASE_DURATIONS.night;
    this.setPhase('night', `Night ${this.nightNumber}. Werewolves, Seer and Doctor act in secret.`);
    if (this.areNightActionsComplete()) this.resolveNight();
  }

  private eliminate(playerId: string, message: string): void {
    const player = this.playerById.get(playerId);
    if (!player || !player.isAlive) return;
    player.isAlive = false;
    this.lastEliminatedPlayerId = playerId;
    this.recordEvent('elimination', `${player.name} was eliminated. Their role was ${this.roles.get(playerId)}.`, playerId);
  }

  private getVictoryTeam(): WerewolfTeam | null {
    const living = this.players.filter(player => player.isAlive);
    const wolves = living.filter(player => this.roles.get(player.id) === 'werewolf').length;
    const villagers = living.length - wolves;
    if (wolves === 0) return 'village';
    if (wolves >= villagers) return 'werewolves';
    return null;
  }

  private declareWinner(team: WerewolfTeam, reason: string): void {
    this.winnerTeam = team;
    this.winnerReason = reason;
    this.pendingHunterId = null;
    this.phaseDurationSeconds = 0;
    this.setPhase('match-over', team === 'village' ? 'The Village Team wins.' : 'The Werewolf Team wins.');
    this.recordEvent('victory', team === 'village' ? 'The Village Team wins!' : 'The Werewolf Team wins!');
  }

  private setPhase(phase: WerewolfPhase, message: string): void {
    this.phase = phase;
    this.phaseEndsAt = phase === 'match-over'
      ? 0
      : this.now() + this.phaseDurationSeconds * 1000;
    this.recordEvent('phase', message);
  }

  private recordEvent(type: WerewolfGameEvent['type'], message: string, playerId?: string): void {
    const role = playerId && (!this.playerById.get(playerId)?.isAlive || this.phase === 'match-over')
      ? this.roles.get(playerId)
      : undefined;
    this.events.push({
      id: ++this.eventSequence,
      type,
      message,
      playerId,
      revealedRole: role
    });
    if (this.events.length > EVENT_LIMIT) this.events.splice(0, this.events.length - EVENT_LIMIT);
  }

  private reject(message: string): { success: false; message: string } {
    return { success: false, message };
  }
}
