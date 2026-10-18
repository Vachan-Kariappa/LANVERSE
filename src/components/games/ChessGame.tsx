import React, { useState, useEffect } from 'react';
import { Flag, Palette, History } from 'lucide-react';
import { ChessBoardTheme, ChessGameState, ChessPieceSet, Player } from '../../types/game';
import { AnimalAvatarBadge } from '../brand/AnimalAvatars';
import { soundService } from '../../services/sound';
import { socketService } from '../../services/socket';
import { getChessInteractionState } from '../../chessInteraction';

interface ChessGameProps {
  gameState: ChessGameState;
  myPlayerId: string;
  players: Player[];
  onAction: (action: string, data?: any) => void;
  boardTheme: ChessBoardTheme;
  pieceSet: ChessPieceSet;
  onChangeBoardTheme: (theme: ChessBoardTheme) => void;
  onChangePieceSet: (set: ChessPieceSet) => void;
}

// Unicode / SVG style pieces for Classic, Retro-Comic, and Pixel-Arcade
const PIECE_SYMBOLS: Record<string, string> = {
  p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚',
  P: '♙', R: '♖', N: '♘', B: '♗', Q: '♕', K: '♔'
};

const BOARD_THEME_COLORS: Record<ChessBoardTheme, { light: string; dark: string; border: string }> = {
  'classic-wood': { light: '#F0D9B5', dark: '#B58863', border: '#8B5A2B' },
  'ivory-sage': { light: '#FFFDF7', dark: '#A8B89A', border: '#292B28' },
  'midnight': { light: '#3B4252', dark: '#2E3440', border: '#71A8A0' },
  'arcade-neon': { light: '#201A3D', dark: '#0D0A1A', border: '#FF2A85' }
};

export const ChessGame: React.FC<ChessGameProps> = ({
  gameState,
  myPlayerId,
  players,
  onAction,
  boardTheme,
  pieceSet,
  onChangeBoardTheme,
  onChangePieceSet
}) => {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [serverNow, setServerNow] = useState(socketService.getServerTime());

  useEffect(() => {
    const timer = setInterval(() => setServerNow(socketService.getServerTime()), 100);
    return () => clearInterval(timer);
  }, []);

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
  const { legalDestinations, checkedKingSquare } = getChessInteractionState(gameState.fen, selectedSquare);
  const elapsedSinceSnapshot = gameState.clock.activeColor
    ? Math.max(0, serverNow - gameState.clock.lastUpdateTimestamp)
    : 0;
  const whiteClock = Math.max(0, gameState.clock.whiteRemainingMs - (gameState.clock.activeColor === 'w' ? elapsedSinceSnapshot : 0));
  const blackClock = Math.max(0, gameState.clock.blackRemainingMs - (gameState.clock.activeColor === 'b' ? elapsedSinceSnapshot : 0));

  useEffect(() => {
    setSelectedSquare(null);
  }, [gameState.fen]);

  const handleSquareClick = (square: string, piece: string | null) => {
    if (!isMyTurn) return;

    if (!selectedSquare) {
      // Must click on own piece
      if (!piece) return;
      const isWhitePiece = piece === piece.toUpperCase();
      if ((amIWhite && isWhitePiece) || (!amIWhite && !isWhitePiece)) {
        soundService.playClick();
        setSelectedSquare(square);
      }
      return;
    }

    if (selectedSquare === square) {
      setSelectedSquare(null);
      return;
    }

    if (!legalDestinations.includes(square)) {
      if (piece) {
        const isWhitePiece = piece === piece.toUpperCase();
        if ((amIWhite && isWhitePiece) || (!amIWhite && !isWhitePiece)) {
          setSelectedSquare(square);
          return;
        }
      }
      setSelectedSquare(null);
      return;
    }

    // Attempt move
    soundService.playMove();
    onAction('MOVE', {
      from: selectedSquare,
      to: square,
      promotion: 'q',
      expectedFen: gameState.fen
    });
    setSelectedSquare(null);
  };

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const themeColors = BOARD_THEME_COLORS[boardTheme];

  // Flip board if player is black
  const rowIndices = amIWhite ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const colIndices = amIWhite ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];

  return (
    <div className="flex flex-col xl:flex-row items-center xl:items-start justify-center gap-6 max-w-6xl mx-auto p-2 md:p-4 animate-fadeIn">
      
      {/* Board & Player Clocks Column */}
      <div className="flex flex-col items-center gap-3 w-full max-w-[540px]">
        
        {/* Top Player (Opponent) Bar */}
        <div className={`w-full p-2.5 rounded-lg border-2 border-[var(--border)] flex items-center justify-between transition-all ${
          gameState.turn === (amIWhite ? 'b' : 'w')
            ? 'bg-[var(--accent-primary)]/15 border-[var(--accent-primary)] shadow-[2px_2px_0px_var(--shadow-color)]'
            : 'bg-[var(--surface)]'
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
          className="relative w-full aspect-square border-4 rounded-lg shadow-[4px_4px_0px_var(--shadow-color)] overflow-hidden select-none"
          style={{ borderColor: themeColors.border }}
        >
          <div data-game-board="chess" className="grid grid-cols-8 grid-rows-8 w-full h-full">
            {rowIndices.map(r => {
              const rank = 8 - r;
              return colIndices.map(c => {
                const file = files[c];
                const square = `${file}${rank}`;
                const piece = board[r][c];
                const isLight = (r + c) % 2 === 0;
                const isSelected = selectedSquare === square;
                const isLegalDestination = legalDestinations.includes(square);
                const isCheckedKing = checkedKingSquare === square;

                return (
                  <button
                    key={square}
                    type="button"
                    onClick={() => handleSquareClick(square, piece)}
                    className="relative flex items-center justify-center p-0 m-0 w-full h-full cursor-pointer transition-colors focus:outline-none"
                    style={{
                      backgroundColor: isSelected
                        ? '#F6E05E'
                        : isCheckedKing
                        ? '#ef4444'
                        : isLight
                        ? themeColors.light
                        : themeColors.dark,
                      boxShadow: isCheckedKing ? 'inset 0 0 0 5px rgba(127, 0, 0, 0.75), 0 0 18px 5px rgba(239, 68, 68, 0.85)' : undefined
                    }}
                    aria-label={`${square}${isCheckedKing ? ', king in check' : ''}${isLegalDestination ? ', legal move destination' : ''}`}
                  >
                    {isLegalDestination && (
                      <span
                        aria-hidden="true"
                        className={`absolute z-10 rounded-full pointer-events-none ${
                          piece ? 'inset-1 border-[5px] border-emerald-600/75' : 'h-4 w-4 bg-emerald-700/65 shadow-[0_0_0_3px_rgba(255,255,255,0.4)]'
                        }`}
                      />
                    )}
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

                    {/* Piece Rendering */}
                    {piece && (
                      <span
                        className={`text-3xl sm:text-4xl md:text-5xl drop-shadow select-none ${
                          pieceSet === 'pixel-arcade' ? 'font-pixel' : ''
                        } ${
                          piece === piece.toUpperCase()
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

        {/* Bottom Player (You) Bar */}
        <div className={`w-full p-2.5 rounded-lg border-2 border-[var(--border)] flex items-center justify-between transition-all ${
          gameState.turn === (amIWhite ? 'w' : 'b')
            ? 'bg-[var(--accent-primary)]/15 border-[var(--accent-primary)] shadow-[2px_2px_0px_var(--shadow-color)]'
            : 'bg-[var(--surface)]'
        }`}>
          <div className="flex items-center gap-2.5">
            <AnimalAvatarBadge avatar={(amIWhite ? whitePlayer : blackPlayer)?.avatar || 'dog'} size={38} />
            <div>
              <div className="flex items-center gap-1.5 font-bold text-sm">
                <span>{(amIWhite ? whitePlayer : blackPlayer)?.name || 'You'}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--accent-primary)] text-white font-bold">
                  {amIWhite ? 'White (You)' : 'Black (You)'}
                </span>
              </div>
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

        {/* Check & Status Banner */}
        {gameState.isCheck && (
          <div className="w-full py-1.5 px-3 rounded-md bg-rose-500 text-white font-mono text-xs font-bold text-center tracking-wider animate-bounce">
            ⚠️ CHECK! King is under attack!
          </div>
        )}
      </div>

      {/* Right Sidebar: Customization Controls & Move History */}
      <div className="w-full max-w-[340px] space-y-4">
        
        {/* Visual Customization Card */}
        <div className="retro-box rounded-xl p-4 bg-[var(--surface)] space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-1.5 font-bold text-xs font-mono uppercase">
              <Palette className="w-4 h-4 text-[var(--accent-primary)]" />
              Board & Piece Art
            </div>
            <button
              onClick={() => setShowThemePicker(!showThemePicker)}
              className="text-[11px] font-mono text-[var(--accent-primary)] hover:underline"
            >
              {showThemePicker ? 'Collapse' : 'Customize'}
            </button>
          </div>

          {showThemePicker && (
            <div className="space-y-3 text-xs">
              <div>
                <span className="font-mono text-[11px] text-[var(--text-secondary)] block mb-1">
                  Board Color Style:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['classic-wood', 'ivory-sage', 'midnight', 'arcade-neon'] as ChessBoardTheme[]).map(theme => (
                    <button
                      key={theme}
                      onClick={() => {
                        soundService.playClick();
                        onChangeBoardTheme(theme);
                      }}
                      className={`p-1.5 rounded border text-[11px] font-mono capitalize text-left flex items-center gap-1.5 ${
                        boardTheme === theme
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-secondary)] font-bold'
                          : 'border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]/50'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded border"
                        style={{ backgroundColor: BOARD_THEME_COLORS[theme].dark }}
                      />
                      <span>{theme.replace('-', ' ')}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-mono text-[11px] text-[var(--text-secondary)] block mb-1">
                  Chess Piece Set:
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['classic', 'retro-comic', 'pixel-arcade'] as ChessPieceSet[]).map(set => (
                    <button
                      key={set}
                      onClick={() => {
                        soundService.playClick();
                        onChangePieceSet(set);
                      }}
                      className={`p-1.5 rounded border text-[11px] font-mono capitalize text-center ${
                        pieceSet === set
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-secondary)] font-bold'
                          : 'border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]/50'
                      }`}
                    >
                      {set.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Resign button */}
          <div className="pt-1">
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to resign the chess match?')) {
                  soundService.playLoss();
                  onAction('RESIGN');
                }
              }}
              className="retro-btn w-full py-1.5 px-3 rounded text-xs text-rose-600 dark:text-rose-400 flex items-center justify-center gap-1.5"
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
