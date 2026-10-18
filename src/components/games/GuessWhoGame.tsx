import React, { useState } from 'react';
import { Eye, HelpCircle, Check, X, ShieldAlert, Sparkles } from 'lucide-react';
import { GuessWhoGameState, PersonaCharacter, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';

interface GuessWhoGameProps {
  gameState: GuessWhoGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const COMMON_QUESTIONS = [
  'Is your persona female?',
  'Does your persona wear glasses?',
  'Does your persona wear a hat?',
  'Does your persona have facial hair?',
  'Does your persona have blonde hair?',
  'Does your persona have black hair?',
  'Does your persona have brown hair?',
  'Is your persona smiling?'
];

export const GuessWhoGame: React.FC<GuessWhoGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const [customQuestion, setCustomQuestion] = useState('');
  const [selectedAccuseId, setSelectedAccuseId] = useState<number | null>(null);
  const [showAccuseConfirm, setShowAccuseConfirm] = useState(false);

  const isMyTurn = gameState.currentTurn === myPlayerId;
  const currentTurnPlayer = players.find(p => p.id === gameState.currentTurn);
  const mySecret = gameState.assignedPersonas[myPlayerId];
  const myFlippedIds = gameState.flippedCards[myPlayerId] || [];

  const handleToggleFlip = (charId: number) => {
    soundService.playClick();
    onAction('FLIP', { characterId: charId });
  };

  const handleAsk = (q: string) => {
    if (!isMyTurn || gameState.gameStatus !== 'asking') return;
    soundService.playMove();
    onAction('ASK', { question: q });
    setCustomQuestion('');
  };

  const handleAnswer = (answer: 'yes' | 'no') => {
    if (!gameState.currentQuestionId) return;
    soundService.playTurn();
    onAction('ANSWER', { answer, questionId: gameState.currentQuestionId });
  };

  const handleConfirmAccusation = () => {
    if (!selectedAccuseId) return;
    soundService.playWin();
    onAction('ACCUSE', { characterId: selectedAccuseId });
    setShowAccuseConfirm(false);
  };

  return (
    <div className="flex flex-col xl:flex-row items-center xl:items-start justify-center gap-6 max-w-6xl mx-auto p-2 sm:p-4 animate-fadeIn">
      
      {/* 20 Mystery Personas Roster Grid */}
      <div className="retro-box rounded-2xl p-4 sm:p-5 bg-[var(--surface)] w-full max-w-2xl shadow-[4px_4px_0px_var(--shadow-color)] space-y-3">
        <div className="flex items-center justify-between pb-2 border-b-2 border-[var(--border)]">
          <div>
            <h3 className="font-arcade text-base uppercase text-[var(--text-primary)]">
              Mystery Persona Board (20)
            </h3>
            <p className="text-[11px] font-mono text-[var(--text-secondary)]">
              Click character cards to flip them down as you rule them out
            </p>
          </div>
          <div className="text-xs font-mono font-bold bg-[var(--bg-secondary)] px-2.5 py-1 rounded border border-[var(--border)]">
            Active: {20 - myFlippedIds.length} / 20
          </div>
        </div>

        {/* 4 rows x 5 columns = 20 cards */}
        <div data-game-board="mystery-persona" className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 rounded-xl p-2">
          {gameState.characters.map(char => {
            const isFlipped = myFlippedIds.includes(char.id);

            return (
              <button
                key={char.id}
                type="button"
                data-persona-card
                onClick={() => handleToggleFlip(char.id)}
                className={`relative p-2 rounded-xl border-2 transition-all flex flex-col items-center justify-between min-h-[96px] sm:min-h-[110px] ${
                  isFlipped
                    ? 'bg-zinc-800 border-zinc-950 opacity-40 grayscale scale-95'
                    : 'bg-[var(--surface-card)] border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)] hover:-translate-y-1'
                }`}
              >
                {/* Character Icon / Hair / Face Visual */}
                <div data-persona-portrait className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-black flex items-center justify-center relative overflow-hidden bg-amber-100">
                  <span className="text-lg sm:text-xl">
                    {char.traits.gender === 'female' ? '👩' : '👨'}
                  </span>
                  {char.traits.hasHat && (
                    <span className="absolute top-0 text-[10px]">🎩</span>
                  )}
                  {char.traits.hasGlasses && (
                    <span className="absolute bottom-1 text-[10px]">👓</span>
                  )}
                </div>

                <span className="font-bold text-xs mt-1 text-[var(--text-primary)] truncate max-w-full">
                  {char.name}
                </span>

                {/* Trait keywords */}
                <span className="text-[9px] font-mono text-[var(--text-secondary)] capitalize leading-none">
                  {char.traits.hairColor} hair
                </span>

                {isFlipped && (
                  <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center">
                    <X className="w-6 h-6 text-rose-500 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Sidebar: Your Secret Card, Question Flow & Accusation */}
      <div className="w-full max-w-[340px] space-y-4">
        
        {/* Your Secret Identity Card */}
        {mySecret && (
          <div className="retro-box rounded-xl p-4 bg-[var(--bg-secondary)] border-2 border-[var(--accent-primary)] shadow-[3px_3px_0px_var(--accent-primary)] space-y-2">
            <div className="flex items-center justify-between pb-1 border-b border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono uppercase font-bold text-[var(--accent-primary)] flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> Your Secret Identity
              </span>
              <span className="text-[10px] font-mono text-emerald-600 font-bold">Keep Hidden!</span>
            </div>

            <div className="flex items-center gap-3 bg-[var(--surface)] p-2.5 rounded-lg border border-[var(--border)]">
              <div className="w-12 h-12 rounded-full border-2 border-black bg-amber-100 flex items-center justify-center text-2xl">
                {mySecret.traits.gender === 'female' ? '👩' : '👨'}
              </div>
              <div className="text-xs">
                <div className="font-bold text-sm text-[var(--text-primary)]">{mySecret.name}</div>
                <div className="font-mono text-[10px] text-[var(--text-secondary)]">
                  {mySecret.traits.gender}, {mySecret.traits.hairColor} hair,{' '}
                  {mySecret.traits.hasGlasses ? 'glasses' : 'no glasses'},{' '}
                  {mySecret.traits.hasHat ? 'hat' : 'no hat'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Turn Action / Question Asking & Answering Flow */}
        <div className="retro-box rounded-xl p-4 bg-[var(--surface)] space-y-3">
          <div className="flex items-center gap-1.5 font-bold text-xs font-mono uppercase pb-2 border-b border-[var(--border-subtle)]">
            <HelpCircle className="w-4 h-4 text-[var(--accent-primary)]" />
            Deduction & Questions
          </div>

          {/* Pending Answer to Give */}
          {gameState.gameStatus === 'answering' && (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/60 border-2 border-amber-400 space-y-2">
              <span className="text-[11px] font-mono font-bold text-amber-900 dark:text-amber-200 block">
                {gameState.currentQuestionAskerId === myPlayerId ? 'Your question:' : `${players.find(player => player.id === gameState.currentQuestionAskerId)?.name || 'Opponent'} asks:`}
              </span>
              <p className="text-xs font-bold text-[var(--text-primary)]">
                "{gameState.currentQuestion}"
              </p>

              {gameState.currentQuestionAskerId !== myPlayerId ? (
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => handleAnswer('yes')}
                    className="flex-1 py-1.5 rounded bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1 shadow"
                  >
                    <Check className="w-3.5 h-3.5" /> YES
                  </button>
                  <button
                    onClick={() => handleAnswer('no')}
                    className="flex-1 py-1.5 rounded bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs flex items-center justify-center gap-1 shadow"
                  >
                    <X className="w-3.5 h-3.5" /> NO
                  </button>
                </div>
              ) : (
                <span className="text-[10px] font-mono text-[var(--text-secondary)] italic">
                  Waiting for opponent to answer...
                </span>
              )}
            </div>
          )}

          {/* Ask Question (when it's your turn and game is asking) */}
          {gameState.gameStatus === 'asking' && isMyTurn && (
            <div className="space-y-2">
              <span className="text-[11px] font-mono text-[var(--text-secondary)] block">
                Select a trait question:
              </span>
              <div className="space-y-1 max-h-[160px] overflow-y-auto pr-1">
                {COMMON_QUESTIONS.map(q => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleAsk(q)}
                    className="w-full text-left text-xs p-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:bg-[var(--surface-card)] transition-colors font-medium truncate"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Custom question input */}
              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="text"
                  value={customQuestion}
                  onChange={e => setCustomQuestion(e.target.value)}
                  placeholder="Or type custom question..."
                  className="flex-1 px-2.5 py-1.5 text-xs rounded border border-[var(--border)] bg-[var(--surface)] font-medium"
                />
                <button
                  type="button"
                  onClick={() => customQuestion.trim() && handleAsk(customQuestion.trim())}
                  disabled={!customQuestion.trim()}
                  className="retro-btn-primary text-xs px-2.5 py-1.5 rounded disabled:opacity-40"
                >
                  Ask
                </button>
              </div>
            </div>
          )}

          {gameState.gameStatus === 'asking' && !isMyTurn && (
            <div className="text-xs font-mono text-[var(--text-secondary)] text-center py-4">
              Waiting for {currentTurnPlayer?.name || 'opponent'} to ask a question...
            </div>
          )}

          <div data-guess-who-history className="space-y-1 border-t border-[var(--border-subtle)] pt-2">
            <span className="text-[10px] font-mono font-bold uppercase text-[var(--text-secondary)]">Question history</span>
            {gameState.questionLog.length === 0 ? (
              <p className="text-[11px] text-[var(--text-secondary)]">No questions answered yet.</p>
            ) : (
              <ol className="max-h-28 space-y-1 overflow-y-auto">
                {gameState.questionLog.slice(-5).reverse().map(entry => (
                  <li key={entry.id} className="rounded border border-[var(--border-subtle)] px-2 py-1 text-[11px]">
                    <span className="font-bold">{players.find(player => player.id === entry.askerId)?.name || 'Player'}:</span>{' '}
                    {entry.question}
                    <span className="ml-1 font-bold uppercase text-[var(--accent-primary)]">— {entry.answer}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Accuse Action */}
          <div className="pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setShowAccuseConfirm(true);
              }}
              className="w-full py-2 px-3 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white font-arcade text-xs tracking-wider flex items-center justify-center gap-1.5 shadow"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Make Final Accusation!</span>
            </button>
          </div>
        </div>

      </div>

      {/* Accusation Modal */}
      {showAccuseConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="retro-box-lg rounded-xl p-5 bg-[var(--surface)] max-w-sm w-full space-y-4 text-center">
            <h4 className="font-arcade text-base uppercase text-rose-500">
              🚨 Final Accusation Warning!
            </h4>
            <p className="text-xs text-[var(--text-secondary)] font-mono">
              Careful! If your accusation is correct, you win immediately. If wrong, you lose the game!
            </p>

            <div className="text-left space-y-1">
              <span className="text-xs font-bold font-mono">Who is your opponent's persona?</span>
              <select
                value={selectedAccuseId || ''}
                onChange={e => setSelectedAccuseId(parseInt(e.target.value, 10))}
                className="w-full p-2 text-sm rounded border-2 border-[var(--border)] bg-[var(--surface-card)] font-bold"
              >
                <option value="">Select Character...</option>
                {gameState.characters.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.traits.gender}, {c.traits.hairColor} hair)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAccuseConfirm(false)}
                className="retro-btn text-xs px-3 py-1.5 rounded"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAccusation}
                disabled={!selectedAccuseId}
                className="retro-btn-primary text-xs px-4 py-1.5 rounded bg-rose-600 hover:bg-rose-700 disabled:opacity-40"
              >
                Confirm Accusation!
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
