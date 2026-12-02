import React from 'react';
import { Dices } from 'lucide-react';
import { LudoGameState, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';

interface LudoGameProps {
  gameState: LudoGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const COLOR_HEX: Record<string, string> = {
  red: '#EF4444',
  green: '#10B981',
  yellow: '#F59E0B',
  blue: '#3B82F6'
};
const LUDO_START: Record<string, number> = { red: 0, green: 13, yellow: 26, blue: 39 };
const LUDO_TRACK: Array<{ x: number; y: number }> = [
  ...Array.from({ length: 14 }, (_, x) => ({ x, y: 0 })),
  ...Array.from({ length: 13 }, (_, index) => ({ x: 13, y: index + 1 })),
  ...Array.from({ length: 13 }, (_, index) => ({ x: 12 - index, y: 13 })),
  ...Array.from({ length: 12 }, (_, index) => ({ x: 0, y: 12 - index }))
];

export const LudoGame: React.FC<LudoGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const isMyTurn = gameState.currentTurnPlayerId === myPlayerId;
  const currentTurnPlayer = players.find(p => p.id === gameState.currentTurnPlayerId);
  const myColor = gameState.playerColors[myPlayerId] || 'red';

  const handleRoll = () => {
    if (!isMyTurn || gameState.hasRolled || gameState.winner) return;
    soundService.playClick();
    onAction('ROLL');
  };

  const handleTokenClick = (tokenId: number) => {
    if (!isMyTurn || !gameState.hasRolled || gameState.winner) return;
    if (!gameState.eligibleTokens.includes(tokenId)) return;

    soundService.playMove();
    onAction('MOVE_TOKEN', { tokenId });
  };

  return (
    <div className="flex flex-col items-center justify-center gap-5 max-w-4xl mx-auto p-2 sm:p-4 animate-fadeIn">
      
      {/* Top Header & Turn Indicator */}
      <div className="w-full flex items-center justify-between p-3 rounded-lg retro-box bg-[var(--surface)]">
        <div className="flex items-center gap-2.5">
          {currentTurnPlayer && (
            <AnimalAvatarBadge avatar={currentTurnPlayer.avatar} size={36} />
          )}
          <div>
            <div className="text-[10px] font-mono uppercase text-[var(--text-secondary)]">Current Turn</div>
            <div className="font-bold text-sm text-[var(--text-primary)] flex items-center gap-1.5">
              <span>{isMyTurn ? 'Your Turn' : `${currentTurnPlayer?.name || 'Player'}'s Turn`}</span>
              <span
                className="w-3 h-3 rounded-full border border-black inline-block"
                style={{ backgroundColor: COLOR_HEX[gameState.currentTurnColor] }}
              />
            </div>
          </div>
        </div>

        {/* Dice & Roll Action */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-[var(--bg-secondary)] px-3 py-1.5 rounded-xl border-2 border-[var(--border)]">
            <span className="text-xs font-mono font-bold text-[var(--text-secondary)]">
              Dice:
            </span>
            <div className="w-10 h-10 rounded-lg bg-white text-zinc-950 font-arcade text-xl font-bold flex items-center justify-center border-2 border-black shadow-[2px_2px_0px_rgba(0,0,0,0.5)]">
              {gameState.currentDiceRoll !== null ? gameState.currentDiceRoll : '?'}
            </div>
          </div>

          <button
            type="button"
            onClick={handleRoll}
            disabled={!isMyTurn || gameState.hasRolled}
            className="retro-btn-primary text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 disabled:opacity-40"
          >
            <Dices className="w-4 h-4" />
            <span>{gameState.hasRolled ? 'Rolled!' : 'Roll Die!'}</span>
          </button>
        </div>
      </div>

      {/* 4 Player Token Status Strips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
        {players.map(p => {
          const color = gameState.playerColors[p.id] || 'red';
          const pTokens = gameState.tokens[p.id] || [];
          const isTurn = gameState.currentTurnPlayerId === p.id;
          const finishedCount = pTokens.filter(t => t.isFinished).length;

          return (
            <div
              key={p.id}
              className={`p-2.5 rounded-xl border-2 transition-all ${
                isTurn
                  ? 'bg-[var(--surface-card)] border-[var(--accent-primary)] shadow-[3px_3px_0px_var(--shadow-color)]'
                  : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black shrink-0"
                  style={{ backgroundColor: COLOR_HEX[color] }}
                />
                <span className="font-bold text-xs truncate">{p.name}</span>
              </div>

              {/* Tokens row */}
              <div className="flex items-center justify-between gap-1">
                {pTokens.map(token => {
                  const isEligible = isMyTurn && p.id === myPlayerId && gameState.eligibleTokens.includes(token.id);

                  return (
                    <button
                      key={token.id}
                      type="button"
                      onClick={() => p.id === myPlayerId && handleTokenClick(token.id)}
                      disabled={!isEligible}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center font-mono text-[10px] font-bold text-white transition-transform ${
                        token.isFinished
                          ? 'bg-amber-400 border-amber-600'
                          : isEligible
                          ? 'ring-3 ring-amber-400 animate-bounce cursor-pointer'
                          : 'opacity-90'
                      }`}
                      style={{
                        backgroundColor: token.isFinished ? '#FFD600' : COLOR_HEX[color],
                        borderColor: '#000000'
                      }}
                      title={`Token #${token.id + 1} (${token.position === -1 ? 'In Base' : token.isFinished ? 'Home!' : `Square ${token.position}`})`}
                    >
                      {token.isFinished ? '★' : token.position === -1 ? 'B' : token.position}
                    </button>
                  );
                })}
              </div>

              <div className="text-[10px] font-mono text-[var(--text-secondary)] mt-1.5 text-right">
                Home: {finishedCount} / 4
              </div>
            </div>
          );
        })}
      </div>

      <div className="w-full max-w-[560px] space-y-2">
        <div className="relative grid aspect-square grid-cols-[repeat(14,minmax(0,1fr))] grid-rows-[repeat(14,minmax(0,1fr))] gap-0.5 rounded-2xl border-[5px] border-[#59462a] bg-[#ede1c8] p-2 shadow-[5px_6px_0px_rgba(40,28,15,0.5)]">
          {LUDO_TRACK.map((space, position) => {
            const tokens = players.flatMap(player => {
              const color = gameState.playerColors[player.id] || 'red';
              return (gameState.tokens[player.id] || [])
                .filter(token => !token.isFinished && token.position >= 0 && token.position <= 51)
                .filter(token => (token.position + LUDO_START[color]) % 52 === position)
                .map(token => ({ token, color, player }));
            });
            const startColor = Object.entries(LUDO_START).find(([, start]) => start === position)?.[0];
            return (
              <div
                key={position}
                data-ludo-space
                data-ludo-safe={[0, 8, 13, 21, 26, 34, 39, 47].includes(position)}
                data-ludo-start={startColor || undefined}
                style={{ gridColumn: space.x + 1, gridRow: space.y + 1 }}
                className="relative flex items-center justify-center rounded border border-[#8c765b] text-[8px] font-bold"
              >
                {tokens.length ? tokens.map(({ token, color, player }) => (
                  <button
                    key={`${player.id}-${token.id}`}
                    type="button"
                    data-ludo-token={color}
                    onClick={() => player.id === myPlayerId && handleTokenClick(token.id)}
                    disabled={!isMyTurn || player.id !== myPlayerId || !gameState.eligibleTokens.includes(token.id)}
                    className="absolute z-10 flex h-[82%] w-[82%] items-center justify-center rounded-full border-2 border-white text-[8px] font-black text-white shadow-md disabled:cursor-default"
                    style={{ background: COLOR_HEX[color], transform: `translate(${tokens.length > 1 ? ((token.id % 2) * 5 - 2) : 0}px, ${tokens.length > 1 ? (Math.floor(token.id / 2) * 5 - 2) : 0}px)` }}
                    title={`${player.name}: token ${token.id + 1}`}
                  >
                    {token.id + 1}
                  </button>
                )) : ([0, 8, 13, 21, 26, 34, 39, 47].includes(position) ? '★' : '')}
              </div>
            );
          })}
          <div className="pointer-events-none absolute inset-[34%] z-20 flex items-center justify-center rounded-xl border-4 border-double border-amber-900 bg-[conic-gradient(#ef4444_0_25%,#10b981_0_50%,#eab308_0_75%,#3b82f6_0)] text-xs font-black uppercase tracking-widest text-white shadow-inner">
            HOME
          </div>
        </div>
        <p className="text-center text-xs font-mono text-[var(--text-secondary)]">
          Roll a <strong>6</strong> to emerge from Base. Star squares are safe zones; capture rivals by landing on their tokens.
        </p>
      </div>

    </div>
  );
};
