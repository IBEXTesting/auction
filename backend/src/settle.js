"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.winnerOf = winnerOf;
exports.settle = settle;
exports.seenBy = seenBy;
/**
 * The winner: the highest bid; among equal highest bids, the first in the
 * tie-break order. A bidder with no bid cannot win; with no bids, nobody wins.
 */
function winnerOf(bids, tieBreak) {
    const placed = Object.entries(bids).filter(([, { bid }]) => bid !== null).map(([player, { bid }]) => [Number(player), bid]);
    if (!placed.length)
        return null;
    const highest = Math.max(...placed.map(([, bid]) => bid));
    const tied = placed.filter(([, bid]) => bid === highest).map(([player]) => player);
    return tieBreak.find((player) => tied.includes(player));
}
/** The round settled: the price is the winning bid; the winner earns value - price, everyone else 0. */
function settle({ own, bids, tieBreak }) {
    const winner = winnerOf(bids, tieBreak);
    const price = winner === null ? null : bids[winner].bid;
    const players = {};
    for (const [key, { balance, value }] of Object.entries(own)) {
        const won = Number(key) === winner;
        const payoff = won ? value - price : 0;
        players[key] = { value: value, bid: bids[key]?.bid ?? null, won, payoff, balance: balance + payoff };
    }
    return { price, players };
}
/** The round as one bidder may see it: the price, and only their own entry. */
function seenBy(settled, playerNumber) {
    return { price: settled.price, players: { [playerNumber]: settled.players[playerNumber] } };
}
