import { randomInt as secureRandomInt } from 'node:crypto';
import {
  FutureKingdomChampion,
  FutureKingdomCombo,
  FutureKingdomCombatResult,
  FutureKingdomGameState,
  FutureKingdomPhase,
  FutureKingdomPlayerState,
  FutureKingdomRoundEvent,
  Player
} from '../../src/types/game';
import {
  FUTURE_KINGDOM_NORMAL_CHAMPIONS,
  FUTURE_KINGDOM_CHAMPIONS,
  FUTURE_KINGDOM_MATCHUP_MATRIX,
  FUTURE_KINGDOM_COMBO_SETS
} from '../../src/data/futureKingdom';

export {
  FUTURE_KINGDOM_NORMAL_CHAMPIONS,
  FUTURE_KINGDOM_CHAMPIONS,
  FUTURE_KINGDOM_MATCHUP_MATRIX,
  FUTURE_KINGDOM_COMBO_SETS
};

export interface FutureKingdomEngineOptions {
  now?: () => number;
  randomInt?: (maxExclusive: number) => number;
  draftDurationSeconds?: number;
}
interface InternalPlayer extends FutureKingdomPlayerState {
  connected: boolean;
  lossThisRound: number;
  revealHand: FutureKingdomChampion[];
}

export class ServerFutureKingdomGame {
  private readonly now: () => number;
  private readonly randomInt: (maxExclusive: number) => number;
  private readonly draftDurationSeconds: number;
  private readonly players: InternalPlayer[] = [];
  private readonly playerById = new Map<string, InternalPlayer>();
  private phase: FutureKingdomPhase = 'drafting';
  private phaseEndsAt = 0;
  private roundNumber = 1;
  private combatResults: FutureKingdomCombatResult[] = [];
  private events: FutureKingdomRoundEvent[] = [];
  private eventSequence = 0;
  private winner: string | null = null;
  private winnerName: string | null = null;
  private winnerReason: string | null = null;
  private suddenDeath = false;
  private ironSiegeQueue: { ownerId: string; targets: FutureKingdomChampion[] }[] = [];
  private ironSiegePromptPlayerId: string | null = null;
  private ironSiegeEligibleTargets: FutureKingdomChampion[] = [];
  private phaseTimer: NodeJS.Timeout | null = null;

  constructor(players: Player[], options: FutureKingdomEngineOptions = {}) {
    if (players.length < 2 || players.length > 6) {
      throw new Error('Future Kingdom requires 2 to 6 players.');
    }
    if (new Set(players.map(player => player.id)).size !== players.length) {
      throw new Error('Future Kingdom player IDs must be unique.');
    }
    this.now = options.now || Date.now;
    this.randomInt = options.randomInt || secureRandomInt;
    this.draftDurationSeconds = options.draftDurationSeconds || 20;
    for (const player of players) {
      const state: InternalPlayer = {
        id: player.id,
        name: player.name,
        avatar: player.avatar,
        isConnected: player.isConnected,
        connected: player.isConnected,
        hearts: 3,
        maxHearts: 5,
        hand: [],
        selected: [],
        revealHand: [],
        locked: false,
        netGlory: 0,
        eliminated: false,
        bans: [],
        handSizeLimit: 5,
        eagleAscended: false,
        eagleStreak: 0,
        comboStreak: 0,
        triggeredCombo: null,
        primaryCombo: null,
        lossThisRound: 0
      };
      this.players.push(state);
      this.playerById.set(player.id, state);
    }
    this.beginDraft();
  }

  public getState(): FutureKingdomGameState {
    return this.createSnapshot('');
  }

  public getStateForPlayer(playerId: string): FutureKingdomGameState {
    return this.createSnapshot(playerId);
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public destroy(): void {
    if (this.phaseTimer) clearTimeout(this.phaseTimer);
    this.phaseTimer = null;
  }

  public setPlayerConnected(playerId: string, connected: boolean): void {
    const player = this.playerById.get(playerId);
    if (!player) return;
    player.connected = connected;
    player.isConnected = connected;
  }

  public handleDisconnect(playerId: string): boolean {
    this.setPlayerConnected(playerId, false);
    return this.phase === 'drafting';
  }

  public expireDisconnectedPlayer(playerId: string): boolean {
    const player = this.playerById.get(playerId);
    if (!player || player.connected) return false;
    player.eliminated = true;
    player.hearts = 0;
    this.recordEvent('elimination', `${player.name} was eliminated after disconnecting beyond the reconnect grace period.`, playerId);
    const living = this.players.filter(candidate => !candidate.eliminated && candidate.hearts > 0);
    if (living.length === 1) this.declareWinner(living[0], 'Last ruler standing');
    return true;
  }

  public sealDecree(playerId: string, champions: FutureKingdomChampion[], primaryCombo: FutureKingdomCombo | null = null): { success: boolean; message?: string } {
    if (this.phase !== 'drafting') return { success: false, message: 'Future Kingdom is not accepting drafts.' };
    const player = this.playerById.get(playerId);
    if (!player || player.eliminated || player.hearts <= 0) return { success: false, message: 'Eliminated rulers cannot draft.' };
    if (player.locked) return { success: false, message: 'Your decree is already sealed.' };
    if (!Array.isArray(champions) || champions.length !== this.effectiveHandSize(player)) {
      return { success: false, message: `Select exactly ${this.effectiveHandSize(player)} Champions.` };
    }
    if (new Set(champions).size !== champions.length) return { success: false, message: 'A hand cannot contain duplicate Champions.' };
    if (champions.some(champion => !FUTURE_KINGDOM_NORMAL_CHAMPIONS.includes(champion) && !player.eagleAscended)) {
      return { success: false, message: 'Only ascended Eagles may select Mighty Eagle.' };
    }
    if (!player.eagleAscended && champions.some(champion => player.bans.includes(champion))) {
      return { success: false, message: 'A banned Champion cannot be drafted.' };
    }
    if (champions.some(champion => !FUTURE_KINGDOM_CHAMPIONS.includes(champion))) {
      return { success: false, message: 'Unknown Champion identifier.' };
    }
    if (primaryCombo && !FUTURE_KINGDOM_COMBO_SETS[primaryCombo].every(champion => champions.includes(champion))) {
      return { success: false, message: 'Primary combo is not present in the selected hand.' };
    }
    player.selected = [...champions];
    player.primaryCombo = primaryCombo;
    player.locked = true;
    this.recordEvent('reveal', `${player.name} sealed a decree.`, playerId);
    if (this.players.filter(candidate => !candidate.eliminated && candidate.hearts > 0).every(candidate => candidate.locked)) {
      this.beginReveal();
    }
    return { success: true };
  }

  public selectIronSiegeTargets(playerId: string, targets: FutureKingdomChampion[]): { success: boolean; message?: string } {
    if (this.phase !== 'iron-siege-targeting' || this.ironSiegePromptPlayerId !== playerId) {
      return { success: false, message: 'There is no Iron Siege selection awaiting you.' };
    }
    if (!Array.isArray(targets) || targets.length !== 2 || new Set(targets).size !== 2) {
      return { success: false, message: 'Iron Siege requires two valid Champions.' };
    }
    if (targets.some(champion => !FUTURE_KINGDOM_NORMAL_CHAMPIONS.includes(champion))) {
      return { success: false, message: 'Iron Siege cannot ban Mighty Eagle.' };
    }
    const queued = this.ironSiegeQueue.find(item => item.ownerId === playerId);
    if (!queued) return { success: false, message: 'No Iron Siege is pending.' };
    queued.targets = [...targets];
    this.resolveNextIronSiege();
    return { success: true };
  }

  public resolvePhaseTimeout(): boolean {
    if (this.phase === 'drafting') {
      this.autoDraftLivingPlayers();
      this.beginReveal();
      return true;
    }
    if (this.phase === 'reveal') {
      this.resolveRound();
      return true;
    }
    if (this.phase === 'iron-siege-targeting') {
      if (this.ironSiegePromptPlayerId) {
        const queued = this.ironSiegeQueue.find(item => item.ownerId === this.ironSiegePromptPlayerId);
        if (queued) queued.targets = this.chooseIronSiegeTargets(queued.ownerId);
      }
      this.resolveNextIronSiege();
      return true;
    }
    if (this.phase === 'round-summary') {
      this.beginDraft();
      return true;
    }
    if (this.phase === 'sudden-death') {
      this.beginDraft();
      return true;
    }
    return false;
  }

  private effectiveHandSize(player: InternalPlayer): number {
    if (player.eagleAscended) return 1;
    return player.handSizeLimit;
  }

  private beginDraft(): void {
    if (this.phase !== 'match-over') {
      this.phase = 'drafting';
      this.phaseEndsAt = this.now() + this.draftDurationSeconds * 1000;
      this.phaseTimer = null;
      this.combatResults = [];
      this.events = [];
      this.ironSiegeQueue = [];
      this.ironSiegePromptPlayerId = null;
      this.ironSiegeEligibleTargets = [];
      for (const player of this.players) {
        if (player.eliminated || player.hearts <= 0) continue;
        if (player.eagleAscended) {
          player.selected = ['mighty-eagle'];
          player.locked = false;
          player.hand = [];
          player.revealHand = [];
        } else {
          player.selected = [];
          player.locked = false;
          player.hand = [];
          player.revealHand = [];
        }
        player.triggeredCombo = null;
        player.lossThisRound = 0;
        player.netGlory = 0;
      }
    }
  }

  private beginReveal(): void {
    for (const player of this.players) {
      if (player.eliminated || player.hearts <= 0) continue;
      if (player.eagleAscended) {
        player.revealHand = ['mighty-eagle'];
        player.hand = ['mighty-eagle'];
      } else {
        player.revealHand = [...player.selected];
        player.hand = [...player.selected];
      }
      player.locked = true;
    }
    this.phase = 'reveal';
    this.phaseEndsAt = this.now() + 3000;
  }

  private autoDraftLivingPlayers(): void {
    for (const player of this.players) {
      if (player.locked || player.eliminated || player.hearts <= 0) continue;
      if (player.eagleAscended) {
        player.selected = ['mighty-eagle'];
        player.primaryCombo = null;
        player.locked = true;
        continue;
      }
      const handSize = this.effectiveHandSize(player);
      const available = FUTURE_KINGDOM_NORMAL_CHAMPIONS.filter(champion => !player.bans.includes(champion));
      const comboDraft = this.findAutoComboDraft(available, handSize);
      if (comboDraft) {
        player.selected = comboDraft.champions;
        player.primaryCombo = comboDraft.combo;
      } else {
        player.selected = available.slice(0, handSize);
      }
      if (player.selected.length !== handSize) {
        player.selected = FUTURE_KINGDOM_NORMAL_CHAMPIONS.slice(0, handSize);
      }
      player.locked = true;
    }
  }

  private findAutoComboDraft(available: FutureKingdomChampion[], handSize: number): { champions: FutureKingdomChampion[]; combo: FutureKingdomCombo } | null {
    const priority: FutureKingdomCombo[] = ['peoples-revolt', 'royal-treasury', 'iron-siege', 'shadow-council'];
    for (const combo of priority) {
      const set = FUTURE_KINGDOM_COMBO_SETS[combo];
      if (set.every(champion => available.includes(champion))) {
        const extra = available.filter(champion => !set.includes(champion)).slice(0, Math.max(0, handSize - set.length));
        return { champions: [...set, ...extra].slice(0, handSize), combo };
      }
    }
    return null;
  }

  private resolveRound(): void {
    this.phase = 'resolution';
    this.phaseEndsAt = this.now() + 2000;
    this.combatResults = this.calculateCombat();

    const living = this.players.filter(player => !player.eliminated && player.hearts > 0);
    for (const player of living) player.triggeredCombo = this.detectTriggeredCombo(player);

    this.applyBaseDamage(living);

    const willWipeout = living.filter(player => !player.eliminated && player.hearts > 0).length === 0;
    if (willWipeout) {
      this.startSuddenDeath(living);
      return;
    }

    this.resolvePeopleRevolt(living);
    this.resolveRoyalTreasury(living);
    const livingAfterTreasury = living.filter(player => !player.eliminated && player.hearts > 0);
    if (livingAfterTreasury.length === 0) {
      this.startSuddenDeath(living);
      return;
    }
    this.resolveIronSiege(living);
    if (this.ironSiegeQueue.length > 0) {
      this.phase = 'iron-siege-targeting';
      this.phaseEndsAt = this.now() + 6000;
      this.resolveNextIronSiege();
      return;
    }
    this.resolveShadowCouncil(living);
    this.updateEagleProgress(living);
    this.roundNumber += 1;
    this.checkVictory();
    if (!this.winner) this.phase = 'round-summary';
  }

  private calculateCombat(): FutureKingdomCombatResult[] {
    const living = this.players.filter(player => !player.eliminated && player.hearts > 0);
    const results: FutureKingdomCombatResult[] = [];
    for (const player of living) player.netGlory = 0;

    for (let i = 0; i < living.length; i++) {
      for (let j = i + 1; j < living.length; j++) {
        const a = living[i];
        const b = living[j];
        let aGlory = 0;
        let bGlory = 0;
        const detail: FutureKingdomCombatResult['detail'] = [];

        if (a.eagleAscended && b.eagleAscended) {
          detail.push(...a.hand.map(attacker => ({ attacker, defender: b.hand[0] || 'mighty-eagle' as FutureKingdomChampion, result: 0 as const })));
        } else if (a.eagleAscended) {
          aGlory = 5;
          bGlory = -5;
          detail.push(...b.hand.map(defender => ({ attacker: 'mighty-eagle' as FutureKingdomChampion, defender, result: 1 as const })));
        } else if (b.eagleAscended) {
          bGlory = 5;
          aGlory = -5;
          detail.push(...a.hand.map(defender => ({ attacker: 'mighty-eagle' as FutureKingdomChampion, defender, result: -1 as const })));
        } else {
          for (const attacker of a.hand) {
            for (const defender of b.hand) {
              const result = FUTURE_KINGDOM_MATCHUP_MATRIX[attacker][defender];
              aGlory += result;
              bGlory -= result;
              detail.push({ attacker, defender, result });
            }
          }
        }

        a.netGlory += aGlory;
        b.netGlory += bGlory;
        results.push({
          attackerId: a.id,
          defenderId: b.id,
          attackerGlory: aGlory,
          defenderGlory: bGlory,
          detail
        });
      }
    }

    for (const result of results) {
      this.recordEvent('glory', `${this.playerName(result.attackerId)} gained ${result.attackerGlory} Glory against ${this.playerName(result.defenderId)}.`, result.attackerId, result.defenderId, result.attackerGlory);
    }
    return results;
  }

  private applyBaseDamage(living: InternalPlayer[]): void {
    if (living.length === 0) return;
    if (living.every(player => player.netGlory === 0)) {
      if (this.roundNumber < 12) {
        for (const player of living) {
          if (player.hearts < player.maxHearts) {
            player.hearts = Math.min(player.maxHearts, player.hearts + 1);
            this.recordEvent('heal', `${player.name} gained 1 Heart for perfect cancellation.`, player.id, undefined, 1);
          }
        }
      }
      return;
    }

    if (this.roundNumber >= 12) {
      for (const player of living) player.lossThisRound = 0;
      for (const player of living) {
        if (!player.netGlory) continue;
      }
    }

    const lowest = Math.min(...living.map(player => player.netGlory));
    if (lowest >= 0) return;
    const damage = this.roundNumber >= 12 ? 2 : 1;
    const tied = living.filter(player => player.netGlory === lowest);
    for (const player of tied) {
      player.hearts -= damage;
      player.lossThisRound = damage;
      this.recordEvent('damage', `${player.name} lost ${damage} Heart${damage === 1 ? '' : 's'} for lowest Net Glory (${lowest}).`, player.id, undefined, damage);
      if (player.hearts <= 0) {
        player.hearts = 0;
        player.eliminated = true;
        this.recordEvent('elimination', `${player.name} was eliminated.`, player.id);
      }
    }

    const ascended = living.filter(player => player.eagleAscended);
    if (living.length === 2 && ascended.length === 1) {
      const eagle = ascended[0];
      const opponent = living.find(player => player.id !== eagle.id && !player.eliminated);
      if (opponent) this.applyEagleDamage(opponent, 2);
    } else if (living.length >= 3 && ascended.length > 0) {
      const remaining = living.filter(player => !player.eliminated && player.id !== ascended[0].id);
      if (remaining.length > 0) {
        const lowestOpponentGlory = Math.min(...remaining.map(player => player.netGlory));
        const candidates = remaining.filter(player => player.netGlory === lowestOpponentGlory);
        this.applyEagleDamage(candidates.sort((a, b) => a.id.localeCompare(b.id))[0], this.roundNumber >= 12 ? 2 : 1);
      }
    }
  }

  private applyEagleDamage(player: InternalPlayer, damage: number): void {
    if (!player || player.eliminated) return;
    player.hearts -= damage;
    player.lossThisRound = Math.max(player.lossThisRound, damage);
    this.recordEvent('damage', `${player.name} lost ${damage} Eagle damage.`, player.id, undefined, damage);
    if (player.hearts <= 0) {
      player.hearts = 0;
      player.eliminated = true;
      this.recordEvent('elimination', `${player.name} was eliminated by an Eagle.`, player.id);
    }
  }

  private detectTriggeredCombo(player: InternalPlayer): FutureKingdomCombo | null {
    if (player.lossThisRound > 0) return null;
    if (player.primaryCombo && FUTURE_KINGDOM_COMBO_SETS[player.primaryCombo].every(champion => player.hand.includes(champion))) {
      return player.primaryCombo;
    }
    const priority: FutureKingdomCombo[] = ['peoples-revolt', 'royal-treasury', 'iron-siege', 'shadow-council'];
    return priority.find(combo => FUTURE_KINGDOM_COMBO_SETS[combo].every(champion => player.hand.includes(champion))) || null;
  }

  private resolvePeopleRevolt(living: InternalPlayer[]): void {
    for (const player of living) {
      if (player.triggeredCombo !== 'peoples-revolt' || player.eliminated) continue;
      for (const rival of living) {
        if (rival.id === player.id || rival.eliminated) continue;
        rival.bans = this.applyRecentBans(rival.bans, ['king', 'minister']);
      }
      this.recordEvent('combo', `${player.name} activated People's Revolt. King and Minister are banned from every rival.`, player.id);
    }
  }

  private resolveRoyalTreasury(living: InternalPlayer[]): void {
    if (living.some(player => player.triggeredCombo === 'peoples-revolt')) {
      for (const player of living) {
        if (player.triggeredCombo === 'royal-treasury') {
          this.recordEvent('combo', `${player.name}'s Royal Treasury was blocked by People's Revolt.`, player.id);
        }
      }
      return;
    }
    for (const player of living) {
      if (player.triggeredCombo !== 'royal-treasury' || player.eliminated) continue;
      const rivals = living.filter(rival =>
        rival.id !== player.id &&
        !rival.eliminated &&
        rival.hearts > 0
      );
      if (rivals.length === 0) continue;
      const lowest = Math.min(...rivals.map(rival => rival.netGlory));
      const candidates = rivals.filter(rival => rival.netGlory === lowest).sort((a, b) => a.id.localeCompare(b.id));
      const target = candidates[0];
      if (target.hearts <= 1) continue;
      target.hearts -= 1;
      player.hearts = Math.min(player.maxHearts, player.hearts + 1);
      if (target.hearts <= 0) {
        target.hearts = 0;
        target.eliminated = true;
      }
      this.recordEvent('combo', `${player.name}'s Royal Treasury stole 1 Heart from ${target.name}.`, player.id, target.id, 1);
    }
  }

  private resolveIronSiege(living: InternalPlayer[]): void {
    for (const player of living) {
      if (player.triggeredCombo !== 'iron-siege' || player.eliminated) continue;
      this.ironSiegeQueue.push({ ownerId: player.id, targets: [] });
      this.recordEvent('combo', `${player.name} activated Iron Siege and may ban two Champions.`, player.id);
    }
  }

  private resolveNextIronSiege(): void {
    while (this.ironSiegeQueue.length > 0) {
      const next = this.ironSiegeQueue[0];
      if (next.targets.length === 2) {
        this.ironSiegeQueue.shift();
        const owner = this.playerById.get(next.ownerId);
        if (!owner || owner.eliminated) continue;
        for (const rival of this.players) {
          if (rival.id === owner.id || rival.eliminated) continue;
          rival.bans = this.applyRecentBans(rival.bans, next.targets);
        }
        this.recordEvent('ban', `${owner.name}'s Iron Siege banned ${next.targets.join(', ')}.`, owner.id, undefined, undefined, next.targets);
        continue;
      }
      this.ironSiegePromptPlayerId = next.ownerId;
      this.ironSiegeEligibleTargets = FUTURE_KINGDOM_NORMAL_CHAMPIONS.filter(champion => {
        const owner = this.playerById.get(next.ownerId);
        return owner && !owner.bans.includes(champion);
      });
      return;
    }
    this.ironSiegePromptPlayerId = null;
    this.ironSiegeEligibleTargets = [];
    const living = this.players.filter(player => !player.eliminated && player.hearts > 0);
    this.resolveShadowCouncil(living);
    this.updateEagleProgress(living);
    this.roundNumber += 1;
    this.checkVictory();
    if (!this.winner) this.phase = 'round-summary';
  }

  private resolveShadowCouncil(living: InternalPlayer[]): void {
    const owners = living.filter(player => player.triggeredCombo === 'shadow-council');
    if (owners.length === 0) return;
    const opponents = living.filter(player => !owners.some(owner => owner.id === player.id) && !player.eliminated);
    if (opponents.length === 0) return;
    const leading = Math.max(...opponents.map(player => player.netGlory));
    const candidates = opponents.filter(player => player.netGlory === leading).sort((a, b) => a.id.localeCompare(b.id));
    const target = candidates[0];
    target.handSizeLimit = 4;
    this.recordEvent('hand-size', `${target.name}'s next-round hand size was reduced to 4 by Shadow Council.`, undefined, target.id, 4);
  }

  private chooseIronSiegeTargets(ownerId: string): FutureKingdomChampion[] {
    const owner = this.playerById.get(ownerId);
    return FUTURE_KINGDOM_NORMAL_CHAMPIONS
      .filter(champion => !owner?.bans.includes(champion))
      .slice(0, 2);
  }

  private updateEagleProgress(living: InternalPlayer[]): void {
    for (const player of living) {
      if (player.eliminated) continue;
      if (player.eagleAscended) {
        player.eagleAscended = false;
        player.eagleStreak = 0;
        player.comboStreak = 0;
        this.recordEvent('eagle', `${player.name}'s Eagle ascension round resolved.`, player.id);
        continue;
      }
      if (player.lossThisRound === 0 && player.netGlory > 0 && player.triggeredCombo) {
        player.eagleStreak += 1;
        player.comboStreak += 1;
        if (player.eagleStreak >= 3) {
          player.eagleAscended = true;
          player.eagleStreak = 0;
          player.comboStreak = 0;
          player.bans = [];
          player.handSizeLimit = 5;
          this.recordEvent('eagle', `${player.name} has ascended with Mighty Eagle for the next round!`, player.id);
        }
      } else {
        player.eagleStreak = 0;
        player.comboStreak = 0;
      }
    }
  }

  private startSuddenDeath(living: InternalPlayer[]): void {
    for (const player of living) {
      if (player.eliminated || player.hearts <= 0) continue;
      player.hearts = 1;
      player.bans = [];
      player.handSizeLimit = 5;
    }
    this.suddenDeath = true;
    this.roundNumber += 1;
    this.phase = 'sudden-death';
    this.phaseEndsAt = this.now() + 3000;
    this.recordEvent('wipeout', 'Simultaneous wipeout prevented. All remaining rulers enter Sudden Death at 1 Heart.', undefined);
    this.recordEvent('sudden-death', 'Cleared bans and hand-size penalties; next resolution determines the kingdom.', undefined);
  }

  private checkVictory(): void {
    const living = this.players.filter(player => !player.eliminated && player.hearts > 0);
    if (living.length === 1) this.declareWinner(living[0], 'Last ruler standing');
  }

  private declareWinner(player: InternalPlayer, reason: string): void {
    this.phase = 'match-over';
    this.winner = player.id;
    this.winnerName = player.name;
    this.winnerReason = reason;
  }

  private applyRecentBans(existing: FutureKingdomChampion[], additions: FutureKingdomChampion[]): FutureKingdomChampion[] {
    const next = [...existing];
    for (const champion of additions) {
      if (!next.includes(champion)) next.push(champion);
    }
    return next.slice(-4);
  }

  private recordEvent(
    type: FutureKingdomRoundEvent['type'],
    message: string,
    playerId?: string,
    targetId?: string,
    value?: number,
    champions?: FutureKingdomChampion[]
  ): void {
    this.events.push({
      id: ++this.eventSequence,
      type,
      message,
      playerId,
      targetId,
      value,
      champions
    });
  }

  private playerName(playerId: string): string {
    return this.playerById.get(playerId)?.name || 'Unknown ruler';
  }

  private createSnapshot(playerId: string): FutureKingdomGameState {
    const myPlayer = this.playerById.get(playerId);
    return {
      phase: this.phase,
      phaseEndsAt: this.phaseEndsAt,
      phaseDurationSeconds: this.phase === 'drafting'
        ? this.draftDurationSeconds
        : this.phase === 'iron-siege-targeting'
          ? 6
          : this.phase === 'reveal'
            ? 3
            : 3,
      roundNumber: this.roundNumber,
      players: this.players.map(player => ({
        id: player.id,
        name: player.name,
        avatar: player.avatar,
        isConnected: player.connected,
        hearts: player.hearts,
        maxHearts: player.maxHearts,
        hand: this.phase === 'drafting'
          ? []
          : player.id === playerId
            ? [...player.hand]
            : [...player.hand],
        selected: player.id === playerId ? [...player.selected] : [],
        locked: player.locked,
        netGlory: this.phase === 'drafting' || this.phase === 'reveal' ? 0 : player.netGlory,
        eliminated: player.eliminated,
        bans: [...player.bans],
        handSizeLimit: player.handSizeLimit,
        eagleAscended: player.eagleAscended,
        eagleStreak: player.eagleStreak,
        comboStreak: player.comboStreak,
        triggeredCombo: player.triggeredCombo,
        primaryCombo: player.primaryCombo
      })),
      livingPlayerIds: this.players.filter(player => !player.eliminated && player.hearts > 0).map(player => player.id),
      myPlayerId: playerId,
      mySelected: myPlayer ? [...myPlayer.selected] : [],
      myPrimaryCombo: myPlayer?.primaryCombo || null,
      availableDraftPool: FUTURE_KINGDOM_NORMAL_CHAMPIONS.filter(champion =>
        myPlayer ? !myPlayer.bans.includes(champion) : true
      ),
      combatResults: [...this.combatResults],
      events: [...this.events],
      winner: this.winner,
      winnerName: this.winnerName,
      winnerReason: this.winnerReason,
      suddenDeath: this.suddenDeath,
      ironSiegeTargetPhase: this.phase === 'iron-siege-targeting',
      ironSiegePromptPlayerId: this.ironSiegePromptPlayerId,
      ironSiegeEligibleTargets: [...this.ironSiegeEligibleTargets]
    };
  }
}
