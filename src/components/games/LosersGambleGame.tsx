import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownUp, Check, Clock3, Crown, LockKeyhole, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import {
  LosersGambleCardId,
  LosersGambleGameState,
  LosersGambleGuessResult,
  LosersGamblePlayerState
} from '../../types/game';
import { appearanceService, LosersGambleAppearance } from '../../services/appearance';
import { soundService } from '../../services/sound';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { LosersGambleCard, LOSERS_GAMBLE_CARD_INFO } from './LosersGambleCards';
import './LosersGambleGame.css';

interface LosersGambleGameProps {
  gameState: LosersGambleGameState;
  myPlayerId: string;
  isHost: boolean;
  onAction: (action: string, data?: any) => void;
  onRestart: () => void;
  onReturnToLobby: () => void;
}

const CARD_ORDER: LosersGambleCardId[] = ['crown', 'gem', 'cat', 'bomb', 'jester'];
const CARD_BACK_OPTIONS = [
  { value: 'synthwave-grid', label: 'Synthwave Grid' },
  { value: 'casino-gold', label: 'Casino Gold' },
  { value: 'pixel-arcade', label: 'Pixel Arcade' }
] as const;
const FELT_OPTIONS = [
  { value: 'midnight-velvet', label: 'Midnight Velvet' },
  { value: 'cosmic-lounge', label: 'Cosmic Lounge' },
  { value: 'pixel-casino', label: 'Pixel Casino' }
] as const;
const REVEAL_OPTIONS = [
  { value: 'neon-flare', label: 'Neon Flare' },
  { value: 'holographic-shimmer', label: 'Holographic Shimmer' },
  { value: 'classic-flip', label: 'Classic Flip' }
] as const;

function playerStatus(player: LosersGamblePlayerState, isMe: boolean): string {
  if (player.isHouse) return 'HOUSE';
  if (!player.isConnected) return 'RECONNECTING';
  if (player.isLocked) return isMe ? 'GUESS LOCKED' : 'LOCKED IN';
  return 'CHOOSING';
}

export const LosersGambleGame: React.FC<LosersGambleGameProps> = ({
  gameState,
  myPlayerId,
  isHost,
  onAction,
  onRestart,
  onReturnToLobby
}) => {
  const [appearance, setAppearance] = useState<LosersGambleAppearance>(() =>
    appearanceService.getAppearance('losersGamble')
  );
  const [draftGuess, setDraftGuess] = useState<LosersGambleCardId[]>(() => [...CARD_ORDER]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const revealedRounds = useRef(gameState.roundHistory.length);
  const previousPhase = useRef(gameState.phase);
  const me = useMemo(
    () => gameState.players.find(player => player.id === myPlayerId),
    [gameState.players, myPlayerId]
  );
  const canEditGuess = gameState.phase === 'guessing' && Boolean(me && !me.isHouse && !me.isLocked && me.isConnected);
  const canLockGuess = canEditGuess && new Set(draftGuess).size === CARD_ORDER.length;
  const secondsRemaining = Math.max(0, Math.ceil((gameState.phaseEndsAt - now) / 1000));
  const highestScore = Math.max(1, ...gameState.players.map(player => player.score));

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setDraftGuess([...CARD_ORDER]);
    setSelectedIndex(null);
  }, [gameState.roundNumber]);

  useEffect(() => {
    if (me?.isLocked && gameState.myGuesses.every((card): card is LosersGambleCardId => card !== null)) {
      setDraftGuess([...gameState.myGuesses]);
    }
  }, [gameState.myGuesses, me?.isLocked]);

  useEffect(() => {
    if (gameState.roundHistory.length > revealedRounds.current) {
      soundService.playLosersGambleReveal();
      revealedRounds.current = gameState.roundHistory.length;
    }
    if (gameState.phase === 'match-over' && previousPhase.current !== 'match-over') {
      soundService.playLosersGambleVictory();
    }
    previousPhase.current = gameState.phase;
  }, [gameState.phase, gameState.roundHistory.length]);

  const updateAppearance = <K extends keyof LosersGambleAppearance>(
    key: K,
    value: LosersGambleAppearance[K]
  ) => {
    const next = { ...appearance, [key]: value };
    setAppearance(next);
    appearanceService.setAppearance('losersGamble', next);
  };

  const selectCard = (index: number) => {
    if (!canEditGuess) return;
    if (selectedIndex === null) {
      setSelectedIndex(index);
      return;
    }
    if (selectedIndex === index) {
      setSelectedIndex(null);
      return;
    }
    setDraftGuess(current => {
      const next = [...current];
      [next[selectedIndex], next[index]] = [next[index], next[selectedIndex]];
      return next;
    });
    setSelectedIndex(null);
  };

  const lockGuess = () => {
    if (!canLockGuess) return;
    soundService.playLosersGambleLock();
    onAction('LOCK_GUESS', { guesses: draftGuess });
  };

  const isRevealed = gameState.phase === 'round-summary' ||
    gameState.phase === 'final-reveal' ||
    gameState.phase === 'match-over';
  const stageTitle = gameState.phase === 'guessing'
    ? 'LOCK YOUR PREDICTION'
    : gameState.phase === 'reveal-pending'
      ? 'THE TABLE IS LOCKED'
      : gameState.phase === 'round-summary'
        ? `ROUND ${gameState.roundNumber} REVEAL`
        : gameState.phase === 'final-reveal'
          ? 'FINAL TABLE REVEAL'
          : 'HOUSE SETTLEMENT';

  return (
    <div className={`losers-gamble-screen losers-gamble-felt-${appearance.felt}`}>
      <header className="losers-gamble-header">
        <div className="losers-gamble-brand">
          <div className="losers-gamble-brand-mark"><Crown size={24} /></div>
          <div>
            <p className="losers-gamble-kicker">LANVERSE • COSMIC ARCADE CASINO</p>
            <h1>LOSER’S GAMBLE</h1>
          </div>
        </div>
        <div className="losers-gamble-round-badge">
          <span>ROUND</span>
          <strong>{gameState.roundNumber}<i>/3</i></strong>
        </div>
      </header>

      <div className="losers-gamble-layout">
        <main className="losers-gamble-table">
          <div className="losers-gamble-table-top">
            <div className="losers-gamble-phase">
              <span className="losers-gamble-phase-light" />
              <div>
                <p>{stageTitle}</p>
                <small>
                  {gameState.phase === 'guessing'
                    ? 'Set your private five-card prediction.'
                    : gameState.phase === 'reveal-pending'
                      ? 'All active predictions are sealed.'
                      : gameState.phase === 'round-summary'
                        ? 'Compare every prediction with the dealt row.'
                        : gameState.phase === 'final-reveal'
                          ? 'The last row and score adjustments are being revealed.'
                          : 'The final scores and House receipt are now public.'}
                </small>
              </div>
            </div>
            <div className={`losers-gamble-clock ${secondsRemaining <= 5 && gameState.phase === 'guessing' ? 'is-urgent' : ''}`}>
              <Clock3 size={16} />
              {gameState.phase === 'guessing' ? `${secondsRemaining}s` : gameState.phase === 'round-summary' || gameState.phase === 'final-reveal' ? `${secondsRemaining}s` : '—'}
            </div>
          </div>

          <section className="losers-gamble-hidden-row" aria-label="The House's hidden card arrangement">
            <div className="losers-gamble-section-heading">
              <span>THE HOUSE’S SEALED ROW</span>
              <span><LockKeyhole size={13} /> {isRevealed ? 'REVEALED' : 'HIDDEN UNTIL LOCK-IN'}</span>
            </div>
            <div className="losers-gamble-hidden-cards">
              {gameState.slots.map((slot, index) => (
                <LosersGambleCard
                  key={`${gameState.roundNumber}-table-${slot.index}`}
                  card={slot.card}
                  faceUp={Boolean(slot.card)}
                  backStyle={appearance.cardBack}
                  revealStyle={appearance.revealEffect}
                  className={isRevealed ? 'losers-gamble-card-reveal' : ''}
                  label={`Hidden House card ${index + 1}`}
                  style={{ '--card-index': index } as React.CSSProperties}
                />
              ))}
            </div>
          </section>

          {gameState.phase === 'guessing' && (
            <section className="losers-gamble-guess-panel">
              <div className="losers-gamble-section-heading">
                <span>YOUR PRIVATE PREDICTION</span>
                <span><Sparkles size={13} /> TAP TWO CARDS TO SWAP</span>
              </div>
              <div className="losers-gamble-guess-slots">
                {draftGuess.map((card, index) => (
                  <button
                    type="button"
                    key={card}
                    className={`losers-gamble-guess-card ${selectedIndex === index ? 'is-selected' : ''}`}
                    disabled={!canEditGuess}
                    onClick={() => selectCard(index)}
                    aria-label={`Position ${index + 1}: ${LOSERS_GAMBLE_CARD_INFO[card].name}. ${selectedIndex === index ? 'Selected.' : 'Tap to select and swap.'}`}
                  >
                    <span className="losers-gamble-slot-number">{String(index + 1).padStart(2, '0')}</span>
                    <LosersGambleCard
                      card={card}
                      faceUp
                      backStyle={appearance.cardBack}
                      revealStyle={appearance.revealEffect}
                    />
                    <span className="losers-gamble-slot-name">{LOSERS_GAMBLE_CARD_INFO[card].name}</span>
                  </button>
                ))}
              </div>
              <div className="losers-gamble-lock-row">
                <span>
                  {me?.isLocked
                    ? 'Your prediction is sealed. You cannot change it.'
                    : canEditGuess
                      ? selectedIndex === null ? 'Predict the order, then lock it before time expires.' : 'Choose a second card to complete the swap.'
                      : me?.isConnected ? 'Waiting for the next round.' : 'Reconnect to submit your prediction.'}
                </span>
                <button type="button" className="losers-gamble-lock-button" disabled={!canLockGuess} onClick={lockGuess}>
                  <LockKeyhole size={16} /> LOCK MY GUESS
                </button>
              </div>
            </section>
          )}

          {gameState.phase === 'reveal-pending' && (
            <div className="losers-gamble-waiting">
              <div className="losers-gamble-waiting-orbit"><Sparkles size={22} /></div>
              <strong>PREDICTIONS SEALED</strong>
              <span>The dealer is preparing the reveal.</span>
            </div>
          )}

          {gameState.currentResults && isRevealed && (
            <section className="losers-gamble-results">
              <div className="losers-gamble-section-heading">
                <span>ROUND {gameState.roundNumber} SCORE BREAKDOWN</span>
                <span>10 PTS PER MATCH · +20 PERFECT ROW</span>
              </div>
              <div className="losers-gamble-result-list">
                {gameState.currentResults.map(result => (
                  <div className={`losers-gamble-result-row ${result.isHouse ? 'is-house' : ''}`} key={result.playerId}>
                    <div className="losers-gamble-result-player">
                      {result.isHouse ? <Crown size={20} /> : <span className="losers-gamble-result-initial">{result.name.slice(0, 1).toUpperCase()}</span>}
                      <span>{result.name}</span>
                    </div>
                    <div className="losers-gamble-result-guesses">
                      {result.guesses.map((card, index) => (
                        <span
                          key={`${result.playerId}-${index}`}
                          className={`losers-gamble-result-chip ${card && card === gameState.slots[index]?.card ? 'is-correct' : 'is-miss'}`}
                          title={card ? LOSERS_GAMBLE_CARD_INFO[card].name : 'No prediction submitted'}
                        >
                          {card ? <LosersGambleCard card={card} faceUp backStyle={appearance.cardBack} revealStyle={appearance.revealEffect} /> : <span>—</span>}
                        </span>
                      ))}
                    </div>
                    <div className="losers-gamble-result-score">
                      <strong>+{result.points}</strong>
                      <small>{result.correctCount}/5 MATCH{result.comboBonus ? ' · PERFECT +20' : ''}{result.adjustmentPoints ? ` · HOUSE +${result.adjustmentPoints}` : ''}</small>
                    </div>
                  </div>
                ))}
              </div>
              {gameState.phase === 'round-summary' && (
                <p className="losers-gamble-next-round"><ArrowDownUp size={14} /> New private predictions begin when this reveal closes.</p>
              )}
              {gameState.phase === 'final-reveal' && (
                <p className="losers-gamble-next-round"><Sparkles size={14} /> The House’s final score is checked against every player.</p>
              )}
            </section>
          )}

          {gameState.phase === 'match-over' && gameState.finalReceipt && (
            <section className="losers-gamble-settlement">
              <div className="losers-gamble-settlement-icon"><Trophy size={30} /></div>
              <p className="losers-gamble-kicker">THREE-ROUND SETTLEMENT</p>
              <h2>THE HOUSE WINS</h2>
              <p className="losers-gamble-settlement-copy">Final card rows and all score adjustments are shown in the public receipt.</p>
              <div className="losers-gamble-receipt">
                <div><span>House final score</span><strong>{gameState.finalReceipt.houseFinalScore}</strong></div>
                <div><span>Final-round House adjustment</span><strong>+{gameState.finalReceipt.houseAdjustment}</strong></div>
                {gameState.finalReceipt.scoreDifferences.map(entry => (
                  <div key={entry.playerId}><span>{entry.name} · House margin</span><strong>+{entry.difference}</strong></div>
                ))}
              </div>
              <div className="losers-gamble-archive">
                <h3>PUBLIC ROUND ARCHIVE</h3>
                {gameState.finalReceipt.roundHistory.map(summary => (
                  <details key={summary.roundNumber}>
                    <summary>
                      ROUND {summary.roundNumber}
                      <span>{summary.results.map(result => `${result.name} ${result.points}`).join(' · ')}</span>
                    </summary>
                    <div className="losers-gamble-archive-cards">
                      {summary.lineup.map((card, index) => (
                        <LosersGambleCard
                          key={`${summary.roundNumber}-${card}`}
                          card={card}
                          faceUp
                          backStyle={appearance.cardBack}
                          revealStyle={appearance.revealEffect}
                          style={{ '--card-index': index } as React.CSSProperties}
                        />
                      ))}
                    </div>
                    <div className="losers-gamble-archive-scores">
                      {summary.results.map(result => (
                        <span key={result.playerId}>
                          {result.name}: {result.correctCount}/5, {result.points} pts
                          {result.adjustmentPoints ? ` (House adjustment +${result.adjustmentPoints})` : ''}
                        </span>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
              <div className="losers-gamble-postgame-actions">
                {isHost ? (
                  <button type="button" onClick={onRestart}><RotateCcw size={15} /> PLAY AGAIN</button>
                ) : (
                  <span>Waiting for the host to start another match.</span>
                )}
                <button type="button" className="is-secondary" onClick={onReturnToLobby}>RETURN TO LOBBY</button>
              </div>
            </section>
          )}
        </main>

        <aside className="losers-gamble-sidebar">
          <section className="losers-gamble-scoreboard">
            <div className="losers-gamble-sidebar-title">
              <div><span>THE TABLE</span><strong>SCOREBOARD</strong></div>
              <Sparkles size={16} />
            </div>
            <div className="losers-gamble-player-list">
              {gameState.players.map(player => {
                const isMe = player.id === myPlayerId;
                const scorePercent = Math.min(100, player.score / highestScore * 100);
                return (
                  <div className={`losers-gamble-player ${player.isHouse ? 'is-house' : ''} ${isMe ? 'is-me' : ''}`} key={player.id}>
                    <div className="losers-gamble-player-top">
                      <div className="losers-gamble-player-ident">
                        {player.isHouse
                          ? <div className="losers-gamble-house-avatar"><Crown size={18} /></div>
                          : <AnimalAvatarBadge avatar={player.avatar} size={36} />}
                        <div>
                          <strong>{player.name}{isMe ? ' (YOU)' : ''}</strong>
                          <small>{playerStatus(player, isMe)}</small>
                        </div>
                      </div>
                      <strong className="losers-gamble-player-score">{player.score}</strong>
                    </div>
                    <div className="losers-gamble-score-track"><span style={{ width: `${scorePercent}%` }} /></div>
                    <div className="losers-gamble-round-points">
                      {[0, 1, 2].map(index => (
                        <span key={index} className={index === gameState.roundNumber - 1 ? 'is-current' : ''}>
                          R{index + 1}: {player.roundScores[index] ?? '—'}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="losers-gamble-score-note"><Check size={13} /> Predictions stay private until that round is revealed.</p>
          </section>

          <section className="losers-gamble-settings">
            <div className="losers-gamble-sidebar-title">
              <div><span>LOCAL PREFERENCES</span><strong>TABLE FINISH</strong></div>
              <Sparkles size={16} />
            </div>
            <label>
              <span>Casino felt</span>
              <select value={appearance.felt} onChange={event => updateAppearance('felt', event.target.value as LosersGambleAppearance['felt'])}>
                {FELT_OPTIONS.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}
              </select>
            </label>
            <label>
              <span>Card back</span>
              <select value={appearance.cardBack} onChange={event => updateAppearance('cardBack', event.target.value as LosersGambleAppearance['cardBack'])}>
                {CARD_BACK_OPTIONS.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}
              </select>
            </label>
            <label>
              <span>Reveal finish</span>
              <select value={appearance.revealEffect} onChange={event => updateAppearance('revealEffect', event.target.value as LosersGambleAppearance['revealEffect'])}>
                {REVEAL_OPTIONS.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}
              </select>
            </label>
            <p>These preferences are saved on this device and never change game rules.</p>
          </section>
        </aside>
      </div>
      <footer className="losers-gamble-footer">ONE HOUSE · THREE ROUNDS · FIVE COSMIC CARDS</footer>
    </div>
  );
};
