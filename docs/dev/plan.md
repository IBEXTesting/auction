# First-price sealed-bid auction: game plan

Status: approved by Makig on 2026-12-07

Decided by the researcher (Makig) on 2026-12-07. Choices the researcher has not
confirmed yet are marked **(assumed)**.

## The game in one paragraph

Four bidders compete for one item in each of 10 rounds. Each round, every bidder
has a private value for the item, a whole number from 0 to 100 drawn in advance.
Bidders bid once, at the same time and without seeing the others' bids. The
highest bid wins and pays its own bid: the winner's payoff is value - bid, and
everyone else's is 0. Payoffs add up to a running balance over the rounds. For
risk-neutral bidders, theory predicts the equilibrium bid
(n - 1)/n x value = 3/4 x value with n = 4 bidders.

## Roles and players

- One role, **bidder**. 4 bidders in the examples.
- One group per game, with the same bidders in every round.

## Rounds and phases

10 rounds. The test game plays 3 rounds of the same setup, to keep the tests fast.

| Phase | Purpose | Ends when | Components (standard / custom) |
|---|---|---|---|
| introduction | Instructions with this session's numbers; each bidder confirms they are ready | all ready | `standard:ready` |
| bid | Each bidder sees their own value and submits one sealed bid | all have bid, or 60 s | custom sealed bid, `standard:phase_timeout` |
| results | The auction is settled; each bidder sees their own result and the price | all ready, or 30 s (agreed 2026-12-08) | custom results, `standard:ready`, `standard:phase_timeout` |

The 60 s are set in the configuration.

## What each phase passes to the next

- **introduction -> bid:** before the phase, a round hook writes each bidder's
  value for this round to `computed` from the configuration. Each value is
  visible only to its own bidder.
- **bid -> results:** each bidder's bid, or "no bid".
- **results -> next round:** the round's result (winner, price, payoffs) in
  `results`, and each bidder's running balance.

## Who sees what, and when

- **introduction:** the rules and the session's numbers (bidders, rounds, value
  range); their own balance. Not anyone else's balance.
- **bid:** their own value, their own bid once sent, and how many have bid
  **(assumed)**. Not anyone else's value or bid.
- **results:** their own value, own bid, whether they won, own payoff, own
  running balance, and the winning bid (the price). Not anyone else's value,
  the losing bids, who won (unless they did themselves), or anyone else's
  balance.

## Decisions

- **Values:** drawn in advance as whole numbers from 0 to 100, uniform, one per
  bidder per round, from a seed. They are written into the configuration as
  per-round data (inline, or a datasource), never drawn during play.
- **Ties for the highest bid:** broken by a tie-break order per round, drawn in
  advance together with the values and stored in the configuration. The tied
  bidder who comes first in that round's order wins.
- **Bids:** whole numbers from 0 to 100 **(assumed)**. A bid above one's value
  is allowed and can lose money **(assumed)**. A second bid in the same round is
  refused **(assumed)**.
- **No bid in time:** the bidder sits out that round. They cannot win and their
  payoff is 0.
- **No bids at all in a round:** nobody wins, and every payoff is 0
  **(assumed)**.
- **Payment:** the sum of all rounds, kept as a running balance per bidder that
  starts at 0. No practice round. No show-up fee **(assumed)**.
- **Timeouts:** bid phase 60 s; results phase 30 s (agreed 2026-12-08).

## Data to export

**(assumed)**, one row per bidder per round:

- `bids.csv`: game, round, player, strategy, value, bid, submitted (game time)
- `results.csv`: game, round, player, value, bid, won, price, payoff, balance

## Who plays; what the test games will show

- People in the Play example (one human seat, three bots).
- Bots for the test game, one of each:
  - **equilibrium:** bids floor(3/4 x value), the risk-neutral prediction;
  - **truthful:** bids its value, so it never gains;
  - **shader:** bids floor(value / 2);
  - **random:** bids a whole number drawn uniformly from 0 to its value. Its
    bids are recorded, so a replay is exact. For the live test to reproduce
    the committed game, it draws from a seeded generator, never `Math.random`
    **(assumed)**.
- Test game: 4 bidders, 3 rounds. It shows who wins at each value draw, that
  the price equals the winning bid, that payoffs follow value - bid, and that
  balances add up. A scripted case covers a tie and a bidder who does not bid.
- The payoff oracle (`checks/oracle.mjs`) writes this rule out apart from the
  game's code: the highest bid wins (ties by the round's order), price = winning
  bid, winner's payoff = value - price, others 0, balance = sum of payoffs.

## What ibex cannot express here, and what we do instead

- Values and tie-breaks cannot be drawn during play, since the mechanics are
  deterministic. They are drawn beforehand from a seed and given as data.

## How to run

1. In the workspace's folder, start the server: `npx ibex dev` (the first
   start and the login: `IBEX_DOCS/getting-started.md`).
2. Log in, then open the game: menu (top left) -> Games -> Auction -> Open.
3. **Play** (`shared/examples/play.json`): you take seat 1 against three bots
   (equilibrium, truthful, shader), 10 rounds, 60 s to bid, 30 s on the
   results.
4. **Run** (`shared/examples/automata.json`): the four bots alone, 3 rounds,
   the tests' game. Choose "Stop after" to stop at a phase, then download the
   data and each player's view.
5. Without a browser: `npx ibex run shared/examples/automata.json
   [--stop-after <phase>]` (record, outcome and views in `runs/`).
6. The data: Export on the game's session page gives `<id>.bids.csv` and
   `<id>.results.csv` (above), with ibex's record and behavioral log.
7. Stop the server: `npx ibex stop`.

**A new session's values.** Every instance carries its values and tie-break
orders, drawn in advance. After changing the number of rounds or bidders, or
for new values, draw them again with a new seed:
`node scripts/draw.mjs shared/examples/<instance>.json --seed <n>`. The game
refuses an instance whose draws do not match its rounds and bidders.
