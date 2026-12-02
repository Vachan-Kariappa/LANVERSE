import { GameId } from '../types/game';

export interface GameAppearanceOption {
  id: string;
  name: string;
  description: string;
  accent: string;
  border: string;
  glow: string;
}

export const GAME_APPEARANCE_OPTIONS: Record<GameId, GameAppearanceOption[]> = {
  chess: [
    { id: 'woodland', name: 'Woodland', description: 'Warm wood and sage accents', accent: '#55734d', border: '#533b2a', glow: '#c7a47e' },
    { id: 'sakura', name: 'Sakura', description: 'Blossom pink and ink outlines', accent: '#b94e73', border: '#66364b', glow: '#f0a9bd' },
    { id: 'royal', name: 'Royal Gold', description: 'Deep plum with gold highlights', accent: '#956c18', border: '#49334d', glow: '#e9c45b' },
    { id: 'neon', name: 'Midnight Neon', description: 'Arcade board with pixel pieces', accent: '#cc2671', border: '#3d286c', glow: '#29d8f2' }
  ],
  connect4: [
    { id: 'arcade', name: 'Arcade Glow', description: 'Electric blue and magenta frame', accent: '#3159ca', border: '#242a70', glow: '#c157e8' },
    { id: 'candy', name: 'Candy Pop', description: 'Bright candy-shop colors', accent: '#c53175', border: '#71355b', glow: '#f4a7c9' },
    { id: 'cosmic', name: 'Cosmic Grid', description: 'Indigo space with cyan accents', accent: '#176e9d', border: '#183f67', glow: '#60d7f2' }
  ],
  chainReaction: [
    { id: 'plasma', name: 'Plasma', description: 'Violet energy and bright sparks', accent: '#8144ce', border: '#442568', glow: '#ce8cff' },
    { id: 'elemental', name: 'Elemental', description: 'Earthy stone with ember accents', accent: '#a34b28', border: '#593a2b', glow: '#e5a04c' },
    { id: 'cyberpunk', name: 'Cyberpunk', description: 'Dark circuit colors and neon mint', accent: '#00756d', border: '#164947', glow: '#55e8cf' }
  ],
  bingo: [
    { id: 'casino', name: 'Retro Casino', description: 'Classic green felt and brass', accent: '#27744b', border: '#4b3e28', glow: '#d2ae58' },
    { id: 'festival', name: 'Festival', description: 'Confetti colors and warm lights', accent: '#c4463d', border: '#64352f', glow: '#edb74e' },
    { id: 'pastel', name: 'Pastel Party', description: 'Soft lilac and coral details', accent: '#895ba8', border: '#5a4665', glow: '#dc9ba5' }
  ],
  colorCards: [
    { id: 'classic-deck', name: 'Classic Deck', description: 'Bold primary-card accents', accent: '#c83434', border: '#63302e', glow: '#f1c747' },
    { id: 'neon-wild', name: 'Neon Wild', description: 'Electric cyan and hot pink', accent: '#d52c8b', border: '#602450', glow: '#55dbea' },
    { id: 'galaxy', name: 'Galaxy', description: 'Indigo deck with cosmic highlights', accent: '#5b55b8', border: '#35316d', glow: '#c29aff' }
  ],
  guessWho: [
    { id: 'noir', name: 'Noir Detective', description: 'Midnight blue and brass clues', accent: '#35527d', border: '#303849', glow: '#d4ad62' },
    { id: 'cartoon', name: 'Cartoon', description: 'Playful coral and turquoise frames', accent: '#c4463d', border: '#67423a', glow: '#56c7bd' },
    { id: 'cyber-mystery', name: 'Cyber Mystery', description: 'Teal circuitry and violet accents', accent: '#087f8c', border: '#234c67', glow: '#9c7add' }
  ],
  ludo: [
    { id: 'kingdom', name: 'Royal Kingdom', description: 'Heritage colors and gold trim', accent: '#88610d', border: '#59462a', glow: '#e7c65d' },
    { id: 'candy-land', name: 'Candy Land', description: 'Sweet pink and mint trim', accent: '#c13d78', border: '#6d3f60', glow: '#74d6b2' },
    { id: 'space-race', name: 'Space Race', description: 'Deep-space blue and star glow', accent: '#3158a6', border: '#26385e', glow: '#65c8ed' }
  ],
  dotsAndBoxes: [
    { id: 'notebook', name: 'Notebook', description: 'Paper white with pencil-blue lines', accent: '#366ca3', border: '#52677b', glow: '#a8cae9' },
    { id: 'neon-circuit', name: 'Neon Circuit', description: 'Dark circuitry and cyan glow', accent: '#007379', border: '#20545b', glow: '#52e0df' },
    { id: 'minimal', name: 'Minimal', description: 'Quiet slate with clear markers', accent: '#596778', border: '#46515d', glow: '#b3c0cd' }
  ],
  nineMensMorris: [
    { id: 'stone', name: 'Medieval Stone', description: 'Stone gray and aged bronze', accent: '#71634f', border: '#50483b', glow: '#c6a76f' },
    { id: 'marble', name: 'Marble', description: 'Ivory surfaces and deep green', accent: '#477769', border: '#384a42', glow: '#a8d0be' },
    { id: 'cyber-arena', name: 'Cyber Arena', description: 'Graphite with electric blue markers', accent: '#2877b9', border: '#263f5a', glow: '#65bdf1' }
  ],
  wumpus: [
    { id: 'dungeon', name: 'Classic Dungeon', description: 'Stone and torchlit amber', accent: '#8d5d1b', border: '#51402f', glow: '#e8b15c' },
    { id: 'haunted', name: 'Haunted Ruins', description: 'Moss green and ghostly violet', accent: '#5a763d', border: '#3d4b3a', glow: '#ae91d4' },
    { id: 'neon-lab', name: 'Neon Lab', description: 'Deep indigo with cyan signals', accent: '#167889', border: '#28485f', glow: '#5ee0ec' }
  ],
  blockade: [
    { id: 'neon-citadel', name: 'Neon Citadel', description: 'Electric violet walls and cyan pathways', accent: '#7c3aed', border: '#3b2867', glow: '#67e8f9' }
  ],
  flipSeven: [
    { id: 'cosmic-deck', name: 'Cosmic Deck', description: 'Deep-space indigo and radiant cyan', accent: '#2563eb', border: '#29245b', glow: '#67e8f9' }
  ],
  werewolf: [
    { id: 'moonlit-village', name: 'Moonlit Village', description: 'Forest green and spectral moonlight', accent: '#4d7c0f', border: '#293f32', glow: '#c4b5fd' }
  ],
  losersGamble: [
    { id: 'lucky-table', name: 'Lucky Table', description: 'Felt green with warm gold highlights', accent: '#15803d', border: '#284b38', glow: '#facc15' }
  ],
  futureKingdom: [
    { id: 'royal-frontier', name: 'Royal Frontier', description: 'Gilded bronze and midnight blue', accent: '#b7791f', border: '#4a3825', glow: '#f6d365' }
  ]
};

export type GameAppearancePreferences = Record<GameId, string>;

export const GAME_APPEARANCE_STORAGE_KEY = 'lanverse_game_appearance_v1';

export function getDefaultGameAppearances(): GameAppearancePreferences {
  return Object.fromEntries(
    Object.entries(GAME_APPEARANCE_OPTIONS).map(([gameId, options]) => [gameId, options[0].id])
  ) as GameAppearancePreferences;
}

export function loadGameAppearances(): GameAppearancePreferences {
  const defaults = getDefaultGameAppearances();
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(GAME_APPEARANCE_STORAGE_KEY) || '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return defaults;

    for (const gameId of Object.keys(GAME_APPEARANCE_OPTIONS) as GameId[]) {
      const value = (saved as Record<string, unknown>)[gameId];
      if (typeof value === 'string' && GAME_APPEARANCE_OPTIONS[gameId].some(option => option.id === value)) {
        defaults[gameId] = value;
      }
    }
    if (typeof (saved as Record<string, unknown>).chess !== 'string') {
      const legacyChessTheme = localStorage.getItem('lanverse_chess_board_theme');
      const legacyAppearance: Record<string, string> = {
        'classic-wood': 'woodland',
        'ivory-sage': 'sakura',
        midnight: 'royal',
        'arcade-neon': 'neon'
      };
      if (legacyChessTheme && legacyAppearance[legacyChessTheme]) {
        defaults.chess = legacyAppearance[legacyChessTheme];
      }
    }
  } catch {
    return defaults;
  }
  return defaults;
}

export function getGameAppearanceOption(gameId: GameId, optionId: string): GameAppearanceOption {
  return GAME_APPEARANCE_OPTIONS[gameId].find(option => option.id === optionId) || GAME_APPEARANCE_OPTIONS[gameId][0];
}
