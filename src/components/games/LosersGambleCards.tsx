import React, { useId } from 'react';
import { LosersGambleCardId } from '../../types/game';

export type LosersGambleBackStyle = 'synthwave-grid' | 'casino-gold' | 'pixel-arcade';
export type LosersGambleRevealStyle = 'neon-flare' | 'holographic-shimmer' | 'classic-flip';

export const LOSERS_GAMBLE_CARD_INFO: Record<
  LosersGambleCardId,
  { name: string; accent: string; description: string }
> = {
  crown: { name: 'Crown', accent: '#FBBF24', description: 'A gilded crown beneath a cosmic halo' },
  gem: { name: 'Prism Gem', accent: '#22D3EE', description: 'A faceted crystal with spectral light' },
  cat: { name: 'Neon Cat', accent: '#EC4899', description: 'A watchful arcade cat with bright eyes' },
  bomb: { name: 'Star Bomb', accent: '#FB7185', description: 'A glowing star-core with a sparking fuse' },
  jester: { name: 'Jester', accent: '#A78BFA', description: 'A playful cosmic arcade jester' }
};

interface LosersGambleCardProps {
  card: LosersGambleCardId | null;
  faceUp: boolean;
  backStyle?: LosersGambleBackStyle;
  revealStyle?: LosersGambleRevealStyle;
  className?: string;
  label?: string;
  style?: React.CSSProperties;
}

const CardArtwork: React.FC<{ card: LosersGambleCardId; idPrefix: string }> = ({ card, idPrefix }) => {
  switch (card) {
    case 'crown':
      return (
        <g>
          <circle cx="80" cy="82" r="44" fill={`url(#${idPrefix}-halo)`} opacity="0.22" />
          <path d="M37 108L47 63L69 83L80 49L93 83L114 63L123 108Z" fill={`url(#${idPrefix}-metal)`} stroke="#FFF1B8" strokeWidth="3" strokeLinejoin="round" />
          <path d="M43 114H117V126H43Z" fill="#A65C12" stroke="#FFE7A3" strokeWidth="2" />
          <circle cx="48" cy="61" r="5" fill="#22D3EE" />
          <circle cx="80" cy="47" r="6" fill="#F472B6" />
          <circle cx="114" cy="61" r="5" fill="#A78BFA" />
          <path d="M54 91L68 102H92L106 91" fill="none" stroke="#FFF7D6" strokeWidth="3" opacity="0.75" />
          <path d="M25 51L29 58L36 60L29 63L25 70L22 63L15 60L22 58Z" fill="#FFF1A8" />
          <path d="M130 42L133 48L140 50L133 53L130 59L127 53L121 50L127 48Z" fill="#22D3EE" />
        </g>
      );
    case 'gem':
      return (
        <g>
          <ellipse cx="80" cy="119" rx="48" ry="12" fill="#22D3EE" opacity="0.18" />
          <path d="M42 77L59 52H102L119 77L80 132Z" fill={`url(#${idPrefix}-halo)`} stroke="#B9F7FF" strokeWidth="3" strokeLinejoin="round" />
          <path d="M42 77H119L80 132Z" fill="#0F506C" fillOpacity="0.38" />
          <path d="M59 52L67 77L80 132L92 77L102 52" fill="none" stroke="#D8FBFF" strokeWidth="2.5" opacity="0.9" />
          <path d="M42 77L67 77L59 52M119 77L92 77L102 52" fill="none" stroke="#7CEBFF" strokeWidth="2" />
          <path d="M80 34L84 42L93 45L84 48L80 57L76 48L67 45L76 42Z" fill="#FFFFFF" />
          <path d="M32 100L35 106L42 108L35 111L32 118L29 111L22 108L29 106Z" fill="#EC4899" />
        </g>
      );
    case 'cat':
      return (
        <g>
          <path d="M43 66L47 39L67 55Q80 49 93 55L113 39L117 67Q127 82 121 105Q112 130 80 133Q48 130 39 105Q33 83 43 66Z" fill={`url(#${idPrefix}-metal)`} stroke="#FFC6E8" strokeWidth="3" strokeLinejoin="round" />
          <path d="M49 66L52 48L67 61M111 66L108 48L93 61" fill="#6A2A70" stroke="#FFB2DF" strokeWidth="2" />
          <path d="M51 83Q64 72 75 84Q65 91 51 83ZM109 83Q96 72 85 84Q95 91 109 83Z" fill="#FFF2FA" />
          <ellipse cx="63" cy="82" rx="4" ry="7" fill="#22D3EE" />
          <ellipse cx="97" cy="82" rx="4" ry="7" fill="#22D3EE" />
          <path d="M76 99Q80 95 84 99L80 104Z" fill="#FF85B7" />
          <path d="M80 104V110M80 110Q74 116 69 111M80 110Q86 116 91 111" fill="none" stroke="#4D174F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M47 98L27 93M47 105L25 107M113 98L133 93M113 105L135 107" stroke="#FFE2F2" strokeWidth="2" strokeLinecap="round" />
          <path d="M80 31L84 39L93 42L84 45L80 53L76 45L67 42L76 39Z" fill="#FBBF24" />
        </g>
      );
    case 'bomb':
      return (
        <g>
          <path d="M84 55C104 58 120 75 120 97C120 120 102 137 80 137C58 137 40 120 40 98C40 76 57 58 78 55Z" fill={`url(#${idPrefix}-metal)`} stroke="#FFC2CC" strokeWidth="3" />
          <path d="M77 57L82 43Q88 37 97 41L105 49L98 58" fill="#71334B" stroke="#FFD4D9" strokeWidth="3" strokeLinejoin="round" />
          <path d="M98 42Q111 31 119 23" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" />
          <path d="M121 19L125 27L134 30L126 34L123 43L119 35L110 32L118 28Z" fill="#FBBF24" />
          <path d="M80 72L86 87L103 88L90 99L94 116L80 107L66 116L70 99L57 88L74 87Z" fill="#FFF1A8" stroke="#FFCF5C" strokeWidth="2" />
          <path d="M48 53L52 61L61 64L53 68L49 77L45 69L37 66L45 62Z" fill="#22D3EE" />
          <path d="M113 108L116 114L123 117L116 120L113 127L110 120L103 117L110 114Z" fill="#EC4899" />
        </g>
      );
    case 'jester':
      return (
        <g>
          <path d="M43 70Q35 51 42 39L61 52Q80 40 99 52L118 39Q125 54 117 71Q129 84 119 111Q109 133 80 136Q51 133 41 111Q31 86 43 70Z" fill={`url(#${idPrefix}-metal)`} stroke="#E9D5FF" strokeWidth="3" strokeLinejoin="round" />
          <path d="M43 68Q30 54 30 37Q48 44 62 54M117 68Q130 54 130 37Q112 44 98 54" fill="none" stroke="#C4B5FD" strokeWidth="9" strokeLinecap="round" />
          <circle cx="30" cy="35" r="7" fill="#FBBF24" />
          <circle cx="130" cy="35" r="7" fill="#22D3EE" />
          <path d="M53 82Q64 71 74 83Q65 90 53 82ZM107 82Q96 71 86 83Q95 90 107 82Z" fill="#FFF7ED" />
          <circle cx="63" cy="82" r="4" fill="#FBBF24" />
          <circle cx="97" cy="82" r="4" fill="#22D3EE" />
          <path d="M77 95L83 95L80 102Z" fill="#F472B6" />
          <path d="M62 112Q80 123 98 112" fill="none" stroke="#42205F" strokeWidth="3" strokeLinecap="round" />
          <path d="M80 26L84 34L93 37L84 40L80 48L76 40L67 37L76 34Z" fill="#FBBF24" />
          <circle cx="48" cy="111" r="4" fill="#22D3EE" />
          <circle cx="112" cy="111" r="4" fill="#EC4899" />
        </g>
      );
  }
};

function CardBackArtwork({ idPrefix, backStyle }: { idPrefix: string; backStyle: LosersGambleBackStyle }): React.ReactElement {
  const accent = backStyle === 'casino-gold' ? '#FBBF24' : backStyle === 'pixel-arcade' ? '#38BDF8' : '#EC4899';
  return (
    <g>
      <rect x="14" y="12" width="132" height="196" rx="12" fill="#111126" stroke={accent} strokeWidth="3" />
      <rect x="21" y="19" width="118" height="182" rx="8" fill={`url(#${idPrefix}-back)`} stroke="#E9D5FF" strokeOpacity="0.4" />
      <path d="M28 178H132M34 185H126" stroke={accent} strokeOpacity="0.65" strokeWidth="2" />
      <path d="M26 160L44 142L62 124L80 106L98 88L116 70L134 52" stroke={accent} strokeOpacity="0.45" strokeWidth="2" />
      <path d="M80 51Q116 76 116 104Q116 137 80 160Q44 137 44 104Q44 76 80 51Z" fill="#14142E" stroke={accent} strokeWidth="3" />
      <path d="M48 105Q80 73 112 105Q80 137 48 105Z" fill="#1C2040" stroke="#22D3EE" strokeWidth="2" />
      <path d="M56 105Q80 84 104 105Q80 126 56 105Z" fill="#0A112A" stroke={accent} strokeWidth="2" />
      <ellipse cx="80" cy="105" rx="8" ry="18" fill="#22D3EE" />
      <ellipse cx="80" cy="105" rx="3" ry="13" fill="#0A112A" />
      <circle cx="83" cy="98" r="3" fill="#FFFFFF" />
      <path d="M38 40L42 48L50 51L42 54L38 62L35 54L27 51L35 48Z" fill="#FBBF24" />
      <path d="M122 143L125 149L132 152L125 155L122 162L119 155L112 152L119 149Z" fill="#22D3EE" />
      {backStyle === 'pixel-arcade' && (
        <path d="M34 27H49V32H44V37H39V32H34ZM111 183H126V188H121V193H116V188H111Z" fill={accent} />
      )}
    </g>
  );
}

export const LosersGambleCard: React.FC<LosersGambleCardProps> = ({
  card,
  faceUp,
  backStyle = 'synthwave-grid',
  revealStyle = 'neon-flare',
  className = '',
  label,
  style
}) => {
  const reactId = useId();
  const idPrefix = `losers-card-${reactId.replace(/:/g, '')}`;
  const info = card ? LOSERS_GAMBLE_CARD_INFO[card] : null;

  return (
    <div
      className={`losers-gamble-card ${faceUp ? 'is-face-up' : 'is-face-down'} ${revealStyle} ${className}`}
      aria-label={faceUp && info ? info.name : label || 'Hidden card'}
      style={style}
    >
      <svg viewBox="0 0 160 220" role="img" aria-hidden="true" className="losers-gamble-card-svg">
        <defs>
          <linearGradient id={`${idPrefix}-halo`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor={info?.accent || '#A855F7'} />
            <stop offset="1" stopColor="#111126" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-metal`} x1="0" y1="0" x2="0.9" y2="1">
            <stop stopColor={info?.accent || '#FBBF24'} stopOpacity="0.95" />
            <stop offset="1" stopColor="#21152F" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-back`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor={backStyle === 'casino-gold' ? '#332415' : '#24123D'} />
            <stop offset="1" stopColor={backStyle === 'pixel-arcade' ? '#102C45' : '#10142C'} />
          </linearGradient>
          <filter id={`${idPrefix}-glow`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect x="3" y="3" width="154" height="214" rx="17" fill="#0B0B1B" stroke="#D8B4FE" strokeOpacity="0.65" strokeWidth="2" />
        {faceUp && card && info ? (
          <>
            <rect x="9" y="9" width="142" height="202" rx="13" fill="#151329" stroke={info.accent} strokeWidth="2" />
            <path d="M17 37H143M17 183H143" stroke={info.accent} strokeOpacity="0.48" />
            <circle cx="80" cy="105" r="57" fill={info.accent} opacity="0.06" filter={`url(#${idPrefix}-glow)`} />
            <CardArtwork card={card} idPrefix={idPrefix} />
            <text x="80" y="166" fill="#FFF7ED" fontFamily="monospace" fontSize="13" fontWeight="700" textAnchor="middle" letterSpacing="2">
              {info.name.toUpperCase()}
            </text>
            <path d="M29 193H131" stroke={info.accent} strokeOpacity="0.65" />
            <circle cx="23" cy="22" r="3" fill={info.accent} />
            <circle cx="137" cy="22" r="3" fill={info.accent} />
            <circle cx="23" cy="198" r="3" fill={info.accent} />
            <circle cx="137" cy="198" r="3" fill={info.accent} />
          </>
        ) : (
          <CardBackArtwork idPrefix={idPrefix} backStyle={backStyle} />
        )}
      </svg>
    </div>
  );
};
