import { FutureKingdomChampion, FutureKingdomCombo } from '../types/game';

export const FUTURE_KINGDOM_NORMAL_CHAMPIONS: FutureKingdomChampion[] = [
  'king', 'queen', 'minister', 'soldier', 'archer',
  'monk', 'farmer', 'beggar', 'jeweller', 'elephant'
];

export const FUTURE_KINGDOM_CHAMPIONS: FutureKingdomChampion[] = [
  ...FUTURE_KINGDOM_NORMAL_CHAMPIONS,
  'mighty-eagle'
];

export const FUTURE_KINGDOM_NEUTRAL_PAIRS: [FutureKingdomChampion, FutureKingdomChampion][] = [
  ['king', 'farmer'],
  ['queen', 'soldier'],
  ['minister', 'elephant'],
  ['archer', 'monk'],
  ['beggar', 'jeweller']
];

export const FUTURE_KINGDOM_WINS: Record<Exclude<FutureKingdomChampion, 'mighty-eagle'>, FutureKingdomChampion[]> = {
  king: ['archer', 'minister', 'queen', 'soldier'],
  queen: ['archer', 'jeweller', 'minister', 'monk'],
  minister: ['archer', 'farmer', 'monk', 'soldier'],
  soldier: ['archer', 'beggar', 'farmer', 'monk'],
  archer: ['beggar', 'elephant', 'farmer', 'jeweller'],
  monk: ['beggar', 'farmer', 'jeweller', 'king'],
  farmer: ['beggar', 'elephant', 'jeweller', 'queen'],
  beggar: ['elephant', 'king', 'minister', 'queen'],
  jeweller: ['elephant', 'king', 'minister', 'soldier'],
  elephant: ['king', 'monk', 'queen', 'soldier']
};

export type FutureKingdomMatchup = -1 | 0 | 1;

export const FUTURE_KINGDOM_MATCHUP_MATRIX: Record<FutureKingdomChampion, Record<FutureKingdomChampion, FutureKingdomMatchup>> =
  {} as Record<FutureKingdomChampion, Record<FutureKingdomChampion, FutureKingdomMatchup>>;

for (const row of FUTURE_KINGDOM_NORMAL_CHAMPIONS) {
  FUTURE_KINGDOM_MATCHUP_MATRIX[row] = {} as Record<FutureKingdomChampion, FutureKingdomMatchup>;
  for (const column of FUTURE_KINGDOM_NORMAL_CHAMPIONS) {
    const rowWins = FUTURE_KINGDOM_WINS[row as Exclude<FutureKingdomChampion, 'mighty-eagle'>];
    const columnWins = FUTURE_KINGDOM_WINS[column as Exclude<FutureKingdomChampion, 'mighty-eagle'>];
    FUTURE_KINGDOM_MATCHUP_MATRIX[row][column] =
      row === column ? 0
        : rowWins.includes(column) ? 1
          : columnWins.includes(row) ? -1
            : 0;
  }
  FUTURE_KINGDOM_MATCHUP_MATRIX[row]['mighty-eagle'] = -1;
}
FUTURE_KINGDOM_MATCHUP_MATRIX['mighty-eagle'] = {} as Record<FutureKingdomChampion, FutureKingdomMatchup>;
for (const champion of FUTURE_KINGDOM_NORMAL_CHAMPIONS) {
  FUTURE_KINGDOM_MATCHUP_MATRIX['mighty-eagle'][champion] = 1;
}
FUTURE_KINGDOM_MATCHUP_MATRIX['mighty-eagle']['mighty-eagle'] = 0;

export const FUTURE_KINGDOM_COMBO_SETS: Record<FutureKingdomCombo, FutureKingdomChampion[]> = {
  'peoples-revolt': ['farmer', 'beggar', 'monk'],
  'royal-treasury': ['king', 'queen', 'jeweller'],
  'iron-siege': ['soldier', 'archer', 'elephant'],
  'shadow-council': ['minister', 'beggar', 'jeweller']
};

export function assertFutureKingdomMatchupMatrix(): void {
  for (const [a, b] of FUTURE_KINGDOM_NEUTRAL_PAIRS) {
    if (FUTURE_KINGDOM_MATCHUP_MATRIX[a][b] !== 0 || FUTURE_KINGDOM_MATCHUP_MATRIX[b][a] !== 0) {
      throw new Error(`Future Kingdom neutral pair ${a}/${b} is contradictory.`);
    }
  }
  for (const champion of FUTURE_KINGDOM_NORMAL_CHAMPIONS) {
    const row = FUTURE_KINGDOM_MATCHUP_MATRIX[champion];
    let wins = 0;
    let losses = 0;
    let neutrals = 0;
    let positiveSum = 0;
    let negativeSum = 0;
    for (const rival of FUTURE_KINGDOM_NORMAL_CHAMPIONS) {
      const value = row[rival];
      if (row[rival] !== -FUTURE_KINGDOM_MATCHUP_MATRIX[rival][champion]) {
        throw new Error(`Future Kingdom matrix is not skew-symmetric at ${champion}/${rival}.`);
      }
      if (value === 1) { wins++; positiveSum += 1; }
      if (value === -1) { losses++; negativeSum -= 1; }
      if (value === 0 && rival !== champion) neutrals++;
    }
    if (wins !== 4 || losses !== 4 || neutrals !== 1 || positiveSum !== 4 || negativeSum !== -4 || row[champion] !== 0) {
      throw new Error(`${champion} does not have the required matchup profile: ${wins}/${losses}/${neutrals}, sums ${positiveSum}/${negativeSum}.`);
    }
  }
  for (const champion of FUTURE_KINGDOM_NORMAL_CHAMPIONS) {
    if (FUTURE_KINGDOM_MATCHUP_MATRIX['mighty-eagle'][champion] !== 1) {
      throw new Error('Mighty Eagle must defeat every normal Champion.');
    }
  }
  if (FUTURE_KINGDOM_MATCHUP_MATRIX['mighty-eagle']['mighty-eagle'] !== 0) {
    throw new Error('Mighty Eagle versus Eagle must be neutral.');
  }
}

assertFutureKingdomMatchupMatrix();
