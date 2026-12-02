import React, { useEffect, useMemo, useState } from 'react';
import {
  FutureKingdomChampion,
  FutureKingdomCombo,
  FutureKingdomGameState,
  Player
} from '../../types/game';
import { FUTURE_KINGDOM_NORMAL_CHAMPIONS, FUTURE_KINGDOM_COMBO_SETS } from '../../data/futureKingdom';
import { FutureKingdomChampionArt, CHAMPION_NAMES } from './FutureKingdomChampionArt';
import { FutureKingdomArrowChart } from './FutureKingdomArrowChart';
import { soundService } from '../../services/sound';

interface Props {
  gameState: FutureKingdomGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const COMBO_NAMES: Record<FutureKingdomCombo, string> = {
  'peoples-revolt': "People's Revolt",
  'royal-treasury': 'Royal Treasury',
  'iron-siege': 'Iron Siege',
  'shadow-council': 'Shadow Council'
};

const COMBO_ORDER: FutureKingdomCombo[] = [
  'peoples-revolt',
  'royal-treasury',
  'iron-siege',
  'shadow-council'
];

export const FutureKingdomGame: React.FC<Props> = ({ gameState, myPlayerId, players, onAction }) => {
  const [selected, setSelected] = useState<FutureKingdomChampion[]>([]);
  const [primaryCombo, setPrimaryCombo] = useState<FutureKingdomCombo | null>(null);
  const [codexOpen, setCodexOpen] = useState(false);
  const [ironTargets, setIronTargets] = useState<FutureKingdomChampion[]>([]);

  const me = gameState.players.find(player => player.id === myPlayerId);
  const requiredHandSize = me?.eagleAscended ? 1 : me?.handSizeLimit || 5;

  useEffect(() => {
    if (gameState.phase !== 'drafting') return;
    setSelected(prev => prev.filter(champion => gameState.mySelected.includes(champion)));
  }, [gameState.phase, gameState.roundNumber]);

  useEffect(() => {
    setIronTargets([]);
  }, [gameState.phase, gameState.ironSiegePromptPlayerId]);

  const available = useMemo(() => {
    if (me?.eagleAscended) return ['mighty-eagle'] as FutureKingdomChampion[];
    const banned = new Set(me?.bans || []);
    return FUTURE_KINGDOM_NORMAL_CHAMPIONS.filter(champion => !banned.has(champion));
  }, [me?.bans, me?.eagleAscended]);

  const detectedCombos = useMemo(() => COMBO_ORDER.filter(combo =>
    FUTURE_KINGDOM_COMBO_SETS[combo].every(champion => selected.includes(champion))
  ), [selected]);

  const toggleChampion = (champion: FutureKingdomChampion) => {
    if (gameState.phase !== 'drafting' || me?.locked || me?.eliminated) return;
    soundService.playFutureKingdomSelect();
    setSelected(current => {
      if (current.includes(champion)) return current.filter(item => item !== champion);
      if (current.length >= requiredHandSize) return current;
      return [...current, champion];
    });
  };

  const seal = () => {
    if (selected.length !== requiredHandSize) return;
    soundService.playFutureKingdomSeal();
    onAction('SEAL_DECREE', { champions: selected, primaryCombo });
  };

  const remainingSeconds = Math.max(0, Math.ceil((gameState.phaseEndsAt - Date.now()) / 1000));
  const tableStyle = 'fk-royal-oak';

  return (
    <div className={`fk-war-table ${tableStyle} min-h-[calc(100dvh-4rem)] p-3 md:p-5 text-[#24180F]`}>
      <div className="max-w-[1500px] mx-auto space-y-3">
        <header className="flex items-center justify-between gap-3 border-b-2 border-[#B8860B] pb-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.35em] text-[#7A1C1C] font-bold">Future Kingdom</div>
            <h1 className="text-xl md:text-3xl font-serif font-black text-[#2A1A10]">The Illuminated Realm</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-2 rounded border-2 border-[#B8860B] bg-[#E8D8B5] text-center min-w-[92px]">
              <div className="text-[9px] uppercase tracking-widest">Round</div>
              <div className="font-mono font-bold text-lg">{gameState.roundNumber}</div>
            </div>
            {gameState.phase === 'drafting' && (
              <div className="px-3 py-2 rounded border-2 border-[#7A1C1C] bg-[#F2E7CC] text-center min-w-[92px]">
                <div className="text-[9px] uppercase tracking-widest">Seal in</div>
                <div className="font-mono font-bold text-lg">{remainingSeconds}s</div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCodexOpen(true)}
              className="px-3 py-2 rounded border-2 border-[#1B365D] bg-[#E8D8B5] text-xs font-bold hover:bg-[#D4AF37]"
            >
              Royal Codex
            </button>
          </div>
        </header>

        <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2">
          {gameState.players.map(player => {
            const rosterPlayer = players.find(item => item.id === player.id);
            const isMe = player.id === myPlayerId;
            return (
              <div key={player.id} className={`rounded-lg border-2 p-2 bg-[#E8D8B5]/95 ${
                player.eliminated ? 'opacity-45 border-[#4A4037] grayscale' :
                isMe ? 'border-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,.7)]' : 'border-[#1E1510]'
              }`}>
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate font-bold text-xs">{rosterPlayer?.name || player.name}</span>
                  <span className="font-mono text-xs">G {player.netGlory >= 0 ? '+' : ''}{player.netGlory}</span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span aria-label={`${player.hearts} hearts`} className="text-sm tracking-tight text-[#7A1C1C]">
                    {'♥'.repeat(player.hearts)}<span className="text-[#A39378]">{'♡'.repeat(Math.max(0, player.maxHearts - player.hearts))}</span>
                  </span>
                  {player.eagleAscended && <span className="text-[9px] font-bold text-[#1B365D]">EAGLE</span>}
                  {gameState.phase === 'drafting' && player.locked && <span className="text-[9px] font-bold text-[#1E4D2B]">SEALED</span>}
                </div>
              </div>
            );
          })}
        </section>

        {gameState.ironSiegeTargetPhase && gameState.ironSiegePromptPlayerId === myPlayerId && (
          <section className="rounded-xl border-2 border-[#7A1C1C] bg-[#E8D8B5] p-3">
            <h2 className="font-serif font-bold">Iron Siege — select 2 Champions to ban</h2>
            <div className="flex flex-wrap gap-2 mt-2">
              {gameState.ironSiegeEligibleTargets.map(champion => (
                <button
                  type="button"
                  key={champion}
                  onClick={() => setIronTargets(current =>
                    current.includes(champion) ? current.filter(item => item !== champion)
                      : current.length < 2 ? [...current, champion] : current
                  )}
                  className={`rounded border-2 px-3 py-2 text-xs font-bold ${ironTargets.includes(champion) ? 'border-[#7A1C1C] bg-[#7A1C1C] text-[#FFF7D6]' : 'border-[#B8860B] bg-[#F2E7CC]'}`}
                >
                  {CHAMPION_NAMES[champion]}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={ironTargets.length !== 2}
              onClick={() => onAction('SELECT_IRON_SIEGE_TARGETS', { targets: ironTargets })}
              className="mt-3 px-4 py-2 rounded border-2 border-[#24180F] bg-[#D4AF37] font-bold disabled:opacity-40"
            >
              Apply Bans
            </button>
          </section>
        )}

        {gameState.phase === 'drafting' ? (
          <section className="grid lg:grid-cols-[1fr_280px] gap-3">
            <div className="rounded-xl border-2 border-[#B8860B] bg-[#1E1510]/95 p-3">
              <div className="flex items-center justify-between text-[#E8D8B5] mb-2">
                <div>
                  <h2 className="font-serif text-lg font-bold">Royal Drafting Chamber</h2>
                  <p className="text-[11px]">{me?.locked ? 'Your decree is sealed.' : `Select ${requiredHandSize} Champions`}</p>
                </div>
                {(me?.bans?.length || 0) > 0 && (
                  <div className="text-[10px] text-[#F0C98A] max-w-[240px] text-right">
                    Banned: {(me?.bans || []).map(champion => CHAMPION_NAMES[champion]).join(', ')}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {available.map(champion => {
                  const isSelected = selected.includes(champion);
                  return (
                    <button
                      type="button"
                      key={champion}
                      onClick={() => toggleChampion(champion)}
                      disabled={me?.locked || me?.eliminated}
                      className={`rounded-lg border-2 p-1 transition ${isSelected ? 'border-[#D4AF37] bg-[#FFF1A8]/20 -translate-y-1' : 'border-[#5B4A35] bg-[#E8D8B5]'} disabled:opacity-50`}
                      aria-pressed={isSelected}
                    >
                      <FutureKingdomChampionArt champion={champion} size={84} className="mx-auto max-w-full" />
                    </button>
                  );
                })}
              </div>
            </div>
            <aside className="rounded-xl border-2 border-[#B8860B] bg-[#E8D8B5] p-3">
              <h3 className="font-serif font-bold border-b border-[#B8860B] pb-2">Selected Decree</h3>
              <div className="grid grid-cols-5 lg:grid-cols-1 gap-1 mt-2">
                {selected.map(champion => (
                  <div key={champion} className="rounded border border-[#7A1C1C] px-2 py-1 text-[10px] text-center lg:text-left font-bold">
                    {CHAMPION_NAMES[champion]}
                  </div>
                ))}
              </div>
              {detectedCombos.length > 0 && (
                <div className="mt-3">
                  <div className="text-[10px] uppercase tracking-widest font-bold">Royal Combo</div>
                  {detectedCombos.map(combo => (
                    <button
                      type="button"
                      key={combo}
                      onClick={() => setPrimaryCombo(current => current === combo ? null : combo)}
                      className={`mt-1 w-full rounded border-2 px-2 py-1 text-[10px] font-bold ${primaryCombo === combo ? 'border-[#D4AF37] bg-[#FFF1A8]' : 'border-[#7A1C1C] bg-[#F2E7CC]'}`}
                    >
                      {COMBO_NAMES[combo]}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={seal}
                disabled={selected.length !== requiredHandSize || me?.locked}
                className="mt-4 w-full rounded border-2 border-[#24180F] bg-[#7A1C1C] px-3 py-3 text-[#FFF1A8] font-bold disabled:opacity-40"
              >
                Seal Decree
              </button>
            </aside>
          </section>
        ) : (
          <section className="rounded-xl border-2 border-[#B8860B] bg-[#E8D8B5]/95 p-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold">
                {gameState.phase === 'reveal' ? 'Hands Revealed' :
                  gameState.phase === 'match-over' ? `Winner: ${gameState.winnerName || 'Kingdom Champion'}` :
                    gameState.phase === 'sudden-death' ? 'Sudden Death!' : 'Combat Resolution'}
              </h2>
              <span className="text-xs font-mono">{gameState.phase.replace('-', ' ').toUpperCase()}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2 mt-3">
              {gameState.players.filter(player => !player.eliminated).map(player => (
                <div key={player.id} className="rounded border border-[#B8860B] bg-[#F2E7CC] p-2">
                  <div className="text-xs font-bold">{player.name}</div>
                  <div className="text-[10px] font-mono mb-1">Net Glory {player.netGlory >= 0 ? '+' : ''}{player.netGlory}</div>
                  <div className="grid grid-cols-5 gap-0.5">
                    {player.hand.map((champion, index) => (
                      <div key={`${champion}-${index}`} title={CHAMPION_NAMES[champion]} className="overflow-hidden rounded">
                        <FutureKingdomChampionArt champion={champion} size={34} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {gameState.events.length > 0 && (
              <div className="mt-3 grid md:grid-cols-2 gap-1 max-h-28 overflow-auto">
                {gameState.events.slice(-12).reverse().map(event => (
                  <div key={event.id} className="text-[11px] border-l-2 border-[#B8860B] pl-2">{event.message}</div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="rounded-xl border-2 border-[#B8860B] bg-[#E8D8B5]/95 p-2">
          <FutureKingdomArrowChart compact />
        </section>
      </div>

      {codexOpen && (
        <div className="fixed inset-0 z-[80] bg-black/75 p-3 md:p-6 flex items-center justify-center" role="dialog" aria-modal="true" aria-label="Royal Codex">
          <div className="w-full max-w-5xl max-h-[92dvh] overflow-auto rounded-xl border-4 border-[#D4AF37] bg-[#E8D8B5] p-4 text-[#24180F]">
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#B8860B] pb-3">
              <div>
                <div className="text-[10px] uppercase tracking-[0.35em] text-[#7A1C1C]">Royal Codex</div>
                <h2 className="font-serif text-2xl font-bold">Champion Matchups & Realm Law</h2>
              </div>
              <button type="button" onClick={() => setCodexOpen(false)} className="border-2 border-[#7A1C1C] rounded px-3 py-1 font-bold">Close</button>
            </div>
            <div className="grid lg:grid-cols-[1fr_460px] gap-4 mt-4">
              <div className="space-y-3 text-sm leading-relaxed">
                <section><h3 className="font-serif font-bold text-lg">Objective</h3><p>Be the final ruler alive. You begin with 3 Hearts, can heal to 5, and lose Hearts when tied for lowest Net Glory.</p></section>
                <section><h3 className="font-serif font-bold text-lg">Drafting & Combat</h3><p>Select 5 Champions in 20 seconds and seal the decree. Reveal hands simultaneously. Every Champion fights every rival Champion; Win +1, Loss -1, Neutral 0.</p></section>
                <section><h3 className="font-serif font-bold text-lg">Royal Combos</h3>
                  <ul className="list-disc pl-5">
                    <li><strong>People's Revolt:</strong> Blocks Treasury theft and bans King/Minister.</li>
                    <li><strong>Royal Treasury:</strong> Steals 1 Heart from the lowest eligible rival.</li>
                    <li><strong>Iron Siege:</strong> Ban 2 Champions for every rival's next draft.</li>
                    <li><strong>Shadow Council:</strong> Reduce the leading rival's next hand to 4.</li>
                  </ul>
                </section>
                <section><h3 className="font-serif font-bold text-lg">Mighty Eagle</h3><p>Survive 3 consecutive rounds with zero damage, positive Net Glory, and a combo to ascend. Eagle ignores bans, uses 1 card, and defeats normal Champions.</p></section>
                <section><h3 className="font-serif font-bold text-lg">Sudden Death</h3><p>If a round would eliminate every ruler, all surviving rulers remain at 1 Heart, bans are cleared, and an immediate tiebreaker begins.</p></section>
              </div>
              <div>
                <FutureKingdomArrowChart />
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .fk-war-table { background-color: #1E1510; background-image: linear-gradient(90deg, rgba(184,134,11,.08) 1px, transparent 1px), linear-gradient(rgba(184,134,11,.06) 1px, transparent 1px); background-size: 28px 28px; }
        .fk-war-table h1, .fk-war-table h2, .fk-war-table h3 { font-family: Georgia, 'Times New Roman', serif; }
        @media (max-width: 640px) { .fk-war-table { padding-bottom: 5rem; } }
      `}</style>
    </div>
  );
};
