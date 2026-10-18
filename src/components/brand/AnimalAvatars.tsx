import React from 'react';
import { AnimalAvatar } from '../../types/game';

export const ALL_ANIMAL_AVATARS: { id: AnimalAvatar; name: string; tag: string; accentColor: string }[] = [
  { id: 'dog', name: 'Cyber Dog', tag: 'Shiba Shades', accentColor: '#D98270' },
  { id: 'parrot', name: 'Retro Parrot', tag: 'Laser Macaw', accentColor: '#00E5FF' },
  { id: 'hamster', name: 'Turbo Hamster', tag: 'Neon Cheeks', accentColor: '#FFD600' },
  { id: 'goldfish', name: 'Aqua Goldfish', tag: 'Bubble Specs', accentColor: '#FF6B6B' },
  { id: 'chameleon', name: 'Glow Chameleon', tag: 'Prism Camo', accentColor: '#A8B89A' }
];

export function getRandomAvatar(): AnimalAvatar {
  const ids: AnimalAvatar[] = ['dog', 'parrot', 'hamster', 'goldfish', 'chameleon'];
  return ids[Math.floor(Math.random() * ids.length)];
}

interface AvatarIconProps {
  size?: number;
  className?: string;
}

export const DogAvatarIcon: React.FC<AvatarIconProps> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="dogFur" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#E69A53" />
        <stop offset="100%" stopColor="#C46E2E" />
      </linearGradient>
      <linearGradient id="sunglassLense" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FF2A85" />
        <stop offset="100%" stopColor="#00E5FF" />
      </linearGradient>
    </defs>
    {/* Background Circle */}
    <circle cx="50" cy="50" r="46" fill="#2E2319" stroke="#E69A53" strokeWidth="4" />
    {/* Dog Ears */}
    <polygon points="18,36 32,10 46,30" fill="url(#dogFur)" stroke="#110E0B" strokeWidth="3" />
    <polygon points="54,30 68,10 82,36" fill="url(#dogFur)" stroke="#110E0B" strokeWidth="3" />
    <polygon points="26,30 34,16 42,28" fill="#F4B07D" />
    <polygon points="58,28 66,16 74,30" fill="#F4B07D" />
    {/* Head */}
    <path d="M22,46 C20,72 32,88 50,88 C68,88 80,72 78,46 C76,34 24,34 22,46 Z" fill="url(#dogFur)" stroke="#110E0B" strokeWidth="4" />
    {/* White Muzzle */}
    <ellipse cx="50" cy="68" rx="18" ry="14" fill="#FFF8F0" stroke="#110E0B" strokeWidth="3" />
    {/* Nose & Mouth */}
    <path d="M44,62 C47,60 53,60 56,62 C57,66 50,71 50,71 C50,71 43,66 44,62 Z" fill="#110E0B" />
    <path d="M50,71 L50,76 M43,76 C46,78 50,78 50,76 C50,78 54,78 57,76" stroke="#110E0B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Reflective Sunglasses */}
    <rect x="22" y="44" width="26" height="18" rx="5" fill="url(#sunglassLense)" stroke="#110E0B" strokeWidth="3" />
    <rect x="52" y="44" width="26" height="18" rx="5" fill="url(#sunglassLense)" stroke="#110E0B" strokeWidth="3" />
    <line x1="48" y1="48" x2="52" y2="48" stroke="#110E0B" strokeWidth="4" />
    {/* Glare */}
    <line x1="26" y1="46" x2="32" y2="58" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    <line x1="56" y1="46" x2="62" y2="58" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
  </svg>
);

export const ParrotAvatarIcon: React.FC<AvatarIconProps> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="parrotFeather" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#00E5FF" />
        <stop offset="100%" stopColor="#0077B6" />
      </linearGradient>
      <linearGradient id="beakGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFD600" />
        <stop offset="100%" stopColor="#FF8C00" />
      </linearGradient>
    </defs>
    {/* Background */}
    <circle cx="50" cy="50" r="46" fill="#0A1926" stroke="#00E5FF" strokeWidth="4" />
    {/* Punk Crest */}
    <path d="M46,8 C40,16 46,26 48,32" stroke="#FF2A85" strokeWidth="5" strokeLinecap="round" />
    <path d="M52,6 C48,16 52,26 54,30" stroke="#FFD600" strokeWidth="5" strokeLinecap="round" />
    <path d="M58,10 C56,18 58,26 58,32" stroke="#00E5FF" strokeWidth="5" strokeLinecap="round" />
    {/* Parrot Head */}
    <circle cx="50" cy="52" r="30" fill="url(#parrotFeather)" stroke="#090E17" strokeWidth="4" />
    {/* White eye patch */}
    <ellipse cx="40" cy="48" rx="12" ry="14" fill="#FFFFFF" opacity="0.9" />
    <ellipse cx="60" cy="48" rx="12" ry="14" fill="#FFFFFF" opacity="0.9" />
    {/* Big Curved Beak */}
    <path d="M42,54 C42,54 50,56 50,68 C50,78 44,80 44,80 C56,80 58,66 58,54 Z" fill="url(#beakGrad)" stroke="#090E17" strokeWidth="3" />
    {/* Aviator Sunglasses */}
    <path d="M22,42 C24,36 44,36 46,42 C47,52 38,58 30,58 C22,58 20,48 22,42 Z" fill="#FF2A85" stroke="#090E17" strokeWidth="3" />
    <path d="M54,42 C56,36 76,36 78,42 C80,48 78,58 70,58 C62,58 53,52 54,42 Z" fill="#FF2A85" stroke="#090E17" strokeWidth="3" />
    <line x1="46" y1="42" x2="54" y2="42" stroke="#FFD600" strokeWidth="3" />
    {/* Glare */}
    <line x1="26" y1="42" x2="32" y2="54" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
    <line x1="58" y1="42" x2="64" y2="54" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
  </svg>
);

export const HamsterAvatarIcon: React.FC<AvatarIconProps> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="hamsterFur" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFC872" />
        <stop offset="100%" stopColor="#E08B38" />
      </linearGradient>
    </defs>
    {/* Background */}
    <circle cx="50" cy="50" r="46" fill="#2B1A0D" stroke="#FFD600" strokeWidth="4" />
    {/* Round Ears */}
    <circle cx="28" cy="28" r="14" fill="url(#hamsterFur)" stroke="#140D07" strokeWidth="3.5" />
    <circle cx="28" cy="28" r="8" fill="#FF85A2" />
    <circle cx="72" cy="28" r="14" fill="url(#hamsterFur)" stroke="#140D07" strokeWidth="3.5" />
    <circle cx="72" cy="28" r="8" fill="#FF85A2" />
    {/* Chubby Round Head */}
    <circle cx="50" cy="56" r="32" fill="url(#hamsterFur)" stroke="#140D07" strokeWidth="4" />
    {/* Giant Cheeks */}
    <circle cx="30" cy="66" r="14" fill="#FFE0B2" stroke="#140D07" strokeWidth="2.5" />
    <circle cx="70" cy="66" r="14" fill="#FFE0B2" stroke="#140D07" strokeWidth="2.5" />
    {/* Tiny Nose & Buck Teeth */}
    <polygon points="50,65 46,61 54,61" fill="#FF85A2" stroke="#140D07" strokeWidth="2" />
    <rect x="47" y="69" width="3" height="5" fill="#FFFFFF" stroke="#140D07" strokeWidth="1.5" />
    <rect x="50" y="69" width="3" height="5" fill="#FFFFFF" stroke="#140D07" strokeWidth="1.5" />
    {/* Whiskers */}
    <line x1="22" y1="64" x2="8" y2="60" stroke="#FFD600" strokeWidth="2" strokeLinecap="round" />
    <line x1="22" y1="68" x2="10" y2="72" stroke="#FFD600" strokeWidth="2" strokeLinecap="round" />
    <line x1="78" y1="64" x2="92" y2="60" stroke="#FFD600" strokeWidth="2" strokeLinecap="round" />
    <line x1="78" y1="68" x2="90" y2="72" stroke="#FFD600" strokeWidth="2" strokeLinecap="round" />
    {/* Oversized Neon Round Sunglasses */}
    <circle cx="36" cy="50" r="14" fill="#00E5FF" stroke="#140D07" strokeWidth="3" />
    <circle cx="64" cy="50" r="14" fill="#00E5FF" stroke="#140D07" strokeWidth="3" />
    <line x1="50" y1="50" x2="50" y2="50" stroke="#140D07" strokeWidth="4" />
    <path d="M47,49 C49,47 51,47 53,49" stroke="#FF2A85" strokeWidth="3" fill="none" />
    {/* Glare */}
    <path d="M28,44 Q36,44 38,52" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.9" />
    <path d="M56,44 Q64,44 66,52" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.9" />
  </svg>
);

export const GoldfishAvatarIcon: React.FC<AvatarIconProps> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="fishBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FF7A00" />
        <stop offset="100%" stopColor="#FF3D00" />
      </linearGradient>
      <linearGradient id="lensSun" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFD600" />
        <stop offset="100%" stopColor="#FF2A85" />
      </linearGradient>
    </defs>
    {/* Aquatic Dark Badge */}
    <circle cx="50" cy="50" r="46" fill="#0B1C24" stroke="#FF6B6B" strokeWidth="4" />
    {/* Flowing Tail Fin */}
    <path d="M72,50 C86,30 96,40 92,54 C96,68 84,74 72,56 Z" fill="#FFA07A" stroke="#051017" strokeWidth="3" opacity="0.9" />
    <path d="M50,22 C56,12 64,16 60,26 Z" fill="#FFA07A" stroke="#051017" strokeWidth="2.5" />
    {/* Fish Body */}
    <ellipse cx="46" cy="52" rx="28" ry="24" fill="url(#fishBody)" stroke="#051017" strokeWidth="4" />
    {/* Fish Lips */}
    <ellipse cx="18" cy="54" rx="4" ry="6" fill="#FF85A2" stroke="#051017" strokeWidth="2.5" />
    {/* Retro Bubbles */}
    <circle cx="16" cy="36" r="3" fill="#00E5FF" opacity="0.7" />
    <circle cx="12" cy="24" r="4.5" fill="#00E5FF" opacity="0.6" />
    <circle cx="22" cy="18" r="2.5" fill="#00E5FF" opacity="0.8" />
    {/* Sporty Wraparound Sunglasses */}
    <path
      d="M26,44 C28,38 60,40 64,48 C66,58 54,62 38,62 C26,62 24,52 26,44 Z"
      fill="url(#lensSun)"
      stroke="#051017"
      strokeWidth="3.5"
    />
    <line x1="32" y1="46" x2="40" y2="58" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
    <line x1="42" y1="46" x2="50" y2="58" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
  </svg>
);

export const ChameleonAvatarIcon: React.FC<AvatarIconProps> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="chameleonSkin" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#70E000" />
        <stop offset="50%" stopColor="#38B000" />
        <stop offset="100%" stopColor="#007200" />
      </linearGradient>
    </defs>
    {/* Background */}
    <circle cx="50" cy="50" r="46" fill="#0E2310" stroke="#70E000" strokeWidth="4" />
    {/* Coiled Tail on side */}
    <path d="M70,62 C80,62 86,72 80,80 C74,86 66,80 68,74 C70,70 74,72 74,74" stroke="#70E000" strokeWidth="5" strokeLinecap="round" fill="none" />
    {/* Head Crest */}
    <path d="M30,30 C44,18 64,24 66,40" stroke="#38B000" strokeWidth="7" strokeLinecap="round" fill="none" />
    {/* Chameleon Body / Head */}
    <ellipse cx="48" cy="52" rx="26" ry="22" fill="url(#chameleonSkin)" stroke="#09140A" strokeWidth="4" />
    {/* Curl Smile */}
    <path d="M26,62 C34,68 44,66 48,60" stroke="#09140A" strokeWidth="3" fill="none" strokeLinecap="round" />
    <circle cx="26" cy="62" r="2.5" fill="#FF85A2" />
    {/* Big Turret Eye with Cyber Sunglasses */}
    <circle cx="50" cy="46" r="16" fill="#38B000" stroke="#09140A" strokeWidth="3" />
    {/* Futuristic Monoshade */}
    <path
      d="M36,40 C38,34 66,34 68,40 C70,48 64,54 50,54 C36,54 34,46 36,40 Z"
      fill="#FF2A85"
      stroke="#09140A"
      strokeWidth="3"
    />
    <line x1="40" y1="42" x2="46" y2="50" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="48" y1="42" x2="54" y2="50" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="56" y1="42" x2="62" y2="50" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

interface AnimalAvatarBadgeProps {
  avatar: AnimalAvatar;
  size?: number;
  className?: string;
  showBorder?: boolean;
}

export const AnimalAvatarBadge: React.FC<AnimalAvatarBadgeProps> = ({
  avatar,
  size = 48,
  className = '',
  showBorder = true
}) => {
  const renderIcon = () => {
    switch (avatar) {
      case 'dog':
        return <DogAvatarIcon size={size} />;
      case 'parrot':
        return <ParrotAvatarIcon size={size} />;
      case 'hamster':
        return <HamsterAvatarIcon size={size} />;
      case 'goldfish':
        return <GoldfishAvatarIcon size={size} />;
      case 'chameleon':
      default:
        return <ChameleonAvatarIcon size={size} />;
    }
  };

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 rounded-full transition-transform ${
        showBorder ? 'ring-2 ring-[var(--border)] shadow-[1px_1px_0px_var(--shadow-color)]' : ''
      } ${className}`}
      style={{ width: size, height: size }}
      title={avatar.toUpperCase()}
    >
      {renderIcon()}
    </div>
  );
};
