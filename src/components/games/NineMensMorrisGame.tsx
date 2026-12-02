import React, { useState } from 'react';
import { NineMensMorrisGameState, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';

interface NineMensMorrisGameProps {
  gameState: NineMensMorrisGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

// 24 point coordinates on a 100x100 SVG coordinate system
const POINT_COORDS: Record<number, [number, number]> = {
  // Outer ring (0-7)
  0: [10, 10], 1: [50, 10], 2: [90, 10],
  3: [90, 50], 4: [90, 90], 5: [50, 90], 6: [10, 90], 7: [10, 50],
  // Middle ring (8-15)
  8: [24, 24], 9: [50, 24], 10: [76, 24],
  11: [76, 50], 12: [76, 76], 13: [50, 76], 14: [24, 76], 15: [24, 50],
  // Inner ring (16-23)
  16: [38, 38], 17: [50, 38], 18: [62, 38],
  19: [62, 50], 20: [62, 62], 21: [50, 62], 22: [38, 62], 23: [38, 50]
};

export const NineMensMorrisGame: React.FC<NineMensMorrisGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const [selectedPointId, setSelectedPointId] = useState<number | null>(null);

  const isMyTurn = gameState.currentTurn === myPlayerId;
  const currentTurnPlayer = players.find(p => p.id === gameState.currentTurn);

  const handlePointClick = (pointId: number) => {
    if (!isMyTurn || gameState.winner) return;

    // Mill removal phase
    if (gameState.mustRemoveOpponentPiece) {
      soundService.playCapture();
      onAction('REMOVE', { pointId });
      return;
    }

    // Placing phase
    const myUnplaced = gameState.unplacedPieces[myPlayerId] || 0;
    if (myUnplaced > 0) {
      soundService.playMove();
      onAction('PLACE', { pointId });
      return;
    }

    // Moving phase
    if (selectedPointId === null) {
      const pt = gameState.points[pointId];
      if (pt && pt.ownerId === myPlayerId) {
        soundService.playClick();
        setSelectedPointId(pointId);
      }
    } else {
      if (selectedPointId === pointId) {
        setSelectedPointId(null);
        return;
      }
      soundService.playMove();
      onAction('MOVE', { fromId: selectedPointId, toId: pointId });
      setSelectedPointId(null);
    }
  };

  const getPlayerPieceColor = (pid: string | null) => {
    if (!pid) return '#71717A';
    const idx = players.findIndex(p => p.id === pid);
    return idx === 0 ? '#EF4444' : '#3B82F6';
  };

  return (
    <div className="flex flex-col items-center justify-center gap-5 max-w-xl mx-auto p-2 sm:p-4 animate-fadeIn">
      
      {/* Turn & Phase Header */}
      <div className="w-full flex items-center justify-between p-3 rounded-lg retro-box bg-[var(--surface)]">
        <div className="flex items-center gap-2.5">
          {currentTurnPlayer && (
            <AnimalAvatarBadge avatar={currentTurnPlayer.avatar} size={36} />
          )}
          <div>
            <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)]">
              {gameState.mustRemoveOpponentPiece
                ? '⭐ MILL FORMED! REMOVE ENEMY PIECE'
                : `Phase: ${gameState.phase.toUpperCase()}`}
            </div>
            <div className="font-bold text-sm text-[var(--text-primary)]">
              {isMyTurn ? 'Your Turn' : `${currentTurnPlayer?.name || 'Player'}'s Turn`}
            </div>
          </div>
        </div>

        {/* Piece Counters */}
        <div className="flex items-center gap-3">
          {players.map((p, idx) => (
            <div key={p.id} className="text-xs font-mono text-right">
              <div className="font-bold flex items-center gap-1 justify-end">
                <span
                  className="w-3 h-3 rounded-full border border-black inline-block"
                  style={{ backgroundColor: idx === 0 ? '#EF4444' : '#3B82F6' }}
                />
                <span>{p.name.slice(0, 7)}</span>
              </div>
              <div className="text-[10px] text-[var(--text-secondary)]">
                Unplaced: {gameState.unplacedPieces[p.id] || 0} | On Board: {gameState.piecesOnBoard[p.id] || 0}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 24-Point Concentric Square Board SVG */}
      <div className="relative w-full max-w-[460px] aspect-square rounded-2xl bg-[#EAE3D6] dark:bg-[#1E1B18] border-4 border-[var(--border)] shadow-[4px_4px_0px_var(--shadow-color)] p-4 select-none">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Outer Square Lines */}
          <rect x="10" y="10" width="80" height="80" fill="none" stroke="var(--border)" strokeWidth="2.5" />
          {/* Middle Square Lines */}
          <rect x="24" y="24" width="52" height="52" fill="none" stroke="var(--border)" strokeWidth="2.5" />
          {/* Inner Square Lines */}
          <rect x="38" y="38" width="24" height="24" fill="none" stroke="var(--border)" strokeWidth="2.5" />

          {/* Cross lines connecting midpoints */}
          <line x1="50" y1="10" x2="50" y2="38" stroke="var(--border)" strokeWidth="2.5" />
          <line x1="90" y1="50" x2="62" y2="50" stroke="var(--border)" strokeWidth="2.5" />
          <line x1="50" y1="90" x2="50" y2="62" stroke="var(--border)" strokeWidth="2.5" />
          <line x1="10" y1="50" x2="38" y2="50" stroke="var(--border)" strokeWidth="2.5" />

          {/* 24 Intersection Points */}
          {gameState.points.map(pt => {
            const [cx, cy] = POINT_COORDS[pt.id];
            const isSelected = selectedPointId === pt.id;
            const isMillPoint = gameState.lastMillFormed && (
              [[0,1,2],[8,9,10],[16,17,18],[1,9,17],[3,11,19],[5,13,21],[7,15,23]]
                .some(mill => mill.includes(pt.id) && mill.every(id => gameState.points[id].ownerId === pt.ownerId))
            );
            const pieceColor = getPlayerPieceColor(pt.ownerId);
            const isMyPiece = pt.ownerId === myPlayerId;
            const isOpponentPiece = pt.ownerId && pt.ownerId !== myPlayerId;

            return (
              <g
                key={pt.id}
                onClick={() => handlePointClick(pt.id)}
                className="cursor-pointer transition-transform hover:scale-125"
              >
                {/* Intersection target point */}
                <circle
                  cx={cx}
                  cy={cy}
                  r="4"
                  fill="var(--surface)"
                  stroke="var(--border)"
                  strokeWidth="1.5"
                />

                {/* Placed piece */}
                {pt.ownerId !== null && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="5.5"
                    fill={pieceColor}
                    stroke="#000000"
                    strokeWidth="1.5"
                    className={`${isSelected ? 'stroke-yellow-400 stroke-2 animate-bounce' : ''} ${
                      gameState.mustRemoveOpponentPiece && isOpponentPiece ? 'stroke-rose-500 stroke-2 animate-pulse' : ''
                    } ${isMillPoint ? 'stroke-amber-300 stroke-[3] animate-pulse' : ''}`}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Guide text */}
      <div className="text-center text-xs font-mono text-[var(--text-secondary)]">
        {gameState.mustRemoveOpponentPiece ? (
          <span className="text-rose-500 font-bold animate-pulse">
            ★ Mill formed! Click an opponent piece to capture and remove it!
          </span>
        ) : (gameState.unplacedPieces[myPlayerId] || 0) > 0 ? (
          <span>Placing Phase: Click any empty intersection point to place a piece.</span>
        ) : (
          <span>Moving Phase: Click your piece, then click an adjacent empty intersection point.</span>
        )}
      </div>

    </div>
  );
};
