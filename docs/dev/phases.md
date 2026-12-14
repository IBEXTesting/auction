# First-price sealed-bid auction: phase contracts

The rules are in [plan.md](plan.md), approved by Makig on 2026-12-07. Each phase's
contract is written from the plan before the phase is built.

## introduction

| | |
|---|---|
| **Purpose** | Every bidder reads the instructions, with the session's numbers, and confirms they are ready |
| **Components** | `standard:ready` |
| **Players send** | `ready` (each bidder; a repeat is harmless) |
| **Server sends** | the snapshot to each bidder, filtered for them; `ready-received {readyCount, totalExpected}` to all |
| **Stores** | `ReadyState.readyPlayers` |
| **Ends when** | all bidders are ready. No timer |
| **Reads** | the configuration (bidders, rounds); the last round's balances in `results` |
| **Writes for later phases** | before the phase, a `roundBeginning` hook writes `computed.own` (per bidder: balance, 0 in the first round) |
| **Each player may see** | the rules; the number of bidders and rounds; the round; their own balance. **Not** another bidder's balance. The value for the round is not shown here: it is shown in the bid phase |
| **Automata** | every strategy (equilibrium, truthful, shader, random) sends `ready` |
| **Test** | `backend/tests/game/introduction.test.ts` |
| **Status** | **done** (2026-12-07): gate run, report signed off by the researcher. Screen reviewed in code for 360 px; not yet seen in a browser at 360 × 740 |

## bid

| | |
|---|---|
| **Purpose** | Each bidder sees their own value for the round and submits one sealed bid |
| **Components** | `game:components/bid` (new), `standard:phase_timeout` |
| **Players send** | `submit-bid {bid}`, each bidder, once. Refused, changing nothing: a second bid, a bid that is not a whole number, or one outside 0 to 100. A bid above one's own value is accepted |
| **Server sends** | `bid-confirmed {bid}` or `bid-refused {reason}` to the sender only; `bid-progress {answered}` (how many have bid, a count) to all |
| **Stores** | `BidState.bids`: per bidder, the bid and the game time it arrived, or nothing |
| **Ends when** | all bidders have bid, or after 60 s (`standard:phase_timeout`, set in the configuration) |
| **Reads** | this round's values from the configuration (drawn in advance from a seed, one per bidder per round), written by a `phaseBeginning` hook to `computed.own` (per bidder: value, balance) |
| **Writes for later phases** | after the phase, a hook writes `computed.bids` (per bidder: the bid, or `null` for "no bid": the bidder sits out, cannot win, payoff 0) |
| **Each player may see** | their own value; their own bid once confirmed; how many have bid. **Not** another bidder's value or bid, before or after they bid |
| **Automata** | bid at once when the phase starts: equilibrium floor(3/4 x value), truthful value, shader floor(value / 2), random a whole number uniform from 0 to value, from a seeded generator (never `Math.random`) |
| **Test** | `backend/tests/game/bid.test.ts` |
| **Status** | **done** (2026-12-08): contract agreed by Makig on 2026-12-07; gate run, report signed off by the researcher. Screen not yet seen in a browser at 360 × 740 |

## results

| | |
|---|---|
| **Purpose** | The round's auction is settled; each bidder sees their own result and the price |
| **Components** | `game:components/results` (new), `standard:ready`, `standard:phase_timeout` |
| **Players send** | `ready` (each bidder; a repeat is harmless) |
| **Server sends** | the snapshot to each bidder, with this round's result filtered for them; `ready-received {readyCount, totalExpected}` to all |
| **Stores** | `ReadyState.readyPlayers`; the round's settled result in `results` |
| **Ends when** | all bidders are ready, or after the configured timeout (`standard:phase_timeout`) |
| **Reads** | `computed.own` (each bidder's value and balance), `computed.bids` (each bid, or null), this round's `tieBreak` from the configuration |
| **Writes for later phases** | before the phase, a hook settles the round into `results`: the winner is the highest bid (among equal highest bids, the first in the round's tie-break order); a bidder with no bid cannot win; price = the winning bid; the winner's payoff = value - price, everyone else's 0; each bidder's balance = last balance + payoff. With no bids, nobody wins and there is no price. The next round's introduction reads the balances |
| **Each player may see** | their own value, own bid (or "no bid"), whether they won, own payoff, own balance; the price (the winning bid). **Not** who won (unless they did), another bidder's value, bid or balance, or the losing bids |
| **Automata** | every strategy sends `ready` |
| **Test** | `backend/tests/game/results.test.ts` |
| **Status** | contract agreed by Makig on 2026-12-08 (own-history table; 30 s Play, 5 s test game; "you won" or "you did not win" only; "No bids this round. Nobody won."; total earnings after the last round; negative payoffs allowed and shown). **Done** (2026-12-08): gate run, report signed off by the researcher. Screen not yet seen in a browser at 360 × 740 |
