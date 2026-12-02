import React from 'react';
import { GameId } from '../../types/game';

interface GameIconProps {
  gameId: GameId;
  size?: number;
  className?: string;
  variant?: 'badge' | 'plain';
}

// 1. Chess Icon: Regal Crown + Knight Silhouette + Checkered Board Motif
export const ChessIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="chessGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F5D061" />
        <stop offset="100%" stopColor="#D98270" />
      </linearGradient>
      <linearGradient id="chessBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2A2238" />
        <stop offset="100%" stopColor="#140E20" />
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="16" fill="url(#chessBg)" stroke="#292B28" strokeWidth="2.5" />
    {/* Subtle checkered tiles in corner */}
    <rect x="12" y="12" width="10" height="10" fill="#FFFFFF" opacity="0.08" />
    <rect x="22" y="22" width="10" height="10" fill="#FFFFFF" opacity="0.08" />
    <rect x="58" y="12" width="10" height="10" fill="#FFFFFF" opacity="0.08" />
    <rect x="48" y="22" width="10" height="10" fill="#FFFFFF" opacity="0.08" />
    
    {/* Crown Base & Crest */}
    <path
      d="M20,54 L24,34 L34,44 L40,24 L46,44 L56,34 L60,54 Z"
      fill="url(#chessGrad)"
      stroke="#140E20"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Crown Jewels */}
    <circle cx="24" cy="32" r="3" fill="#FFFDF7" stroke="#140E20" strokeWidth="1.5" />
    <circle cx="40" cy="22" r="3.5" fill="#00E5FF" stroke="#140E20" strokeWidth="1.5" />
    <circle cx="56" cy="32" r="3" fill="#FFFDF7" stroke="#140E20" strokeWidth="1.5" />
    {/* Royal Pedestal Base */}
    <rect x="18" y="54" width="44" height="8" rx="2" fill="#E8CC78" stroke="#140E20" strokeWidth="2.5" />
    <rect x="22" y="62" width="36" height="5" rx="1.5" fill="#D98270" stroke="#140E20" strokeWidth="2" />
    {/* Sparkle */}
    <path d="M60,18 L62,23 L67,25 L62,27 L60,32 L58,27 L53,25 L58,23 Z" fill="#FFFDF7" />
  </svg>
);

// 2. Connect 4 Icon: Vertical Frame with Dropping Vibrant Tokens
export const Connect4Icon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="c4Frame" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="16" fill="#0F172A" stroke="#292B28" strokeWidth="2.5" />
    
    {/* Main Grid Frame */}
    <rect x="14" y="18" width="52" height="46" rx="8" fill="url(#c4Frame)" stroke="#1E293B" strokeWidth="2" />
    {/* Token Slots */}
    <circle cx="26" cy="30" r="6" fill="#E8CC78" stroke="#1E293B" strokeWidth="1.5" />
    <circle cx="40" cy="30" r="6" fill="#D98270" stroke="#1E293B" strokeWidth="1.5" />
    <circle cx="54" cy="30" r="6" fill="#0F172A" stroke="#1E293B" strokeWidth="1.5" />

    <circle cx="26" cy="46" r="6" fill="#D98270" stroke="#1E293B" strokeWidth="1.5" />
    <circle cx="40" cy="46" r="6" fill="#E8CC78" stroke="#1E293B" strokeWidth="1.5" />
    <circle cx="54" cy="46" r="6" fill="#E8CC78" stroke="#1E293B" strokeWidth="1.5" />

    {/* Dropping Arrow / Motion */}
    <path d="M40,6 L40,14 M36,11 L40,15 L44,11" stroke="#E8CC78" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Stand Base */}
    <path d="M12,64 L68,64 L64,70 L16,70 Z" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2" />
  </svg>
);

// 3. Chain Reaction Icon: Orbiting Atomic Particles with Energy Trails
export const ChainReactionIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="crGlow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#00E5FF" />
        <stop offset="100%" stopColor="#FF2A85" />
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="16" fill="#0D0A1A" stroke="#292B28" strokeWidth="2.5" />
    
    {/* Atomic Orbit Ellipses */}
    <ellipse cx="40" cy="40" rx="28" ry="10" stroke="#00E5FF" strokeWidth="2" fill="none" opacity="0.6" transform="rotate(-30 40 40)" />
    <ellipse cx="40" cy="40" rx="28" ry="10" stroke="#FF2A85" strokeWidth="2" fill="none" opacity="0.6" transform="rotate(30 40 40)" />
    <ellipse cx="40" cy="40" rx="28" ry="10" stroke="#FFD600" strokeWidth="1.5" fill="none" opacity="0.5" transform="rotate(90 40 40)" />

    {/* Center Core Nucleus */}
    <circle cx="40" cy="40" r="9" fill="url(#crGlow)" stroke="#FFFFFF" strokeWidth="2" />
    
    {/* Orbiting Electrons */}
    <circle cx="20" cy="28" r="4.5" fill="#00E5FF" stroke="#000" strokeWidth="1" />
    <circle cx="60" cy="28" r="4.5" fill="#FF2A85" stroke="#000" strokeWidth="1" />
    <circle cx="40" cy="68" r="4" fill="#FFD600" stroke="#000" strokeWidth="1" />

    {/* Spark pulses */}
    <circle cx="40" cy="40" r="2" fill="#FFFFFF" />
  </svg>
);

// 4. Bingo Party Icon: Vintage Bingo Ball with Star Burst
export const BingoIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="bingoBall" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FF6B6B" />
        <stop offset="100%" stopColor="#EE5253" />
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="16" fill="#2B1A24" stroke="#292B28" strokeWidth="2.5" />
    
    {/* Mini ticket card silhouette in backdrop */}
    <rect x="14" y="16" width="30" height="34" rx="4" fill="#FFE5CE" opacity="0.3" transform="rotate(-12 29 33)" stroke="#292B28" strokeWidth="1.5" />

    {/* Big Bingo Ball */}
    <circle cx="44" cy="44" r="24" fill="url(#bingoBall)" stroke="#110B10" strokeWidth="3" />
    {/* Inner White Number Field */}
    <circle cx="44" cy="44" r="13" fill="#FFFDF7" stroke="#110B10" strokeWidth="2" />
    {/* Letter B & Number 7 */}
    <text x="44" y="42" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="8" fill="#FF6B6B" fontWeight="bold">B</text>
    <text x="44" y="52" textAnchor="middle" fontFamily="'Space Mono', monospace" fontSize="11" fill="#110B10" fontWeight="bold">77</text>

    {/* Stars / Party Accents */}
    <path d="M20,18 L22,23 L27,24 L22,27 L20,32 L18,27 L13,24 L18,23 Z" fill="#FFD166" />
    <path d="M64,60 L65,63 L68,64 L65,66 L64,69 L63,66 L60,64 L63,63 Z" fill="#4ECDC4" />
  </svg>
);

// 5. Color Cards (Uno) Icon: Fanned Color Cards
export const ColorCardsIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect width="80" height="80" rx="16" fill="#1A1C23" stroke="#292B28" strokeWidth="2.5" />
    
    {/* Back Blue Card (left tilt) */}
    <g transform="rotate(-18 30 45)">
      <rect x="16" y="24" width="26" height="38" rx="4" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="2" />
      <ellipse cx="29" cy="43" rx="7" ry="11" fill="#FFFFFF" opacity="0.3" transform="rotate(25 29 43)" />
    </g>

    {/* Middle Green Card */}
    <g transform="rotate(2 40 45)">
      <rect x="27" y="22" width="26" height="38" rx="4" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
      <ellipse cx="40" cy="41" rx="7" ry="11" fill="#FFFFFF" opacity="0.3" transform="rotate(25 40 41)" />
      <text x="40" y="45" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="12" fill="#FFFFFF">2</text>
    </g>

    {/* Front Red Card (right tilt) */}
    <g transform="rotate(22 50 45)">
      <rect x="36" y="24" width="26" height="38" rx="4" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
      <ellipse cx="49" cy="43" rx="7" ry="11" fill="#FFFFFF" opacity="0.3" transform="rotate(25 49 43)" />
      <text x="49" y="47" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="13" fill="#FFFFFF">1</text>
    </g>

    {/* Sparkle */}
    <circle cx="16" cy="18" r="2.5" fill="#F59E0B" />
  </svg>
);

// 6. Guess Who? (Mystery Persona) Icon: Detective Card with Magnifier & Shades
export const GuessWhoIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="gwBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="16" fill="url(#gwBg)" stroke="#292B28" strokeWidth="2.5" />
    
    {/* Frame Board Stand */}
    <rect x="18" y="16" width="44" height="48" rx="6" fill="#FDE047" stroke="#1E293B" strokeWidth="2.5" />
    
    {/* Silhouette Head */}
    <circle cx="40" cy="36" r="12" fill="#1E293B" />
    {/* Fedora Hat */}
    <path d="M26,30 L54,30 L50,22 L30,22 Z" fill="#0F172A" />
    <rect x="23" y="29" width="34" height="3.5" rx="1.5" fill="#0F172A" />
    
    {/* Sunglasses on Detective */}
    <rect x="32" y="34" width="7" height="4.5" rx="1.5" fill="#00E5FF" />
    <rect x="41" y="34" width="7" height="4.5" rx="1.5" fill="#00E5FF" />

    {/* Big Mystery Question Mark */}
    <circle cx="56" cy="54" r="12" fill="#FF2A85" stroke="#FFFFFF" strokeWidth="2" />
    <text x="56" y="59" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="14" fill="#FFFFFF">?</text>
  </svg>
);

// 7. Ludo Express Icon: 3D Isometric Die + Royal Star
export const LudoIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect width="80" height="80" rx="16" fill="#1C1829" stroke="#292B28" strokeWidth="2.5" />
    
    {/* 4 Colored Corner Quadrants */}
    <path d="M14,14 H36 V36 H14 Z" fill="#EF4444" opacity="0.85" rx="4" />
    <path d="M44,14 H66 V36 H44 Z" fill="#10B981" opacity="0.85" rx="4" />
    <path d="M14,44 H36 V66 H14 Z" fill="#3B82F6" opacity="0.85" rx="4" />
    <path d="M44,44 H66 V66 H44 Z" fill="#F59E0B" opacity="0.85" rx="4" />

    {/* Center Die (showing 6) */}
    <rect x="25" y="25" width="30" height="30" rx="6" fill="#FFFDF7" stroke="#110B10" strokeWidth="2.5" />
    <circle cx="33" cy="32" r="2.5" fill="#110B10" />
    <circle cx="33" cy="40" r="2.5" fill="#110B10" />
    <circle cx="33" cy="48" r="2.5" fill="#110B10" />
    <circle cx="47" cy="32" r="2.5" fill="#110B10" />
    <circle cx="47" cy="40" r="2.5" fill="#110B10" />
    <circle cx="47" cy="48" r="2.5" fill="#110B10" />

    {/* Golden Safe Star */}
    <path d="M40,16 L41.5,20 L45.5,20 L42,22.5 L43.5,26.5 L40,24 L36.5,26.5 L38,22.5 L34.5,20 L38.5,20 Z" fill="#FFD600" stroke="#000" strokeWidth="0.8" />
  </svg>
);

// 8. Dots and Boxes Icon: Geometric Matrix + Claimed Box
export const DotsAndBoxesIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect width="80" height="80" rx="16" fill="#182026" stroke="#292B28" strokeWidth="2.5" />
    
    {/* Claimed Box in bottom-right */}
    <rect x="38" y="38" width="24" height="24" fill="#00E5FF" opacity="0.35" />
    <text x="50" y="55" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="13" fill="#00E5FF">A</text>

    {/* Drawn Colored Lines */}
    <line x1="38" y1="38" x2="62" y2="38" stroke="#00E5FF" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="38" y1="62" x2="62" y2="62" stroke="#00E5FF" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="38" y1="38" x2="38" y2="62" stroke="#00E5FF" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="62" y1="38" x2="62" y2="62" stroke="#00E5FF" strokeWidth="3.5" strokeLinecap="round" />

    <line x1="14" y1="38" x2="38" y2="38" stroke="#FF2A85" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="14" y1="14" x2="14" y2="38" stroke="#FF2A85" strokeWidth="3.5" strokeLinecap="round" />

    {/* 9 Grid Dots */}
    {[14, 38, 62].map(x =>
      [14, 38, 62].map(y => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="#FFFDF7" stroke="#110B10" strokeWidth="1.5" />
      ))
    )}
  </svg>
);

// 9. Nine Men's Morris Icon: Concentric Squares with Mill Stones
export const NineMensMorrisIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect width="80" height="80" rx="16" fill="#241B19" stroke="#292B28" strokeWidth="2.5" />
    
    {/* Outer & Middle Squares */}
    <rect x="14" y="14" width="52" height="52" fill="none" stroke="#D1C7B7" strokeWidth="2" />
    <rect x="25" y="25" width="30" height="30" fill="none" stroke="#D1C7B7" strokeWidth="2" />
    <rect x="34" y="34" width="12" height="12" fill="none" stroke="#D1C7B7" strokeWidth="2" />

    {/* Cross Connecting Lines */}
    <line x1="40" y1="14" x2="40" y2="34" stroke="#D1C7B7" strokeWidth="2" />
    <line x1="40" y1="46" x2="40" y2="66" stroke="#D1C7B7" strokeWidth="2" />
    <line x1="14" y1="40" x2="34" y2="40" stroke="#D1C7B7" strokeWidth="2" />
    <line x1="46" y1="40" x2="66" y2="40" stroke="#D1C7B7" strokeWidth="2" />

    {/* Three Red Mill Pieces on Top Row */}
    <circle cx="14" cy="14" r="4.5" fill="#EF4444" stroke="#000" strokeWidth="1.5" />
    <circle cx="40" cy="14" r="4.5" fill="#EF4444" stroke="#000" strokeWidth="1.5" />
    <circle cx="66" cy="14" r="4.5" fill="#EF4444" stroke="#000" strokeWidth="1.5" />

    {/* Blue pieces elsewhere */}
    <circle cx="25" cy="25" r="4.5" fill="#3B82F6" stroke="#000" strokeWidth="1.5" />
    <circle cx="40" cy="66" r="4.5" fill="#3B82F6" stroke="#000" strokeWidth="1.5" />
  </svg>
);

// 10. Wumpus Protocol: The Forgotten Dungeon Icon
export const WumpusIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="wumpusBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#25123E" />
        <stop offset="100%" stopColor="#0E051B" />
      </linearGradient>
      <linearGradient id="goldNugget" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFF176" />
        <stop offset="60%" stopColor="#FFD54F" />
        <stop offset="100%" stopColor="#FF8F00" />
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="16" fill="url(#wumpusBg)" stroke="#292B28" strokeWidth="2.5" />

    {/* Dungeon Stone Archway */}
    <path
      d="M20,68 V32 C20,21 29,14 40,14 C51,14 60,21 60,32 V68 Z"
      fill="#130B21"
      stroke="#7E22CE"
      strokeWidth="2.5"
    />
    <path
      d="M26,68 V34 C26,26 32,20 40,20 C48,20 54,26 54,34 V68 Z"
      fill="#0A0413"
    />

    {/* Eerie Glowing Wumpus Eyes inside the dark tunnel */}
    <ellipse cx="36" cy="38" rx="2.5" ry="3.5" fill="#FF0055" />
    <circle cx="36" cy="38" r="1" fill="#FFFFFF" />
    <ellipse cx="44" cy="38" rx="2.5" ry="3.5" fill="#FF0055" />
    <circle cx="44" cy="38" r="1" fill="#FFFFFF" />

    {/* Fog / Stench trails */}
    <path d="M14,46 C17,44 20,48 23,46" stroke="#A855F7" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
    <path d="M57,44 C60,42 63,46 66,44" stroke="#A855F7" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

    {/* Neon Hunter Arrow */}
    <g transform="rotate(-35 40 46)">
      <line x1="22" y1="46" x2="52" y2="46" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="56,46 48,42 50,46 48,50" fill="#00E5FF" />
      {/* Feather fletching */}
      <line x1="22" y1="46" x2="18" y2="42" stroke="#FF2A85" strokeWidth="2" strokeLinecap="round" />
      <line x1="22" y1="46" x2="18" y2="50" stroke="#FF2A85" strokeWidth="2" strokeLinecap="round" />
    </g>

    {/* Gold Nugget in Foreground */}
    <polygon
      points="40,58 48,60 52,66 46,70 36,69 34,63"
      fill="url(#goldNugget)"
      stroke="#140E20"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Glitter Star */}
    <path d="M44,52 L45,55 L48,56 L45,57 L44,60 L43,57 L40,56 L43,55 Z" fill="#FFFDF7" />
  </svg>
);

export const BlockadeIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="blockade-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#24113D" />
        <stop offset="100%" stopColor="#080B1B" />
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="16" fill="url(#blockade-bg)" stroke="#A855F7" strokeWidth="2.5" />
    {[20, 32, 44, 56].map(pos => (
      <React.Fragment key={pos}>
        <line x1={pos} y1="14" x2={pos} y2="66" stroke="#8B5CF6" strokeWidth="1.5" opacity="0.5" />
        <line x1="14" y1={pos} x2="66" y2={pos} stroke="#8B5CF6" strokeWidth="1.5" opacity="0.5" />
      </React.Fragment>
    ))}
    <path d="M22 30H52V38H22z" fill="#FF2A85" stroke="#FFD6F0" strokeWidth="1.5" />
    <path d="M42 46H58V54H42z" fill="#FF9F1C" stroke="#FFF0D0" strokeWidth="1.5" />
    <circle cx="40" cy="40" r="7" fill="#C084FC" stroke="#FFFFFF" strokeWidth="2" />
    <circle cx="40" cy="40" r="2" fill="#FFFFFF" />
  </svg>
);

export const FlipSevenIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="flip-seven-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#31205D" />
        <stop offset="100%" stopColor="#080D24" />
      </linearGradient>
      <linearGradient id="flip-seven-gold" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#FFF2AE" />
        <stop offset="50%" stopColor="#F6B942" />
        <stop offset="100%" stopColor="#C87418" />
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="16" fill="url(#flip-seven-bg)" stroke="#22D3EE" strokeWidth="2.5" />
    <path d="M15 61H65M18 57L29 48L38 53L51 39L62 43" stroke="#8B5CF6" strokeWidth="1.5" opacity=".8" />
    <g transform="rotate(-13 31 39)">
      <rect x="17" y="18" width="27" height="42" rx="5" fill="#17112F" stroke="#FF4FC8" strokeWidth="2" />
      <path d="M22 48C27 42 29 36 31 28C34 37 37 42 40 47C35 45 29 45 22 48Z" fill="#A855F7" opacity=".9" />
      <circle cx="31" cy="33" r="4" fill="#22D3EE" />
    </g>
    <g transform="rotate(12 49 39)">
      <rect x="36" y="15" width="28" height="45" rx="5" fill="#251A3E" stroke="#F6B942" strokeWidth="2.5" />
      <path d="M42 25H58M42 50H58" stroke="#F6B942" strokeWidth="1" opacity=".8" />
      <path d="M43 45L49 28L56 45Z" fill="url(#flip-seven-gold)" stroke="#FFF2AE" strokeWidth="1" />
      <text x="49" y="42" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="16" fill="#101426">7</text>
    </g>
    <circle cx="16" cy="15" r="2" fill="#22D3EE" />
    <path d="M62 12L64 17L69 19L64 21L62 26L60 21L55 19L60 17Z" fill="#FFF2AE" />
  </svg>
);

export const WerewolfIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="werewolf-icon-bg" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#31204C" />
        <stop offset="1" stopColor="#100B1A" />
      </linearGradient>
      <linearGradient id="werewolf-icon-fur" x1="0" y1="0" x2="0.9" y2="1">
        <stop stopColor="#FB7185" />
        <stop offset="1" stopColor="#8B1E4A" />
      </linearGradient>
      <filter id="werewolf-icon-glow">
        <feGaussianBlur stdDeviation="2.4" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>
    <rect width="80" height="80" rx="16" fill="url(#werewolf-icon-bg)" stroke="#F43F5E" strokeWidth="2.5" />
    <circle cx="56" cy="24" r="13" fill="#CBD5E1" opacity=".16" />
    <path d="M12 61H68M18 68H62M24 75H56" stroke="#A855F7" strokeWidth="1.5" opacity=".55" />
    <path d="M20 31L23 13L36 24L43 17L49 25L60 14L62 36L67 45L61 56L50 64H31L20 55L14 44Z"
      fill="url(#werewolf-icon-fur)" stroke="#FECDD3" strokeWidth="2" strokeLinejoin="round" />
    <path d="M26 40L38 44L30 48Z" fill="#FDE68A" filter="url(#werewolf-icon-glow)" />
    <path d="M56 40L44 44L52 48Z" fill="#FDE68A" filter="url(#werewolf-icon-glow)" />
    <path d="M35 53L40 58L45 53L43 60H37Z" fill="#FFF1F2" />
    <circle cx="18" cy="20" r="1.5" fill="#22D3EE" />
    <circle cx="65" cy="29" r="1.5" fill="#F9A8D4" />
  </svg>
);

export const FutureKingdomIcon: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="future-kingdom-bg" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#1E1510" />
        <stop offset="1" stopColor="#0B0907" />
      </linearGradient>
      <linearGradient id="future-kingdom-gold" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#FFF1A8" />
        <stop offset=".5" stopColor="#D4AF37" />
        <stop offset="1" stopColor="#7A1C1C" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="76" height="76" rx="16" fill="url(#future-kingdom-bg)" stroke="#B8860B" strokeWidth="2.5" />
    <path d="M18 55L22 29L32 38L40 20L48 38L58 29L62 55Z" fill="url(#future-kingdom-gold)" stroke="#E8D8B5" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="22" cy="27" r="3" fill="#E8D8B5" />
    <circle cx="40" cy="18" r="3.5" fill="#1B365D" stroke="#E8D8B5" strokeWidth="1" />
    <circle cx="58" cy="27" r="3" fill="#1E4D2B" />
    <path d="M16 55H64V64H16Z" fill="#7A1C1C" stroke="#D4AF37" strokeWidth="2" />
    <path d="M24 60H56" stroke="#E8D8B5" strokeWidth="1.5" opacity=".75" />
  </svg>
);

// Master Dispatcher Component
const LosersGambleIcon: React.FC<{ size: number; className: string }> = ({ size, className }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="losers-gamble-bg" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#21143B" />
        <stop offset="1" stopColor="#0B1028" />
      </linearGradient>
      <linearGradient id="losers-gamble-gold" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#FFF1A8" />
        <stop offset="0.5" stopColor="#FBBF24" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
      <filter id="losers-gamble-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="2.2" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>
    <rect x="2" y="2" width="76" height="76" rx="17" fill="url(#losers-gamble-bg)" stroke="#A855F7" strokeWidth="2.5" />
    <path d="M12 59H68M18 65H62" stroke="#22D3EE" strokeOpacity="0.45" strokeWidth="1.5" />
    <path d="M11 57L20 50L29 43L38 36L47 29L56 22L67 14" stroke="#EC4899" strokeOpacity="0.4" strokeWidth="1.3" />
    <g transform="rotate(-13 31 39)">
      <rect x="17" y="18" width="27" height="41" rx="4" fill="#14152D" stroke="#22D3EE" strokeWidth="2" />
      <path d="M21 22H40V55H21Z" stroke="#22D3EE" strokeOpacity="0.35" />
      <path d="M30.5 31L33 36L38 36.5L34.5 40L35.5 45L30.5 42.5L26 45L27 40L23 36.5L28 36Z" fill="#22D3EE" filter="url(#losers-gamble-glow)" />
    </g>
    <g transform="rotate(12 49 41)">
      <rect x="37" y="21" width="27" height="41" rx="4" fill="#22162C" stroke="url(#losers-gamble-gold)" strokeWidth="2.4" />
      <path d="M41 25H60V58H41Z" stroke="#FBBF24" strokeOpacity="0.35" />
      <path d="M42 34L49 28L56 34L49 40Z" fill="#FBBF24" fillOpacity="0.9" />
      <path d="M42 45L49 39L56 45L49 51Z" fill="#EC4899" fillOpacity="0.9" />
      <circle cx="49" cy="39.5" r="3" fill="#FFF7D6" filter="url(#losers-gamble-glow)" />
    </g>
  </svg>
);

export const GameIcon: React.FC<GameIconProps> = ({
  gameId,
  size = 48,
  className = '',
  variant = 'badge'
}) => {
  const renderIcon = () => {
    switch (gameId) {
      case 'chess':
        return <ChessIcon size={size} className={className} />;
      case 'connect4':
        return <Connect4Icon size={size} className={className} />;
      case 'chainReaction':
        return <ChainReactionIcon size={size} className={className} />;
      case 'bingo':
        return <BingoIcon size={size} className={className} />;
      case 'colorCards':
        return <ColorCardsIcon size={size} className={className} />;
      case 'guessWho':
        return <GuessWhoIcon size={size} className={className} />;
      case 'ludo':
        return <LudoIcon size={size} className={className} />;
      case 'dotsAndBoxes':
        return <DotsAndBoxesIcon size={size} className={className} />;
      case 'nineMensMorris':
        return <NineMensMorrisIcon size={size} className={className} />;
      case 'wumpus':
        return <WumpusIcon size={size} className={className} />;
      case 'blockade':
        return <BlockadeIcon size={size} className={className} />;
      case 'flipSeven':
        return <FlipSevenIcon size={size} className={className} />;
      case 'werewolf':
        return <WerewolfIcon size={size} className={className} />;
      case 'losersGamble':
        return <LosersGambleIcon size={size} className={className} />;
      case 'futureKingdom':
        return <FutureKingdomIcon size={size} className={className} />;
      default:
        return <ChessIcon size={size} className={className} />;
    }
  };

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 transition-transform ${
        variant === 'badge' ? 'hover:scale-105' : ''
      }`}
      title={gameId}
    >
      {renderIcon()}
    </div>
  );
};

