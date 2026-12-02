import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock3,
  Eye,
  MessageCircle,
  Moon,
  Send,
  Shield,
  Skull,
  Sparkles,
  Sun,
  Users,
  Vote,
  Volume2,
  VolumeX
} from 'lucide-react';
import { WerewolfGameState, WerewolfPhase, WerewolfRole, WerewolfPublicPlayer } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { AppearanceButton } from '../appearance/AppearanceButton';
import { appearanceService, WerewolfAppearance } from '../../services/appearance';
import { soundService } from '../../services/sound';
import { WerewolfRoleCard } from './WerewolfRoleCards';
import './WerewolfGame.css';

interface WerewolfGameProps {
  gameState: WerewolfGameState;
  myPlayerId: string;
  onAction: (action: string, data?: any) => void;
  onChat: (text: string) => void;
  onReturnToLobby: () => void;
}

const PHASE_LABELS: Record<WerewolfPhase, string> = {
  'role-reveal': 'ROLE REVEAL',
  night: 'NIGHT PHASE',
  dawn: 'DAWN REPORT',
  'hunter-revenge': "HUNTER'S REVENGE",
  'day-discussion': 'VILLAGE DISCUSSION',
  'day-voting': 'DAY VOTING',
  'match-over': 'MATCH COMPLETE'
};

const ROLE_NAMES: Record<WerewolfRole, string> = {
  werewolf: 'Werewolf',
  seer: 'Seer',
  doctor: 'Doctor',
  hunter: 'Hunter',
  villager: 'Villager'
};

const ROLE_HINTS: Record<WerewolfRole, string> = {
  werewolf: 'Choose a non-wolf target with your pack.',
  seer: 'Investigate one living player in secret.',
  doctor: 'Protect one living player from tonight’s attack.',
  hunter: 'If eliminated, take one living player with you.',
  villager: 'Listen carefully, compare stories, and vote together.'
};

const PHASE_ICONS: Record<WerewolfPhase, React.ReactNode> = {
  'role-reveal': <Eye className="h-5 w-5" />,
  night: <Moon className="h-5 w-5" />,
  dawn: <Sun className="h-5 w-5" />,
  'hunter-revenge': <ArrowUpRight className="h-5 w-5" />,
  'day-discussion': <MessageCircle className="h-5 w-5" />,
  'day-voting': <Vote className="h-5 w-5" />,
  'match-over': <Sparkles className="h-5 w-5" />
};

function isWolfRole(role: WerewolfRole | null): boolean {
  return role === 'werewolf';
}

function PlayerCard({
  player,
  isSelf,
  isEligible,
  selected,
  showVoteCount,
  voteCount,
  onSelect,
  eliminationEffect,
  positionStyle
}: {
  player: WerewolfPublicPlayer;
  isSelf: boolean;
  isEligible: boolean;
  selected: boolean;
  showVoteCount: boolean;
  voteCount: number;
  onSelect: () => void;
  eliminationEffect: WerewolfAppearance['eliminationEffect'];
  positionStyle: React.CSSProperties;
}) {
  const selectable = isEligible && player.isAlive;
  const content = (
    <>
      <span className="werewolf-player-avatar">
        <AnimalAvatarBadge avatar={player.avatar} size={42} showBorder={false} />
        {!player.isConnected && <span className="werewolf-offline-dot" title="Disconnected" />}
      </span>
      <span className="werewolf-player-copy">
        <span className="werewolf-player-name">
          {player.name}
          {isSelf && <span className="werewolf-you-tag">YOU</span>}
        </span>
        <span className={`werewolf-player-status ${player.isAlive ? 'is-alive' : 'is-eliminated'}`}>
          {player.isAlive ? (player.hasSubmittedAction ? 'ACTION LOCKED' : 'IN THE VILLAGE') : 'ELIMINATED'}
        </span>
        {player.revealedRole && (
          <span className="werewolf-revealed-role">{ROLE_NAMES[player.revealedRole]}</span>
        )}
      </span>
      {showVoteCount && (
        <span className="werewolf-vote-count">
          <Vote size={13} /> {voteCount}
        </span>
      )}
      {selected && <Check className="werewolf-selected-check" size={18} />}
    </>
  );

  if (!selectable) {
    return (
      <div
        className={`werewolf-player-card ${!player.isAlive ? `is-eliminated effect-${eliminationEffect}` : ''}`}
        style={positionStyle}
      >
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`werewolf-player-card is-selectable ${selected ? 'is-selected' : ''}`}
      style={positionStyle}
      onClick={onSelect}
      aria-pressed={selected}
    >
      {content}
    </button>
  );
}

export const WerewolfGame: React.FC<WerewolfGameProps> = ({
  gameState,
  myPlayerId,
  onAction,
  onChat,
  onReturnToLobby
}) => {
  const [appearance, setAppearance] = useState<WerewolfAppearance>(() => appearanceService.getAppearance('werewolf'));
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [roleRevealed, setRoleRevealed] = useState(false);
  const [chatText, setChatText] = useState('');
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [now, setNow] = useState(Date.now());
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const lastPhaseRef = useRef(gameState.phase);
  const lastEventIdRef = useRef(gameState.events.length ? gameState.events[gameState.events.length - 1].id : 0);
  const previousChatCountRef = useRef(gameState.chatMessages.length);
  const playedVictoryRef = useRef(false);

  useEffect(() => {
    return appearanceService.subscribe(() => {
      setAppearance(appearanceService.getAppearance('werewolf'));
    });
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (lastPhaseRef.current !== gameState.phase) {
      if (gameState.phase === 'night') soundService.playWerewolfNightfall();
      if (gameState.phase === 'dawn') soundService.playWerewolfDawn();
      if (gameState.phase === 'hunter-revenge') soundService.playWerewolfRevenge();
      setRoleRevealed(false);
      setSelectedTargetId(null);
      lastPhaseRef.current = gameState.phase;
    }

    const unseenEvents = gameState.events.filter(event => event.id > lastEventIdRef.current);
    if (unseenEvents.some(event => event.type === 'elimination')) soundService.playWerewolfElimination();
    if (gameState.winnerTeam && !playedVictoryRef.current) {
      if (gameState.winnerTeam === 'village') soundService.playWerewolfVillageVictory();
      if (gameState.winnerTeam === 'werewolves') soundService.playWerewolfPackVictory();
      playedVictoryRef.current = true;
    }
    if (unseenEvents.length) lastEventIdRef.current = unseenEvents[unseenEvents.length - 1].id;
  }, [gameState.events, gameState.phase, gameState.winnerTeam]);

  useEffect(() => {
    const newMessages = gameState.chatMessages.length - previousChatCountRef.current;
    if (newMessages > 0) {
      if (!mobileChatOpen) setUnreadCount(count => count + newMessages);
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
    previousChatCountRef.current = gameState.chatMessages.length;
  }, [gameState.chatMessages, mobileChatOpen]);

  useEffect(() => {
    if (mobileChatOpen) {
      setUnreadCount(0);
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [mobileChatOpen]);

  const me = gameState.players.find(player => player.id === myPlayerId);
  const alivePlayers = gameState.players.filter(player => player.isAlive);
  const selectedTarget = gameState.players.find(player => player.id === selectedTargetId);
  const secondsLeft = gameState.phaseEndsAt
    ? Math.max(0, Math.ceil((gameState.phaseEndsAt - now) / 1000))
    : 0;
  const percentageLeft = gameState.phaseDurationSeconds > 0
    ? Math.min(100, Math.max(0, secondsLeft / gameState.phaseDurationSeconds * 100))
    : 0;
  const canChat = Boolean(me && (me.isAlive
    ? gameState.phase === 'day-discussion' || (gameState.phase === 'night' && isWolfRole(gameState.myRole))
    : gameState.phase !== 'match-over'));
  const chatChannel = me?.isAlive
    ? gameState.phase === 'night' && isWolfRole(gameState.myRole)
      ? 'WOLF PACK / PRIVATE'
      : 'VILLAGE / DAY'
    : 'GHOSTS / SPECTATORS';
  const currentRole = gameState.myRole;
  const nightActionKind = currentRole === 'werewolf'
    ? 'attack'
    : currentRole === 'seer'
      ? 'investigate'
      : currentRole === 'doctor'
        ? 'protect'
        : null;
  const eligibleNightTargetIds = gameState.eligibleTargetIds;
  const canSubmitNightAction = gameState.phase === 'night' && Boolean(nightActionKind) &&
    !gameState.hasSubmittedAction && me?.isAlive && roleRevealed;
  const canSubmitRevenge = gameState.phase === 'hunter-revenge' &&
    gameState.eligibleTargetIds.length > 0 && me && !me.isAlive && currentRole === 'hunter';
  const canSubmitVote = gameState.phase === 'day-voting' && Boolean(me?.isAlive) &&
    !gameState.hasSubmittedAction;
  const canChoosePlayer = canSubmitNightAction || canSubmitRevenge || canSubmitVote;
  const eligibleIds = canSubmitNightAction || canSubmitRevenge
    ? gameState.eligibleTargetIds
    : canSubmitVote
      ? alivePlayers.map(player => player.id)
      : [];
  const voteCounts = gameState.voteTally || {};
  const themeClass = `theme-${appearance.villageTheme}`;
  const actionMessage = gameState.hasSubmittedAction
    ? 'Your action is locked. The village is waiting for the others.'
    : roleRevealed && currentRole && gameState.phase === 'night' && !nightActionKind
      ? 'Your role has no action tonight. Stay alert.'
      : null;

  const submitSelectedAction = () => {
    if (!selectedTargetId) return;
    soundService.playWerewolfVote();
    if (gameState.phase === 'night' && nightActionKind) {
      onAction('NIGHT_ACTION', { kind: nightActionKind, targetId: selectedTargetId });
    } else if (gameState.phase === 'hunter-revenge') {
      onAction('HUNTER_REVENGE', { targetId: selectedTargetId });
    } else if (gameState.phase === 'day-voting') {
      onAction('DAY_VOTE', { targetId: selectedTargetId });
    }
  };

  const submitSkipVote = () => {
    soundService.playWerewolfVote();
    onAction('DAY_VOTE', { targetId: 'skip' });
  };

  const sendChat = (event: React.FormEvent) => {
    event.preventDefault();
    const text = chatText.trim();
    if (!text || !canChat) return;
    onChat(text);
    setChatText('');
  };

  const rolePrompt = useMemo(() => {
    if (gameState.phase === 'role-reveal') return 'Flip your card to privately reveal your role.';
    if (gameState.phase === 'night') return 'The village sleeps. Reveal your private role to see your night action.';
    if (gameState.phase === 'day-discussion') return 'Talk, listen, and find the truth before time runs out.';
    if (gameState.phase === 'day-voting') return 'Choose one living player to eliminate, or skip the vote.';
    if (gameState.phase === 'hunter-revenge') return 'The Hunter has one final choice.';
    return 'The roles are revealed. See how the village reached its fate.';
  }, [gameState.phase]);

  return (
    <div className={`werewolf-shell ${themeClass}`}>
      <div className="werewolf-stage">
        <header className="werewolf-topbar">
          <div className="werewolf-brand">
            <span className="werewolf-brand-mark"><Moon size={18} /></span>
            <span>
              <span className="werewolf-brand-title">WEREWOLF</span>
              <span className="werewolf-brand-subtitle">A LANVERSE SOCIAL DEDUCTION GAME</span>
            </span>
          </div>
          <div className="werewolf-top-actions">
            <span className="werewolf-player-count"><Users size={14} /> {alivePlayers.length}/{gameState.players.length} ALIVE</span>
            <AppearanceButton gameId="werewolf" label="Style" className="werewolf-appearance-button" />
            <span
              className="werewolf-sound-button"
              aria-label={soundService.getEnabled() ? 'Sound enabled' : 'Sound disabled'}
              title="Sound follows LANVERSE sound settings"
            >
              {soundService.getEnabled() ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </span>
            <button type="button" className="werewolf-leave-button" onClick={onReturnToLobby}>
              LEAVE TABLE
            </button>
          </div>
        </header>

        <div className="werewolf-main">
          <section className="werewolf-arena">
            <div className={`werewolf-phase-banner phase-${gameState.phase}`}>
              <span className="werewolf-phase-icon">{PHASE_ICONS[gameState.phase]}</span>
              <div className="werewolf-phase-copy">
                <span className="werewolf-phase-kicker">
                  {gameState.nightNumber > 0 ? `NIGHT ${gameState.nightNumber} · ` : ''}CURRENT PHASE
                </span>
                <h1>{PHASE_LABELS[gameState.phase]}</h1>
              </div>
              <div className="werewolf-phase-clock">
                <Clock3 size={16} />
                <strong>{gameState.phase === 'match-over' ? '—' : `${secondsLeft}s`}</strong>
              </div>
              <div className="werewolf-phase-progress">
                <span style={{ width: `${percentageLeft}%` }} />
              </div>
            </div>

            <div className="werewolf-announce" aria-live="polite">
              <span>{rolePrompt}</span>
              {gameState.phase === 'night' && roleRevealed && currentRole === 'werewolf' && gameState.wolfTeammates.length > 0 && (
                <span className="werewolf-pack-note">Pack: {gameState.wolfTeammates.map(wolf => wolf.name).join(', ')}</span>
              )}
            </div>

            <div className="werewolf-player-grid" aria-label="Players">
              {gameState.players.map((player, index) => {
                const angle = -Math.PI / 2 + index * (Math.PI * 2 / gameState.players.length);
                const positionStyle: React.CSSProperties = {
                  '--ring-x': `${50 + Math.cos(angle) * 34}%`,
                  '--ring-y': `${50 + Math.sin(angle) * 39}%`
                } as React.CSSProperties;
                return (
                  <PlayerCard
                    key={player.id}
                    player={player}
                    isSelf={player.id === myPlayerId}
                    isEligible={eligibleIds.includes(player.id)}
                    selected={selectedTargetId === player.id}
                    showVoteCount={Boolean(gameState.voteTally)}
                    voteCount={voteCounts[player.id] || 0}
                    onSelect={() => setSelectedTargetId(player.id)}
                    eliminationEffect={appearance.eliminationEffect}
                    positionStyle={positionStyle}
                  />
                );
              })}
            </div>

            <div className="werewolf-action-deck">
              <div className="werewolf-role-dock">
                <WerewolfRoleCard
                  role={currentRole}
                  revealed={roleRevealed}
                  frameStyle={appearance.cardFrameStyle}
                  onToggle={() => {
                    setRoleRevealed(value => !value);
                    soundService.playWerewolfRoleFlip();
                  }}
                  onPeekStart={() => setRoleRevealed(true)}
                  onPeekEnd={() => setRoleRevealed(false)}
                />
                <div className="werewolf-role-caption">
                  <span className="werewolf-role-eyebrow">YOUR SECRET ROLE</span>
                  <strong>{roleRevealed && currentRole ? ROLE_NAMES[currentRole].toUpperCase() : 'TAP TO REVEAL'}</strong>
                  <span>{roleRevealed && currentRole
                    ? ROLE_HINTS[currentRole]
                    : 'Keep your role card private. Tap or press and hold to peek.'}</span>
                  {gameState.phase === 'role-reveal' && !roleRevealed && (
                    <small>Click to toggle · press and hold to peek</small>
                  )}
                  {roleRevealed && currentRole === 'werewolf' && gameState.wolfTeammates.length > 0 && (
                    <small>YOUR PACK: {gameState.wolfTeammates.map(wolf => wolf.name).join(', ')}</small>
                  )}
                </div>
              </div>

              <div className="werewolf-action-panel">
                {gameState.phase === 'night' && roleRevealed && (currentRole === 'werewolf' || currentRole === 'seer' || currentRole === 'doctor') && (
                  <>
                    <span className="werewolf-action-kicker">SECRET NIGHT ACTION</span>
                    <h2>{currentRole === 'werewolf' ? 'Choose a target' : currentRole === 'seer' ? 'Investigate a player' : 'Protect a player'}</h2>
                    <p>{currentRole === 'werewolf'
                      ? 'The pack’s most-voted eligible target is attacked.'
                      : currentRole === 'seer'
                        ? 'Only you will learn whether your target is a Werewolf.'
                        : 'You cannot protect the same player two nights in a row.'}</p>
                  </>
                )}
                {gameState.phase === 'day-voting' && (
                  <>
                    <span className="werewolf-action-kicker">PUBLIC VOTE · {gameState.voteMode.toUpperCase()}</span>
                    <h2>Who should leave?</h2>
                    <p>Select a living player or skip. A tie means no one is eliminated.</p>
                  </>
                )}
                {gameState.phase === 'hunter-revenge' && (
                  <>
                    <span className="werewolf-action-kicker">FINAL SHOT</span>
                    <h2>Choose your revenge</h2>
                    <p>Select one living player before your 12-second timer expires.</p>
                  </>
                )}
                {gameState.phase === 'day-discussion' && (
                  <>
                    <span className="werewolf-action-kicker">VILLAGE TABLE TALK</span>
                    <h2>Discuss your suspicions</h2>
                    <p>Use the private village channel to coordinate before voting opens.</p>
                  </>
                )}
                {(gameState.phase === 'night' && !roleRevealed) && (
                  <>
                    <span className="werewolf-action-kicker">PRIVATE ROLE CHECK</span>
                    <h2>Reveal your role first</h2>
                    <p>Your private night action will appear on this panel after you inspect your card.</p>
                  </>
                )}
                {!['night', 'day-voting', 'hunter-revenge', 'day-discussion'].includes(gameState.phase) && (
                  <>
                    <span className="werewolf-action-kicker">VILLAGE STATUS</span>
                    <h2>{gameState.phase === 'match-over'
                      ? gameState.winnerTeam === 'village' ? 'The village prevailed' : 'The pack prevailed'
                      : 'Awaiting the next phase'}</h2>
                    <p>{gameState.phase === 'match-over'
                      ? gameState.winnerReason
                      : 'The server advances the game when the phase timer ends.'}</p>
                  </>
                )}

                {gameState.investigationResults.length > 0 && currentRole === 'seer' && (
                  <div className="werewolf-investigation">
                    <Eye size={16} />
                    <span>
                      <strong>SEER LOG</strong>
                      {gameState.investigationResults.map(result => (
                        <small key={`${result.night}-${result.targetId}`}>
                          Night {result.night}: {result.targetName} is {result.result}
                        </small>
                      ))}
                    </span>
                  </div>
                )}

                {actionMessage && <div className="werewolf-action-notice"><Shield size={15} />{actionMessage}</div>}
                {canChoosePlayer && (
                  <div className="werewolf-action-controls">
                    <span className="werewolf-selection-label">
                      {selectedTarget ? `Selected: ${selectedTarget.name}` : 'Select a highlighted player'}
                    </span>
                    <button
                      type="button"
                      className="werewolf-primary-action"
                      disabled={!selectedTargetId}
                      onClick={submitSelectedAction}
                    >
                      {gameState.phase === 'night'
                        ? currentRole === 'werewolf' ? 'LOCK WOLF VOTE' : currentRole === 'seer' ? 'INVESTIGATE' : 'PROTECT'
                        : gameState.phase === 'hunter-revenge' ? 'TAKE REVENGE' : 'CAST VOTE'}
                    </button>
                    {gameState.phase === 'day-voting' && (
                      <button type="button" className="werewolf-skip-action" onClick={submitSkipVote}>
                        SKIP VOTE
                      </button>
                    )}
                  </div>
                )}
                {!me?.isAlive && gameState.phase !== 'hunter-revenge' && (
                  <div className="werewolf-action-notice"><Skull size={15} />You are watching from the ghost channel.</div>
                )}
              </div>
            </div>

            {gameState.voteTally && gameState.phase !== 'day-voting' && (
              <section className="werewolf-vote-summary">
                <div><Vote size={16} /><strong>LAST VOTE</strong></div>
                {Object.entries(gameState.voteTally).map(([targetId, count]) => {
                  const target = targetId === 'skip'
                    ? null
                    : gameState.players.find(player => player.id === targetId);
                  return (
                    <span key={targetId}>
                      {target?.name || 'Skip'} <b>{count}</b>
                    </span>
                  );
                })}
              </section>
            )}

            {gameState.winnerTeam && (
              <div className={`werewolf-victory-banner team-${gameState.winnerTeam}`}>
                <Sparkles size={20} />
                <div>
                  <strong>{gameState.winnerTeam === 'village' ? 'VILLAGE TEAM WINS' : 'WEREWOLF TEAM WINS'}</strong>
                  <span>{gameState.winnerReason}</span>
                </div>
              </div>
            )}
          </section>

          <aside className={`werewolf-chat-panel ${mobileChatOpen ? 'mobile-open' : ''}`}>
            <div className="werewolf-chat-header">
              <div>
                <span className="werewolf-chat-eyebrow">LIVE COMMS</span>
                <h2>{chatChannel}</h2>
              </div>
              <button
                type="button"
                className="werewolf-chat-close"
                aria-label="Close chat"
                onClick={() => setMobileChatOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="werewolf-chat-channel">
              <span className={gameState.phase === 'night' && isWolfRole(currentRole) ? 'wolf' : ''} />
              {me?.isAlive
                ? gameState.phase === 'night' && isWolfRole(currentRole)
                  ? 'Only surviving Werewolves can read this channel'
                  : 'Village chat is open during discussion'
                : 'Eliminated players only · no role spoilers'}
            </div>

            <div className="werewolf-chat-scroll">
              {gameState.events.slice(-8).map(event => (
                <div className={`werewolf-system-event event-${event.type}`} key={`event-${event.id}`}>
                  <span>{event.message}</span>
                </div>
              ))}
              {gameState.chatMessages.map(message => (
                <div className={`werewolf-chat-message ${message.senderId === myPlayerId ? 'is-mine' : ''}`} key={message.id}>
                  <AnimalAvatarBadge avatar={message.senderAvatar} size={27} showBorder={false} />
                  <div>
                    <span className="werewolf-chat-sender">{message.senderName}<time>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time></span>
                    <p>{message.text}</p>
                  </div>
                </div>
              ))}
              {gameState.chatMessages.length === 0 && (
                <div className="werewolf-chat-empty">
                  <MessageCircle size={20} />
                  <span>No messages yet. Your channel is private to the eligible players.</span>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            <form className="werewolf-chat-form" onSubmit={sendChat}>
              <input
                value={chatText}
                onChange={event => setChatText(event.target.value)}
                maxLength={400}
                disabled={!canChat}
                placeholder={canChat ? 'Send a message…' : 'Chat is closed in this phase'}
                aria-label="Chat message"
              />
              <button type="submit" disabled={!canChat || !chatText.trim()} aria-label="Send message">
                <Send size={17} />
              </button>
            </form>
          </aside>
        </div>

        <button
          type="button"
          className="werewolf-mobile-chat-toggle"
          onClick={() => setMobileChatOpen(value => !value)}
        >
          <MessageCircle size={18} />
          {mobileChatOpen ? 'CLOSE COMMS' : 'OPEN COMMS'}
          {!mobileChatOpen && unreadCount > 0 && <span>{unreadCount > 9 ? '9+' : unreadCount}</span>}
        </button>
      </div>
    </div>
  );
};
