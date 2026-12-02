import React, { useEffect, useRef } from 'react';
import { WerewolfRole } from '../../types/game';

const ROLE_LABELS: Record<WerewolfRole, string> = {
  werewolf: 'WEREWOLF',
  seer: 'SEER',
  doctor: 'DOCTOR',
  hunter: 'HUNTER',
  villager: 'VILLAGER'
};

const ROLE_COLORS: Record<WerewolfRole, { primary: string; secondary: string }> = {
  werewolf: { primary: '#F43F5E', secondary: '#A21CAF' },
  seer: { primary: '#22D3EE', secondary: '#6366F1' },
  doctor: { primary: '#34D399', secondary: '#0F766E' },
  hunter: { primary: '#FBBF24', secondary: '#C2410C' },
  villager: { primary: '#FCD34D', secondary: '#B45309' }
};

function RoleIllustration({ role }: { role: WerewolfRole }) {
  const colors = ROLE_COLORS[role];
  const id = `wolf-card-${role}`;

  if (role === 'werewolf') {
    return (
      <>
        <circle cx="130" cy="112" r="67" fill="#CBD5E1" opacity=".14" />
        <circle cx="130" cy="112" r="53" fill="#F8FAFC" opacity=".1" />
        <path d="M25 242H235M35 258H225M50 274H210M67 290H193" stroke={colors.primary} strokeOpacity=".38" />
        <path d="M58 157L71 88L112 125L132 104L151 126L192 87L204 162L222 198L202 234L171 259H90L58 231L39 197Z"
          fill={`url(#${id}-fur)`} stroke="#FDA4AF" strokeWidth="5" strokeLinejoin="round" />
        <path d="M67 168L87 133L114 150L128 139L144 151L174 132L192 169L184 208L159 236H98L75 208Z"
          fill="#211426" stroke="#7F1D3D" strokeWidth="3" />
        <path d="M83 171L119 182L94 195Z" fill="#FFE4E6" filter={`url(#${id}-glow)`} />
        <path d="M177 171L141 182L166 195Z" fill="#FFE4E6" filter={`url(#${id}-glow)`} />
        <path d="M112 207L130 198L148 207L143 224L130 231L117 224Z" fill="#F9A8D4" />
        <path d="M112 224L121 236L126 222M148 224L139 236L134 222" fill="#FFF1F2" />
        <path d="M66 180L36 168M194 181L224 167M84 223L63 241M176 223L197 241"
          stroke="#FB7185" strokeWidth="5" strokeLinecap="round" />
      </>
    );
  }

  if (role === 'seer') {
    return (
      <>
        <circle cx="130" cy="169" r="88" fill="none" stroke={colors.primary} strokeWidth="2" opacity=".48" />
        <circle cx="130" cy="169" r="72" fill="none" stroke="#A5F3FC" strokeWidth="1.5" strokeDasharray="4 9" />
        <path d="M49 134Q61 63 130 58Q199 63 211 134L188 154L171 104L130 91L89 104L72 154Z"
          fill="#202541" stroke="#A5F3FC" strokeWidth="4" />
        <path d="M72 146Q79 110 130 104Q181 110 188 146L176 206Q162 236 130 244Q98 236 84 206Z"
          fill="#17172E" stroke="#6366F1" strokeWidth="4" />
        <path d="M91 159L116 165M169 159L144 165" stroke="#C4B5FD" strokeWidth="4" strokeLinecap="round" />
        <circle cx="130" cy="201" r="35" fill={`url(#${id}-orb)`} stroke="#A5F3FC" strokeWidth="4" filter={`url(#${id}-glow)`} />
        <path d="M130 173L139 194L160 201L139 208L130 229L121 208L100 201L121 194Z"
          fill="#E0FCFF" opacity=".92" />
        <path d="M47 104L57 112L47 120L37 112ZM213 104L223 112L213 120L203 112Z"
          fill="none" stroke={colors.primary} strokeWidth="3" />
        <circle cx="57" cy="240" r="5" fill="#67E8F9" />
        <circle cx="206" cy="244" r="4" fill="#C4B5FD" />
      </>
    );
  }

  if (role === 'doctor') {
    return (
      <>
        <path d="M130 56L202 84V151Q193 215 130 256Q67 215 58 151V84Z"
          fill="#102B2C" stroke="#6EE7B7" strokeWidth="5" />
        <path d="M130 72L185 93V151Q177 198 130 231Q83 198 75 151V93Z"
          fill="none" stroke="#10B981" strokeWidth="2" strokeDasharray="5 6" />
        <path d="M117 112H143V143H174V169H143V200H117V169H86V143H117Z"
          fill={`url(#${id}-cross)`} stroke="#D1FAE5" strokeWidth="3" strokeLinejoin="round" filter={`url(#${id}-glow)`} />
        <path d="M50 242L67 223L82 240L70 258H53Z" fill="#0F766E" stroke="#A7F3D0" strokeWidth="3" />
        <path d="M202 241L219 222L233 240L220 259H205Z" fill="#0F766E" stroke="#A7F3D0" strokeWidth="3" />
        <path d="M207 256V192Q207 184 215 184H230Q238 184 238 192V256L222 270Z"
          fill="#143D37" stroke="#A7F3D0" strokeWidth="3" />
        <path d="M208 224H237V250L222 262L208 250Z" fill="#34D399" opacity=".65" />
        <path d="M215 179H230" stroke="#D1FAE5" strokeWidth="5" strokeLinecap="round" />
        <circle cx="222" cy="235" r="4" fill="#ECFDF5" />
      </>
    );
  }

  if (role === 'hunter') {
    return (
      <>
        <circle cx="130" cy="158" r="81" fill="none" stroke={colors.primary} strokeWidth="2" opacity=".65" />
        <circle cx="130" cy="158" r="59" fill="none" stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="3 7" />
        <path d="M75 186L83 116L112 83L139 106L169 102L190 132L179 190L156 223L112 230Z"
          fill="#3B2A25" stroke="#FCD34D" strokeWidth="4" />
        <path d="M87 129L111 108L130 128L151 109L177 133L170 172L151 197H107L91 173Z"
          fill="#171923" stroke="#B45309" strokeWidth="3" />
        <path d="M104 149L121 156M156 149L139 156" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
        <path d="M64 202Q130 261 196 202M76 217L184 217" fill="none" stroke="#F59E0B" strokeWidth="5" />
        <path d="M75 213L190 164M84 222L199 173" stroke="#FCD34D" strokeWidth="3" />
        <path d="M190 164L182 181L199 173Z" fill="#FEF3C7" />
        <circle cx="130" cy="158" r="23" fill="none" stroke="#FDE68A" strokeWidth="2" />
        <path d="M130 126V139M130 177V190M98 158H111M149 158H162" stroke="#FDE68A" strokeWidth="2" />
        <path d="M50 261Q61 240 72 261Q83 240 94 261M166 263Q177 242 188 263Q199 242 210 263"
          fill="none" stroke="#F59E0B" strokeWidth="3" />
      </>
    );
  }

  return (
    <>
      <path d="M48 247V151Q50 94 130 72Q210 94 212 151V247Z"
        fill="#29243A" stroke="#FCD34D" strokeWidth="5" />
      <path d="M65 241V154Q67 110 130 92Q193 110 195 154V241Z"
        fill="#151722" stroke="#B45309" strokeWidth="3" />
      <path d="M88 173Q91 132 130 126Q169 132 172 173L160 215H100Z"
        fill="#674238" stroke="#FDE68A" strokeWidth="3" />
      <path d="M96 165L115 170M164 165L145 170" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
      <path d="M114 190Q130 199 146 190" fill="none" stroke="#FCA5A5" strokeWidth="3" />
      <path d="M180 169H214V225H180Z" fill="#4B281B" stroke="#FBBF24" strokeWidth="4" />
      <path d="M186 163H208" stroke="#FDE68A" strokeWidth="5" strokeLinecap="round" />
      <path d="M185 193Q197 172 209 193V217H185Z" fill="#FBBF24" filter={`url(#${id}-glow)`} />
      <path d="M47 250H213M63 263H197M82 276H178" stroke="#D97706" strokeWidth="3" />
      <path d="M79 222Q94 248 130 251Q166 248 181 222" fill="none" stroke="#FDE68A" strokeWidth="3" />
    </>
  );
}

function RoleFace({ role, frameStyle }: { role: WerewolfRole; frameStyle: string }) {
  const colors = ROLE_COLORS[role];
  const id = `wolf-card-${role}`;
  return (
    <svg viewBox="0 0 260 360" role="img" aria-label={`${ROLE_LABELS[role]} role card`} className="werewolf-card-art">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#111020" />
          <stop offset=".58" stopColor="#252039" />
          <stop offset="1" stopColor="#0B0B13" />
        </linearGradient>
        <linearGradient id={`${id}-fur`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#FB7185" />
          <stop offset="1" stopColor="#6B1742" />
        </linearGradient>
        <linearGradient id={`${id}-orb`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#CFFAFE" />
          <stop offset=".48" stopColor="#22D3EE" />
          <stop offset="1" stopColor="#6366F1" />
        </linearGradient>
        <linearGradient id={`${id}-cross`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#A7F3D0" />
          <stop offset="1" stopColor="#10B981" />
        </linearGradient>
        <filter id={`${id}-glow`} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <pattern id={`${id}-grid`} width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M0 18L18 0M-5 5L5-5M13 23L23 13" stroke={colors.primary} strokeWidth="1" opacity=".13" />
        </pattern>
      </defs>
      <rect x="4" y="4" width="252" height="352" rx="20" fill={`url(#${id}-bg)`} />
      <rect x="4" y="4" width="252" height="352" rx="20" fill={`url(#${id}-grid)`} />
      <rect x="12" y="12" width="236" height="336" rx="16" fill="none" stroke={colors.primary} strokeWidth="3" />
      <rect x="19" y="19" width="222" height="322" rx="12" fill="none" stroke={colors.secondary} strokeWidth="1.5"
        strokeDasharray={frameStyle === 'neon-arcade' ? '4 5' : 'none'} opacity=".9" />
      <path d="M27 47L47 27H65M233 47L213 27H195M27 313L47 333H65M233 313L213 333H195"
        fill="none" stroke={colors.primary} strokeWidth={frameStyle === 'royal-occult' ? '4' : '2'} />
      <RoleIllustration role={role} />
      <path d="M33 292H227" stroke={colors.primary} strokeWidth="2" opacity=".7" />
      <text x="130" y="319" textAnchor="middle" fill="#F8FAFC" fontFamily="'Bungee', sans-serif" fontSize="18" letterSpacing="2">
        {ROLE_LABELS[role]}
      </text>
      <text x="130" y="336" textAnchor="middle" fill={colors.primary} fontFamily="monospace" fontSize="8" letterSpacing="2">
        KEEP YOUR SECRET
      </text>
    </svg>
  );
}

function CardBack() {
  return (
    <svg viewBox="0 0 260 360" role="img" aria-label="Werewolf role card back" className="werewolf-card-art">
      <defs>
        <linearGradient id="werewolf-cardback-bg" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#202032" />
          <stop offset=".55" stopColor="#11121F" />
          <stop offset="1" stopColor="#30152F" />
        </linearGradient>
        <radialGradient id="werewolf-cardback-moon">
          <stop stopColor="#C4B5FD" stopOpacity=".4" />
          <stop offset="1" stopColor="#A855F7" stopOpacity="0" />
        </radialGradient>
        <filter id="werewolf-cardback-glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect x="4" y="4" width="252" height="352" rx="20" fill="url(#werewolf-cardback-bg)" />
      <rect x="13" y="13" width="234" height="334" rx="16" fill="none" stroke="#A855F7" strokeWidth="3" />
      <rect x="23" y="23" width="214" height="314" rx="12" fill="none" stroke="#22D3EE" strokeWidth="1.5" />
      <path d="M35 84L60 43H200L225 84V276L200 317H60L35 276Z" fill="none" stroke="#7C3AED" strokeWidth="2" />
      <circle cx="130" cy="172" r="95" fill="url(#werewolf-cardback-moon)" />
      <path d="M130 92L151 145L204 166L151 187L130 240L109 187L56 166L109 145Z"
        fill="#251A3B" stroke="#C4B5FD" strokeWidth="3" filter="url(#werewolf-cardback-glow)" />
      <path d="M83 167Q101 128 130 126Q159 128 177 167Q159 206 130 208Q101 206 83 167Z"
        fill="#11121F" stroke="#22D3EE" strokeWidth="3" />
      <path d="M100 165L120 171L108 180ZM160 165L140 171L152 180Z" fill="#FB7185" filter="url(#werewolf-cardback-glow)" />
      <path d="M111 191L130 199L149 191" fill="none" stroke="#C4B5FD" strokeWidth="3" />
      <path d="M46 64L58 76L46 88L34 76ZM214 64L226 76L214 88L202 76ZM46 272L58 284L46 296L34 284ZM214 272L226 284L214 296L202 284Z"
        fill="#A855F7" stroke="#E9D5FF" strokeWidth="2" />
      <text x="130" y="319" textAnchor="middle" fill="#E9D5FF" fontFamily="'Bungee', sans-serif" fontSize="11" letterSpacing="2">
        NIGHTFALL
      </text>
    </svg>
  );
}

interface WerewolfRoleCardProps {
  role: WerewolfRole | null;
  revealed: boolean;
  frameStyle: string;
  onToggle: () => void;
  onPeekStart: () => void;
  onPeekEnd: () => void;
}

export const WerewolfRoleCard: React.FC<WerewolfRoleCardProps> = ({
  role,
  revealed,
  frameStyle,
  onToggle,
  onPeekStart,
  onPeekEnd
}) => {
  const holdTimer = useRef<number | null>(null);
  const clickResetTimer = useRef<number | null>(null);
  const heldPeek = useRef(false);
  const skipClick = useRef(false);

  useEffect(() => () => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    if (clickResetTimer.current !== null) window.clearTimeout(clickResetTimer.current);
  }, []);

  const startPeek = () => {
    heldPeek.current = false;
    if (clickResetTimer.current !== null) {
      window.clearTimeout(clickResetTimer.current);
      clickResetTimer.current = null;
    }
    holdTimer.current = window.setTimeout(() => {
      heldPeek.current = true;
      onPeekStart();
    }, 350);
  };

  const endPeek = () => {
    if (holdTimer.current !== null) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    if (heldPeek.current) {
      heldPeek.current = false;
      skipClick.current = true;
      clickResetTimer.current = window.setTimeout(() => {
        skipClick.current = false;
        clickResetTimer.current = null;
      }, 0);
      onPeekEnd();
    }
  };

  return (
    <button
      type="button"
      className={`werewolf-role-card ${revealed ? 'is-revealed' : ''} frame-${frameStyle}`}
      aria-label={revealed ? 'Hide your secret role card' : 'Reveal your secret role card'}
      onClick={() => {
        if (skipClick.current) {
          skipClick.current = false;
          return;
        }
        onToggle();
      }}
      onPointerDown={startPeek}
      onPointerUp={endPeek}
      onPointerCancel={endPeek}
      onPointerLeave={endPeek}
      onContextMenu={event => event.preventDefault()}
      onBlur={endPeek}
    >
      <span className="werewolf-card-inner">
        <span className="werewolf-card-face werewolf-card-front" aria-hidden={revealed}><CardBack /></span>
        <span className="werewolf-card-face werewolf-card-rear" aria-hidden={!revealed}>
          {role ? <RoleFace role={role} frameStyle={frameStyle} /> : <CardBack />}
        </span>
      </span>
    </button>
  );
};
