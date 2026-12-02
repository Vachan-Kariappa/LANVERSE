import React from 'react';
import { FutureKingdomChampion } from '../../types/game';

export const CHAMPION_NAMES: Record<FutureKingdomChampion, string> = {
  king: 'King',
  queen: 'Queen',
  minister: 'Minister',
  soldier: 'Soldier',
  archer: 'Archer',
  monk: 'Monk',
  farmer: 'Farmer',
  beggar: 'Beggar',
  jeweller: 'Jeweller',
  elephant: 'Elephant',
  'mighty-eagle': 'Mighty Eagle'
};

export const FutureKingdomChampionArt: React.FC<{ champion: FutureKingdomChampion; size?: number; className?: string }> =
  ({ champion, size = 120, className = '' }) => {
    const common = 'stroke="#24180F" strokeWidth="2" strokeLinejoin="round"';
    return (
      <svg width={size} height={size * 1.35} viewBox="0 0 120 162" className={className} role="img" aria-label={`${CHAMPION_NAMES[champion]} champion illustration`}>
        <defs>
          <linearGradient id={`fk-gold-${champion}`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#FFF1A8" /><stop offset=".55" stopColor="#D4AF37" /><stop offset="1" stopColor="#8A6418" />
          </linearGradient>
          <filter id={`fk-shadow-${champion}`}><feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity=".5" /></filter>
        </defs>
        <rect x="4" y="4" width="112" height="154" rx="8" fill="#E8D8B5" stroke="#B8860B" strokeWidth="4" />
        <rect x="10" y="10" width="100" height="142" rx="5" fill="none" stroke="#7A1C1C" strokeWidth="1.5" strokeDasharray="3 3" />
        <g filter={`url(#fk-shadow-${champion})`}>
          {champion === 'king' && <g>
            <path d="M30 62L36 38L48 50L60 26L72 50L84 38L90 62Z" fill={`url(#fk-gold-${champion})`} stroke="#24180F" strokeWidth="2" />
            <path d="M34 62Q60 48 86 62L82 132H38Z" fill="#7A1C1C" stroke="#24180F" strokeWidth="3" />
            <circle cx="60" cy="76" r="18" fill="#B58A63" stroke="#24180F" strokeWidth="2" />
            <path d="M48 73Q60 64 72 73M51 82H69" fill="none" stroke="#24180F" strokeWidth="2" />
            <path d="M72 92L84 114L92 108L78 86Z" fill="#D4AF37" stroke="#24180F" strokeWidth="2" />
            <circle cx="88" cy="112" r="7" fill="#1B365D" stroke="#D4AF37" strokeWidth="2" />
          </g>}
          {champion === 'queen' && <g>
            <path d="M35 54L42 31L51 43L60 24L69 43L78 31L85 54Z" fill={`url(#fk-gold-${champion})`} stroke="#24180F" strokeWidth="2" />
            <path d="M38 55Q60 42 82 55L88 132H32Z" fill="#1B365D" stroke="#24180F" strokeWidth="3" />
            <circle cx="60" cy="72" r="17" fill="#C89B75" stroke="#24180F" strokeWidth="2" />
            <path d="M48 68Q60 76 72 68M52 82H68" fill="none" stroke="#24180F" strokeWidth="2" />
            <path d="M41 92Q60 104 79 92" fill="none" stroke="#D4AF37" strokeWidth="5" />
            <path d="M54 112H66L63 126H57Z" fill="#D4AF37" stroke="#24180F" strokeWidth="1.5" />
          </g>}
          {champion === 'minister' && <g>
            <path d="M40 62Q60 48 80 62L88 132H32Z" fill="#26324A" stroke="#24180F" strokeWidth="3" />
            <circle cx="60" cy="74" r="17" fill="#C69A72" stroke="#24180F" strokeWidth="2" />
            <path d="M44 58Q60 48 76 58" fill="none" stroke="#24180F" strokeWidth="7" />
            <path d="M38 92L48 82L55 132M82 92L72 82L65 132" fill="none" stroke="#D4AF37" strokeWidth="2" />
            <path d="M75 82L88 56" stroke="#24180F" strokeWidth="3" /><path d="M84 54L92 58L86 64Z" fill="#E8D8B5" stroke="#24180F" strokeWidth="2" />
            <circle cx="49" cy="112" r="5" fill="#7A1C1C" stroke="#24180F" strokeWidth="1.5" />
          </g>}
          {champion === 'soldier' && <g>
            <path d="M38 62L48 46H72L82 62L76 132H44Z" fill="#59616B" stroke="#24180F" strokeWidth="3" />
            <path d="M42 49H78L72 38H48Z" fill="#B8860B" stroke="#24180F" strokeWidth="2" />
            <circle cx="60" cy="70" r="15" fill="#A77A58" stroke="#24180F" strokeWidth="2" />
            <path d="M48 66H72" stroke="#24180F" strokeWidth="4" />
            <path d="M30 84L48 94L44 128L28 120Z" fill="#1B365D" stroke="#24180F" strokeWidth="2" />
            <path d="M78 78L88 44M84 52L96 48M84 52L94 60" stroke="#24180F" strokeWidth="4" />
          </g>}
          {champion === 'archer' && <g>
            <path d="M38 60Q60 44 82 60L88 132H32Z" fill="#1E4D2B" stroke="#24180F" strokeWidth="3" />
            <circle cx="60" cy="72" r="17" fill="#C69A72" stroke="#24180F" strokeWidth="2" />
            <path d="M36 58Q60 34 84 58L78 48H42Z" fill="#3A3028" stroke="#24180F" strokeWidth="2" />
            <path d="M34 84Q58 116 82 84" fill="none" stroke="#D4AF37" strokeWidth="3" />
            <path d="M83 70L96 132M83 70L74 132" stroke="#24180F" strokeWidth="3" />
            <path d="M74 96H92" stroke="#8A6418" strokeWidth="2" />
          </g>}
          {champion === 'monk' && <g>
            <path d="M36 58Q60 42 84 58L92 132H28Z" fill="#6B4A35" stroke="#24180F" strokeWidth="3" />
            <circle cx="60" cy="72" r="17" fill="#C39A78" stroke="#24180F" strokeWidth="2" />
            <path d="M38 58Q60 28 82 58Z" fill="#1E4D2B" stroke="#24180F" strokeWidth="3" />
            <path d="M48 70H72M60 63V80" stroke="#24180F" strokeWidth="1.5" />
            <rect x="38" y="94" width="44" height="30" rx="2" fill="#E8D8B5" stroke="#24180F" strokeWidth="2" />
            <path d="M44 100H76M44 106H76M44 112H70M44 118H66" stroke="#7A1C1C" strokeWidth="1" />
          </g>}
          {champion === 'farmer' && <g>
            <path d="M34 64Q60 46 86 64L90 132H30Z" fill="#8A6A43" stroke="#24180F" strokeWidth="3" />
            <circle cx="60" cy="72" r="17" fill="#C69A72" stroke="#24180F" strokeWidth="2" />
            <path d="M38 59H82L74 48H46Z" fill="#D4AF37" stroke="#24180F" strokeWidth="2" />
            <path d="M78 82L96 118M82 96L70 118" stroke="#59616B" strokeWidth="4" />
            <path d="M27 128Q38 96 49 128M43 128Q54 102 65 128M59 128Q70 98 81 128" fill="none" stroke="#D4AF37" strokeWidth="3" />
          </g>}
          {champion === 'beggar' && <g>
            <path d="M35 60Q60 44 85 60L94 132H26Z" fill="#4A3A2C" stroke="#24180F" strokeWidth="3" />
            <circle cx="60" cy="72" r="17" fill="#A87D5B" stroke="#24180F" strokeWidth="2" />
            <path d="M38 58Q60 38 82 58L74 49H46Z" fill="#2A2520" stroke="#24180F" strokeWidth="2" />
            <path d="M88 82L78 132" stroke="#24180F" strokeWidth="5" />
            <circle cx="46" cy="98" r="5" fill="#B8860B" stroke="#24180F" strokeWidth="1.5" />
          </g>}
          {champion === 'jeweller' && <g>
            <path d="M36 62Q60 46 84 62L88 132H32Z" fill="#252A3A" stroke="#24180F" strokeWidth="3" />
            <circle cx="60" cy="74" r="17" fill="#C69A72" stroke="#24180F" strokeWidth="2" />
            <path d="M42 58Q60 44 78 58" fill="#7A1C1C" stroke="#24180F" strokeWidth="3" />
            <circle cx="66" cy="102" r="13" fill="#E8D8B5" stroke="#B8860B" strokeWidth="3" />
            <circle cx="66" cy="102" r="7" fill="#1E4D2B" stroke="#24180F" strokeWidth="2" />
            <path d="M76 112L88 124" stroke="#24180F" strokeWidth="4" />
          </g>}
          {champion === 'elephant' && <g>
            <path d="M30 70Q60 42 90 70L86 128H34Z" fill="#7D8791" stroke="#24180F" strokeWidth="3" />
            <circle cx="60" cy="80" r="31" fill="#7D8791" stroke="#24180F" strokeWidth="3" />
            <circle cx="48" cy="74" r="3" fill="#24180F" /><circle cx="72" cy="74" r="3" fill="#24180F" />
            <path d="M60 88Q60 118 74 132Q82 118 66 100" fill="#AEB8BE" stroke="#24180F" strokeWidth="3" />
            <path d="M34 58L46 44H74L86 58L82 72H38Z" fill="#7A1C1C" stroke="#24180F" strokeWidth="3" />
            <circle cx="60" cy="56" r="6" fill="#D4AF37" stroke="#24180F" strokeWidth="2" />
          </g>}
          {champion === 'mighty-eagle' && <g>
            <circle cx="60" cy="80" r="44" fill="#D4AF37" fillOpacity=".25" stroke="#FFF1A8" strokeWidth="3" />
            <path d="M60 50L28 28L38 70L12 96L48 86L60 132L72 86L108 96L82 70L92 28Z" fill="#F2E4A6" stroke="#24180F" strokeWidth="3" />
            <path d="M60 46L48 76L60 92L72 76Z" fill="#FFF7DC" stroke="#24180F" strokeWidth="2" />
            <path d="M60 46L68 62L60 72L52 62Z" fill="#D4AF37" stroke="#24180F" strokeWidth="2" />
            <path d="M50 106L42 132M70 106L78 132" stroke="#24180F" strokeWidth="5" />
          </g>}
        </g>
        <text x="60" y="151" textAnchor="middle" fontFamily="Georgia, serif" fontSize="10" fontWeight="700" fill="#24180F">{CHAMPION_NAMES[champion].toUpperCase()}</text>
      </svg>
    );
  };
