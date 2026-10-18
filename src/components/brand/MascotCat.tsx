import React from 'react';

interface MascotCatProps {
  className?: string;
  size?: number;
  showBadge?: boolean;
}

export const MascotCat: React.FC<MascotCatProps> = ({
  className = '',
  size = 64,
  showBadge = false
}) => {
  return (
    <div
      className={`inline-flex items-center justify-center relative ${className}`}
      style={{ width: size, height: size }}
      aria-label="LANVERSE Cat Mascot"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md"
      >
        <defs>
          {/* Synthwave sunset gradient for sunglasses */}
          <linearGradient id="sunglassesGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF2A85" />
            <stop offset="45%" stopColor="#BD00FF" />
            <stop offset="75%" stopColor="#FF8C00" />
            <stop offset="100%" stopColor="#FFD600" />
          </linearGradient>

          {/* Neon rim light */}
          <linearGradient id="furGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#252136" />
            <stop offset="100%" stopColor="#120E22" />
          </linearGradient>

          {/* Subtle glow filter */}
          <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FF2A85" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Circular background badge if enabled */}
        {showBadge && (
          <circle cx="60" cy="60" r="56" fill="#1B1530" stroke="#FF2A85" strokeWidth="4" />
        )}

        {/* Cat Ears */}
        {/* Left Ear */}
        <polygon
          points="25,52 38,16 54,40"
          fill="url(#furGradient)"
          stroke="#000000"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <polygon
          points="32,48 40,24 50,42"
          fill="#FF2A85"
          opacity="0.8"
        />

        {/* Right Ear */}
        <polygon
          points="66,40 82,16 95,52"
          fill="url(#furGradient)"
          stroke="#000000"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <polygon
          points="70,42 80,24 88,48"
          fill="#FF2A85"
          opacity="0.8"
        />

        {/* Cat Head Outline */}
        <path
          d="M26,54 C18,65 20,82 30,94 C42,106 78,106 90,94 C100,82 102,65 94,54 C88,46 32,46 26,54 Z"
          fill="url(#furGradient)"
          stroke="#000000"
          strokeWidth="4"
        />

        {/* Cheek Tufts */}
        <path d="M22,68 L12,74 L24,78 L14,84 L28,88" stroke="#000000" strokeWidth="3" fill="#252136" />
        <path d="M98,68 L108,74 L96,78 L106,84 L92,88" stroke="#000000" strokeWidth="3" fill="#252136" />

        {/* Eyes (revealed behind tilted glasses) */}
        {/* Left Glowing Emerald/Cyan Eye */}
        <ellipse cx="44" cy="62" rx="9" ry="7" fill="#00E5FF" stroke="#000000" strokeWidth="2.5" />
        <ellipse cx="45" cy="62" rx="3" ry="6" fill="#0D0A1A" />
        <circle cx="47" cy="59" r="2" fill="#FFFFFF" />

        {/* Right Glowing Eye (peeking out) */}
        <ellipse cx="76" cy="62" rx="9" ry="7" fill="#00E5FF" stroke="#000000" strokeWidth="2.5" />
        <ellipse cx="75" cy="62" rx="3" ry="6" fill="#0D0A1A" />
        <circle cx="73" cy="59" r="2" fill="#FFFFFF" />

        {/* Cute Pink Cat Nose */}
        <polygon points="60,80 55,75 65,75" fill="#FF85A2" stroke="#000000" strokeWidth="2" />
        <path d="M60,80 L60,86 M54,86 C57,88 60,88 60,86 C60,88 63,88 66,86" stroke="#000000" strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* Whiskers */}
        <path d="M36,80 L14,78 M34,84 L12,86 M36,88 L16,94" stroke="#FFD600" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
        <path d="M84,80 L106,78 M86,84 L108,86 M84,88 L104,94" stroke="#FFD600" strokeWidth="2" strokeLinecap="round" opacity="0.9" />

        {/* Reflective Retro Sunglasses (Tilted Lowered Pose!) */}
        <g transform="rotate(7 60 68)">
          {/* Bridge */}
          <path d="M52,65 C58,63 62,63 68,65" stroke="#000000" strokeWidth="4" fill="none" />
          <path d="M52,65 C58,63 62,63 68,65" stroke="#FFD600" strokeWidth="2" fill="none" />

          {/* Left Lens */}
          <path
            d="M24,63 C24,58 50,56 52,66 C53,74 46,82 34,82 C24,82 24,70 24,63 Z"
            fill="url(#sunglassesGradient)"
            stroke="#000000"
            strokeWidth="3.5"
          />
          {/* Left lens glare line */}
          <path d="M28,64 L36,78 M33,63 L41,77" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />

          {/* Right Lens (Lowered even further by paw) */}
          <path
            d="M68,66 C70,56 96,58 96,63 C96,70 96,82 86,82 C74,82 67,74 68,66 Z"
            fill="url(#sunglassesGradient)"
            stroke="#000000"
            strokeWidth="3.5"
          />
          {/* Right lens glare line */}
          <path d="M72,64 L80,78 M77,63 L85,77" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        </g>

        {/* Cat Paw (Lowering the sunglasses with style!) */}
        <g id="paw">
          <ellipse cx="94" cy="74" rx="10" ry="8" fill="#252136" stroke="#000000" strokeWidth="3" transform="rotate(-15 94 74)" />
          {/* Paw pads / claws */}
          <circle cx="88" cy="71" r="2.5" fill="#FF85A2" />
          <circle cx="93" cy="69" r="2.5" fill="#FF85A2" />
          <circle cx="98" cy="71" r="2.5" fill="#FF85A2" />
          <circle cx="95" cy="76" r="3.5" fill="#FF85A2" />
        </g>
      </svg>
    </div>
  );
};
