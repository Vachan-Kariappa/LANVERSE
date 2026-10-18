import { GuessWhoGameState, PersonaCharacter, Player } from '../../src/types/game';

export const CHARACTERS_ROSTER: PersonaCharacter[] = [
  { id: 1, name: 'Alex', traits: { gender: 'male', hairColor: 'brown', hasGlasses: true, hasHat: false, hasFacialHair: true, expression: 'smile', accessory: 'none' } },
  { id: 2, name: 'Bianca', traits: { gender: 'female', hairColor: 'blonde', hasGlasses: false, hasHat: true, hasFacialHair: false, expression: 'smile', accessory: 'earring' } },
  { id: 3, name: 'Carlos', traits: { gender: 'male', hairColor: 'black', hasGlasses: false, hasHat: false, hasFacialHair: true, expression: 'smirk', accessory: 'scarf' } },
  { id: 4, name: 'Daphne', traits: { gender: 'female', hairColor: 'ginger', hasGlasses: true, hasHat: false, hasFacialHair: false, expression: 'smile', accessory: 'earring' } },
  { id: 5, name: 'Ethan', traits: { gender: 'male', hairColor: 'blonde', hasGlasses: true, hasHat: true, hasFacialHair: false, expression: 'serious', accessory: 'none' } },
  { id: 6, name: 'Fiona', traits: { gender: 'female', hairColor: 'black', hasGlasses: false, hasHat: false, hasFacialHair: false, expression: 'smirk', accessory: 'badge' } },
  { id: 7, name: 'Gabriel', traits: { gender: 'male', hairColor: 'brown', hasGlasses: false, hasHat: true, hasFacialHair: true, expression: 'smile', accessory: 'scarf' } },
  { id: 8, name: 'Hannah', traits: { gender: 'female', hairColor: 'white', hasGlasses: true, hasHat: false, hasFacialHair: false, expression: 'smile', accessory: 'none' } },
  { id: 9, name: 'Isaac', traits: { gender: 'male', hairColor: 'white', hasGlasses: true, hasHat: false, hasFacialHair: true, expression: 'serious', accessory: 'badge' } },
  { id: 10, name: 'Jasmine', traits: { gender: 'female', hairColor: 'ginger', hasGlasses: false, hasHat: true, hasFacialHair: false, expression: 'smirk', accessory: 'earring' } },
  { id: 11, name: 'Kai', traits: { gender: 'male', hairColor: 'black', hasGlasses: true, hasHat: false, hasFacialHair: false, expression: 'smile', accessory: 'none' } },
  { id: 12, name: 'Luna', traits: { gender: 'female', hairColor: 'blonde', hasGlasses: true, hasHat: false, hasFacialHair: false, expression: 'smirk', accessory: 'scarf' } },
  { id: 13, name: 'Mason', traits: { gender: 'male', hairColor: 'ginger', hasGlasses: false, hasHat: true, hasFacialHair: true, expression: 'smile', accessory: 'none' } },
  { id: 14, name: 'Nora', traits: { gender: 'female', hairColor: 'brown', hasGlasses: false, hasHat: false, hasFacialHair: false, expression: 'smile', accessory: 'badge' } },
  { id: 15, name: 'Oscar', traits: { gender: 'male', hairColor: 'brown', hasGlasses: true, hasHat: true, hasFacialHair: false, expression: 'smirk', accessory: 'earring' } },
  { id: 16, name: 'Penny', traits: { gender: 'female', hairColor: 'black', hasGlasses: true, hasHat: true, hasFacialHair: false, expression: 'serious', accessory: 'scarf' } },
  { id: 17, name: 'Quinn', traits: { gender: 'male', hairColor: 'blonde', hasGlasses: false, hasHat: false, hasFacialHair: true, expression: 'smile', accessory: 'badge' } },
  { id: 18, name: 'Rosa', traits: { gender: 'female', hairColor: 'white', hasGlasses: false, hasHat: true, hasFacialHair: false, expression: 'smile', accessory: 'earring' } },
  { id: 19, name: 'Sam', traits: { gender: 'male', hairColor: 'white', hasGlasses: false, hasHat: false, hasFacialHair: false, expression: 'smirk', accessory: 'none' } },
  { id: 20, name: 'Tara', traits: { gender: 'female', hairColor: 'brown', hasGlasses: true, hasHat: false, hasFacialHair: false, expression: 'serious', accessory: 'scarf' } }
];

export class ServerGuessWhoGame {
  private players: Player[];
  private assignedPersonas: Record<string, PersonaCharacter> = {};
  private flippedCards: Record<string, number[]> = {};
  private currentTurnIndex: number = 0;
  private questionLog: {
    id: string;
    askerId: string;
    responderId: string;
    question: string;
    answer: 'yes' | 'no';
    answeredAt: number;
  }[] = [];
  private currentQuestion: string | undefined;
  private currentQuestionId: string | undefined;
  private currentQuestionAskerId: string | undefined;
  private gameStatus: 'asking' | 'answering' | 'ended' = 'asking';
  private winner: string | null = null;

  constructor(players: Player[]) {
    this.players = players;
    // Shuffle and assign secret personas
    const shuffled = [...CHARACTERS_ROSTER].sort(() => Math.random() - 0.5);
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

    const cleanQuestion = question.trim().slice(0, 300);
    if (!cleanQuestion) return { success: false, message: 'Enter a question before sending it.' };
    if (this.players.length !== 2) return { success: false, message: 'Guess Who requires exactly two players.' };

    this.currentQuestion = cleanQuestion;
    this.currentQuestionId = `question_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    this.currentQuestionAskerId = playerId;
    this.gameStatus = 'answering';
    return { success: true };
  }

  public answerQuestion(playerId: string, answer: 'yes' | 'no', questionId: string): { success: boolean; message?: string } {
    if (this.winner) return { success: false, message: 'Game has already ended' };

    // The other player must answer
    const currentPid = this.players[this.currentTurnIndex]?.id;
    if (!this.players.some(player => player.id === playerId) || playerId === currentPid) {
      return { success: false, message: 'You cannot answer your own question' };
    }

    if (this.gameStatus !== 'answering' || !this.currentQuestion || !this.currentQuestionId || !this.currentQuestionAskerId) {
      return { success: false, message: 'No pending question to answer' };
    }
    if (questionId !== this.currentQuestionId) {
      return { success: false, message: 'That reply belongs to a different question. Answer the current question.' };
    }
    if (answer !== 'yes' && answer !== 'no') {
      return { success: false, message: 'Choose yes or no to answer the question.' };
    }

    this.questionLog.push({
      askerId: this.currentQuestionAskerId,
      id: this.currentQuestionId,
      responderId: playerId,
      question: this.currentQuestion,
      answer,
      answeredAt: Date.now()
    });

    this.currentQuestion = undefined;
    this.currentQuestionId = undefined;
    this.currentQuestionAskerId = undefined;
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
      characters: CHARACTERS_ROSTER,
      assignedPersonas: { ...this.assignedPersonas },
      flippedCards: { ...this.flippedCards },
      currentTurn: this.players[this.currentTurnIndex]?.id || '',
      questionLog: this.questionLog.map(entry => ({ ...entry })),
      winner: this.winner,
      gameStatus: this.gameStatus,
      currentQuestion: this.currentQuestion,
      currentQuestionId: this.currentQuestionId,
      currentQuestionAskerId: this.currentQuestionAskerId
    };
  }
}
