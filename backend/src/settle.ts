import type { PlayerRound } from "@game/models/PlayerRound";
import type { SettledRound } from "@game/models/SettledRound";

/** What settling a round reads: each bidder's value and balance, each bid (or null), and the round's tie-break order. */
export interface RoundInputs {
  own: Record<string, { balance: number; value?: number }>;
  bids: Record<string, { bid: number | null }>;
  tieBreak: number[];
}

/**
 * The winner: the highest bid; among equal highest bids, the first in the
 * tie-break order. A bidder with no bid cannot win; with no bids, nobody wins.
 */
export function winnerOf(bids: RoundInputs["bids"], tieBreak: number[]): number | null {
  const placed = Object.entries(bids).filter(([, { bid }]) => bid !== null).map(([player, { bid }]) => [Number(player), bid!] as const);
  if (!placed.length) return null;
  const highest = Math.max(...placed.map(([, bid]) => bid));
  const tied = placed.filter(([, bid]) => bid === highest).map(([player]) => player);
  return tieBreak.find((player) => tied.includes(player))!;
}

/** The round settled: the price is the winning bid; the winner earns value - price, everyone else 0. */
export function settle({ own, bids, tieBreak }: RoundInputs): SettledRound {
  const winner = winnerOf(bids, tieBreak);
  const price = winner === null ? null : bids[winner]!.bid!;
  const players: Record<string, PlayerRound> = {};
  for (const [key, { balance, value }] of Object.entries(own)) {
    const won = Number(key) === winner;
    const payoff = won ? value! - price! : 0;
    players[key] = { value: value!, bid: bids[key]?.bid ?? null, won, payoff, balance: balance + payoff };
  }
  return { price, players };
}

/** The round as one bidder may see it: the price, and only their own entry. */
export function seenBy(settled: SettledRound, playerNumber: number): SettledRound {
  return { price: settled.price, players: { [playerNumber]: settled.players[playerNumber]! } };
}
