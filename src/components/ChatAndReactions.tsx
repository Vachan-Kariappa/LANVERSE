import React, { useState, useRef, useEffect } from 'react';
import { Send, Smile, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import { ChatMessage, ReactionItem } from '../types/game';
import { AnimalAvatarBadge } from './brand/AnimalAvatars';
import { soundService } from '../services/sound';

interface ChatAndReactionsProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onSendReaction: (emoji: string) => void;
  reactions: ReactionItem[];
  isCollapsible?: boolean;
}

const QUICK_REACTIONS = ['🐱', '🔥', '👏', '👑', '💥', '⚡', '🎉', '🏆'];

export const ChatAndReactions: React.FC<ChatAndReactionsProps> = ({
  messages,
  onSendMessage,
  onSendReaction,
  reactions,
  isCollapsible = false
}) => {
  const [inputText, setInputText] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    submitMessage();
  };

  const submitMessage = () => {
    if (!inputText.trim()) return;
    soundService.playClick();
    onSendMessage(inputText);
    setInputText('');
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitMessage();
    }
  };

  const handleReactionClick = (emoji: string) => {
    soundService.playReaction();
    onSendReaction(emoji);
  };

  return (
    <div className="relative flex flex-col h-full retro-box rounded-xl overflow-hidden bg-[var(--surface)]">
      
      {/* Floating Reactions Overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
        {reactions.map(rx => (
          <div
            key={rx.id}
            className="absolute bottom-12 animate-float-up text-3xl select-none"
            style={{ left: `${rx.x}%` }}
          >
            {rx.emoji}
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-[var(--bg-secondary)] border-b-2 border-[var(--border)] shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[var(--accent-primary)]" />
          <span className="text-xs font-bold font-mono uppercase tracking-wider">
            Room Chat & Reactions
          </span>
        </div>

        {isCollapsible && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {isCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      {!isCollapsed && (
        <>
          {/* Messages Feed */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2 text-xs min-h-[160px] max-h-[300px]">
            {messages.length === 0 ? (
              <div className="text-center py-6 text-[var(--text-secondary)] font-mono text-[11px]">
                No messages yet. Say hello or send a reaction!
              </div>
            ) : (
              messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2 ${
                    msg.isSystem ? 'bg-[var(--bg-secondary)]/60 p-1.5 rounded border border-[var(--border-subtle)]' : ''
                  }`}
                >
                  {!msg.isSystem && (
                    <AnimalAvatarBadge avatar={msg.senderAvatar} size={24} showBorder={false} />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className={`font-bold truncate ${msg.isSystem ? 'text-[var(--accent-primary)] font-mono text-[11px]' : 'text-[var(--text-primary)]'}`}>
                        {msg.senderName}
                      </span>
                      <span className="text-[10px] text-[var(--text-secondary)] font-mono">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="text-[var(--text-primary)] break-words mt-0.5">
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Reaction Bar */}
          <div className="px-3 py-1.5 bg-[var(--bg-secondary)]/50 border-t border-[var(--border-subtle)] flex items-center justify-between gap-1 overflow-x-auto shrink-0">
            <span className="text-[10px] font-mono text-[var(--text-secondary)] flex items-center gap-0.5 mr-1 shrink-0">
              <Smile className="w-3 h-3" /> React:
            </span>
            <div className="flex items-center gap-1.5">
              {QUICK_REACTIONS.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleReactionClick(emoji)}
                  className="text-base hover:scale-125 active:scale-95 transition-transform p-0.5 rounded hover:bg-[var(--surface)]"
                  title={`Send ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-2 border-t-2 border-[var(--border)] bg-[var(--surface)] flex items-center gap-1.5 shrink-0">
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Send message to room..."
              maxLength={200}
              className="flex-1 px-3 py-1.5 text-xs rounded-md bg-[var(--bg-secondary)] border border-[var(--border)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] font-medium"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-1.5 rounded-md bg-[var(--accent-primary)] text-white border border-[var(--border)] disabled:opacity-40 hover:opacity-90 active:scale-95 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </>
      )}

    </div>
  );
};
