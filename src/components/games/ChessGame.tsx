import React, { useState, useEffect } from 'react';
import { Flag, Palette, History } from 'lucide-react';
import { ChessGameState, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';
import { appearanceService, ChessAppearance } from '../../services/appearance';
import { AppearanceButton } from '../appearance/AppearanceButton';

interface ChessGameProps {
  gameState: ChessGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
}

const PIECE_SYMBOLS: Record<string, string> = {
  p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚',
  P: '♙', R: '♖', N: '♘', B: '♗', Q: '♕', K: '♔'
};

const BOARD_THEME_COLORS: Record<ChessAppearance['boardTheme'], { light: string; dark: string; border: string }> = {
  'classic-wood': { light: '#F0D9B5', dark: '#B58863', border: '#8B5A2B' },
  'midnight-neon': { light: '#201A3D', dark: '#0D0A1A', border: '#00F0FF' },
  'sakura': { light: '#FFF0F5', dark: '#DB7093', border: '#FF69B4' },
  'royal-gold': { light: '#FDF6E2', dark: '#2A2314', border: '#FFD700' },
  'slate-minimal': { light: '#F1F5F9', dark: '#475569', border: '#0F172A' }
};

const HIGHLIGHT_COLORS: Record<ChessAppearance['highlightStyle'], string> = {
  'warm-amber': '#F59E0B',
  'soft-emerald': '#10B981',
  'electric-cyan': '#06B6D4',
  'neon-pink': '#EC4899'
};

export const ChessGame: React.FC<ChessGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction
}) => {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [appearance, setAppearance] = useState<ChessAppearance>(() => appearanceService.getAppearance('chess'));

  // Subscribe to live appearance changes
  useEffect(() => {
    return appearanceService.subscribe(() => {
      setAppearance(appearanceService.getAppearance('chess'));
    });
  }, []);

  // Local clock countdown interpolation
  const [whiteClock, setWhiteClock] = useState(gameState.clock.whiteRemainingMs);
  const [blackClock, setBlackClock] = useState(gameState.clock.blackRemainingMs);

  useEffect(() => {
    setWhiteClock(gameState.clock.whiteRemainingMs);
    setBlackClock(gameState.clock.blackRemainingMs);
  }, [gameState.clock.whiteRemainingMs, gameState.clock.blackRemainingMs]);

  useEffect(() => {
    if (!gameState.clock.isTimed || !gameState.clock.activeColor) return;

    const interval = setInterval(() => {
      if (gameState.clock.activeColor === 'w') {
        setWhiteClock(prev => Math.max(0, prev - 100));
      } else if (gameState.clock.activeColor === 'b') {
        setBlackClock(prev => Math.max(0, prev - 100));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [gameState.clock.activeColor, gameState.clock.isTimed]);

  const whitePlayer = players.find(p => p.id === gameState.players.white) || players[0];
  const blackPlayer = players.find(p => p.id === gameState.players.black) || players[1];

  const amIWhite = myPlayerId === gameState.players.white;
  const isMyTurn = (gameState.turn === 'w' && amIWhite) || (gameState.turn === 'b' && !amIWhite);

  const formatTime = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Parse FEN into 8x8 array
  const parseFenBoard = (fen: string): (string | null)[][] => {
    const boardRows: (string | null)[][] = [];
    const placement = fen.split(' ')[0];
    const rows = placement.split('/');

    for (const rowStr of rows) {
      const row: (string | null)[] = [];
      for (const ch of rowStr) {
        if (/\d/.test(ch)) {
          const emptyCount = parseInt(ch, 10);
          for (let i = 0; i < emptyCount; i++) row.push(null);
        } else {
          row.push(ch);
        }
      }
      boardRows.push(row);
    }
    return boardRows;
  };

  const board = parseFenBoard(gameState.fen);
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  const rowIndices = amIWhite ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const colIndices = amIWhite ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];

  const handleSquareClick = (square: string, piece: string | null) => {
    if (!isMyTurn) return;

    if (!selectedSquare) {
      if (piece) {
        const isWhitePiece = piece === piece.toUpperCase();
        if ((amIWhite && isWhitePiece) || (!amIWhite && !isWhitePiece)) {
          soundService.playClick();
          setSelectedSquare(square);
        }
      }
    } else {
      if (selectedSquare === square) {
        setSelectedSquare(null);
        return;
      }

      // Check if clicking another friendly piece
      if (piece) {
        const isWhitePiece = piece === piece.toUpperCase();
        if ((amIWhite && isWhitePiece) || (!amIWhite && !isWhitePiece)) {
          soundService.playClick();
          setSelectedSquare(square);
          return;
        }
      }

      // Attempt move
      soundService.playTurn();
      onAction('MOVE', { from: selectedSquare, to: square });
      setSelectedSquare(null);
    }
  };

  const themeColors = BOARD_THEME_COLORS[appearance.boardTheme] || BOARD_THEME_COLORS['classic-wood'];
  const highlightColor = HIGHLIGHT_COLORS[appearance.highlightStyle] || '#F59E0B';

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fadeIn">
      
      {/* Main Board Area (3 Columns on Large screens) */}
      <div className="lg:col-span-3 space-y-4">
        
        {/* Opponent Info Bar */}
        <div className={`p-3 rounded-xl border-2 flex items-center justify-between ${
          gameState.turn === (amIWhite ? 'b' : 'w')
            ? 'bg-[var(--surface)] border-[var(--accent-primary)] shadow-[2px_2px_0px_var(--shadow-color)]'
            : 'bg-[var(--surface-card)] border-[var(--border)]'
        }`}>
          <div className="flex items-center gap-2.5">
            <AnimalAvatarBadge avatar={(amIWhite ? blackPlayer : whitePlayer)?.avatar || 'parrot'} size={38} />
            <div>
              <div className="flex items-center gap-1.5 font-bold text-sm">
                <span>{(amIWhite ? blackPlayer : whitePlayer)?.name || 'Opponent'}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--badge-bg)] border border-[var(--border)]">
                  {amIWhite ? 'Black' : 'White'}
                </span>
              </div>
              {/* Captured piece icons */}
              <div className="text-xs font-mono text-[var(--text-secondary)] tracking-tight">
                {(amIWhite ? gameState.capturedBlack : gameState.capturedWhite).map((p, i) => (
                  <span key={i} className="mr-0.5">{PIECE_SYMBOLS[p] || p}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Clock */}
          {gameState.clock.isTimed && (
            <div className={`font-mono text-base font-extrabold px-3 py-1.5 rounded-lg border-2 ${
              gameState.turn === (amIWhite ? 'b' : 'w')
                ? 'bg-[var(--surface-card)] border-[var(--accent-primary)] text-[var(--accent-primary)] shadow-[2px_2px_0px_var(--accent-primary)]'
                : 'bg-[var(--bg-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
            }`}>
              {formatTime(amIWhite ? blackClock : whiteClock)}
            </div>
          )}
        </div>

        {/* The 8x8 Chessboard */}
        <div
          className="relative w-full aspect-square border-4 rounded-xl shadow-[6px_6px_0px_var(--shadow-color)] overflow-hidden select-none transition-all"
          style={{ borderColor: themeColors.border }}
        >
          <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
            {rowIndices.map(r => {
              const rank = 8 - r;
              return colIndices.map(c => {
                const file = files[c];
                const square = `${file}${rank}`;
                const piece = board[r][c];
                const isLight = (r + c) % 2 === 0;
                const isSelected = selectedSquare === square;

                return (
                  <button
                    key={square}
                    type="button"
                    onClick={() => handleSquareClick(square, piece)}
                    className="relative flex items-center justify-center p-0 m-0 w-full h-full cursor-pointer transition-colors focus:outline-none"
                    style={{
                      backgroundColor: isSelected
                        ? highlightColor
                        : isLight
                        ? themeColors.light
                        : themeColors.dark
                    }}
                  >
                    {/* Rank / File labels on edges */}
                    {c === (amIWhite ? 0 : 7) && (
                      <span className={`absolute top-0.5 left-1 text-[9px] font-mono font-bold ${isLight ? 'text-black/50' : 'text-white/50'}`}>
                        {rank}
                      </span>
                    )}
                    {r === (amIWhite ? 7 : 0) && (
                      <span className={`absolute bottom-0.5 right-1 text-[9px] font-mono font-bold ${isLight ? 'text-black/50' : 'text-white/50'}`}>
                        {file}
                      </span>
                    )}

                    {/* Piece Rendering with Cosmetic Variations */}
                    {piece && (
                      <span
                        className={`text-3xl sm:text-4xl md:text-5xl select-none transition-transform ${
                          appearance.pieceSet === 'arcade' ? 'font-mono scale-95' : ''
                        } ${
                          appearance.pieceSet === 'minimal' ? 'font-sans tracking-tight' : ''
                        } ${
                          appearance.pieceSet === 'neon'
                            ? piece === piece.toUpperCase()
                              ? 'text-cyan-200 drop-shadow-[0_0_8px_rgba(6,182,212,0.9)]'
                              : 'text-fuchsia-300 drop-shadow-[0_0_8px_rgba(217,70,239,0.9)]'
                            : piece === piece.toUpperCase()
                            ? 'text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]'
                            : 'text-zinc-900 drop-shadow-[0_1px_1px_rgba(255,255,255,0.7)]'
                        }`}
                      >
                        {PIECE_SYMBOLS[piece] || piece}
                      </span>
                    )}
                  </button>
                );
              });
            })}
          </div>
        </div>

        {/* My Player Info Bar */}
        <div className={`p-3 rounded-xl border-2 flex items-center justify-between ${
          gameState.turn === (amIWhite ? 'w' : 'b')
            ? 'bg-[var(--surface)] border-[var(--accent-primary)] shadow-[2px_2px_0px_var(--shadow-color)]'
            : 'bg-[var(--surface-card)] border-[var(--border)]'
        }`}>
          <div className="flex items-center gap-2.5">
            <AnimalAvatarBadge avatar={(amIWhite ? whitePlayer : blackPlayer)?.avatar || 'dog'} size={38} />
            <div>
              <div className="flex items-center gap-1.5 font-bold text-sm">
                <span>{(amIWhite ? whitePlayer : blackPlayer)?.name || 'You'} (You)</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--badge-bg)] border border-[var(--border)]">
                  {amIWhite ? 'White' : 'Black'}
                </span>
                {isMyTurn && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500 text-white font-bold animate-pulse">
                    Your Turn!
                  </span>
                )}
              </div>
              {/* Captured piece icons */}
              <div className="text-xs font-mono text-[var(--text-secondary)] tracking-tight">
                {(amIWhite ? gameState.capturedWhite : gameState.capturedBlack).map((p, i) => (
                  <span key={i} className="mr-0.5">{PIECE_SYMBOLS[p] || p}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Clock */}
          {gameState.clock.isTimed && (
            <div className={`font-mono text-base font-extrabold px-3 py-1.5 rounded-lg border-2 ${
              gameState.turn === (amIWhite ? 'w' : 'b')
                ? 'bg-[var(--surface-card)] border-[var(--accent-primary)] text-[var(--accent-primary)] shadow-[2px_2px_0px_var(--accent-primary)]'
                : 'bg-[var(--bg-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
            }`}>
              {formatTime(amIWhite ? whiteClock : blackClock)}
            </div>
          )}
        </div>

      </div>

      {/* Sidebar: Game Controls, Appearance Customization & Move History */}
      <div className="space-y-4">
        
        {/* Status / Check Box */}
        <div className="retro-box rounded-xl p-4 bg-[var(--surface)] space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
            <span className="font-bold text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
              Match Status
            </span>
            <span className="text-xs font-mono font-bold text-[var(--accent-primary)]">
              {gameState.turn === 'w' ? "White's Turn" : "Black's Turn"}
            </span>
          </div>

          {gameState.isCheck && !gameState.isCheckmate && (
            <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold text-center">
              ⚠️ CHECK! King is under attack
            </div>
          )}

          {gameState.isCheckmate && (
            <div className="p-2 rounded bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 font-mono text-xs font-bold text-center">
              👑 CHECKMATE! Match concluded.
            </div>
          )}

          {gameState.isDraw && (
            <div className="p-2 rounded bg-zinc-500/10 border border-zinc-500/30 text-zinc-600 dark:text-zinc-400 font-mono text-xs font-bold text-center">
              🤝 DRAW: {gameState.drawReason || 'Stalemate'}
            </div>
          )}

          {/* Dedicated In-Game Appearance Customization Button */}
          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-[var(--text-secondary)]">
              Board & Pieces:
            </span>
            <AppearanceButton gameId="chess" label="Customize" />
          </div>

          {/* Resign button */}
          <div className="pt-2 border-t border-[var(--border-subtle)]">
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to resign the chess match?')) {
                  soundService.playLoss();
                  onAction('RESIGN');
                }
              }}
              className="retro-btn w-full py-1.5 px-3 rounded text-xs text-rose-600 dark:text-rose-400 flex items-center justify-center gap-1.5 font-bold"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Resign Match</span>
            </button>
          </div>
        </div>

        {/* Move History */}
        <div className="retro-box rounded-xl p-4 bg-[var(--surface)] space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-xs font-mono uppercase pb-2 border-b border-[var(--border-subtle)]">
            <History className="w-4 h-4 text-[var(--accent-primary)]" />
            Move Notation History ({gameState.history.length})
          </div>
          <div className="max-h-[220px] overflow-y-auto text-xs font-mono space-y-1 p-1">
            {gameState.history.length === 0 ? (
              <span className="text-[var(--text-secondary)] text-[11px]">No moves made yet.</span>
            ) : (
              <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                {gameState.history.map((move, idx) => (
                  <div key={idx} className="flex items-center gap-1">
                    <span className="text-[var(--text-secondary)] text-[10px] w-6">
                      {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}.` : ''}
                    </span>
                    <span className="font-bold text-[var(--text-primary)]">{move}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
