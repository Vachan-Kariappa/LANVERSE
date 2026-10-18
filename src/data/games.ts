import { GameCatalogItem } from '../types/game';

export const GAMES_CATALOG: GameCatalogItem[] = [
  {
    id: 'chess',
    name: 'Chess',
    subtitle: 'Classic 8×8 Duel with Master Time Controls',
    description: 'Standard 8×8 battlefield featuring full legal move validation, checks, checkmates, captured piece tracking, and 5 tournament time controls.',
    category: 'Strategy',
    minPlayers: 2,
    maxPlayers: 2,
    estimatedTime: '3–25 mins',
    badgeColor: '#D98270',
    iconName: 'Crown',
    rules: [
      'Each player commands 16 pieces across an 8×8 alternating board.',
      'Server authoritatively enforces legal moves, check, checkmate, stalemate, and 50-move draws.',
      'Timed modes feature independent clocks that tick down during active turns.',
      'Checkmate or clock expiration claims victory.'
    ]
  },
  {
    id: 'connect4',
    name: 'Connect 4',
    subtitle: 'Gravity Drop Vertical Strategy',
    description: 'Drop colored tokens down a 7-column by 6-row vertical frame. Strategize to align four chips in a row horizontally, vertically, or diagonally.',
    category: 'Casual',
    minPlayers: 2,
    maxPlayers: 2,
    estimatedTime: '5–10 mins',
    badgeColor: '#E8CC78',
    iconName: 'Grid',
    rules: [
      'Players alternate turns dropping a token into one of the seven columns.',
      'Tokens drop straight down to occupy the lowest available space in the column.',
      'The first player to align 4 consecutive tokens of their color wins.',
      'If the grid fills completely with no 4-in-a-row, the match is a draw.'
    ]
  },
  {
    id: 'chainReaction',
    name: 'Chain Reaction',
    subtitle: 'Atomic Critical Mass Cascade',
    description: 'Place radioactive orbs on a 9×6 molecular grid. Exceeding critical mass causes atomic explosions that capture adjacent cells and trigger cascades.',
    category: 'Strategy',
    minPlayers: 2,
    maxPlayers: 5,
    estimatedTime: '10–15 mins',
    badgeColor: '#00E5FF',
    iconName: 'Zap',
    rules: [
      'Grid cells have critical mass: Corners = 2, Edges = 3, Center = 4.',
      'When an orb reaches critical mass, the cell explodes into adjacent orthogonals.',
      'Exploding particles convert any opponent orbs in their path to your color.',
      'Eliminate all other players from the board to claim ultimate victory.'
    ]
  },
  {
    id: 'bingo',
    name: 'Bingo Party',
    subtitle: 'Fast-Paced Number Daubing & Patterns',
    description: 'Each player receives a unique 5×5 bingo card with numbers 1–75. Listen for the caller, daub your card, and hit Bingo when lines or corners complete.',
    category: 'Party',
    minPlayers: 2,
    maxPlayers: 5,
    estimatedTime: '8–12 mins',
    badgeColor: '#FF6B6B',
    iconName: 'Hash',
    rules: [
      'Cards contain columns B (1-15), I (16-30), N (31-45), G (46-60), O (61-75).',
      'The center square is a Free Space already marked for all players.',
      'Numbers are called automatically in cadence.',
      'Form any horizontal line, vertical line, diagonal, or 4 corners to call BINGO!'
    ]
  },
  {
    id: 'colorCards',
    name: 'Color Cards',
    subtitle: 'High-Stakes Uno-Style Shedding Card Game',
    description: 'Race to shed all your cards by matching color or number. Play devastating Skips, Reverses, Draw Twos, and Wild Draw Fours — and remember to call UNO!',
    category: 'Casual',
    minPlayers: 2,
    maxPlayers: 5,
    estimatedTime: '10–15 mins',
    badgeColor: '#FFD600',
    iconName: 'Layers',
    rules: [
      'Players start with 7 cards. Match the top card by color or value/symbol.',
      'Action cards disrupt opponents: Skip, Reverse, and Draw 2.',
      'Wild and Wild Draw 4 let you change the active color.',
      'Click the UNO button when holding 1 card or draw penalty cards if caught!'
    ]
  },
  {
    id: 'guessWho',
    name: 'Mystery Persona',
    subtitle: 'Tactical Deduction & Elimination',
    description: 'Both players receive a secret identity from a roster of 20 distinct characters. Ask clever yes/no trait questions, flip down eliminated cards, and deduce.',
    category: 'Casual',
    minPlayers: 2,
    maxPlayers: 2,
    estimatedTime: '5–10 mins',
    badgeColor: '#A8B89A',
    iconName: 'UserCheck',
    rules: [
      'Each player has a secret character card chosen by the server.',
      'Players take turns asking questions about traits (glasses, hat, hair, gender).',
      'Click character cards to flip them down as you rule them out.',
      'Accuse when you are certain. A correct accusation wins; a false one loses!'
    ]
  },
  {
    id: 'ludo',
    name: 'Ludo Express',
    subtitle: 'Royal Cross & Circle Board Race',
    description: 'Roll the dice, race your 4 colored tokens around the perimeter, capture opponent tokens, and navigate the safe home stretch to victory.',
    category: 'Classic',
    minPlayers: 2,
    maxPlayers: 4,
    estimatedTime: '15–20 mins',
    badgeColor: '#FFA07A',
    iconName: 'Compass',
    rules: [
      'Roll a 6 on the die to bring a token out of your home base into play.',
      'Rolling a 6 grants a bonus roll.',
      'Landing on an opponent token captures it and sends it back to base.',
      'Star squares are safe zones where tokens cannot be captured.',
      'Navigate all 4 of your tokens into the home triangle to win.'
    ]
  },
  {
    id: 'dotsAndBoxes',
    name: 'Dots & Boxes',
    subtitle: 'Strategic Territory Territorial Grid',
    description: 'Take turns drawing lines between adjacent dots on a grid. Complete the fourth side of a 1×1 box to capture it, score a point, and get a bonus turn.',
    category: 'Strategy',
    minPlayers: 2,
    maxPlayers: 4,
    estimatedTime: '5–10 mins',
    badgeColor: '#7BAAA3',
    iconName: 'Maximize2',
    rules: [
      'Players alternate adding a single horizontal or vertical line between adjacent dots.',
      'When a player draws a line that closes a 1x1 box, they claim that box for 1 point.',
      'Closing a box grants an immediate bonus turn.',
      'When all boxes are closed, the player with the most claimed boxes wins.'
    ]
  },
  {
    id: 'nineMensMorris',
    name: 'Nine Men\'s Morris',
    subtitle: 'Ancient Mill Strategy Board Game',
    description: 'Strategic game played on 24 intersection points across 3 concentric squares. Form "mills" (3 in a row) to capture enemy pieces across 3 distinct phases.',
    category: 'Strategy',
    minPlayers: 2,
    maxPlayers: 2,
    estimatedTime: '10–15 mins',
    badgeColor: '#D9A5B0',
    iconName: 'CircleDot',
    rules: [
      'Phase 1: Players take turns placing 9 pieces on unoccupied intersection points.',
      'Phase 2: Players move one piece to an adjacent connected point.',
      'Phase 3: When reduced to 3 pieces, a player enters "flying" mode and can jump anywhere.',
      'Forming 3 pieces in a straight line forms a "mill", allowing you to remove 1 enemy piece.',
      'Reduce the opponent to 2 pieces or trap them with no legal moves to win.'
    ]
  },
  {
    id: 'wumpus',
    name: 'Wumpus Protocol',
    subtitle: 'The Forgotten Dungeon',
    description: 'Explore hazardous grid caverns, deduce lethal pits and the lurking Wumpus through environmental clues, slay the beast with your bow, and escape with the gold.',
    category: 'Strategy',
    minPlayers: 1,
    maxPlayers: 4,
    estimatedTime: '5–20 mins',
    badgeColor: '#9333EA',
    iconName: 'Compass',
    rules: [
      'Enter through the safe entrance room (0,0). Observe clues in each room you visit.',
      'A Stench means the Wumpus lurks in an adjacent room; a Breeze means a deadly Pit is nearby; a Glitter means Gold is in your room.',
      'Move forward, turn left/right, inspect clues, grab gold, or fire limited arrows to slay the Wumpus.',
      'Mark your hypotheses on the Knowledge Map to differentiate confirmed facts from deduction.',
      'In Co-op mode, share sequential turns and team clues. In Rivalry mode, compete to snatch the treasure and escape!'
    ]
  }
];
