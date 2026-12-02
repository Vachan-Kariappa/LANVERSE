import { GuessWhoCollection, GuessWhoGameState, PersonaCharacter, PersonaTrait, Player } from '../../src/types/game';

const everydayNames = ['Aiden','Bea','Carlos','Dina','Eli','Farah','Gabe','Holly','Ira','Juno','Kian','Leona','Milo','Nia','Omar','Pia','Remy','Sana','Theo','Uma','Vern','Wren','Xavi','Zara'];
const fantasyNames = ['Alaric','Bria','Celand','Dovelia','Elowen','Fenric','Gwyn','Haldor','Ilyra','Jorah','Kael','Luma','Morven','Neris','Orrin','Pyra','Quill','Ravelle','Seren','Tarin','Ulric','Vesper','Ysra','Zephyr'];
const cartoonNames = ['Ace','Bibi','Coco','Dash','Echo','Fizz','Gem','Hugo','Ivy','Jax','Kiki','Lumi','Mochi','Nova','Ollie','Pip','Rumi','Sparky','Tango','Uni','Violet','Wally','Yoyo','Ziggy'];

const hairColors: PersonaTrait['hairColor'][] = ['black','blonde','brown','ginger','white'];
const expressions: PersonaTrait['expression'][] = ['smile','smirk','serious'];
const accessories: PersonaTrait['accessory'][] = ['none','earring','scarf','badge'];

function makeCollection(collection: GuessWhoCollection, names: string[]): PersonaCharacter[] {
  return names.map((name, index) => ({
    id: index + 1,
    name,
    collection,
    image: `/assets/guess-who/${collection}/${String(index + 1).padStart(2,'0')}-${name.toLowerCase()}.svg`,
    traits: {
      gender: index % 2 === 0 ? 'male' : 'female',
      hairColor: hairColors[index % hairColors.length],
      hasGlasses: index % 3 === 0,
      hasHat: index % 4 === 1,
      hasFacialHair: index % 5 === 2,
      expression: expressions[index % expressions.length],
      accessory: accessories[index % accessories.length]
    }
  }));
}

export const GUESS_WHO_COLLECTIONS: Record<GuessWhoCollection, PersonaCharacter[]> = {
  everyday: makeCollection('everyday', everydayNames),
  fantasy: makeCollection('fantasy', fantasyNames),
  cartoon: makeCollection('cartoon', cartoonNames)
};

export const CHARACTERS_ROSTER = GUESS_WHO_COLLECTIONS.everyday;

export class ServerGuessWhoGame {
  private players: Player[];
  private assignedPersonas: Record<string, PersonaCharacter> = {};
  private flippedCards: Record<string, number[]> = {};
  private currentTurnIndex: number = 0;
  private questionLog: { askerId: string; question: string; answer: 'yes' | 'no' }[] = [];
  private currentQuestion: string | undefined;
  private gameStatus: 'asking' | 'answering' | 'ended' = 'asking';
  private winner: string | null = null;
  private collection: GuessWhoCollection;
  private characters: PersonaCharacter[];

  constructor(players: Player[], collection: GuessWhoCollection = 'everyday') {
    this.players = players;
    this.collection = GUESS_WHO_COLLECTIONS[collection] ? collection : 'everyday';
    this.characters = GUESS_WHO_COLLECTIONS[this.collection];
    // Shuffle and assign secret personas
    const shuffled = [...this.characters].sort(() => Math.random() - 0.5);
    players.forEach((p, i) => {
      this.assignedPersonas[p.id] = shuffled[i % shuffled.length];
      this.flippedCards[p.id] = [];
    });
  }

  public askQuestion(playerId: string, question: string): { success: boolean; message?: string } {
    if (this.winner) return { success: false, message: 'Game has already ended' };

    const currentPid = this.players[this.currentTurnIndex]?.id;
    if (playerId !== currentPid) {
      return { success: false, message: 'It is not your turn to ask' };
    }

    if (this.gameStatus !== 'asking') {
      return { success: false, message: 'Waiting for previous answer' };
    }

    this.currentQuestion = question;
    this.gameStatus = 'answering';
    return { success: true };
  }

  public answerQuestion(playerId: string, answer: 'yes' | 'no'): { success: boolean; message?: string } {
    if (this.winner) return { success: false, message: 'Game has already ended' };

    // The other player must answer
    const currentPid = this.players[this.currentTurnIndex]?.id;
    if (playerId === currentPid) {
      return { success: false, message: 'You cannot answer your own question' };
    }

    if (this.gameStatus !== 'answering' || !this.currentQuestion) {
      return { success: false, message: 'No pending question to answer' };
    }

    this.questionLog.push({
      askerId: currentPid,
      question: this.currentQuestion,
      answer
    });

    this.currentQuestion = undefined;
    this.gameStatus = 'asking';
    this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;
    return { success: true };
  }

  public toggleCardFlip(playerId: string, characterId: number): void {
    if (!this.flippedCards[playerId]) {
      this.flippedCards[playerId] = [];
    }
    const idx = this.flippedCards[playerId].indexOf(characterId);
    if (idx > -1) {
      this.flippedCards[playerId].splice(idx, 1);
    } else {
      this.flippedCards[playerId].push(characterId);
    }
  }

  public makeAccusation(playerId: string, characterId: number): { success: boolean; isCorrect: boolean; message: string } {
    if (this.winner) return { success: false, isCorrect: false, message: 'Game already ended' };

    const opponent = this.players.find(p => p.id !== playerId);
    if (!opponent) return { success: false, isCorrect: false, message: 'Opponent not found' };

    const secret = this.assignedPersonas[opponent.id];
    if (secret && secret.id === characterId) {
      this.winner = playerId;
      this.gameStatus = 'ended';
      return { success: true, isCorrect: true, message: `Spot on! The mystery persona was indeed ${secret.name}!` };
    } else {
      // False accusation loses immediately!
      this.winner = opponent.id;
      this.gameStatus = 'ended';
      return { success: true, isCorrect: false, message: `Incorrect accusation! The persona was not #${characterId}. ${opponent.name} wins!` };
    }
  }

  public getWinner(): string | null {
    return this.winner;
  }

  public getState(): GuessWhoGameState {
    return {
      characters: this.characters.map(character => ({ ...character })),
      assignedPersonas: { ...this.assignedPersonas },
      flippedCards: { ...this.flippedCards },
      collection: this.collection,
      currentTurn: this.players[this.currentTurnIndex]?.id || '',
      questionLog: [...this.questionLog],
      winner: this.winner,
      gameStatus: this.gameStatus,
      currentQuestion: this.currentQuestion
    };
  }

  public getStateForPlayer(playerId: string): GuessWhoGameState {
    const state = this.getState();
    const ownSecret = this.assignedPersonas[playerId];
    return {
      ...state,
      assignedPersonas: ownSecret ? { [playerId]: ownSecret } : {}
    };
  }
}
