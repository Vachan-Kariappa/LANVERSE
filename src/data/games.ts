import { GameCatalogItem } from '../types/game';

export const GAMES_CATALOG: GameCatalogItem[] = [
  {
    id: 'futureKingdom',
    name: 'FUTURE KINGDOM',
    subtitle: 'Rule Your Realm. Outsmart Every Rival.',
    description: 'A medieval illuminated strategy card game of secret decrees, royal combos, simultaneous combat and mighty Eagle ascension.',
    category: 'Strategy / Card Warfare',
    minPlayers: 2,
    maxPlayers: 6,
    estimatedTime: '20–40 mins',
    badgeColor: '#D4AF37',
    iconName: 'Crown',
    rules: [
      'Each ruler begins with 3 Hearts and secretly seals a 5-Champion decree.',
      'Every Champion fights every rival Champion using the canonical 10-Champion matchup circle.',
      'Lowest Net Glory loses Hearts; simultaneous zero-Glory rounds heal before Round 12.',
      'Activate at most one Royal Combo per round, and ascend through three qualifying combos.',
      'Mighty Eagle ignores bans and becomes a devastating one-card army.'
    ]
  },
  {
    id: 'losersGamble',
    name: 'LOSER’S GAMBLE',
    subtitle: 'Read the Table. Trust Your Instincts.',
    description: 'Arrange five cosmic cards, lock in your private prediction, and see who can read the table best across three rounds.',
    category: 'Strategy / Card Deduction',
    minPlayers: 1,
    maxPlayers: 4,
    estimatedTime: '5–10 mins',
    badgeColor: '#FBBF24',
    iconName: 'Coins',
    rules: [
      'The server deals a hidden arrangement of five unique cards each round.',
      'Arrange your own five-card prediction and lock it in before the timer ends.',
      'Each exact position scores 10 points; a perfect five-card prediction earns a 20-point bonus.',
      'Round results reveal every prediction and the dealt arrangement.',
      'Play three rounds against the automated House.'
    ]
  },
  {
    id: 'werewolf',
    name: 'WEREWOLF',
    subtitle: 'Trust No One. Survive the Night.',
    description: 'Unmask the hidden pack, use secret night powers, debate suspicious players, and vote to save the village before dawn.',
    category: 'Social Deduction / Party',
    minPlayers: 5,
    maxPlayers: 8,
    estimatedTime: '20–35 mins',
    badgeColor: '#E11D48',
    iconName: 'Moon',
    rules: [
      'Roles are privately assigned by the server and revealed only to their player.',
      'At night, Werewolves choose a victim, the Seer investigates and the Doctor protects.',
      'During the day, discuss and vote to eliminate a suspect or Skip.',
      'The Hunter may take one player with them when eliminated.',
      'The Village wins by eliminating every Werewolf; the pack wins at parity.'
    ]
  },
  {
    id: 'flipSeven',
    name: 'FLIP SEVEN',
    subtitle: 'Push Your Luck. Beat the Odds.',
    description: 'Build a streak of unique cosmic cards, stack modifiers and time your stay before the deck turns against you.',
    category: 'Card / Strategy',
    minPlayers: 2,
    maxPlayers: 8,
    estimatedTime: '15–30 mins',
    badgeColor: '#22D3EE',
    iconName: 'Layers',
    rules: [
      'On your turn, Hit to draw or Stay to bank your round score.',
      'A duplicate number busts you for the round unless your Second Chance shield saves you.',
      'Seven distinct numbers immediately end the round and earn a 15-point bonus.',
      'Modifiers add to your score; ×2 doubles your unique-number total.',
      'Freeze banks a target player immediately. Flip Three makes a target draw up to three cards.',
      'The first player to reach 200 points wins; a tie at the winning score starts a tiebreaker.'
    ]
  },
  {
    id: 'blockade',
    name: 'BLOCKADE',
    subtitle: 'Build Your Walls. Break Their Path.',
    description: 'A neon tactical race on a 9×9 board. Move your pawn, jump opponents, and deploy walls carefully—every player must retain a route to their goal.',
    category: 'Strategy',
    minPlayers: 2,
    maxPlayers: 4,
    estimatedTime: '10–20 mins',
    badgeColor: '#C026D3',
    iconName: 'Grid',
    rules: [
      'Duel: two players start on opposite center cells with 10 walls each.',
      'Free-for-All: four players start on each board edge with 5 walls each.',
      'On each turn, move one cell, jump or sidestep around pawns, or place one two-segment wall.',
      'Walls cannot overlap or cross, and every wall must leave every player a path to their goal edge.',
      'The first player to reach their opposite goal edge wins.'
    ]
  },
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
    maxPlayers: 8,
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
    maxPlayers: 6,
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
