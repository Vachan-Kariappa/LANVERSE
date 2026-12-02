// Game-Specific Appearance & Cosmetic Customization Engine for LANVERSE
import { GameId } from '../types/game';

export interface ChessAppearance {
  boardTheme: 'classic-wood' | 'midnight-neon' | 'sakura' | 'royal-gold' | 'slate-minimal';
  pieceSet: 'classic' | 'arcade' | 'minimal' | 'neon';
  highlightStyle: 'warm-amber' | 'soft-emerald' | 'electric-cyan' | 'neon-pink';
}

export interface Connect4Appearance {
  frameStyle: 'arcade-blue' | 'dark-slate' | 'retro-yellow' | 'neon-magenta';
  discStyle: 'glossy' | 'matte' | 'metallic' | 'pixel';
  winEffect: 'pulsing-glow' | 'laser-beam' | 'golden-sparkle';
}

export interface ChainReactionAppearance {
  gridTheme: 'cyber-grid' | 'deep-space' | 'retro-synth' | 'clean-slate';
  orbStyle: 'plasma-spheres' | 'neon-glow' | 'jewel-gems' | 'retro-pixels';
  burstEffect: 'shockwave' | 'high-particles' | 'subtle-pop';
}

export interface BingoAppearance {
  cardTheme: 'retro-casino' | 'pastel-carnival' | 'dark-arcade' | 'parchment';
  dauberStyle: 'neon-stamp' | 'ink-splat' | 'star-badge' | 'retro-cross';
  callBallStyle: 'golden-brass' | 'arcade-glow' | 'festive-rainbow';
}

export interface ColorCardsAppearance {
  cardDesign: 'classic-uno' | 'synthwave-neon' | 'minimal-modern' | 'retro-arcade';
  colorPalette: 'vibrant-pop' | 'cyber-glow' | 'pastel-dream' | 'dark-mode';
  glowIntensity: 'glow-high' | 'glow-subtle' | 'flat';
}

export interface GuessWhoAppearance {
  frameTheme: 'noir-detective' | 'arcade-cabinet' | 'modern-clean' | 'royal-gold';
  cardBackStyle: 'top-secret' | 'question-mark' | 'fingerprint' | 'cyber-circuit';
  boardSurface: 'wooden-desk' | 'digital-tactical' | 'velvet-table';
}

export interface LudoAppearance {
  boardTheme: 'royal-parchment' | 'cosmic-nebula' | 'classic-arcade' | 'sweet-candy';
  tokenStyle: 'wooden-pawns' | 'crystal-gems' | 'neon-dials' | 'metallic-cylinders';
  diceStyle: 'ivory-classic' | 'neon-dice' | 'ruby-red';
}

export interface DotsAndBoxesAppearance {
  gridStyle: 'blueprint-grid' | 'notebook-paper' | 'neon-circuit' | 'minimal-monochrome';
  lineStyle: 'solid-arcade' | 'laser-beam' | 'pencil-sketch' | 'chalk-stroke';
  fillPattern: 'diagonal-stripes' | 'solid-fill' | 'dot-matrix' | 'neon-gradient';
}

export interface NineMensMorrisAppearance {
  boardMaterial: 'medieval-stone' | 'polished-wood' | 'marble-slate' | 'cyber-arena';
  pieceStyle: 'carved-stone' | 'polished-brass' | 'neon-tokens' | 'minimalist-discs';
  millHighlight: 'golden-flash' | 'electric-cyan' | 'crimson-glow';
}

export interface WumpusAppearance {
  dungeonTheme: 'classic-dungeon' | 'haunted-catacombs' | 'neon-cyber-lab' | 'volcanic-cavern';
  markerStyle: 'tactical-radar' | 'retro-adventurer' | 'pixel-torch' | 'glowing-orb';
  perceptEffect: 'animated-wisps' | 'clean-badges' | 'retro-ascii';
}

export interface WerewolfAppearance {
  villageTheme: 'moonlit-gothic' | 'neon-cyber-town' | 'pixel-village';
  cardFrameStyle: 'gothic-tarot' | 'neon-arcade' | 'royal-occult';
  eliminationEffect: 'shadow-dissolve' | 'crimson-burst' | 'spectral-fade';
}

export interface LosersGambleAppearance {
  felt: 'midnight-velvet' | 'cosmic-lounge' | 'pixel-casino';
  cardBack: 'synthwave-grid' | 'casino-gold' | 'pixel-arcade';
  revealEffect: 'neon-flare' | 'holographic-shimmer' | 'classic-flip';
}

export interface FutureKingdomAppearance {
  tableStyle: 'royal-oak' | 'illuminated-parchment' | 'castle-war-room';
  cardFrameStyle: 'royal-gold' | 'crimson-heraldry' | 'sapphire-manuscript';
  effectStyle: 'candlelight' | 'gold-shimmer' | 'reduced-animation';
}

export type AllGameAppearances = {
  chess: ChessAppearance;
  connect4: Connect4Appearance;
  chainReaction: ChainReactionAppearance;
  bingo: BingoAppearance;
  colorCards: ColorCardsAppearance;
  guessWho: GuessWhoAppearance;
  ludo: LudoAppearance;
  dotsAndBoxes: DotsAndBoxesAppearance;
  nineMensMorris: NineMensMorrisAppearance;
  wumpus: WumpusAppearance;
  blockade: Record<string, string>;
  flipSeven: Record<string, string>;
  werewolf: WerewolfAppearance;
  losersGamble: LosersGambleAppearance;
  futureKingdom: FutureKingdomAppearance;
};

export const DEFAULT_APPEARANCES: AllGameAppearances = {
  chess: {
    boardTheme: 'classic-wood',
    pieceSet: 'classic',
    highlightStyle: 'warm-amber'
  },
  connect4: {
    frameStyle: 'arcade-blue',
    discStyle: 'glossy',
    winEffect: 'pulsing-glow'
  },
  chainReaction: {
    gridTheme: 'cyber-grid',
    orbStyle: 'plasma-spheres',
    burstEffect: 'high-particles'
  },
  bingo: {
    cardTheme: 'retro-casino',
    dauberStyle: 'neon-stamp',
    callBallStyle: 'golden-brass'
  },
  colorCards: {
    cardDesign: 'classic-uno',
    colorPalette: 'vibrant-pop',
    glowIntensity: 'glow-subtle'
  },
  guessWho: {
    frameTheme: 'noir-detective',
    cardBackStyle: 'top-secret',
    boardSurface: 'wooden-desk'
  },
  ludo: {
    boardTheme: 'royal-parchment',
    tokenStyle: 'wooden-pawns',
    diceStyle: 'ivory-classic'
  },
  dotsAndBoxes: {
    gridStyle: 'blueprint-grid',
    lineStyle: 'solid-arcade',
    fillPattern: 'solid-fill'
  },
  nineMensMorris: {
    boardMaterial: 'medieval-stone',
    pieceStyle: 'carved-stone',
    millHighlight: 'golden-flash'
  },
  wumpus: {
    dungeonTheme: 'classic-dungeon',
    markerStyle: 'tactical-radar',
    perceptEffect: 'animated-wisps'
  },
  blockade: {},
  flipSeven: {},
  werewolf: {
    villageTheme: 'moonlit-gothic',
    cardFrameStyle: 'gothic-tarot',
    eliminationEffect: 'shadow-dissolve'
  },
  losersGamble: {
    felt: 'midnight-velvet',
    cardBack: 'synthwave-grid',
    revealEffect: 'neon-flare'
  },
  futureKingdom: {
    tableStyle: 'royal-oak',
    cardFrameStyle: 'royal-gold',
    effectStyle: 'candlelight'
  }
};

export interface StyleOption {
  id: string;
  name: string;
  description: string;
  colors?: string[];
}

export interface GameStyleDefinitions {
  categories: {
    id: string;
    label: string;
    options: StyleOption[];
  }[];
}

export const GAME_STYLE_CATALOG: Record<GameId, GameStyleDefinitions> = {
  chess: {
    categories: [
      {
        id: 'boardTheme',
        label: 'Board Theme',
        options: [
          { id: 'classic-wood', name: 'Classic Wood', description: 'Traditional tournament walnut and warm maple squares', colors: ['#C4A482', '#654321'] },
          { id: 'midnight-neon', name: 'Midnight Neon', description: 'Dark cyberpunk matrix with electric indigo and cyan squares', colors: ['#1A102F', '#00F0FF'] },
          { id: 'sakura', name: 'Sakura Petal', description: 'Soft pastel pink and creamy white aesthetic squares', colors: ['#FFE4E1', '#DB7093'] },
          { id: 'royal-gold', name: 'Royal Gold', description: 'Regal obsidian and gilded gold metallic accents', colors: ['#1E1E1E', '#FFD700'] },
          { id: 'slate-minimal', name: 'Slate Minimal', description: 'Contemporary architectural cool slate and chalk', colors: ['#E2E8F0', '#475569'] }
        ]
      },
      {
        id: 'pieceSet',
        label: 'Piece Art Style',
        options: [
          { id: 'classic', name: 'Classic Staunton', description: 'High-contrast timeless traditional vector silhouettes' },
          { id: 'minimal', name: 'Minimal Geometric', description: 'Clean Bauhaus-inspired geometric symbols' },
          { id: 'arcade', name: 'Arcade Pixel', description: 'Chunky 8-bit retro arcade gaming sprites' },
          { id: 'neon', name: 'Neon Glow', description: 'Synthesizer outline pieces with luminous edge lighting' }
        ]
      },
      {
        id: 'highlightStyle',
        label: 'Move & Square Highlights',
        options: [
          { id: 'warm-amber', name: 'Warm Amber', description: 'Gentle golden yellow glow for legal squares', colors: ['#F59E0B'] },
          { id: 'soft-emerald', name: 'Soft Emerald', description: 'Soothing mint green indicators', colors: ['#10B981'] },
          { id: 'electric-cyan', name: 'Electric Cyan', description: 'Vibrant synthwave arcade highlight dots', colors: ['#06B6D4'] },
          { id: 'neon-pink', name: 'Neon Magenta', description: 'High-contrast hot pink indicator markers', colors: ['#EC4899'] }
        ]
      }
    ]
  },
  connect4: {
    categories: [
      {
        id: 'frameStyle',
        label: 'Vertical Board Frame',
        options: [
          { id: 'arcade-blue', name: 'Arcade Classic Blue', description: 'Nostalgic moulded cobalt blue tabletop rack', colors: ['#1D4ED8', '#2563EB'] },
          { id: 'dark-slate', name: 'Dark Slate Matrix', description: 'Stealth matte dark charcoal with rounded cutouts', colors: ['#1E293B', '#334155'] },
          { id: 'retro-yellow', name: 'Retro Sunset Gold', description: 'Vintage 80s warm amber-gold frame', colors: ['#D97706', '#F59E0B'] },
          { id: 'neon-magenta', name: 'Neon Cyber Cabinet', description: 'Glowing cyberpunk arcade cabinet border', colors: ['#BE185D', '#F43F5E'] }
        ]
      },
      {
        id: 'discStyle',
        label: 'Disc Finish',
        options: [
          { id: 'glossy', name: 'Glossy Enamel', description: 'Shiny reflective domed tokens with specular highlights' },
          { id: 'matte', name: 'Matte Clean', description: 'Solid flat color discs with subtle border insets' },
          { id: 'metallic', name: 'Brushed Metallic', description: 'Metallic sheen discs with radial coin grooves' },
          { id: 'pixel', name: 'Retro Pixel', description: 'Chunky pixelated coins reminiscent of early microcomputers' }
        ]
      },
      {
        id: 'winEffect',
        label: 'Winning Line Effect',
        options: [
          { id: 'pulsing-glow', name: 'Pulsing Glow', description: 'Soft luminous breathing halo on winning line' },
          { id: 'laser-beam', name: 'Laser Beam', description: 'Electric laser connector line tracing the 4-in-a-row' },
          { id: 'golden-sparkle', name: 'Golden Sparkle', description: 'Shimmering victory particle aura' }
        ]
      }
    ]
  },
  chainReaction: {
    categories: [
      {
        id: 'gridTheme',
        label: 'Reactor Grid Field',
        options: [
          { id: 'cyber-grid', name: 'Cyber Grid', description: 'Luminous wireframe grid lines on deep dark canvas', colors: ['#0F172A', '#38BDF8'] },
          { id: 'deep-space', name: 'Deep Space Nebula', description: 'Cosmic void backdrop with gentle star dust', colors: ['#090A15', '#818CF8'] },
          { id: 'retro-synth', name: 'Retro Synthwave', description: 'Sunset magenta horizon grid with high-voltage lines', colors: ['#1E112A', '#F43F5E'] },
          { id: 'clean-slate', name: 'Clean Minimalist', description: 'Crisp tactile borders for maximum clarity', colors: ['#F1F5F9', '#64748B'] }
        ]
      },
      {
        id: 'orbStyle',
        label: 'Atomic Orb Appearance',
        options: [
          { id: 'plasma-spheres', name: 'Plasma Energy', description: 'Glow-radiating energy cores with orbital rings' },
          { id: 'neon-glow', name: 'Neon Rings', description: 'Concentric neon light rings that expand with count' },
          { id: 'jewel-gems', name: 'Polished Gems', description: 'Faceted jewel-like stones with rich specular facets' },
          { id: 'retro-pixels', name: '8-Bit Atoms', description: 'Classic arcade pixel clusters that orbit each other' }
        ]
      },
      {
        id: 'burstEffect',
        label: 'Critical Mass Explosion',
        options: [
          { id: 'high-particles', name: 'Particle Shower', description: 'Dynamic particle burst spreading into adjacent cells' },
          { id: 'shockwave', name: 'Energy Shockwave', description: 'Radial shockwave ripples expanding across grid' },
          { id: 'subtle-pop', name: 'Subtle Pop', description: 'Crisp and quick pop animation with minimal distraction' }
        ]
      }
    ]
  },
  bingo: {
    categories: [
      {
        id: 'cardTheme',
        label: 'Bingo Card Surface',
        options: [
          { id: 'retro-casino', name: 'Vegas Golden Hall', description: 'Rich dark felt with gilded border accents', colors: ['#1A1A24', '#F59E0B'] },
          { id: 'pastel-carnival', name: 'Pastel Carnival', description: 'Soft playful festival palette with creamy squares', colors: ['#FEF3C7', '#EC4899'] },
          { id: 'dark-arcade', name: 'Dark Arcade', description: 'CRT arcade screen dark green & phosphorescent glow', colors: ['#022C22', '#10B981'] },
          { id: 'parchment', name: 'Classic Paper Hall', description: 'Vintage printed cardstock with letterpress typography', colors: ['#FBF8EE', '#451A03'] }
        ]
      },
      {
        id: 'dauberStyle',
        label: 'Marker Dauber Style',
        options: [
          { id: 'neon-stamp', name: 'Neon Dot Dauber', description: 'Translucent fluorescent stamp with soft halo' },
          { id: 'ink-splat', name: 'Vintage Bingo Ink', description: 'Organic ink blotch mark reminiscent of real hall daubers' },
          { id: 'star-badge', name: 'Star Badge', description: 'Playful golden star badge stamped on marked numbers' },
          { id: 'retro-cross', name: 'Arcade X Stamp', description: 'Bold retro cross-out stamp with bevel' }
        ]
      },
      {
        id: 'callBallStyle',
        label: 'Caller Ball Display',
        options: [
          { id: 'golden-brass', name: 'Golden Brass Cage', description: 'Shimmering metallic bingo cage ball with deep engraving' },
          { id: 'arcade-glow', name: 'Neon Holo Sphere', description: 'Floating holographic neon orb with rotating number' },
          { id: 'festive-rainbow', name: 'Festive Carnival Ball', description: 'Vibrant striped carnival sphere with celebratory sparkle' }
        ]
      }
    ]
  },
  colorCards: {
    categories: [
      {
        id: 'cardDesign',
        label: 'Card Face & Back Design',
        options: [
          { id: 'classic-uno', name: 'Classic Matte Finish', description: 'Traditional bold oval badge with crisp typography', colors: ['#EF4444', '#3B82F6', '#10B981', '#F59E0B'] },
          { id: 'synthwave-neon', name: 'Synthwave Neon', description: 'Dark card backs with electric wireframe edges', colors: ['#0B0B1A', '#00F0FF', '#FF007F'] },
          { id: 'minimal-modern', name: 'Minimal Modernist', description: 'Sleek flat Swiss-design layout with high contrast', colors: ['#18181B', '#FAFAFA'] },
          { id: 'retro-arcade', name: '80s Arcade Pixel', description: 'Pixelated font numbers and checkered card borders', colors: ['#312E81', '#FCD34D'] }
        ]
      },
      {
        id: 'colorPalette',
        label: 'Color Palette Flavor',
        options: [
          { id: 'vibrant-pop', name: 'Vibrant Pop', description: 'Standard high-energy Red, Blue, Green, Yellow', colors: ['#DC2626', '#2563EB', '#16A34A', '#CA8A04'] },
          { id: 'cyber-glow', name: 'Cyberpunk Glow', description: 'Neon Crimson, Laser Cyan, Lime, Electric Yellow', colors: ['#FF0055', '#00E5FF', '#39FF14', '#FFE600'] },
          { id: 'pastel-dream', name: 'Pastel Dream', description: 'Soft Coral, Cornflower, Seafoam, Honey', colors: ['#F87171', '#60A5FA', '#34D399', '#FBBF24'] },
          { id: 'dark-mode', name: 'Dark Mode Saturated', description: 'Deep jewel tones tailored for dark environments', colors: ['#991B1B', '#1E40AF', '#166534', '#854D0E'] }
        ]
      },
      {
        id: 'glowIntensity',
        label: 'Playable Card Glow',
        options: [
          { id: 'glow-high', name: 'Luminous Highlight', description: 'Prominent glowing aura on valid playable hand cards' },
          { id: 'glow-subtle', name: 'Subtle Pulse', description: 'Gentle elevated card border outline' },
          { id: 'flat', name: 'Flat Highlight', description: 'Crisp solid underline without blur effects' }
        ]
      }
    ]
  },
  guessWho: {
    categories: [
      {
        id: 'frameTheme',
        label: 'Portrait Frame Theme',
        options: [
          { id: 'noir-detective', name: 'Noir Detective Board', description: 'Pinned suspect photos on pinboard with string aesthetics', colors: ['#292524', '#A8A29E'] },
          { id: 'arcade-cabinet', name: 'Arcade Roster Racks', description: 'CRT monitor bezel frames with scanline hints', colors: ['#18181B', '#06B6D4'] },
          { id: 'modern-clean', name: 'Modern Gallery', description: 'Clean rounded cards with soft drop shadows', colors: ['#FFFFFF', '#E2E8F0'] },
          { id: 'royal-gold', name: 'Royal Portrait Gallery', description: 'Gilded picture frames with vintage gold filigree', colors: ['#451A03', '#F59E0B'] }
        ]
      },
      {
        id: 'cardBackStyle',
        label: 'Eliminated Card Backs',
        options: [
          { id: 'top-secret', name: 'Top Secret Stamp', description: 'Red classified stamp flipped down over discarded suspects' },
          { id: 'question-mark', name: 'Classic Question Mark', description: 'Retro mystery question mark pattern' },
          { id: 'fingerprint', name: 'Fingerprint Dossier', description: 'Forensic biometric stamp on dropped tiles' },
          { id: 'cyber-circuit', name: 'Offline Circuit', description: 'De-energized circuit grid showing suspect ruled out' }
        ]
      },
      {
        id: 'boardSurface',
        label: 'Investigation Desk Surface',
        options: [
          { id: 'wooden-desk', name: 'Detective Oak Desk', description: 'Rich textured wood desk backdrop' },
          { id: 'digital-tactical', name: 'Tactical Command HUD', description: 'Deep navy digital tactical command interface' },
          { id: 'velvet-table', name: 'Velvet Investigation Mat', description: 'Soft dark burgundy felt surface' }
        ]
      }
    ]
  },
  ludo: {
    categories: [
      {
        id: 'boardTheme',
        label: 'Ludo Board Surface',
        options: [
          { id: 'royal-parchment', name: 'Royal Parchment', description: 'Handcrafted heraldic board with ornate home triangles', colors: ['#FEF3C7', '#B45309'] },
          { id: 'cosmic-nebula', name: 'Cosmic Nebula', description: 'Starlight deep void with glowing neon home quadrants', colors: ['#0B0F19', '#38BDF8'] },
          { id: 'classic-arcade', name: 'Classic Primary Arcade', description: 'Bold traditional Red, Blue, Green, Yellow quadrants', colors: ['#EF4444', '#3B82F6', '#10B981', '#F59E0B'] },
          { id: 'sweet-candy', name: 'Candy Land Pastel', description: 'Playful marshmallow and macaron soft colors', colors: ['#FCE7F3', '#DDD6FE'] }
        ]
      },
      {
        id: 'tokenStyle',
        label: 'Player Token Pieces',
        options: [
          { id: 'wooden-pawns', name: 'Turned Wooden Pawns', description: 'Classic turned wooden game pieces with crown heads' },
          { id: 'crystal-gems', name: 'Crystal Gem Pyramids', description: 'Prismatic crystal shards that catch ambient light' },
          { id: 'neon-dials', name: 'Neon Cyber Dials', description: 'Flat glowing pucks with illuminated rank pips' },
          { id: 'metallic-cylinders', name: 'Heavy Brass Weights', description: 'Polished metallic cylindrical playing weights' }
        ]
      },
      {
        id: 'diceStyle',
        label: 'Rolling Dice Design',
        options: [
          { id: 'ivory-classic', name: 'Ivory Bone & Black Pips', description: 'Traditional rounded casino dice with deep engraved pips' },
          { id: 'neon-dice', name: 'Luminous Neon Die', description: 'Translucent glowing cube with illuminated numbers' },
          { id: 'ruby-red', name: 'Ruby Vegas Die', description: 'Translucent cherry red luxury casino die with white dots' }
        ]
      }
    ]
  },
  dotsAndBoxes: {
    categories: [
      {
        id: 'gridStyle',
        label: 'Dot Grid Paper Style',
        options: [
          { id: 'blueprint-grid', name: 'Engineering Blueprint', description: 'Deep technical cyan blueprint with coordinate markers', colors: ['#0C4A6E', '#38BDF8'] },
          { id: 'notebook-paper', name: 'Graph Notebook Paper', description: 'Warm graph paper grid with delicate ruler margins', colors: ['#FFFBEB', '#92400E'] },
          { id: 'neon-circuit', name: 'Neon Circuit Board', description: 'Dark silicon wafer with luminous solder dot nodes', colors: ['#022C22', '#34D399'] },
          { id: 'minimal-monochrome', name: 'Minimal Monochrome', description: 'Pure architectural white/black dot matrix', colors: ['#FAFAFA', '#18181B'] }
        ]
      },
      {
        id: 'lineStyle',
        label: 'Connected Edge Style',
        options: [
          { id: 'solid-arcade', name: 'Solid Beveled Rails', description: 'Crisp high-definition solid lines with rounded caps' },
          { id: 'laser-beam', name: 'Electric Laser Trace', description: 'Glowing neon laser beam connecting drawn points' },
          { id: 'pencil-sketch', name: 'Pencil Sketch Stroke', description: 'Textured graphite pencil mark feel' },
          { id: 'chalk-stroke', name: 'Chalkboard Chalk Stroke', description: 'Slightly powdery chalk line aesthetic' }
        ]
      },
      {
        id: 'fillPattern',
        label: 'Captured Box Fill',
        options: [
          { id: 'solid-fill', name: 'Vibrant Solid Banner', description: 'Rich bold player color fill with player avatar initial' },
          { id: 'diagonal-stripes', name: 'Diagonal Crosshatch', description: 'Stylized 45-degree architectural hatch lines' },
          { id: 'dot-matrix', name: 'Stippled Dot Matrix', description: 'Retro dot matrix stippled pattern in player tone' },
          { id: 'neon-gradient', name: 'Luminous Gradient', description: 'Smooth ambient radial glow filling the completed square' }
        ]
      }
    ]
  },
  nineMensMorris: {
    categories: [
      {
        id: 'boardMaterial',
        label: 'Ancient Board Material',
        options: [
          { id: 'medieval-stone', name: 'Ancient Carved Stone', description: 'Weathered grey limestone slab with chiselled grooves', colors: ['#374151', '#9CA3AF'] },
          { id: 'polished-wood', name: 'Old Tavern Oak', description: 'Warm tavern table oak with inlaid ebony track lines', colors: ['#451A03', '#D97706'] },
          { id: 'marble-slate', name: 'Roman White Marble', description: 'Polished Carrera marble with delicate veining', colors: ['#F8FAFC', '#64748B'] },
          { id: 'cyber-arena', name: 'Cyber Arena Grid', description: 'Holographic concentric square rings floating in void', colors: ['#0F172A', '#06B6D4'] }
        ]
      },
      {
        id: 'pieceStyle',
        label: 'Playing Stone Pieces',
        options: [
          { id: 'carved-stone', name: 'River Pebbles & Flint', description: 'Smooth rounded river stones (Dark Obsidian & Light Quartz)' },
          { id: 'polished-brass', name: 'Brass & Pewter Coins', description: 'Heavy cast metal gaming counters with stamped insignia' },
          { id: 'neon-tokens', name: 'Luminous Rings', description: 'Futuristic glowing energy discs with orbital indicators' },
          { id: 'minimalist-discs', name: 'Modern Ceramic Discs', description: 'Ultra-clean matte ceramic gaming counters' }
        ]
      },
      {
        id: 'millHighlight',
        label: 'Formed Mill Aura',
        options: [
          { id: 'golden-flash', name: 'Golden Flash & Beam', description: 'Brilliant golden lightning beam connecting the 3 stones' },
          { id: 'electric-cyan', name: 'Electric Cyan Pulse', description: 'Luminous cyan pulse alerting mill creation' },
          { id: 'crimson-glow', name: 'Crimson Power Surge', description: 'Dramatic red threat aura highlighting capture opportunity' }
        ]
      }
    ]
  },
  wumpus: {
    categories: [
      {
        id: 'dungeonTheme',
        label: 'Cavern & Wall Aesthetics',
        options: [
          { id: 'classic-dungeon', name: 'Dungeon Catacombs', description: 'Weathered subterranean stone blocks with torchlit corners', colors: ['#1F2937', '#4B5563'] },
          { id: 'haunted-catacombs', name: 'Haunted Crypt', description: 'Eerie mossy cobblestone with spectral green ambient haze', colors: ['#064E3B', '#10B981'] },
          { id: 'neon-cyber-lab', name: 'Cyberpunk Facility', description: 'Decommissioned underground laboratory with security tiles', colors: ['#111827', '#818CF8'] },
          { id: 'volcanic-cavern', name: 'Magma Chamber', description: 'Dark obsidian rock with glowing magma cracks in pit depths', colors: ['#450A0A', '#EF4444'] }
        ]
      },
      {
        id: 'markerStyle',
        label: 'Hunter Token & Compass',
        options: [
          { id: 'tactical-radar', name: 'Tactical Radar Ping', description: 'Directional radar beam showing explorer orientation' },
          { id: 'retro-adventurer', name: 'Pixel Adventurer', description: 'Retro 16-bit dungeon explorer sprite with drawn bow' },
          { id: 'pixel-torch', name: 'Flickering Torchlight', description: 'Dynamic warm light radius emanating from the explorer' },
          { id: 'glowing-orb', name: 'Floating Wisps', description: 'Magical guidance wisp navigating the darkness' }
        ]
      },
      {
        id: 'perceptEffect',
        label: 'Breeze & Stench Effects',
        options: [
          { id: 'animated-wisps', name: 'Animated Wisps & Stench', description: 'Billowing gentle breeze particles and pungent green vapor' },
          { id: 'clean-badges', name: 'Tactical Clean Badges', description: 'Clear icon badges with readable typography indicators' },
          { id: 'retro-ascii', name: 'Retro Terminal Hints', description: 'ASCII terminal bracket tags [BREEZE] [STENCH] [GLITTER]' }
        ]
      }
    ]
  },
  blockade: {
    categories: []
  },
  flipSeven: {
    categories: []
  },
  werewolf: {
    categories: [
      {
        id: 'villageTheme',
        label: 'Village Theme',
        options: [
          { id: 'moonlit-gothic', name: 'Moonlit Gothic', description: 'Fog-wrapped slate rooftops beneath a crimson moon', colors: ['#171426', '#9F1239'] },
          { id: 'neon-cyber-town', name: 'Neon Cyber-Town', description: 'Synthwave windows and electric violet alleyways', colors: ['#10102A', '#8B5CF6'] },
          { id: 'pixel-village', name: 'Pixel Village', description: 'Chunky retro silhouettes with warm arcade lanterns', colors: ['#21152B', '#F59E0B'] }
        ]
      },
      {
        id: 'cardFrameStyle',
        label: 'Role Card Frame',
        options: [
          { id: 'gothic-tarot', name: 'Gothic Tarot', description: 'Carved dark-slate frame with occult corner filigree' },
          { id: 'neon-arcade', name: 'Neon Arcade', description: 'Bright beveled neon rails and retro scanline accents' },
          { id: 'royal-occult', name: 'Royal Occult', description: 'Gilded ceremonial borders with jewel-tone trim' }
        ]
      },
      {
        id: 'eliminationEffect',
        label: 'Elimination Effect',
        options: [
          { id: 'shadow-dissolve', name: 'Shadow Dissolve', description: 'A dark mist gently swallows the eliminated portrait' },
          { id: 'crimson-burst', name: 'Crimson Burst', description: 'A brief red pulse announces the elimination' },
          { id: 'spectral-fade', name: 'Spectral Fade', description: 'A cool cyan afterglow fades from the player token' }
        ]
      }
    ]
  },
  losersGamble: {
    categories: [
      {
        id: 'felt',
        label: 'Casino Felt',
        options: [
          { id: 'midnight-velvet', name: 'Midnight Velvet', description: 'Deep navy velvet and violet edge lighting', colors: ['#111127', '#A855F7'] },
          { id: 'cosmic-lounge', name: 'Cosmic Lounge', description: 'Deep-space felt with cyan and magenta reflections', colors: ['#101B36', '#22D3EE'] },
          { id: 'pixel-casino', name: 'Pixel Casino', description: 'Retro arcade table with golden trim', colors: ['#21152B', '#FBBF24'] }
        ]
      },
      {
        id: 'cardBack',
        label: 'Card Back',
        options: [
          { id: 'synthwave-grid', name: 'Synthwave Grid', description: 'Neon horizon and cosmic card emblem', colors: ['#171127', '#EC4899'] },
          { id: 'casino-gold', name: 'Casino Gold', description: 'Gilded filigree on a dark backing', colors: ['#211A25', '#FBBF24'] },
          { id: 'pixel-arcade', name: 'Pixel Arcade', description: 'A crisp 8-bit cosmic card pattern', colors: ['#101827', '#38BDF8'] }
        ]
      },
      {
        id: 'revealEffect',
        label: 'Card Reveal Effect',
        options: [
          { id: 'neon-flare', name: 'Neon Flare', description: 'Quick electric glow as each card turns', colors: ['#171127', '#22D3EE'] },
          { id: 'holographic-shimmer', name: 'Holographic Shimmer', description: 'Subtle spectral sheen across the card face', colors: ['#15152C', '#C084FC'] },
          { id: 'classic-flip', name: 'Classic Flip', description: 'Clean card flip with a printed finish', colors: ['#211A25', '#FBBF24'] }
        ]
      }
    ]
  },
  futureKingdom: {
    categories: [
      { id: 'tableStyle', label: 'War Table', options: [
        { id: 'royal-oak', name: 'Royal Oak', description: 'Dark oak and tarnished brass', colors: ['#1E1510', '#B8860B'] },
        { id: 'illuminated-parchment', name: 'Illuminated Parchment', description: 'Burnished manuscript parchment', colors: ['#E8D8B5', '#D4AF37'] },
        { id: 'castle-war-room', name: 'Castle War Room', description: 'Stone keep and royal banners', colors: ['#26201B', '#1B365D'] }
      ] },
      { id: 'cardFrameStyle', label: 'Champion Frame', options: [
        { id: 'royal-gold', name: 'Royal Gold', description: 'Gold leaf with sapphire inlay', colors: ['#D4AF37', '#1B365D'] },
        { id: 'crimson-heraldry', name: 'Crimson Heraldry', description: 'Crimson heraldry and silver', colors: ['#7A1C1C', '#E8D8B5'] },
        { id: 'sapphire-manuscript', name: 'Sapphire Manuscript', description: 'Sapphire ink and emerald detail', colors: ['#1B365D', '#1E4D2B'] }
      ] },
      { id: 'effectStyle', label: 'Effects', options: [
        { id: 'candlelight', name: 'Candlelight', description: 'Warm manuscript candle glow' },
        { id: 'gold-shimmer', name: 'Gold Shimmer', description: 'Gilded victory shimmer' },
        { id: 'reduced-animation', name: 'Reduced Animation', description: 'Minimal celebratory motion' }
      ] }
    ]
  }
};

class AppearanceService {
  private cache: Partial<AllGameAppearances> = {};
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadAll();
  }

  private loadAll(): void {
    if (typeof window === 'undefined') return;
    try {
      const keys: (keyof AllGameAppearances)[] = [
        'chess',
        'connect4',
        'chainReaction',
        'bingo',
        'colorCards',
        'guessWho',
        'ludo',
        'dotsAndBoxes',
        'nineMensMorris',
        'wumpus',
        'blockade',
        'flipSeven',
        'losersGamble',
        'futureKingdom'
      ];
      for (const k of keys) {
        const stored = localStorage.getItem(`lanverse_appearance_${k}`);
        if (stored) {
          try {
            (this.cache as any)[k] = { ...DEFAULT_APPEARANCES[k], ...JSON.parse(stored) };
          } catch {
            (this.cache as any)[k] = { ...DEFAULT_APPEARANCES[k] };
          }
        } else {
          (this.cache as any)[k] = { ...DEFAULT_APPEARANCES[k] };
        }
      }
    } catch {
      // Fallback
    }
  }

  public getAppearance<K extends keyof AllGameAppearances>(gameId: K): AllGameAppearances[K] {
    if (!this.cache[gameId]) {
      this.cache[gameId] = { ...DEFAULT_APPEARANCES[gameId] };
    }
    return this.cache[gameId] as AllGameAppearances[K];
  }

  public setAppearance<K extends keyof AllGameAppearances>(
    gameId: K,
    settings: Partial<AllGameAppearances[K]>
  ): void {
    const current = this.getAppearance(gameId);
    const updated = { ...current, ...settings };
    this.cache[gameId] = updated;

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`lanverse_appearance_${gameId}`, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save appearance:', e);
      }
    }

    this.notify();
  }

  public resetAppearance<K extends keyof AllGameAppearances>(gameId: K): AllGameAppearances[K] {
    const defaultVal = { ...DEFAULT_APPEARANCES[gameId] };
    this.cache[gameId] = defaultVal;

    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(`lanverse_appearance_${gameId}`);
      } catch (e) {
        console.error('Failed to reset appearance:', e);
      }
    }

    this.notify();
    return defaultVal;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const l of this.listeners) {
      try {
        l();
      } catch (err) {
        console.error('Appearance subscriber error:', err);
      }
    }
  }
}

export const appearanceService = new AppearanceService();
