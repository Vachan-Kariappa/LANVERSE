import React, { useId } from 'react';
import { FlipSevenCard as FlipSevenCardData } from '../../types/game';

export type FlipSevenBackStyle = 'synthwave-grid' | 'casino-gold' | 'pixel-arcade';
export type FlipSevenFaceEffect = 'neon-glow' | 'holographic-shine' | 'classic-print';

interface FlipSevenCardProps {
  card?: FlipSevenCardData;
  faceDown?: boolean;
  backStyle?: FlipSevenBackStyle;
  faceEffect?: FlipSevenFaceEffect;
  animation?: 'full' | 'reduced' | 'off';
  className?: string;
  label?: string;
}

const CARD_GRADIENTS = ['#22D3EE', '#F6B942', '#FB4FD2', '#9B7BFF', '#43E6B9', '#FF784F', '#72A7FF'];
const CARD_ACCENTS = ['#67F3FF', '#FFD76A', '#FF7ADB', '#BCA7FF', '#79FFD4', '#FFAA72', '#9CCAFF'];

const NumberArtwork: React.FC<{ value: number; uid: string }> = ({ value, uid }) => {
  const accent = CARD_ACCENTS[value % CARD_ACCENTS.length];
  const core = CARD_GRADIENTS[value % CARD_GRADIENTS.length];

  switch (value) {
    case 0:
      return (
        <g>
          <ellipse cx="100" cy="142" rx="61" ry="28" fill="none" stroke="#22D3EE" strokeWidth="3" transform="rotate(-22 100 142)" opacity=".8" />
          <ellipse cx="100" cy="142" rx="53" ry="22" fill="none" stroke="#FB4FD2" strokeWidth="2" transform="rotate(26 100 142)" opacity=".8" />
          <circle cx="100" cy="142" r="31" fill={`url(#${uid}-blackhole)`} />
          <circle cx="100" cy="142" r="16" fill="#060815" />
          <path d="M66 141C72 112 107 102 130 122" fill="none" stroke="#F6B942" strokeWidth="2" strokeLinecap="round" />
          <circle cx="51" cy="110" r="3" fill="#FFF2AE" /><circle cx="145" cy="167" r="2" fill="#67F3FF" />
        </g>
      );
    case 1:
      return (
        <g>
          <circle cx="101" cy="143" r="42" fill={`url(#${uid}-planet)`} stroke="#FFF2AE" strokeWidth="2" />
          <path d="M73 151C87 139 108 136 130 145M79 164C94 155 113 155 127 160" fill="none" stroke="#FB4FD2" strokeWidth="4" strokeLinecap="round" opacity=".8" />
          <path d="M113 111C95 114 87 132 95 148C101 162 118 168 132 159C112 160 102 145 104 131C105 121 109 116 113 111Z" fill="#FFF2AE" opacity=".9" />
          <circle cx="66" cy="111" r="2" fill="#22D3EE" /><circle cx="138" cy="180" r="3" fill="#F6B942" />
        </g>
      );
    case 2:
      return (
        <g>
          <ellipse cx="100" cy="145" rx="59" ry="26" fill="none" stroke="#BCA7FF" strokeWidth="2" transform="rotate(-18 100 145)" />
          <circle cx="78" cy="139" r="24" fill={`url(#${uid}-planet)`} stroke="#67F3FF" strokeWidth="2" />
          <circle cx="125" cy="151" r="18" fill={`url(#${uid}-gold)`} stroke="#FFF2AE" strokeWidth="2" />
          <path d="M61 140C70 130 85 130 95 136M113 155C119 147 130 146 138 151" fill="none" stroke="#FFF" strokeWidth="2" opacity=".7" />
          <circle cx="49" cy="111" r="2" fill="#F6B942" /><circle cx="148" cy="115" r="3" fill="#FB4FD2" />
        </g>
      );
    case 3:
      return (
        <g>
          <path d="M42 145C55 120 70 123 82 137C92 111 108 109 119 134C138 119 153 126 158 146C146 162 130 163 115 151C106 176 91 180 78 153C63 166 48 164 42 145Z" fill={`url(#${uid}-beast)`} stroke="#FFE4FB" strokeWidth="2" />
          <path d="M78 138L68 120L91 132M119 136L139 118L134 145" fill="#FB4FD2" stroke="#FFE4FB" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="94" cy="143" r="3" fill="#FFF2AE" /><circle cx="107" cy="143" r="3" fill="#FFF2AE" />
          <path d="M48 174C70 190 123 190 150 173" fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="3 5" />
          <circle cx="51" cy="103" r="2" fill="#67F3FF" /><circle cx="151" cy="106" r="3" fill="#FFF2AE" />
        </g>
      );
    case 4:
      return (
        <g>
          <path d="M100 97L119 128L151 115L135 148L159 171L123 168L101 198L83 168L46 174L68 146L51 116L84 128Z" fill={`url(#${uid}-core)`} stroke="#FFF2AE" strokeWidth="2" strokeLinejoin="round" />
          <path d="M100 108L107 140L137 123L117 148L149 164L113 158L100 188L91 158L58 167L82 145L60 124L92 138Z" fill="#F6B942" opacity=".68" />
          <circle cx="100" cy="148" r="15" fill="#FFF2AE" stroke="#FFF" strokeWidth="2" />
          <path d="M73 194H127" stroke="#22D3EE" strokeWidth="2" />
        </g>
      );
    case 5:
      return (
        <g>
          <path d="M57 166C55 143 66 124 81 119L76 93L99 111C105 105 113 104 120 108L143 90L136 124C148 137 151 159 141 175L152 188L121 183C108 194 83 192 70 181L48 186Z" fill={`url(#${uid}-beast)`} stroke="#E8DDFF" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M75 132L88 139M111 139L126 131" stroke="#FFF2AE" strokeWidth="4" strokeLinecap="round" />
          <path d="M93 155C100 161 108 161 115 154" fill="none" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
          <path d="M61 169L42 176M139 168L157 176" stroke="#67F3FF" strokeWidth="2" />
          <circle cx="100" cy="117" r="3" fill="#FFF2AE" /><circle cx="61" cy="106" r="2" fill="#22D3EE" />
        </g>
      );
    case 6:
      return (
        <g>
          <path d="M100 96L111 124L143 110L128 139L159 151L127 162L145 192L112 177L100 206L88 177L55 192L72 162L41 151L72 139L57 110L89 124Z" fill={`url(#${uid}-core)`} stroke="#D7F9FF" strokeWidth="2" strokeLinejoin="round" />
          <path d="M100 116L106 145L133 151L106 157L100 186L94 157L67 151L94 145Z" fill="#FFF2AE" opacity=".88" />
          <circle cx="100" cy="151" r="11" fill="#071126" stroke="#22D3EE" strokeWidth="3" />
          <path d="M50 199L39 209M150 199L161 209M52 105L41 96M148 105L160 96" stroke="#FB4FD2" strokeWidth="2" />
        </g>
      );
    case 7:
      return (
        <g>
          <path d="M101 99C119 119 145 118 151 139C158 165 135 183 119 172C124 193 108 204 91 190C71 194 55 180 61 162C42 165 37 144 49 132C65 116 82 121 101 99Z" fill={`url(#${uid}-phoenix)`} stroke="#FFF0D0" strokeWidth="2.5" />
          <path d="M99 118C111 134 132 132 136 147C140 160 127 171 116 159C119 177 108 184 96 173C84 179 69 168 76 155C62 156 59 143 69 135C78 128 90 134 99 118Z" fill="#FFF2AE" opacity=".88" />
          <path d="M75 160L48 177M126 160L154 177M89 178L79 203M111 178L122 203" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="101" cy="145" r="4" fill="#FB4FD2" />
          <path d="M101 90V75M42 112L32 104M158 112L168 104" stroke="#FFF2AE" strokeWidth="2" />
        </g>
      );
    case 8:
      return (
        <g>
          <path d="M51 164C41 145 56 128 75 137C92 145 93 164 109 165C127 166 130 145 116 137C104 130 97 120 105 108C116 91 144 102 148 121C153 144 137 161 126 176C108 199 79 197 65 181C59 175 55 170 51 164Z" fill="none" stroke={`url(#${uid}-serpent)`} strokeWidth="16" strokeLinecap="round" />
          <path d="M118 106L132 92L143 109L159 115L144 127L138 144L126 130L109 125Z" fill="#9B7BFF" stroke="#E7DAFF" strokeWidth="2" />
          <circle cx="139" cy="113" r="2.5" fill="#FFF2AE" /><path d="M147 129L163 136" stroke="#FB4FD2" strokeWidth="2" />
          <circle cx="57" cy="107" r="3" fill="#22D3EE" /><circle cx="153" cy="183" r="2" fill="#F6B942" />
        </g>
      );
    case 9:
      return (
        <g>
          <path d="M100 99C119 99 134 113 134 132V155C134 175 119 188 100 188C81 188 66 175 66 155V132C66 113 81 99 100 99Z" fill={`url(#${uid}-beast)`} stroke="#FFF0D0" strokeWidth="2.5" />
          <path d="M73 119L61 99L88 109M127 119L139 99L112 109" fill="#F6B942" stroke="#FFE7A3" strokeWidth="2" strokeLinejoin="round" />
          <path d="M74 143L92 148M108 148L126 143" stroke="#FFF2AE" strokeWidth="5" strokeLinecap="round" />
          <path d="M87 164L100 173L113 164" fill="#080D24" stroke="#FFF2AE" strokeWidth="2" />
          <path d="M100 90V77M54 132L43 124M146 132L157 124M65 190L52 199M135 190L148 199" stroke="#22D3EE" strokeWidth="2" />
        </g>
      );
    case 10:
      return (
        <g>
          <path d="M48 166C53 145 72 140 86 149C88 128 106 112 122 121C137 104 153 115 149 134C170 136 169 158 153 167C149 191 129 199 111 185C94 201 69 190 68 173C58 180 47 176 48 166Z" fill={`url(#${uid}-dragon)`} stroke="#E7DAFF" strokeWidth="2.5" />
          <path d="M115 124L133 102L139 126L158 115L150 139L166 145L146 153" fill="#FB4FD2" stroke="#FFE5FB" strokeWidth="2" strokeLinejoin="round" />
          <path d="M83 153L94 158M111 154L121 150" stroke="#FFF2AE" strokeWidth="4" strokeLinecap="round" />
          <path d="M73 159L48 137L79 143M126 178L152 202L121 190M96 181L82 210M112 181L123 211" fill="none" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="134" cy="136" r="3" fill="#FFF2AE" />
        </g>
      );
    case 11:
      return (
        <g>
          <path d="M40 166C47 145 62 135 80 141C89 117 111 105 131 115C151 125 157 151 146 170C136 188 110 193 94 179C75 195 50 187 40 166Z" fill={`url(#${uid}-beast)`} stroke="#D7F9FF" strokeWidth="2.5" />
          <path d="M64 150C78 130 96 131 104 147C113 130 132 129 140 146C126 142 119 157 105 162C92 155 80 149 64 150Z" fill="#22D3EE" opacity=".8" />
          <path d="M128 119L137 98L145 122L164 133L145 140" fill="#9B7BFF" stroke="#E7DAFF" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="145" cy="130" r="3" fill="#FFF2AE" />
          {[0, 1, 2, 3].map(index => <circle key={index} cx={58 + index * 19} cy={180 - (index % 2) * 7} r="2.5" fill={index % 2 ? '#F6B942' : '#FB4FD2'} />)}
          <path d="M59 199C81 211 122 211 145 197" fill="none" stroke="#67F3FF" strokeWidth="2" strokeDasharray="3 4" />
        </g>
      );
    case 12:
      return (
        <g>
          <circle cx="100" cy="149" r="52" fill={`url(#${uid}-supernova)`} opacity=".35" />
          <path d="M100 86L112 119L145 103L130 135L164 149L130 162L145 195L112 179L100 212L88 179L55 195L70 162L36 149L70 135L55 103L88 119Z" fill={`url(#${uid}-gold)`} stroke="#FFF2AE" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M100 112L110 141L140 149L110 158L100 187L90 158L60 149L90 141Z" fill="#FFF2AE" />
          <path d="M77 143L89 151L100 132L111 151L123 143L116 163L100 171L84 163Z" fill={`url(#${uid}-core)`} stroke="#FFF" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="100" cy="151" r="6" fill="#080D24" stroke="#FFF2AE" strokeWidth="2" />
          <path d="M100 77V67M41 109L33 103M159 109L167 103M45 191L36 198M155 191L164 198" stroke="#FFF2AE" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    default:
      return <circle cx="100" cy="148" r="42" fill={core} stroke={accent} strokeWidth="4" />;
  }
};

const CosmicCardBack: React.FC<{ style: FlipSevenBackStyle; uid: string }> = ({ style, uid }) => {
  if (style === 'casino-gold') {
    return (
      <g>
        <rect x="7" y="7" width="186" height="266" rx="18" fill={`url(#${uid}-goldback)`} />
        <rect x="16" y="16" width="168" height="248" rx="14" fill="#17112A" stroke="#F6B942" strokeWidth="2" />
        <rect x="23" y="23" width="154" height="234" rx="10" fill="none" stroke="#9D6C21" strokeWidth="1.5" />
        <path d="M100 52C68 69 57 99 64 132C70 161 84 187 100 214C116 187 130 161 136 132C143 99 132 69 100 52Z" fill="#1E1536" stroke="#F6B942" strokeWidth="2" />
        <path d="M68 131C83 118 116 118 132 131M72 145C87 134 113 134 128 145" fill="none" stroke="#22D3EE" strokeWidth="2" />
        <path d="M77 113Q89 92 100 112Q111 92 123 113Q112 130 100 122Q88 130 77 113Z" fill="#F6B942" stroke="#FFF2AE" strokeWidth="2" />
        <ellipse cx="88" cy="112" rx="5" ry="8" fill="#06152A" /><ellipse cx="112" cy="112" rx="5" ry="8" fill="#06152A" />
        <circle cx="88" cy="112" r="2" fill="#67F3FF" /><circle cx="112" cy="112" r="2" fill="#67F3FF" />
        <path d="M44 50L50 62L44 74L38 62Z M156 50L162 62L156 74L150 62Z M44 202L50 214L44 226L38 214Z M156 202L162 214L156 226L150 214Z" fill="#F6B942" />
        <text x="100" y="245" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="12" fill="#FFF2AE" letterSpacing="3">LANVERSE</text>
      </g>
    );
  }

  if (style === 'pixel-arcade') {
    return (
      <g>
        <rect x="7" y="7" width="186" height="266" rx="18" fill="#0B1028" stroke="#22D3EE" strokeWidth="2" />
        <rect x="16" y="16" width="168" height="248" rx="12" fill="#111631" stroke="#FB4FD2" strokeWidth="1.5" />
        {Array.from({ length: 10 }, (_, row) => Array.from({ length: 6 }, (_, col) => (
          <rect key={`${row}-${col}`} x={29 + col * 24} y={39 + row * 19} width="12" height="12"
            fill={(row + col) % 3 === 0 ? '#22D3EE' : (row + col) % 3 === 1 ? '#FB4FD2' : '#8B5CF6'} opacity={(row + col) % 2 ? '.22' : '.45'} />
        )))}
        <path d="M68 122H132V154H68Z M80 110H120V122H80Z M80 154H120V166H80Z" fill="#F6B942" stroke="#FFF2AE" strokeWidth="2" />
        <path d="M81 134Q88 122 95 134Q100 142 105 134Q112 122 119 134" fill="none" stroke="#071126" strokeWidth="4" strokeLinecap="square" />
        <path d="M52 184H148M58 192H142" stroke="#22D3EE" strokeWidth="2" opacity=".8" />
        <text x="100" y="222" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="14" fill="#FFF2AE">FLIP 7</text>
      </g>
    );
  }

  return (
    <g>
      <rect x="7" y="7" width="186" height="266" rx="18" fill="#0A1028" stroke="#9B7BFF" strokeWidth="2" />
      <rect x="15" y="15" width="170" height="250" rx="14" fill={`url(#${uid}-back)`} stroke="#22D3EE" strokeWidth="1.5" />
      <path d="M20 205H180M24 218H176M29 231H171M34 244H166" stroke="#FB4FD2" strokeWidth="1" opacity=".42" />
      {[0, 1, 2, 3, 4].map(index => (
        <path key={index} d={`M${30 + index * 35} 205L${58 + index * 19} 145L${83 + index * 8} 205`} fill="none" stroke="#8B5CF6" strokeWidth="1" opacity=".45" />
      ))}
      <path d="M58 114Q76 82 100 109Q124 82 142 114Q126 143 100 128Q74 143 58 114Z" fill="#33265D" stroke="#BCA7FF" strokeWidth="2" />
      <path d="M66 111Q83 94 99 112Q84 127 66 111ZM101 112Q117 94 134 111Q116 127 101 112Z" fill="#071126" stroke="#22D3EE" strokeWidth="2" />
      <ellipse cx="83" cy="110" rx="5" ry="8" fill="#67F3FF" /><ellipse cx="117" cy="110" rx="5" ry="8" fill="#67F3FF" />
      <path d="M100 126L108 137L100 143L92 137Z" fill="#F6B942" stroke="#FFF2AE" strokeWidth="1.5" />
      <path d="M49 85L53 95L63 99L53 103L49 113L45 103L35 99L45 95Z M151 85L155 95L165 99L155 103L151 113L147 103L137 99L147 95Z" fill="#FFF2AE" />
      <text x="100" y="247" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="12" fill="#FFF2AE" letterSpacing="3">LANVERSE</text>
    </g>
  );
};

const CardFace: React.FC<{ card: FlipSevenCardData; uid: string }> = ({ card, uid }) => {
  if (card.kind === 'number') {
    return (
      <>
        <rect x="7" y="7" width="186" height="266" rx="18" fill="#0C112B" stroke={`url(#${uid}-rim)`} strokeWidth="3" />
        <rect x="14" y="14" width="172" height="252" rx="14" fill={`url(#${uid}-face)`} stroke="#FFFFFF" strokeOpacity=".2" />
        <path d="M20 50H180M20 231H180" stroke="#FFFFFF" strokeOpacity=".16" />
        <path d="M20 60H180V216H20Z" fill={`url(#${uid}-artwash)`} opacity=".28" />
        <circle cx="170" cy="40" r="5" fill={CARD_ACCENTS[card.value % CARD_ACCENTS.length]} opacity=".8" />
        <text x="27" y="43" fontFamily="'Bungee', sans-serif" fontSize="28" fill="#FFFDF2" stroke="#121329" strokeWidth=".7">{card.value}</text>
        <NumberArtwork value={card.value} uid={uid} />
        <text x="100" y="251" textAnchor="middle" fontFamily="'Space Mono', monospace" fontSize="8" fill="#D6D8FF" letterSpacing="2">COSMIC ARCHIVE</text>
        <text x="171" y="256" textAnchor="end" fontFamily="'Bungee', sans-serif" fontSize="18" fill="#FFFDF2">{card.value}</text>
      </>
    );
  }

  if (card.kind === 'modifier') {
    const label = card.modifier === 'multiplier2'
      ? '×2'
      : `+${Number(card.modifier.slice(4))}`;
    return (
      <>
        <rect x="7" y="7" width="186" height="266" rx="18" fill="#111027" stroke="#F6B942" strokeWidth="3" />
        <rect x="14" y="14" width="172" height="252" rx="14" fill={`url(#${uid}-modifier)`} stroke="#FFF2AE" strokeOpacity=".48" />
        <path d="M100 58L114 96L151 78L133 116L171 133L132 148L150 187L112 169L100 208L87 169L50 187L68 148L29 133L68 116L50 78L88 96Z" fill="none" stroke="#FFF2AE" strokeWidth="2" opacity=".8" />
        <path d="M100 76L109 113L143 133L109 152L100 190L90 152L57 133L90 113Z" fill={`url(#${uid}-gold)`} stroke="#FFF9D4" strokeWidth="2" />
        <rect x="51" y="116" width="98" height="37" rx="12" fill="#17112D" stroke="#FFF2AE" strokeWidth="2" />
        <text x="100" y="144" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize={label === '×2' ? 30 : 28} fill="#FFF2AE">{label}</text>
        <path d="M31 49H169M31 218H169" stroke="#F6B942" strokeWidth="1" opacity=".8" />
        <text x="100" y="42" textAnchor="middle" fontFamily="'Space Mono', monospace" fontSize="9" fill="#FFF2AE" letterSpacing="2">ARCADE BOOST</text>
        <text x="100" y="243" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="10" fill="#FFF2AE" letterSpacing="2">{card.modifier === 'multiplier2' ? 'DOUBLE DOWN' : 'SCORE MODIFIER'}</text>
        {Array.from({ length: 7 }, (_, index) => (
          <circle key={index} cx={36 + index * 21} cy={card.artVariant % 2 ? 67 : 199} r={index % 2 === 0 ? 2 : 1.3}
            fill={index % 2 ? '#22D3EE' : '#FFF2AE'} />
        ))}
      </>
    );
  }

  if (card.action === 'freeze') {
    return (
      <>
        <rect x="7" y="7" width="186" height="266" rx="18" fill="#0B1630" stroke="#67F3FF" strokeWidth="3" />
        <rect x="14" y="14" width="172" height="252" rx="14" fill={`url(#${uid}-ice)`} stroke="#D8FBFF" strokeOpacity=".62" />
        <path d="M100 75L133 96L145 134L126 176L100 201L74 176L55 134L67 96Z" fill="#B8F4FF" fillOpacity=".32" stroke="#D9FBFF" strokeWidth="2.5" />
        <path d="M100 84V190M65 132L135 170M135 132L65 170M76 101L100 123L124 101M76 163L100 141L124 163" fill="none" stroke="#67F3FF" strokeWidth="2" />
        <path d="M100 96L110 123L100 143L90 123Z" fill="#FFFFFF" opacity=".85" />
        {Array.from({ length: 12 }, (_, index) => {
          const angle = index * 30 + card.artVariant * 11;
          const radius = index % 2 ? 91 : 78;
          const x = 100 + Math.cos(angle * Math.PI / 180) * radius;
          const y = 137 + Math.sin(angle * Math.PI / 180) * radius;
          return <path key={index} d={`M${x} ${y - 4}L${x + 2} ${y}L${x} ${y + 4}L${x - 2} ${y}Z`} fill="#E8FCFF" opacity=".9" />;
        })}
        <text x="100" y="42" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="19" fill="#E8FCFF">FREEZE</text>
        <text x="100" y="244" textAnchor="middle" fontFamily="'Space Mono', monospace" fontSize="8" fill="#B8F4FF" letterSpacing="2">CRYO LOCK</text>
      </>
    );
  }

  if (card.action === 'flipThree') {
    return (
      <>
        <rect x="7" y="7" width="186" height="266" rx="18" fill="#160C2C" stroke="#FB4FD2" strokeWidth="3" />
        <rect x="14" y="14" width="172" height="252" rx="14" fill={`url(#${uid}-portal)`} stroke="#FFD6F0" strokeOpacity=".5" />
        <ellipse cx="101" cy="141" rx="58" ry="25" fill="none" stroke="#22D3EE" strokeWidth="3" transform="rotate(-55 101 141)" />
        <ellipse cx="101" cy="141" rx="48" ry="19" fill="none" stroke="#FB4FD2" strokeWidth="3" transform="rotate(54 101 141)" />
        {[0, 1, 2].map(index => {
          const x = 45 + index * 36;
          const y = 145 - index * 13;
          return (
            <g key={index} transform={`rotate(${(index - 1) * 16} ${x + 19} ${y + 26})`}>
              <rect x={x} y={y} width="38" height="54" rx="5" fill={index === 1 ? '#2E1C54' : '#17152F'} stroke={index === 1 ? '#FFF2AE' : '#67F3FF'} strokeWidth="2" />
              <path d={`M${x + 8} ${y + 35}L${x + 19} ${y + 13}L${x + 30} ${y + 35}Z`} fill={index === 1 ? '#F6B942' : '#9B7BFF'} />
              <text x={x + 19} y={y + 32} textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="12" fill="#FFFFFF">{index + 1}</text>
            </g>
          );
        })}
        <path d="M37 99C61 76 135 73 163 105" fill="none" stroke="#FFF2AE" strokeWidth="2" strokeDasharray="4 5" />
        <text x="100" y="42" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="16" fill="#FFE3F6">FLIP THREE</text>
        <text x="100" y="244" textAnchor="middle" fontFamily="'Space Mono', monospace" fontSize="8" fill="#DCD0FF" letterSpacing="2">PORTAL RUN</text>
      </>
    );
  }

  return (
    <>
      <rect x="7" y="7" width="186" height="266" rx="18" fill="#0D1430" stroke="#22D3EE" strokeWidth="3" />
      <rect x="14" y="14" width="172" height="252" rx="14" fill={`url(#${uid}-shield)`} stroke="#BDFBFF" strokeOpacity=".6" />
      <path d="M100 83L146 100V133C146 166 127 190 100 205C73 190 54 166 54 133V100Z" fill="#22D3EE" fillOpacity=".14" stroke="#D9FBFF" strokeWidth="3" />
      <path d="M100 96L133 108V133C133 156 120 175 100 187C80 175 67 156 67 133V108Z" fill="none" stroke="#67F3FF" strokeWidth="2" />
      <path d="M76 138C84 123 93 123 100 138C107 123 116 123 124 138C118 157 108 166 100 160C92 166 82 157 76 138Z" fill="#B8F4FF" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M80 138L92 142M108 142L120 138" stroke="#0A2340" strokeWidth="3" strokeLinecap="round" />
      <path d="M45 136H58M142 136H155M100 66V79M100 210V222" stroke="#F6B942" strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="136" r="55" fill="none" stroke="#FB4FD2" strokeWidth="1.5" strokeDasharray="3 7" />
      <text x="100" y="42" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="17" fill="#E8FCFF">SECOND</text>
      <text x="100" y="244" textAnchor="middle" fontFamily="'Space Mono', monospace" fontSize="8" fill="#B8F4FF" letterSpacing="2">CHANCE SHIELD</text>
    </>
  );
};

export const FlipSevenCardView: React.FC<FlipSevenCardProps> = ({
  card,
  faceDown = false,
  backStyle = 'synthwave-grid',
  faceEffect = 'neon-glow',
  animation = 'full',
  className = '',
  label
}) => {
  const rawId = useId();
  const uid = `fs-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const title = faceDown ? 'Cosmic Arcade card back' : label || (
    card?.kind === 'number' ? `Number ${card.value}` :
      card?.kind === 'modifier' ? card.modifier === 'multiplier2' ? 'Double multiplier' : `Plus ${card.modifier.slice(4)}` :
        card?.kind === 'action' ? card.action === 'flipThree' ? 'Flip Three' : card.action === 'secondChance' ? 'Second Chance' : 'Freeze' :
          'Flip Seven card'
  );

  return (
    <div
      className={`flip-seven-card-shell flip-seven-animation-${animation} flip-seven-face-${faceEffect} ${className}`}
      aria-label={title}
      role="img"
    >
      <svg viewBox="0 0 200 280" className="flip-seven-card-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF2AE" /><stop offset="42%" stopColor="#22D3EE" /><stop offset="100%" stopColor="#FB4FD2" />
          </linearGradient>
          <linearGradient id={`${uid}-face`} x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#282052" /><stop offset="55%" stopColor="#121832" /><stop offset="100%" stopColor="#090D22" />
          </linearGradient>
          <linearGradient id={`${uid}-back`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#17103B" /><stop offset="50%" stopColor="#101A38" /><stop offset="100%" stopColor="#090D22" />
          </linearGradient>
          <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2=".8" y2="1">
            <stop offset="0%" stopColor="#FFF6C9" /><stop offset="45%" stopColor="#F6B942" /><stop offset="100%" stopColor="#A85B1D" />
          </linearGradient>
          <linearGradient id={`${uid}-core`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={coreForCard(card)} /><stop offset="100%" stopColor="#FB4FD2" />
          </linearGradient>
          <linearGradient id={`${uid}-planet`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#67F3FF" /><stop offset="52%" stopColor="#5868D8" /><stop offset="100%" stopColor="#FB4FD2" />
          </linearGradient>
          <linearGradient id={`${uid}-beast`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={card?.kind === 'number' ? CARD_GRADIENTS[card.value % 7] : '#22D3EE'} />
            <stop offset="100%" stopColor="#31205D" />
          </linearGradient>
          <linearGradient id={`${uid}-phoenix`} x1="0" y1="0" x2=".7" y2="1">
            <stop offset="0%" stopColor="#FFF2AE" /><stop offset="48%" stopColor="#FF784F" /><stop offset="100%" stopColor="#FB4FD2" />
          </linearGradient>
          <linearGradient id={`${uid}-serpent`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#67F3FF" /><stop offset="50%" stopColor="#9B7BFF" /><stop offset="100%" stopColor="#FB4FD2" />
          </linearGradient>
          <linearGradient id={`${uid}-dragon`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FB4FD2" /><stop offset="52%" stopColor="#7C3AED" /><stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
          <radialGradient id={`${uid}-blackhole`}>
            <stop offset="0%" stopColor="#05060E" /><stop offset="58%" stopColor="#0E1027" /><stop offset="80%" stopColor="#9B7BFF" /><stop offset="100%" stopColor="#22D3EE" />
          </radialGradient>
          <radialGradient id={`${uid}-supernova`}>
            <stop offset="0%" stopColor="#FFF2AE" /><stop offset="55%" stopColor="#F6B942" stopOpacity=".4" /><stop offset="100%" stopColor="#FB4FD2" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-goldback`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D69D37" /><stop offset="48%" stopColor="#6D441C" /><stop offset="100%" stopColor="#E9B950" />
          </linearGradient>
          <linearGradient id={`${uid}-modifier`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#412453" /><stop offset="55%" stopColor="#1B1637" /><stop offset="100%" stopColor="#15152D" />
          </linearGradient>
          <linearGradient id={`${uid}-ice`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#143C64" /><stop offset="55%" stopColor="#152C55" /><stop offset="100%" stopColor="#111831" />
          </linearGradient>
          <linearGradient id={`${uid}-portal`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#431C61" /><stop offset="50%" stopColor="#1D1945" /><stop offset="100%" stopColor="#11172F" />
          </linearGradient>
          <linearGradient id={`${uid}-shield`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#163B62" /><stop offset="58%" stopColor="#14264B" /><stop offset="100%" stopColor="#0F172D" />
          </linearGradient>
          <filter id={`${uid}-glow`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <pattern id={`${uid}-grain`} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="3" r=".6" fill="#FFFFFF" opacity=".2" /><circle cx="9" cy="9" r=".5" fill="#22D3EE" opacity=".16" />
          </pattern>
        </defs>
        {faceDown ? <CosmicCardBack style={backStyle} uid={uid} /> : card ? <CardFace card={card} uid={uid} /> : null}
        <rect x="8" y="8" width="184" height="264" rx="17" fill={`url(#${uid}-grain)`} opacity=".35" />
        {!faceDown && faceEffect === 'holographic-shine' && (
          <path className="flip-seven-holo-sheen" d="M17 23H102L185 172H105Z" fill="#FFFFFF" opacity=".12" />
        )}
        {!faceDown && faceEffect === 'neon-glow' && (
          <rect x="8" y="8" width="184" height="264" rx="17" fill="none" stroke="#67F3FF" strokeWidth="1" opacity=".75" filter={`url(#${uid}-glow)`} />
        )}
      </svg>
    </div>
  );
};

function coreForCard(card?: FlipSevenCardData): string {
  return card?.kind === 'number'
    ? CARD_GRADIENTS[card.value % CARD_GRADIENTS.length]
    : card?.kind === 'modifier' ? '#F6B942' : '#22D3EE';
}
