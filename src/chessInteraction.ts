import { Chess, type Square } from 'chess.js';

export function getChessInteractionState(fen: string, selectedSquare: string | null): {
  legalDestinations: string[];
  checkedKingSquare: string | null;
} {
  const chess = new Chess(fen);
  const legalDestinations = selectedSquare
    ? chess.moves({ square: selectedSquare as Square, verbose: true }).map(move => move.to)
    : [];
  const checkedKingSquare = chess.isCheck()
    ? chess.board().flat().find(piece => piece?.type === 'k' && piece.color === chess.turn())?.square || null
    : null;

  return { legalDestinations, checkedKingSquare };
}
