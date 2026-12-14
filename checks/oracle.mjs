// The payoff rule of docs/dev/plan.md, written out again apart from the game's
// code (backend/src). ibex-checks runs it on the recorded test game: each card
// shows the round's inputs, what this rule gives, and what the game settled.
// Written from the plan, not from the game's code.
//
// Rule (plan.md, first-price sealed-bid auction):
//   winner  = the bidder with the highest bid; among equal highest bids, the
//             first in the round's tie-break order (drawn in advance);
//             a bidder with no bid cannot win; with no bids, nobody wins
//   price   = the winning bid (none when nobody wins)
//   payoff  = value - price for the winner, 0 for everyone else
//   balance = the sum of the bidder's payoffs so far

export default function oracle({ config, rounds }) {
  const players = (config.players?.definitions ?? []).map((d) => d.playerNumber);
  const draws = config.properties.primitive.draws;
  const balance = Object.fromEntries(players.map((i) => [i, 0]));

  return rounds.map((r) => {
    const { values, tieBreak } = draws[r.round - 1];
    const handed = r.after("bid")?.properties?.computed?.bids ?? {};
    const bidOf = (i) => handed[i]?.bid ?? null;

    // Go down the tie-break order; keep the first bidder whose bid beats every bid seen before it.
    let winner = null;
    for (const i of tieBreak) {
      if (bidOf(i) === null) continue;
      if (winner === null || bidOf(i) > bidOf(winner)) winner = i;
    }
    const price = winner === null ? null : bidOf(winner);

    const settled = r.results?.settled ?? {};
    const expected = { price };
    const actual = { price: settled.price };
    const inputs = { "tie-break order": tieBreak.join(", ") };
    for (const i of players) {
      const payoff = i === winner ? values[i] - price : 0;
      balance[i] += payoff;
      inputs[i] = { value: values[i], bid: bidOf(i) ?? "no bid" };
      expected[i] = { won: i === winner, payoff, balance: balance[i] };
      const a = settled.players?.[i] ?? {};
      actual[i] = { won: a.won, payoff: a.payoff, balance: a.balance };
    }
    return {
      phase: "results",
      round: r.round,
      question: "Do the winner, the price and every bidder's payoff and balance follow the plan's rule?",
      inputs,
      expected,
      actual,
    };
  });
}
