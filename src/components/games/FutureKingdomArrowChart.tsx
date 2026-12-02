import React, { useState } from 'react';
import { FutureKingdomChampion } from '../../types/game';
import {
  FUTURE_KINGDOM_NORMAL_CHAMPIONS,
  FUTURE_KINGDOM_MATCHUP_MATRIX,
  FUTURE_KINGDOM_NEUTRAL_PAIRS
} from '../../data/futureKingdom';

const CHAMPION_LABELS: Record<FutureKingdomChampion, string> = {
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

export const FutureKingdomArrowChart: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [focused, setFocused] = useState<FutureKingdomChampion | null>(null);
  const size = compact ? 460 : 620;
  const cx = size / 2;
  const cy = size / 2;
  const ring = compact ? 188 : 250;

  const point = (index: number, radius = ring) => {
    const angle = -90 + index * 36;
    const radians = angle * Math.PI / 180;
    return { x: cx + Math.cos(radians) * radius, y: cy + Math.sin(radians) * radius };
  };

  const indexOf = (champion: FutureKingdomChampion) => FUTURE_KINGDOM_NORMAL_CHAMPIONS.indexOf(champion);

  return (
    <div className="w-full overflow-auto" role="region" aria-label="Future Kingdom champion matchup chart">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="mx-auto max-w-full"
        onMouseLeave={() => setFocused(null)}
      >
        <defs>
          <marker id="fk-win-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#1E8A4C" />
          </marker>
          <marker id="fk-loss-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#A12A2A" />
          </marker>
          <marker id="fk-eagle-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#D4AF37" />
          </marker>
        </defs>
        <circle cx={cx} cy={cy} r={ring} fill="rgba(232,216,181,.06)" stroke="#B8860B" strokeWidth="3" />
        <circle cx={cx} cy={cy} r={ring - 18} fill="none" stroke="#D4AF37" strokeWidth="1" strokeDasharray="4 8" opacity=".55" />

        {FUTURE_KINGDOM_NEUTRAL_PAIRS.map(([a, b]) => {
          const ap = point(indexOf(a));
          const bp = point(indexOf(b));
          const active = focused === null || focused === a || focused === b;
          return (
            <line
              key={`${a}-${b}`}
              x1={ap.x}
              y1={ap.y}
              x2={bp.x}
              y2={bp.y}
              stroke="#D4AF37"
              strokeWidth={focused === a || focused === b ? 2.5 : 1.5}
              strokeDasharray="5 7"
              opacity={active ? .72 : .12}
            />
          );
        })}

        {FUTURE_KINGDOM_NORMAL_CHAMPIONS.map((champion, index) => {
          if (!focused) return null;
          if (focused === 'mighty-eagle') {
            const target = point(index);
            return (
              <line
                key={`eagle-${champion}`}
                x1={cx}
                y1={cy}
                x2={target.x}
                y2={target.y}
                stroke="#D4AF37"
                strokeWidth="3"
                markerEnd="url(#fk-eagle-arrow)"
                className="fk-arrow-pulse"
              />
            );
          }
          const selectedIndex = indexOf(focused);
          if (selectedIndex < 0) return null;
          const selectedPoint = point(selectedIndex);
          const targetPoint = point(index);
          const value = FUTURE_KINGDOM_MATCHUP_MATRIX[focused][champion];
          if (value === 0 && champion !== focused) return null;
          if (value === 1) {
            return (
              <line
                key={`win-${champion}`}
                x1={selectedPoint.x}
                y1={selectedPoint.y}
                x2={targetPoint.x}
                y2={targetPoint.y}
                stroke="#1E8A4C"
                strokeWidth="3"
                markerEnd="url(#fk-win-arrow)"
                className="fk-arrow-pulse"
              />
            );
          }
          if (value === -1) {
            return (
              <line
                key={`loss-${champion}`}
                x1={targetPoint.x}
                y1={targetPoint.y}
                x2={selectedPoint.x}
                y2={selectedPoint.y}
                stroke="#A12A2A"
                strokeWidth="3"
                markerEnd="url(#fk-loss-arrow)"
                className="fk-arrow-pulse"
              />
            );
          }
          return null;
        })}

        {FUTURE_KINGDOM_NORMAL_CHAMPIONS.map((champion, index) => {
          const p = point(index);
          const dimmed = focused !== null && focused !== champion;
          const active = focused === champion;
          return (
            <g
              key={champion}
              role="button"
              tabIndex={0}
              aria-label={`${CHAMPION_LABELS[champion]}: 4 wins, 4 losses, 1 neutral`}
              onMouseEnter={() => setFocused(champion)}
              onFocus={() => setFocused(champion)}
              onClick={() => setFocused(current => current === champion ? null : champion)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setFocused(current => current === champion ? null : champion);
                }
              }}
              className="cursor-pointer outline-none"
              opacity={dimmed ? .25 : 1}
            >
              <circle cx={p.x} cy={p.y} r={active ? 40 : 34} fill="#261C14" stroke={active ? '#FFF1A8' : '#B8860B'} strokeWidth={active ? 4 : 2} />
              <circle cx={p.x} cy={p.y} r={27} fill="#E8D8B5" stroke="#7A1C1C" strokeWidth="1.5" />
              <text x={p.x} y={p.y - 2} textAnchor="middle" fontFamily="Georgia, serif" fontSize="10" fontWeight="700" fill="#24180F">
                {CHAMPION_LABELS[champion].toUpperCase()}
              </text>
              <text x={p.x} y={p.y + 12} textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#7A1C1C">
                {index === 0 ? 'I' : '·'}
              </text>
            </g>
          );
        })}

        <g
          role="button"
          tabIndex={0}
          aria-label="Mighty Eagle: defeats every normal champion"
          onMouseEnter={() => setFocused('mighty-eagle')}
          onFocus={() => setFocused('mighty-eagle')}
          onClick={() => setFocused(current => current === 'mighty-eagle' ? null : 'mighty-eagle')}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') setFocused(current => current === 'mighty-eagle' ? null : 'mighty-eagle');
          }}
          className="cursor-pointer outline-none"
          opacity={focused !== null && focused !== 'mighty-eagle' ? .25 : 1}
        >
          <circle cx={cx} cy={cy} r="58" fill="#D4AF37" fillOpacity=".16" stroke="#FFF1A8" strokeWidth="4" />
          <circle cx={cx} cy={cy} r="46" fill="#261C14" stroke="#D4AF37" strokeWidth="3" />
          <path d="M-28,-10 L0,-38 L28,-10 L18,22 L0,38 L-18,22 Z" fill="#E8D8B5" stroke="#7A1C1C" strokeWidth="2" transform={`translate(${cx} ${cy}) scale(.55)`} />
          <text x={cx} y={cy + 5} textAnchor="middle" fontFamily="Georgia, serif" fontSize="11" fontWeight="700" fill="#FFF1A8">MIGHTY EAGLE</text>
        </g>
      </svg>
      <style>{`
        .fk-arrow-pulse { animation: fkArrow 1.4s ease-in-out infinite alternate; }
        @keyframes fkArrow { from { opacity: .55 } to { opacity: 1 } }
      `}</style>
    </div>
  );
};
