import {
  Player,
  WumpusAction,
  WumpusDifficulty,
  WumpusDirection,
  WumpusDiscoveredRoom,
  WumpusGameState,
  WumpusKnowledgeAnnotation,
  WumpusLogEntry,
  WumpusMode,
  WumpusPlayerState
} from '../../src/types/game';

interface DungeonRoomData {
  x: number;
  y: number;
  hasPit: boolean;
  hasWumpus: boolean;
  hasGold: boolean;
  isExit: boolean;
}

const DIRECTIONS: WumpusDirection[] = ['north', 'east', 'south', 'west'];
const DIR_OFFSETS: Record<WumpusDirection, [number, number]> = {
  north: [0, 1],
  east: [1, 0],
  south: [0, -1],
  west: [-1, 0]
};

export class ServerWumpusGame {
  private gridSize: number;
  private difficulty: WumpusDifficulty;
  private mode: WumpusMode;
  private exitPos: [number, number] = [0, 0];
  private wumpusPos: [number, number];
  private wumpusAlive: boolean = true;
  private dungeon: Map<string, DungeonRoomData> = new Map();
  private players: Record<string, WumpusPlayerState> = {};
  private turnOrder: string[] = [];
  private currentTurnIndex: number = 0;
  private discoveredRooms: Record<string, WumpusDiscoveredRoom> = {};
  private eventLog: WumpusLogEntry[] = [];
  private teamGoldRemaining: number = 0;
  private isGameOver: boolean = false;
  private winner: string | null = null;
  private winReason?: string;

  constructor(players: Player[], difficulty: WumpusDifficulty = 'normal', mode: WumpusMode = 'cooperative') {
    this.difficulty = difficulty;
    this.mode = mode;
    this.gridSize = difficulty === 'beginner' ? 4 : difficulty === 'normal' ? 5 : 6;
    this.turnOrder = players.map(p => p.id);

    // Initialize dungeon layout
    const totalCells = this.gridSize * this.gridSize;
    const pitProbability = difficulty === 'beginner' ? 0.12 : difficulty === 'normal' ? 0.18 : 0.25;
    const goldCount = difficulty === 'beginner' ? 1 : difficulty === 'normal' ? 2 : 3;
    this.teamGoldRemaining = goldCount;

    // Pick Wumpus location (cannot be at [0,0] or adjacent [0,1], [1,0])
    const candidateWumpus: [number, number][] = [];
    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        if (x === 0 && y === 0) continue;
        if ((x === 1 && y === 0) || (x === 0 && y === 1)) continue;
        candidateWumpus.push([x, y]);
      }
    }
    const pickedW = candidateWumpus[Math.floor(Math.random() * candidateWumpus.length)] || [2, 2];
    this.wumpusPos = pickedW;

    // Generate rooms
    const goldCandidates: [number, number][] = [];
    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        const key = `${x},${y}`;
        const isEntrance = x === 0 && y === 0;
        const isAdjacentEntrance = (x === 1 && y === 0) || (x === 0 && y === 1);
        const isWumpus = x === pickedW[0] && y === pickedW[1];

        let hasPit = false;
        if (!isEntrance && !isAdjacentEntrance && !isWumpus) {
          hasPit = Math.random() < pitProbability;
        }

        const room: DungeonRoomData = {
          x,
          y,
          hasPit,
          hasWumpus: isWumpus,
          hasGold: false,
          isExit: isEntrance
        };
        this.dungeon.set(key, room);

        if (!isEntrance && !hasPit && !isWumpus) {
          goldCandidates.push([x, y]);
        }
      }
    }

    // Place gold
    for (let i = 0; i < goldCount; i++) {
      if (goldCandidates.length > 0) {
        const randIdx = Math.floor(Math.random() * goldCandidates.length);
        const [gx, gy] = goldCandidates.splice(randIdx, 1)[0];
        const r = this.dungeon.get(`${gx},${gy}`);
        if (r) r.hasGold = true;
      }
    }

    // Initialize players
    players.forEach(p => {
      this.players[p.id] = {
        playerId: p.id,
        name: p.name,
        avatar: p.avatar,
        x: 0,
        y: 0,
        direction: 'east',
        alive: true,
        escaped: false,
        goldCollected: 0,
        arrowsRemaining: difficulty === 'beginner' ? 2 : 1,
        score: 0
      };
    });

    // Reveal entrance percepts
    this.revealRoom(0, 0);

    this.logEvent(`Cavern expedition begun in ${mode.toUpperCase()} mode (${difficulty}). Good luck!`, 'system');
  }

  private calculatePercepts(x: number, y: number) {
    let stench = false;
    let breeze = false;
    let glitter = false;

    const r = this.dungeon.get(`${x},${y}`);
    if (r && r.hasGold) glitter = true;

    for (const dir of DIRECTIONS) {
      const [dx, dy] = DIR_OFFSETS[dir];
      const adj = this.dungeon.get(`${x + dx},${y + dy}`);
      if (adj) {
        if (adj.hasPit) breeze = true;
        if (adj.hasWumpus && this.wumpusAlive) stench = true;
      }
    }

    return { stench, breeze, glitter };
  }

  private revealRoom(x: number, y: number) {
    const key = `${x},${y}`;
    const percepts = this.calculatePercepts(x, y);
    const existing = this.discoveredRooms[key];

    this.discoveredRooms[key] = {
      x,
      y,
      visited: true,
      stench: percepts.stench,
      breeze: percepts.breeze,
      glitter: percepts.glitter,
      isExit: x === 0 && y === 0,
      hasGold: percepts.glitter,
      annotation: existing?.annotation || 'safe'
    };
  }

  private logEvent(text: string, type: WumpusLogEntry['type']) {
    this.eventLog.unshift({
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      text,
      type
    });
    if (this.eventLog.length > 50) this.eventLog.pop();
  }

  public executeAction(playerId: string, action: WumpusAction, data?: any): { success: boolean; message?: string } {
    if (this.isGameOver) return { success: false, message: 'Game has already ended' };

    const currentTurnPid = this.turnOrder[this.currentTurnIndex];
    if (playerId !== currentTurnPid) {
      return { success: false, message: 'It is not your turn' };
    }

    const player = this.players[playerId];
    if (!player || !player.alive || player.escaped) {
      return { success: false, message: 'Player cannot take actions' };
    }

    let actionTaken = false;

    switch (action) {
      case 'turnLeft': {
        const idx = DIRECTIONS.indexOf(player.direction);
        player.direction = DIRECTIONS[(idx - 1 + 4) % 4];
        this.logEvent(`${player.name} turned left, now facing ${player.direction.toUpperCase()}.`, 'move');
        actionTaken = true;
        break;
      }

      case 'turnRight': {
        const idx = DIRECTIONS.indexOf(player.direction);
        player.direction = DIRECTIONS[(idx + 1) % 4];
        this.logEvent(`${player.name} turned right, now facing ${player.direction.toUpperCase()}.`, 'move');
        actionTaken = true;
        break;
      }

      case 'move': {
        const [dx, dy] = DIR_OFFSETS[player.direction];
        const targetX = player.x + dx;
        const targetY = player.y + dy;

        // Wall boundary check
        if (targetX < 0 || targetX >= this.gridSize || targetY < 0 || targetY >= this.gridSize) {
          this.logEvent(`${player.name} bumped into a cavern wall! (Bump)`, 'percept');
          actionTaken = true;
          break;
        }

        player.x = targetX;
        player.y = targetY;
        this.revealRoom(targetX, targetY);

        const targetRoom = this.dungeon.get(`${targetX},${targetY}`)!;
        this.logEvent(`${player.name} stepped into room (${targetX},${targetY}).`, 'move');

        if (targetRoom.hasWumpus && this.wumpusAlive) {
          player.alive = false;
          player.deathReason = 'Devoured by the Wumpus!';
          player.score = Math.max(0, player.score - 100);
          this.logEvent(`💀 ${player.name} walked straight into the Wumpus and was devoured!`, 'death');
        } else if (targetRoom.hasPit) {
          player.alive = false;
          player.deathReason = 'Fell into a bottomless pit!';
          player.score = Math.max(0, player.score - 100);
          this.logEvent(`🕳️ ${player.name} plunged into a bottomless pit!`, 'death');
        } else {
          if (this.mode === 'competitive') {
            player.score += 10;
          }
          const p = this.calculatePercepts(targetX, targetY);
          const clues: string[] = [];
          if (p.breeze) clues.push('a chilling Breeze');
          if (p.stench) clues.push('a sickening Stench');
          if (p.glitter) clues.push('a dazzling Glitter of Gold!');
          if (clues.length > 0) {
            this.logEvent(`Sensations at (${targetX},${targetY}): ${clues.join(', ')}`, 'percept');
          }
        }

        actionTaken = true;
        break;
      }

      case 'grab': {
        const currentRoom = this.dungeon.get(`${player.x},${player.y}`)!;
        if (currentRoom.hasGold) {
          currentRoom.hasGold = false;
          player.goldCollected += 1;
          this.teamGoldRemaining = Math.max(0, this.teamGoldRemaining - 1);
          player.score += 100;

          const rKey = `${player.x},${player.y}`;
          if (this.discoveredRooms[rKey]) {
            this.discoveredRooms[rKey].glitter = false;
            this.discoveredRooms[rKey].hasGold = false;
          }
          this.logEvent(`✨ ${player.name} grabbed a chest of Gold! (+100 pts)`, 'gold');
        } else {
          this.logEvent(`${player.name} reached down, but found no gold here.`, 'system');
        }
        actionTaken = true;
        break;
      }

      case 'shoot': {
        if (player.arrowsRemaining <= 0) {
          return { success: false, message: 'No arrows remaining!' };
        }
        player.arrowsRemaining -= 1;
        player.score = Math.max(0, player.score - 10);
        this.logEvent(`🏹 ${player.name} shot an arrow ${player.direction.toUpperCase()}!`, 'combat');

        const [dx, dy] = DIR_OFFSETS[player.direction];
        let arrowX = player.x + dx;
        let arrowY = player.y + dy;
        let hit = false;

        while (arrowX >= 0 && arrowX < this.gridSize && arrowY >= 0 && arrowY < this.gridSize) {
          if (arrowX === this.wumpusPos[0] && arrowY === this.wumpusPos[1] && this.wumpusAlive) {
            hit = true;
            break;
          }
          arrowX += dx;
          arrowY += dy;
        }

        if (hit) {
          this.wumpusAlive = false;
          player.score += 150;
          this.logEvent(`📢 A terrifying SCREAM echoes! The Wumpus has been slain! (+150 pts)`, 'combat');
          for (const key of Object.keys(this.discoveredRooms)) {
            const [rx, ry] = key.split(',').map(Number);
            const p = this.calculatePercepts(rx, ry);
            this.discoveredRooms[key].stench = p.stench;
          }
        } else {
          this.logEvent(`The arrow flew into the darkness and shattered against stone.`, 'combat');
        }
        actionTaken = true;
        break;
      }

      case 'climb': {
        if (player.x === this.exitPos[0] && player.y === this.exitPos[1]) {
          player.escaped = true;
          player.score += 50;
          if (player.goldCollected > 0) {
            player.score += 150;
          }
          this.logEvent(`🚪 ${player.name} climbed to safety and escaped the dungeon!`, 'escape');
          actionTaken = true;
        } else {
          return { success: false, message: 'You can only climb ladder at entrance (0,0)!' };
        }
        break;
      }

      case 'mark': {
        const { x, y, annotation } = data || {};
        if (typeof x === 'number' && typeof y === 'number') {
          const key = `${x},${y}`;
          if (!this.discoveredRooms[key]) {
            this.discoveredRooms[key] = {
              x,
              y,
              visited: false,
              stench: false,
              breeze: false,
              glitter: false,
              isExit: x === 0 && y === 0,
              hasGold: false,
              annotation: annotation as WumpusKnowledgeAnnotation
            };
          } else {
            this.discoveredRooms[key].annotation = annotation as WumpusKnowledgeAnnotation;
          }
          this.logEvent(`${player.name} marked room (${x},${y}) as ${annotation}.`, 'system');
        }
        return { success: true };
      }
    }

    if (actionTaken) {
      this.checkAndAdvanceTurn();
    }

    return { success: true };
  }

  public handleDisconnect(playerId: string): void {
    const player = this.players[playerId];
    if (!player || !player.alive || player.escaped) return;

    player.alive = false;
    player.deathReason = 'Adventurer disconnected from the expedition.';
    this.logEvent(`${player.name} disconnected and is no longer blocking the expedition.`, 'system');
    this.checkAndAdvanceTurn();
  }

  private checkAndAdvanceTurn(): void {
    const pList = Object.values(this.players);
    const activePlayers = pList.filter(p => p.alive && !p.escaped);

    if (this.mode === 'cooperative') {
      const hasRetrievedGold = pList.some(p => p.escaped && p.goldCollected > 0);
      if (hasRetrievedGold && this.teamGoldRemaining === 0) {
        this.isGameOver = true;
        this.winner = 'team';
        this.winReason = 'Expedition succeeded! The team retrieved all gold and escaped!';
        return;
      }
      if (activePlayers.length > 0 && pList.every(p => p.escaped || !p.alive)) {
        const escapedWithGold = pList.some(p => p.escaped && p.goldCollected > 0);
        if (escapedWithGold) {
          this.isGameOver = true;
          this.winner = 'team';
          this.winReason = 'Expedition succeeded! Surviving adventurers brought gold to safety!';
          return;
        }
      }
    }

    if (activePlayers.length === 0) {
      this.isGameOver = true;
      const anyEscapedWithGold = pList.some(p => p.escaped && p.goldCollected > 0);
      const anyEscaped = pList.some(p => p.escaped);

      if (this.mode === 'cooperative') {
        if (anyEscapedWithGold) {
          this.winner = 'team';
          this.winReason = 'Expedition succeeded! The team retrieved the gold and escaped!';
        } else if (anyEscaped) {
          this.winner = 'team';
          this.winReason = 'Survivors escaped with their lives!';
        } else {
          this.winner = 'wumpus';
          this.winReason = 'All adventurers perished in the deep cavern!';
        }
      } else {
        // Competitive
        let topPlayer: WumpusPlayerState | null = null;
        for (const p of pList) {
          if (!topPlayer || p.score > topPlayer.score) {
            topPlayer = p;
          }
        }
        if (topPlayer && topPlayer.score > 0) {
          this.winner = topPlayer.playerId;
          this.winReason = `${topPlayer.name} won with the highest expedition score (${topPlayer.score} pts)!`;
        } else {
          this.winner = 'wumpus';
          this.winReason = 'The Wumpus cavern claimed victory over all rivals!';
        }
      }
      return;
    }

    // Advance to next active player
    let nextIdx = (this.currentTurnIndex + 1) % this.turnOrder.length;
    let attempts = 0;
    while (attempts < this.turnOrder.length) {
      const pid = this.turnOrder[nextIdx];
      const p = this.players[pid];
      if (p && p.alive && !p.escaped) {
        this.currentTurnIndex = nextIdx;
        break;
      }
      nextIdx = (nextIdx + 1) % this.turnOrder.length;
      attempts++;
    }
  }

  public checkGameOver(): { isOver: boolean; winner: string | null; reason?: string } {
    return {
      isOver: this.isGameOver,
      winner: this.winner,
      reason: this.winReason
    };
  }

  public getState(): WumpusGameState {
    return {
      gridSize: this.gridSize,
      difficulty: this.difficulty,
      mode: this.mode,
      exitPosition: this.exitPos,
      players: this.players,
      turnOrder: this.turnOrder,
      currentTurnPlayerId: this.turnOrder[this.currentTurnIndex] || '',
      wumpusAlive: this.wumpusAlive,
      discoveredRooms: this.discoveredRooms,
      eventLog: this.eventLog,
      teamGoldRemaining: this.teamGoldRemaining,
      winner: this.winner,
      winReason: this.winReason,
      isGameOver: this.isGameOver
    };
  }
}
