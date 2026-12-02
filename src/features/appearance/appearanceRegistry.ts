import { GameId } from '../../types/game';
import { GameAppearanceConfig } from './appearanceTypes';

export const GAME_APPEARANCE_CONFIGS: Record<GameId, GameAppearanceConfig> = {
  chess: {
    gameId: 'chess',
    gameName: 'Chess',
    sections: [
      {
        key: 'boardTheme',
        label: 'Chess Board Theme',
        description: 'Choose the board finish and square contrast',
        options: [
          { id: 'classic-wood', name: 'Classic Wood', description: 'Warm mahogany and natural birch wood', previewBg: '#b58863', previewColor: '#f0d9b5' },
          { id: 'midnight-neon', name: 'Midnight Neon', description: 'Deep slate with radiant cyan glow', previewBg: '#1e1b4b', previewColor: '#06b6d4' },
          { id: 'sakura', name: 'Sakura Blossom', description: 'Soft cherry blossom pink and ivory', previewBg: '#be185d', previewColor: '#fdf2f8' },
          { id: 'royal-gold', name: 'Royal Gold', description: 'Gilded luxury with obsidian squares', previewBg: '#1c1917', previewColor: '#eab308' }
        ]
      },
      {
        key: 'pieceSet',
        label: 'Piece Set Style',
        description: 'Choose the art style for your chess pieces',
        options: [
          { id: 'classic', name: 'Classic Staunton', description: 'Tournament standard timeless silhouettes', badge: 'Standard' },
          { id: 'retro-comic', name: 'Retro Comic', description: 'Bold cel-shaded arcade vector pieces', badge: 'Stylized' },
          { id: 'pixel-arcade', name: 'Pixel Arcade', description: '16-bit retro arcade aesthetic', badge: 'Retro' }
        ]
      },
      {
        key: 'highlightStyle',
        label: 'Selected & Move Highlights',
        description: 'Visual effect for legal moves and selected pieces',
        options: [
          { id: 'gold-glow', name: 'Amber Glow', description: 'Soft golden illumination', previewColor: '#f59e0b' },
          { id: 'neon-cyan', name: 'Cyber Cyan', description: 'High-contrast laser neon rings', previewColor: '#06b6d4' },
          { id: 'emerald-soft', name: 'Emerald Sage', description: 'Calm jade target rings', previewColor: '#10b981' }
        ]
      }
    ],
    defaultValues: {
      boardTheme: 'classic-wood',
      pieceSet: 'classic',
      highlightStyle: 'gold-glow'
    }
  },

  connect4: {
    gameId: 'connect4',
    gameName: 'Connect 4',
    sections: [
      {
        key: 'boardFrame',
        label: 'Grid Frame Theme',
        description: 'Select the material and colour of the vertical matrix',
        options: [
          { id: 'classic-blue', name: 'Classic Royal Blue', description: 'Official vintage arcade blue chassis', previewBg: '#1d4ed8' },
          { id: 'midnight-carbon', name: 'Midnight Carbon', description: 'Sleek dark matte carbon fiber', previewBg: '#0f172a' },
          { id: 'neon-synth', name: 'Neon Synthwave', description: 'Electric violet grid with laser channels', previewBg: '#7c3aed' },
          { id: 'crimson-arcade', name: 'Crimson Arcade', description: 'Hot candy red cabinet frame', previewBg: '#be123c' }
        ]
      },
      {
        key: 'discStyle',
        label: 'Token Aesthetics',
        description: 'Surface finish of player chips',
        options: [
          { id: 'glossy-vivid', name: 'Glossy Vibrant', description: 'High-gloss acrylic with depth shadows', badge: 'Default' },
          { id: 'holographic', name: 'Holographic Rings', description: 'Concentric engraved laser rings', badge: 'Modern' },
          { id: 'flat-retro', name: 'Flat Minimal', description: 'Crisp matte high-contrast tokens', badge: 'Clean' }
        ]
      },
      {
        key: 'winEffect',
        label: 'Victory Line Highlight',
        description: 'Celebratory effect connecting the winning 4 tokens',
        options: [
          { id: 'neon-pulse', name: 'Neon Pulse', description: 'Pulsing laser energy beam', previewColor: '#22c55e' },
          { id: 'golden-sparkle', name: 'Golden Flash', description: 'Radiant gold triumph banner', previewColor: '#eab308' },
          { id: 'laser-solid', name: 'Solid Target', description: 'Sharp high-visibility cross-link', previewColor: '#38bdf8' }
        ]
      }
    ],
    defaultValues: {
      boardFrame: 'classic-blue',
      discStyle: 'glossy-vivid',
      winEffect: 'neon-pulse'
    }
  },

  chainReaction: {
    gameId: 'chainReaction',
    gameName: 'Chain Reaction',
    sections: [
      {
        key: 'gridTheme',
        label: 'Reactor Grid Matrix',
        description: 'Chamber styling for atom collisions',
        options: [
          { id: 'void-dark', name: 'Deep Void', description: 'Infinite black space with neon division lines', previewBg: '#09090b' },
          { id: 'cyber-tron', name: 'Tron Grid', description: 'Electric blue digital chamber', previewBg: '#082f49' },
          { id: 'matrix-green', name: 'Terminal Matrix', description: 'Retro cathode green terminal lines', previewBg: '#052e16' },
          { id: 'carbon-steel', name: 'Industrial Steel', description: 'Reinforced ballistic carbon plating', previewBg: '#1e293b' }
        ]
      },
      {
        key: 'orbStyle',
        label: 'Atom Orb Glow',
        description: 'Rendering style for rotating critical mass orbs',
        options: [
          { id: 'pulsing-plasma', name: 'Pulsing Plasma', description: 'Soft radiant glow with orbital shadows', badge: 'Vibrant' },
          { id: 'crystal-core', name: 'Crystal Core', description: 'Faceted gem-like refraction', badge: 'Sharp' },
          { id: 'radioactive-neon', name: 'Radioactive Neon', description: 'High-intensity radioactive isotopes', badge: 'High-Contrast' }
        ]
      }
    ],
    defaultValues: {
      gridTheme: 'void-dark',
      orbStyle: 'pulsing-plasma'
    }
  },

  bingo: {
    gameId: 'bingo',
    gameName: 'Bingo Party',
    sections: [
      {
        key: 'cardSurface',
        label: 'Ticket Card Surface',
        description: 'Texture and material of the player Bingo card',
        options: [
          { id: 'classic-paper', name: 'Classic Cardstock', description: 'Authentic textured paper grid', previewBg: '#f8fafc' },
          { id: 'casino-felt', name: 'Casino Velvet', description: 'Luxurious emerald casino felt table', previewBg: '#064e3b' },
          { id: 'holographic-foil', name: 'Holo Party Foil', description: 'Prismatic reflective party card', previewBg: '#4c1d95' },
          { id: 'pastel-chill', name: 'Pastel Lounge', description: 'Relaxed soothing pastel card palette', previewBg: '#fdf4ff' }
        ]
      },
      {
        key: 'dauberStamp',
        label: 'Dauber Stamp Shape',
        description: 'The mark placed on called numbers',
        options: [
          { id: 'neon-dot', name: 'Neon Dauber Dot', description: 'Translucent ink stamp with glow', previewColor: '#ec4899' },
          { id: 'star-badge', name: 'Lucky Star', description: 'Five-pointed golden arcade star', previewColor: '#eab308' },
          { id: 'bold-x', name: 'Bold Sharpie X', description: 'Confident black marker cross', previewColor: '#0f172a' },
          { id: 'heart-stamp', name: 'Heart Stamp', description: 'Playful crimson heart mark', previewColor: '#f43f5e' }
        ]
      }
    ],
    defaultValues: {
      cardSurface: 'classic-paper',
      dauberStamp: 'neon-dot'
    }
  },

  colorCards: {
    gameId: 'colorCards',
    gameName: 'Color Cards',
    sections: [
      {
        key: 'cardBack',
        label: 'Card Back Pattern',
        description: 'Design stamped on the reverse side of every card',
        options: [
          { id: 'cosmic-galaxy', name: 'Cosmic Galaxy', description: 'Deep purple nebula with star cluster', previewBg: '#3b0764' },
          { id: 'retro-stripe', name: 'Arcade Striped', description: '80s diagonal multi-color track stripes', previewBg: '#e11d48' },
          { id: 'cyber-circuit', name: 'Cyber Circuit', description: 'Motherboard micro-traces in gold', previewBg: '#0f172a' },
          { id: 'classic-matte', name: 'Classic Matte', description: 'Clean minimal geometric pattern', previewBg: '#1e3a8a' }
        ]
      },
      {
        key: 'cardFace',
        label: 'Card Face Theme',
        description: 'Visual typography and symbol styling of cards',
        options: [
          { id: 'arcade-vivid', name: 'Arcade Vivid', description: 'High-energy saturated red, blue, green, yellow', badge: 'Default' },
          { id: 'synth-dark', name: 'Dark Synthwave', description: 'Black core with intense glowing numbers', badge: 'Dark' },
          { id: 'pastel-pop', name: 'Pastel Pop', description: 'Softer candy pastel hues for eye comfort', badge: 'Soft' }
        ]
      }
    ],
    defaultValues: {
      cardBack: 'cosmic-galaxy',
      cardFace: 'arcade-vivid'
    }
  },

  guessWho: {
    gameId: 'guessWho',
    gameName: 'Guess Who? / Mystery Persona',
    sections: [
      {
        key: 'portraitFrame',
        label: 'Character Frame Style',
        description: 'Border and portrait mounting for face tiles',
        options: [
          { id: 'noir-dossier', name: 'Noir Detective', description: 'Manila case folder with paperclip pins', previewBg: '#78350f' },
          { id: 'arcade-neon', name: 'Arcade Hologram', description: 'Glowing cyan HUD avatar framing', previewBg: '#0891b2' },
          { id: 'vintage-polaroid', name: 'Vintage Polaroid', description: 'White border photo cards on corkboard', previewBg: '#f1f5f9' },
          { id: 'minimal-clean', name: 'Modern Minimal', description: 'Thin refined metal frame border', previewBg: '#334155' }
        ]
      },
      {
        key: 'deskSurface',
        label: 'Board Felt Table',
        description: 'Background environment of the suspect board',
        options: [
          { id: 'mahogany-wood', name: 'Mahogany Desk', description: 'Warm detective agency timber desk', previewBg: '#451a03' },
          { id: 'casino-felt', name: 'Green Baize Felt', description: 'Classic green mystery parlour surface', previewBg: '#14532d' },
          { id: 'steel-industrial', name: 'Carbon Desk', description: 'Clean dark slate command workstation', previewBg: '#0f172a' }
        ]
      }
    ],
    defaultValues: {
      portraitFrame: 'noir-dossier',
      deskSurface: 'mahogany-wood'
    }
  },

  ludo: {
    gameId: 'ludo',
    gameName: 'Ludo Express',
    sections: [
      {
        key: 'boardTheme',
        label: 'Ludo Board Style',
        description: 'Artwork and track layout of the cross board',
        options: [
          { id: 'royal-kingdom', name: 'Royal Kingdom', description: 'Traditional heraldic gold, ruby, sapphire, emerald', previewBg: '#b45309' },
          { id: 'space-circuit', name: 'Space Circuit', description: 'Neon orbital runways with glowing launch pads', previewBg: '#1e1b4b' },
          { id: 'candy-pastel', name: 'Candy Pastel', description: 'Sweet playful confectionary colors', previewBg: '#f472b6' },
          { id: 'classic-parchment', name: 'Antique Parchment', description: 'Old-world map style with warm lines', previewBg: '#d97706' }
        ]
      },
      {
        key: 'tokenModel',
        label: 'Player Token Design',
        description: 'Tokens marching across the track',
        options: [
          { id: 'crown-meeple', name: 'Crown Meeple', description: 'Classic wooden king figure silhouette', badge: 'Classic' },
          { id: 'neon-disc', name: 'Neon Energy Disc', description: 'Glowing hovering circular token', badge: 'Futuristic' },
          { id: 'marble-orb', name: 'Polished Marble', description: 'Spherical stone with specular shine', badge: 'Refined' }
        ]
      }
    ],
    defaultValues: {
      boardTheme: 'royal-kingdom',
      tokenModel: 'crown-meeple'
    }
  },

  dotsAndBoxes: {
    gameId: 'dotsAndBoxes',
    gameName: 'Dots and Boxes',
    sections: [
      {
        key: 'gridStyle',
        label: 'Grid Surface Theme',
        description: 'Paper or screen texture behind the grid points',
        options: [
          { id: 'notebook-paper', name: 'Grid Notebook Paper', description: 'Blue ruled gridlines on school paper', previewBg: '#f8fafc', previewColor: '#3b82f6' },
          { id: 'blueprint-grid', name: 'Engineer Blueprint', description: 'Cyan architectural grid on deep navy', previewBg: '#0c4a6e', previewColor: '#38bdf8' },
          { id: 'dark-chalkboard', name: 'Classroom Chalkboard', description: 'Textured slate with chalk dot markers', previewBg: '#1e293b', previewColor: '#e2e8f0' },
          { id: 'minimal-grid', name: 'Clean Modern Minimal', description: 'Pure crisp theme-matching surface', previewBg: '#111827', previewColor: '#f97316' }
        ]
      },
      {
        key: 'lineStyle',
        label: 'Drawn Line Marker',
        description: 'Stroke effect when claiming edges',
        options: [
          { id: 'neon-laser', name: 'Neon Laser', description: 'Vibrant neon line with subtle outer aura', badge: 'Glow' },
          { id: 'ballpoint-ink', name: 'Ballpoint Pen', description: 'Realistic solid saturated blue/red ink', badge: 'Realistic' },
          { id: 'chalk-stroke', name: 'Chalk Stroke', description: 'Soft chalk texture with dust accents', badge: 'Textured' }
        ]
      }
    ],
    defaultValues: {
      gridStyle: 'notebook-paper',
      lineStyle: 'neon-laser'
    }
  },

  nineMensMorris: {
    gameId: 'nineMensMorris',
    gameName: "Nine Men's Morris",
    sections: [
      {
        key: 'boardMaterial',
        label: 'Board Material & Finish',
        description: 'Three concentric square board material',
        options: [
          { id: 'stone-slab', name: 'Ancient Stone Slab', description: 'Carved Nordic runes in granite slate', previewBg: '#334155' },
          { id: 'mahogany-wood', name: 'Polished Mahogany', description: 'Rich dark wood inlay with brass lines', previewBg: '#451a03' },
          { id: 'cyber-grid', name: 'Cybernetic Matrix', description: 'Glowing fiber-optic lines on dark alloy', previewBg: '#0284c7' },
          { id: 'marble-temple', name: 'Classical White Marble', description: 'Smooth Greek marble with dark gold veins', previewBg: '#f1f5f9' }
        ]
      },
      {
        key: 'pieceStyle',
        label: 'Game Pieces',
        description: 'Sculpted stones representing player armies',
        options: [
          { id: 'obsidian-ivory', name: 'Obsidian & Ivory', description: 'Classic high-contrast dark vs light stones', badge: 'Classic' },
          { id: 'ruby-sapphire', name: 'Ruby & Sapphire', description: 'Translucent glowing precious gemstones', badge: 'Jeweled' },
          { id: 'emerald-gold', name: 'Emerald & Gold', description: 'Imperial emerald vs polished bullion', badge: 'Imperial' }
        ]
      }
    ],
    defaultValues: {
      boardMaterial: 'stone-slab',
      pieceStyle: 'obsidian-ivory'
    }
  },

  wumpus: {
    gameId: 'wumpus',
    gameName: 'Wumpus Protocol: The Forgotten Dungeon',
    sections: [
      {
        key: 'dungeonStyle',
        label: 'Dungeon Wall & Floor Style',
        description: 'Atmosphere and room architecture',
        options: [
          { id: 'classic-stone', name: 'Classic Dungeon Stone', description: 'Chiseled medieval stone bricks with iron torches', previewBg: '#1e293b' },
          { id: 'haunted-moss', name: 'Haunted Crypt', description: 'Overgrown mossy stone with eerie spectral mist', previewBg: '#064e3b' },
          { id: 'cyber-lab', name: 'Abandoned Cyber Lab', description: 'Flickering server racks and containment bays', previewBg: '#1e1b4b' },
          { id: 'obsidian-caverns', name: 'Obsidian Caverns', description: 'Volcanic glass tunnels with ember glow', previewBg: '#450a0a' }
        ]
      },
      {
        key: 'fogStyle',
        label: 'Fog of War Atmosphere',
        description: 'Style of undiscovered rooms on the knowledge map',
        options: [
          { id: 'dark-mist', name: 'Dark Rolling Mist', description: 'Opaque shadowy fog with subtle ambient swirl', badge: 'Default' },
          { id: 'digital-grid', name: 'Corrupted Hex Grid', description: 'Scanlines and digital unmapped noise', badge: 'Sci-Fi' },
          { id: 'smoked-glass', name: 'Smoked Obsidian Glass', description: 'Translucent dark glass tiles', badge: 'Clean' }
        ]
      }
    ],
    defaultValues: {
      dungeonStyle: 'classic-stone',
      fogStyle: 'dark-mist'
    }
  },
  blockade: {
    gameId: 'blockade',
    gameName: 'BLOCKADE',
    sections: [],
    defaultValues: {}
  },
  flipSeven: {
    gameId: 'flipSeven',
    gameName: 'FLIP SEVEN',
    sections: [],
    defaultValues: {}
  },
  werewolf: {
    gameId: 'werewolf',
    gameName: 'WEREWOLF',
    sections: [
      {
        key: 'villageTheme',
        label: 'Village Theme',
        description: 'Choose the atmosphere surrounding the village',
        options: [
          { id: 'moonlit-gothic', name: 'Moonlit Gothic', description: 'Fog-wrapped slate rooftops beneath a crimson moon', previewBg: '#171426', previewColor: '#9F1239' },
          { id: 'neon-cyber-town', name: 'Neon Cyber-Town', description: 'Synthwave windows and electric violet alleyways', previewBg: '#10102A', previewColor: '#8B5CF6' },
          { id: 'pixel-village', name: 'Pixel Village', description: 'Retro village silhouettes with warm lantern light', previewBg: '#21152B', previewColor: '#F59E0B' }
        ]
      },
      {
        key: 'cardFrameStyle',
        label: 'Role Card Frame',
        description: 'Set the border treatment for your private role card',
        options: [
          { id: 'gothic-tarot', name: 'Gothic Tarot', description: 'Dark carved rails with occult corner details', previewBg: '#181322', previewColor: '#C084FC' },
          { id: 'neon-arcade', name: 'Neon Arcade', description: 'Bright beveled neon rails and scanline accents', previewBg: '#111127', previewColor: '#22D3EE' },
          { id: 'royal-occult', name: 'Royal Occult', description: 'Gilded ceremonial borders with jewel trim', previewBg: '#241A29', previewColor: '#FBBF24' }
        ]
      },
      {
        key: 'eliminationEffect',
        label: 'Elimination Effect',
        description: 'Choose the subtle visual transition on elimination',
        options: [
          { id: 'shadow-dissolve', name: 'Shadow Dissolve', description: 'A dark mist gently swallows the portrait', previewBg: '#11121E', previewColor: '#64748B' },
          { id: 'crimson-burst', name: 'Crimson Burst', description: 'A brief crimson pulse announces elimination', previewBg: '#2A101C', previewColor: '#F43F5E' },
          { id: 'spectral-fade', name: 'Spectral Fade', description: 'A cool cyan afterglow fades from the token', previewBg: '#0E2028', previewColor: '#67E8F9' }
        ]
      }
    ],
    defaultValues: {
      villageTheme: 'moonlit-gothic',
      cardFrameStyle: 'gothic-tarot',
      eliminationEffect: 'shadow-dissolve'
    }
  },
  losersGamble: {
    gameId: 'losersGamble',
    gameName: 'LOSER’S GAMBLE',
    sections: [
      {
        key: 'felt',
        label: 'Casino Felt',
        description: 'Choose the felt and lighting around the card table',
        options: [
          { id: 'midnight-velvet', name: 'Midnight Velvet', description: 'Deep navy velvet with violet edge lighting', previewBg: '#111127', previewColor: '#A855F7' },
          { id: 'cosmic-lounge', name: 'Cosmic Lounge', description: 'A deep-space lounge with cyan and magenta reflections', previewBg: '#101B36', previewColor: '#22D3EE' },
          { id: 'pixel-casino', name: 'Pixel Casino', description: 'A retro arcade table with warm golden details', previewBg: '#21152B', previewColor: '#FBBF24' }
        ]
      },
      {
        key: 'cardBack',
        label: 'Card Back',
        description: 'Select the reversible design used for hidden cards',
        options: [
          { id: 'synthwave-grid', name: 'Synthwave Grid', description: 'LANVERSE neon horizon and geometric card emblem', previewBg: '#171127', previewColor: '#EC4899' },
          { id: 'casino-gold', name: 'Casino Gold', description: 'Gilded filigree on a dark casino backing', previewBg: '#211A25', previewColor: '#FBBF24' },
          { id: 'pixel-arcade', name: 'Pixel Arcade', description: 'A crisp 8-bit cosmic card pattern', previewBg: '#101827', previewColor: '#38BDF8' }
        ]
      },
      {
        key: 'revealEffect',
        label: 'Card Reveal Effect',
        description: 'Choose how cards animate when the table is revealed',
        options: [
          { id: 'neon-flare', name: 'Neon Flare', description: 'A quick electric glow as each card turns', previewBg: '#171127', previewColor: '#22D3EE' },
          { id: 'holographic-shimmer', name: 'Holographic Shimmer', description: 'A subtle spectral sheen across the card face', previewBg: '#15152C', previewColor: '#C084FC' },
          { id: 'classic-flip', name: 'Classic Flip', description: 'A clean card flip with printed finish', previewBg: '#211A25', previewColor: '#FBBF24' }
        ]
      }
    ],
    defaultValues: {
      felt: 'midnight-velvet',
      cardBack: 'synthwave-grid',
      revealEffect: 'neon-flare'
    }
  },
  futureKingdom: {
    gameId: 'futureKingdom',
    gameName: 'FUTURE KINGDOM',
    sections: [
      {
        key: 'tableStyle',
        label: 'War Table',
        description: 'Choose the illuminated realm backdrop',
        options: [
          { id: 'royal-oak', name: 'Royal Oak', description: 'Dark carved oak and tarnished brass', previewBg: '#1E1510', previewColor: '#D4AF37' },
          { id: 'illuminated-parchment', name: 'Illuminated Parchment', description: 'Burnished manuscript leather and gold leaf', previewBg: '#E8D8B5', previewColor: '#7A1C1C' },
          { id: 'castle-war-room', name: 'Castle War Room', description: 'Stone keep, royal banners and candlelight', previewBg: '#26201B', previewColor: '#1B365D' }
        ]
      },
      {
        key: 'cardFrameStyle',
        label: 'Champion Frame',
        description: 'Choose the heraldic frame for champion cards',
        options: [
          { id: 'royal-gold', name: 'Royal Gold', description: 'Gold leaf with sapphire inlay', previewBg: '#4A3515', previewColor: '#D4AF37' },
          { id: 'crimson-heraldry', name: 'Crimson Heraldry', description: 'Royal crimson with antique silver', previewBg: '#5A1717', previewColor: '#E8D8B5' },
          { id: 'sapphire-manuscript', name: 'Sapphire Manuscript', description: 'Deep sapphire ink and emerald detail', previewBg: '#172E50', previewColor: '#1E4D2B' }
        ]
      },
      {
        key: 'effectStyle',
        label: 'Manuscript Effects',
        description: 'Control decorative atmosphere and motion',
        options: [
          { id: 'candlelight', name: 'Candlelight', description: 'Warm flickering illumination', previewBg: '#1E1510', previewColor: '#F59E0B' },
          { id: 'gold-shimmer', name: 'Gold Shimmer', description: 'Subtle gilded shimmer on victories', previewBg: '#3A2A12', previewColor: '#D4AF37' },
          { id: 'reduced-animation', name: 'Reduced Animation', description: 'Minimal motion for accessibility', previewBg: '#26221C', previewColor: '#E8D8B5' }
        ]
      }
    ],
    defaultValues: {
      tableStyle: 'royal-oak',
      cardFrameStyle: 'royal-gold',
      effectStyle: 'candlelight'
    }
  }
};

const STORAGE_PREFIX = 'lanverse_appearance_';

export function getGameAppearance(gameId: GameId): Record<string, string> {
  const config = GAME_APPEARANCE_CONFIGS[gameId];
  if (!config) return {};

  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${gameId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...config.defaultValues, ...parsed };
    }
  } catch (e) {
    // Fall back to defaults
  }
  return { ...config.defaultValues };
}

export function saveGameAppearance(gameId: GameId, values: Record<string, string>): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${gameId}`, JSON.stringify(values));
  } catch (e) {
    console.error(`Failed to save appearance for ${gameId}`, e);
  }
}

export function resetGameAppearance(gameId: GameId): Record<string, string> {
  const config = GAME_APPEARANCE_CONFIGS[gameId];
  if (!config) return {};
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${gameId}`);
  } catch (e) {
    // Ignore
  }
  return { ...config.defaultValues };
}
