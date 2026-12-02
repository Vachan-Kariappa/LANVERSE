import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Crown, Shield, Sparkles, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { FlipSevenCard, FlipSevenGameEvent, FlipSevenGameState, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';
import {
  FlipSevenBackStyle,
  FlipSevenCardView,
  FlipSevenFaceEffect
} from './FlipSevenCard';

type TableTheme = 'midnight-casino' | 'cosmic-lounge' | 'retro-arcade';
type FlipAnimation = 'full' | 'reduced' | 'off';

interface FlipSevenGameProps {
  gameState: FlipSevenGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const STORAGE_KEYS = {
  back: 'lanverse_flipseven_card_back',
  table: 'lanverse_flipseven_table',
  face: 'lanverse_flipseven_face_effect',
  animation: 'lanverse_flipseven_animation',
  sound: 'lanverse_flipseven_sound'
};

const PLAYER_COLORS = ['#22D3EE', '#FB4FD2', '#F6B942', '#9B7BFF', '#43E6B9', '#FF784F', '#72A7FF', '#F472B6'];
const BACK_STYLES: FlipSevenBackStyle[] = ['synthwave-grid', 'casino-gold', 'pixel-arcade'];
const FACE_EFFECTS: FlipSevenFaceEffect[] = ['neon-glow', 'holographic-shine', 'classic-print'];
const TABLE_THEMES: TableTheme[] = ['midnight-casino', 'cosmic-lounge', 'retro-arcade'];
const ANIMATIONS: FlipAnimation[] = ['full', 'reduced', 'off'];

function readSetting<T extends string>(key: string, fallback: T, allowed: T[]): T {
  try {
    const saved = localStorage.getItem(key) as T | null;
    return saved && allowed.includes(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

function cardLabel(card: FlipSevenCard): string {
  if (card.kind === 'number') return `${card.value}`;
  if (card.kind === 'modifier') return card.modifier === 'multiplier2' ? '×2' : `+${card.modifier.slice(4)}`;
  return card.action === 'freeze' ? 'Freeze' : card.action === 'flipThree' ? 'Flip Three' : 'Second Chance';
}

function scoreBreakdown(cards: FlipSevenCard[], completedFlipSeven: boolean) {
  const values = [...new Set(cards.filter((card) => card.kind === 'number').map(card => (
    card.kind === 'number' ? card.value : 0
  )))];
  const numberTotal = values.reduce((total, value) => total + value, 0);
  const flat = cards.reduce((total, card) => {
    if (card.kind !== 'modifier') return total;
    const value = Number(card.modifier.slice(4));
    return total + (Number.isFinite(value) ? value : 0);
  }, 0);
  const hasMultiplier = cards.some(card => card.kind === 'modifier' && card.modifier === 'multiplier2');
  const flipSevenBonus = completedFlipSeven ? 15 : 0;
  return {
    values,
    numberTotal,
    flat,
    hasMultiplier,
    flipSevenBonus,
    total: (numberTotal * (hasMultiplier ? 2 : 1)) + flat + flipSevenBonus
  };
}

function eventSound(event: FlipSevenGameEvent): (() => void) | null {
  switch (event.type) {
    case 'card-drawn': return () => soundService.playFlipSevenDraw();
    case 'modifier': return () => soundService.playFlipSevenModifier();
    case 'duplicate-saved':
    case 'second-chance-held':
    case 'second-chance-gifted': return () => soundService.playFlipSevenSecondChance();
    case 'freeze': return () => soundService.playFlipSevenFreeze();
    case 'flip-three': return () => soundService.playFlipSevenFlipThree();
    case 'bust': return () => soundService.playFlipSevenBust();
    case 'stay': return () => soundService.playFlipSevenStay();
    case 'flip-seven': return () => soundService.playFlipSevenSeven();
    case 'match-won': return () => soundService.playFlipSevenVictory();
    default: return null;
  }
}

const STATUS_LABELS: Record<FlipSevenGameState['players'][number]['status'], string> = {
  active: 'ACTIVE',
  stayed: 'STAYED',
  busted: 'BUSTED',
  frozen: 'FROZEN'
};

export const FlipSevenGame: React.FC<FlipSevenGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const [backStyle, setBackStyle] = useState<FlipSevenBackStyle>(() =>
    readSetting(STORAGE_KEYS.back, 'synthwave-grid', BACK_STYLES)
  );
  const [tableTheme, setTableTheme] = useState<TableTheme>(() =>
    readSetting(STORAGE_KEYS.table, 'midnight-casino', TABLE_THEMES)
  );
  const [faceEffect, setFaceEffect] = useState<FlipSevenFaceEffect>(() =>
    readSetting(STORAGE_KEYS.face, 'neon-glow', FACE_EFFECTS)
  );
  const [animation, setAnimation] = useState<FlipAnimation>(() =>
    readSetting(STORAGE_KEYS.animation, 'full', ANIMATIONS)
  );
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.sound) !== 'off';
    } catch {
      return true;
    }
  });
  const [revealedCards, setRevealedCards] = useState<Set<string>>(() => new Set(
    gameState.players.flatMap(player => player.cards.map(card => card.id))
  ));
  const [queuedAnimation, setQueuedAnimation] = useState(false);
  const [activityMessage, setActivityMessage] = useState('');
  const lastEventId = useRef(gameState.events.at(-1)?.id || 0);
  const eventQueue = useRef<FlipSevenGameEvent[]>([]);
  const queueRunning = useRef(false);
  const animationTimer = useRef<number | null>(null);
  const queueStep = useRef<() => void>(() => {});

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.back, backStyle); } catch { /* Local preference is optional. */ }
  }, [backStyle]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.table, tableTheme); } catch { /* Local preference is optional. */ }
  }, [tableTheme]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.face, faceEffect); } catch { /* Local preference is optional. */ }
  }, [faceEffect]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.animation, animation); } catch { /* Local preference is optional. */ }
  }, [animation]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.sound, soundEnabled ? 'on' : 'off'); } catch { /* Local preference is optional. */ }
  }, [soundEnabled]);

  const currentPlayerId = gameState.currentTurnPlayerId;
  const isMyTurn = currentPlayerId === myPlayerId;
  const myPlayer = gameState.players.find(player => player.id === myPlayerId);
  const canPlay = gameState.phase === 'playing' && isMyTurn && myPlayer?.status === 'active' && !queuedAnimation;
  const pendingChoice = gameState.pendingChoice;
  const canChooseTarget = gameState.phase === 'targeting' && pendingChoice?.promptPlayerId === myPlayerId && !queuedAnimation;
  const cardIdsInState = useMemo(() => new Set(gameState.players.flatMap(player => player.cards.map(card => card.id))), [gameState.players]);

  const processQueuedEvent = () => {
    if (queueRunning.current) return;
    queueRunning.current = true;
    setQueuedAnimation(true);
    queueStep.current();
  };

  queueStep.current = () => {
    const event = eventQueue.current.shift();
    if (!event) {
      queueRunning.current = false;
      animationTimer.current = null;
      setQueuedAnimation(false);
      return;
    }

    setActivityMessage(event.message);
    if (soundEnabled && soundService.getEnabled()) eventSound(event)?.();
    const card = event.type === 'card-drawn' ? event.card : undefined;
    const duration = animation === 'full' ? 260 : animation === 'reduced' ? 110 : 0;
    const revealCard = card && card.kind !== 'action' && cardIdsInState.has(card.id);
    animationTimer.current = window.setTimeout(() => {
      if (revealCard) {
        setRevealedCards(previous => new Set(previous).add(card.id));
      }
      queueRunning.current = false;
      processQueuedEvent();
    }, duration);
  };

  useLayoutEffect(() => {
    setRevealedCards(previous => new Set([...previous].filter(id => cardIdsInState.has(id))));
    const freshEvents = gameState.events.filter(event => event.id > lastEventId.current);
    if (freshEvents.length > 0) {
      lastEventId.current = freshEvents[freshEvents.length - 1].id;
      eventQueue.current.push(...freshEvents);
      if (!queueRunning.current) processQueuedEvent();
    }
  }, [gameState.events, cardIdsInState]);

  useEffect(() => () => {
    if (animationTimer.current !== null) window.clearTimeout(animationTimer.current);
    eventQueue.current = [];
    queueRunning.current = false;
  }, []);

  const ownBreakdown = myPlayer ? scoreBreakdown(myPlayer.cards, myPlayer.completedFlipSeven) : null;
  const myRoundScore = myPlayer?.status === 'busted' ? 0 : ownBreakdown?.total || 0;
  const winner = gameState.players.find(player => player.id === gameState.winner);
  const roomPlayers = gameState.players;

  return (
    <div className={`flip-seven-screen flip-seven-table-${tableTheme} flip-seven-animation-${animation}`}>
      <header className="flip-seven-header">
        <div className="flex items-center gap-3">
          <div className="flip-seven-mark"><span>7</span><i /></div>
          <div>
            <p className="flip-seven-eyebrow">COSMIC ARCADE CASINO</p>
            <h1>FLIP SEVEN</h1>
            <p className="flip-seven-tagline">Push Your Luck. Beat the Odds.</p>
          </div>
        </div>
        <div className="flip-seven-round-chip">
          <span>{gameState.tiebreaker ? 'TIEBREAKER' : `ROUND ${gameState.roundNumber}`}</span>
          <strong>{winner ? 'MATCH COMPLETE' : gameState.phase === 'round-summary' ? 'ROUND BANKED' : '200 POINT RACE'}</strong>
        </div>
      </header>

      <div className="flip-seven-layout">
        <main className="flip-seven-table">
          <div className="flip-seven-table-ornament flip-seven-table-ornament-top" aria-hidden="true" />
          <div className="flip-seven-table-status">
            <span className="flip-seven-turn-label">
              {gameState.phase === 'targeting' && pendingChoice
                ? (canChooseTarget ? 'YOUR TARGET SELECTION' : `${gameState.players.find(player => player.id === currentPlayerId)?.name || 'Player'} IS CHOOSING`)
                : gameState.phase === 'round-summary'
                  ? 'ROUND COMPLETE'
                  : gameState.phase === 'match-over'
                    ? 'MATCH COMPLETE'
                    : isMyTurn ? 'YOUR TURN' : `${gameState.players.find(player => player.id === currentPlayerId)?.name || 'Player'} IS PLAYING`}
            </span>
            <span className={`flip-seven-phase-badge flip-seven-phase-${gameState.phase}`}>
              {gameState.phase === 'flip-three' ? 'FLIP THREE RESOLVING' : gameState.phase.replace('-', ' ').toUpperCase()}
            </span>
          </div>

          <div className={`flip-seven-player-grid flip-seven-player-count-${roomPlayers.length}`}>
            {roomPlayers.map((player, index) => {
              const isCurrent = currentPlayerId === player.id && gameState.phase !== 'round-summary' && gameState.phase !== 'match-over';
              const breakdown = scoreBreakdown(player.cards, player.completedFlipSeven);
              const numberCards = player.cards.filter(card => card.kind === 'number');
              const uniqueNumberCount = new Set(numberCards.map(card => card.kind === 'number' ? card.value : -1)).size;
              const modifiers = player.cards.filter(card => card.kind === 'modifier');
              const publicPlayer = players.find(item => item.id === player.id);
              return (
                <article
                  key={player.id}
                  className={`flip-seven-player-card ${isCurrent ? 'flip-seven-player-current' : ''} ${player.status === 'busted' ? 'flip-seven-player-busted' : ''} ${player.tiebreakerEliminated ? 'flip-seven-player-spectating' : ''}`}
                  style={{ '--fs-player-color': PLAYER_COLORS[index % PLAYER_COLORS.length] } as React.CSSProperties}
                >
                  <div className="flip-seven-player-heading">
                    <AnimalAvatarBadge avatar={player.avatar} size={35} showBorder={false} />
                    <div className="min-w-0 flex-1">
                      <div className="flip-seven-player-name">
                        {player.name}
                        {player.id === myPlayerId && <span className="flip-seven-you-tag">YOU</span>}
                      </div>
                      <div className="flip-seven-player-meta">
                        {publicPlayer?.isBot ? 'ARCADE BOT' : isCurrent ? 'AT THE TABLE' : 'CASINO GUEST'}
                      </div>
                    </div>
                    {isCurrent && <Crown size={15} className="text-amber-300" />}
                  </div>

                  <div className="flip-seven-score-row">
                    <strong>{player.score}</strong>
                    <span>POINTS</span>
                    <span className={`flip-seven-status flip-seven-status-${player.status}`}>{STATUS_LABELS[player.status]}</span>
                  </div>
                  <div className="flip-seven-score-track" aria-label={`${player.score} of 200 points`}>
                    <span style={{ width: `${Math.min(100, (player.score / gameState.targetScore) * 100)}%` }} />
                  </div>

                  <div className="flip-seven-seven-track" aria-label={`${numberCards.length} of 7 unique number cards`}>
                    {Array.from({ length: 7 }, (_, slot) => (
                      <span key={slot} className={slot < uniqueNumberCount ? 'is-filled' : ''}>
                        {slot < uniqueNumberCount ? '✦' : ''}
                      </span>
                    ))}
                    <small>{uniqueNumberCount}/7</small>
                  </div>

                  <div className="flip-seven-card-row" aria-label={`${player.name} cards`}>
                    {player.cards.length === 0 && <span className="flip-seven-empty-hand">NO COSMIC CARDS YET</span>}
                    {player.cards.map(card => {
                      const isRevealed = revealedCards.has(card.id);
                      return (
                        <div key={`${card.id}-${isRevealed ? 'face' : 'back'}`} className="flip-seven-mini-card">
                          <FlipSevenCardView
                            card={isRevealed ? card : undefined}
                            faceDown={!isRevealed}
                            backStyle={backStyle}
                            faceEffect={faceEffect}
                            animation={animation}
                            label={cardLabel(card)}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="flip-seven-player-footer">
                    <span className={player.secondChance ? 'flip-seven-shield-active' : 'flip-seven-shield-empty'}>
                      <Shield size={14} />
                      {player.secondChance ? 'SECOND CHANCE' : 'NO SHIELD'}
                    </span>
                    <span>{modifiers.length ? `${modifiers.map(cardLabel).join(' · ')}` : 'NO MODIFIERS'}</span>
                    {player.status !== 'busted' && (
                      <strong>ROUND {player.scoreBanked ? '+' : ''}{player.roundScore || (player.status === 'active' ? breakdown.total : 0)}</strong>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {gameState.phase === 'targeting' && pendingChoice && (
            <section className="flip-seven-target-panel">
              <div>
                <p className="flip-seven-eyebrow">{pendingChoice.kind.replace('-', ' ').toUpperCase()} CARD RESOLUTION</p>
                <h2>{pendingChoice.kind === 'second-chance' ? 'Gift the extra shield' : 'Choose an active player'}</h2>
                <p>
                  {pendingChoice.kind === 'freeze'
                    ? 'Freeze immediately banks the target’s current round score.'
                    : pendingChoice.kind === 'flip-three'
                      ? 'The target must draw three cards unless they bust, finish Flip Seven, or otherwise leave the round.'
                      : 'A player may hold only one Second Chance shield.'}
                </p>
              </div>
              <div className="flip-seven-target-list">
                {pendingChoice.eligibleTargetIds.map(targetId => {
                  const target = roomPlayers.find(player => player.id === targetId);
                  if (!target) return null;
                  return (
                    <button
                      key={targetId}
                      type="button"
                      disabled={!canChooseTarget}
                      onClick={() => onAction('SELECT_TARGET', { targetId })}
                    >
                      <AnimalAvatarBadge avatar={target.avatar} size={30} showBorder={false} />
                      <span>{target.name}</span>
                      {targetId === myPlayerId && <small>YOU</small>}
                      <strong>{target.score} PTS</strong>
                    </button>
                  );
                })}
              </div>
              {!canChooseTarget && <span className="flip-seven-wait-note">Waiting for the prompted player to choose…</span>}
            </section>
          )}

          {gameState.phase === 'round-summary' && gameState.lastRoundSummary && (
            <section className="flip-seven-summary-panel">
              <Trophy size={22} />
              <div>
                <p className="flip-seven-eyebrow">{gameState.lastRoundSummary.tiebreaker ? 'TIEBREAKER ROUND' : `ROUND ${gameState.lastRoundSummary.roundNumber} SUMMARY`}</p>
                <h2>{gameState.lastRoundSummary.reason === 'flip-seven' ? 'FLIP SEVEN!' : 'SCORES BANKED'}</h2>
                <p>Round scores are locked. The next {gameState.lastRoundSummary.tiebreaker ? 'tiebreaker' : 'round'} is ready.</p>
              </div>
              <button type="button" disabled={queuedAnimation} onClick={() => onAction('NEXT_ROUND')}>
                DEAL NEXT ROUND
              </button>
            </section>
          )}

          {gameState.phase === 'match-over' && winner && (
            <section className="flip-seven-winner-panel">
              <Trophy size={30} />
              <p className="flip-seven-eyebrow">COSMIC ARCADE CHAMPION</p>
              <h2>{winner.name}</h2>
              <p>{gameState.winnerReason || 'Reached the winning score.'}</p>
              <strong>{winner.score} POINTS</strong>
            </section>
          )}

          <div className="flip-seven-action-bar">
            <div className="flip-seven-score-preview">
              <span>YOUR BANK IF YOU STAY</span>
              <strong>{myPlayer?.status === 'busted' ? '0' : myRoundScore}</strong>
              <small>
                {ownBreakdown
                  ? `${ownBreakdown.numberTotal}${ownBreakdown.hasMultiplier ? ' × 2' : ''} + ${ownBreakdown.flat} modifiers${ownBreakdown.flipSevenBonus ? ' + 15 Flip Seven' : ''}`
                  : 'Awaiting your first card'}
              </small>
            </div>
            <div className="flip-seven-action-buttons">
              <button
                type="button"
                className="flip-seven-hit-button"
                disabled={!canPlay}
                onClick={() => onAction('HIT')}
              >
                <Zap size={18} /> HIT
              </button>
              <button
                type="button"
                className="flip-seven-stay-button"
                disabled={!canPlay}
                onClick={() => onAction('STAY')}
              >
                BANK & STAY
              </button>
            </div>
          </div>

          {activityMessage && (
            <p className={`flip-seven-activity ${queuedAnimation ? 'is-animating' : ''}`} role="status">
              <Sparkles size={14} /> {activityMessage}
            </p>
          )}
          <div className="flip-seven-table-ornament flip-seven-table-ornament-bottom" aria-hidden="true" />
        </main>

        <aside className="flip-seven-settings">
          <div className="flip-seven-settings-title">
            <Sparkles size={17} />
            <div><span>TABLE FINISH</span><strong>LOCAL ARCADE SETUP</strong></div>
          </div>
          <label>
            <span>Card Back Style</span>
            <select value={backStyle} onChange={event => setBackStyle(event.target.value as FlipSevenBackStyle)}>
              <option value="synthwave-grid">Synthwave Grid</option>
              <option value="casino-gold">Casino Gold</option>
              <option value="pixel-arcade">Pixel Arcade</option>
            </select>
          </label>
          <label>
            <span>Table Theme</span>
            <select value={tableTheme} onChange={event => setTableTheme(event.target.value as TableTheme)}>
              <option value="midnight-casino">Midnight Casino</option>
              <option value="cosmic-lounge">Cosmic Lounge</option>
              <option value="retro-arcade">Retro Arcade</option>
            </select>
          </label>
          <label>
            <span>Card Face Effect</span>
            <select value={faceEffect} onChange={event => setFaceEffect(event.target.value as FlipSevenFaceEffect)}>
              <option value="neon-glow">Neon Glow</option>
              <option value="holographic-shine">Holographic Shine</option>
              <option value="classic-print">Classic Print</option>
            </select>
          </label>
          <label>
            <span>Animation</span>
            <select value={animation} onChange={event => setAnimation(event.target.value as FlipAnimation)}>
              <option value="full">Full</option>
              <option value="reduced">Reduced</option>
              <option value="off">Off</option>
            </select>
          </label>
          <button type="button" className="flip-seven-sound-toggle" onClick={() => setSoundEnabled(enabled => !enabled)}>
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            {soundEnabled ? 'GAME SOUNDS ON' : 'GAME SOUNDS OFF'}
          </button>
          <div className="flip-seven-score-key">
            <div><strong>200</strong><span>points to win</span></div>
            <div><strong>+15</strong><span>Flip Seven bonus</span></div>
          </div>
          <p className="flip-seven-rule-hint">Seven distinct numbers end the round. Freeze banks a rival. Flip Three forces a three-card run.</p>
          <div className="flip-seven-back-preview">
            <span>YOUR COSMIC BACK</span>
            <FlipSevenCardView faceDown backStyle={backStyle} animation={animation} />
          </div>
        </aside>
      </div>
    </div>
  );
};
