import { Player } from '../src/types/game';

export function shufflePlayers(players: Player[]): Player[] {
  const shuffled = [...players];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function createFairTurnOrder(
  players: Player[],
  previousWinnerId: string | null,
  hasPlayedBefore: boolean
): Player[] {
  if (!hasPlayedBefore || !previousWinnerId) {
    return shufflePlayers(players);
  }

  const winner = players.find(player => player.id === previousWinnerId);
  if (!winner) return shufflePlayers(players);

  const others = shufflePlayers(players.filter(player => player.id !== previousWinnerId));
  return [...others, winner];
}
