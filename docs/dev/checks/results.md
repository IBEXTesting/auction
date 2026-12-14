# Check report: Auction, phase results

The checks after this phase was built, then what the recorded test game did in it, **inputs, then the game's rule, then the outputs**, for one round that stands for the phase (the other rounds are checked automatically). Checks ran on 2026-12-08. Flagged checks do not stop the next phase: fix them, or write why they are accepted, before you sign off.

|  |  |
|---|---|
| Game | local.auction |
| Recorded test game | `automata` (3 round(s)) |
| Players | P1 equilibrium, P2 truthful, P3 shader, P4 random |
| ibex | 0.16.0 |
| Plan | [plan.md](../plan.md) |
| Contracts | [phases.md](../phases.md) |


### Configuration the game read

| Value | Setting |
|---|---|
| botSeed | 1 |
| drawSeed | 2026 |
| draws.0.values.1 | 45 |
| draws.0.values.2 | 31 |
| draws.0.values.3 | 66 |
| draws.0.values.4 | 62 |
| draws.0.tieBreak | 3, 2, 4, 1 |
| draws.1.values.1 | 80 |
| draws.1.values.2 | 29 |
| draws.1.values.3 | 4 |
| draws.1.values.4 | 6 |
| draws.1.tieBreak | 4, 1, 2, 3 |
| draws.2.values.1 | 18 |
| draws.2.values.2 | 33 |
| draws.2.values.3 | 41 |
| draws.2.values.4 | 93 |
| draws.2.tieBreak | 2, 4, 1, 3 |


---

## Checks: all pass

| Group | Check | Result | Detail |
|---|---|---|---|
| 1 Paperwork | Plan approved | pass | by Makig on 2026-12-07 |
| 1 Paperwork | Contract complete | pass | all 12 fields filled in |
| 1 Paperwork | Sign-off: introduction | pass | by atakan |
| 1 Paperwork | Sign-off: bid | pass | by atakan |
| 2 Schemas | ibex validate (structure, references) | pass |  |
| 2 Schemas | Manifest and examples agree | pass | 3 phases, 2 examples |
| 3 Build | npm run build (types, screens) | pass | 6.4 s |
| 4 Determinism | No chance, clock or kept state in the mechanics | pass | backend/src scanned |
| 4 Determinism | Replays twice the same | pass | ibex replay played the record twice with one outcome |
| 5 Phase alone | results.test.ts | pass | 21 test(s) pass |
| 6 Edge cases | Hand-written cases | pass | results.test.ts plays scripted cases |
| 7 Who sees what | Hidden values stay hidden: results | pass | checked by noninterference.test.ts |
| 8 Regression | Replay matches the committed outcome | pass |  |
| 8 Regression | npm test (every test) | pass | 97 tests in 8 files pass |
| 9 Payoffs | Rule oracle | pass | 3 round(s) follow the rule |


---

## Payoffs recomputed from the plan's rule

The rule is written out again in `checks/oracle.mjs`, apart from the game's code: the inputs, then the rule's values next to the game's. All 3 rounds follow the rule; round 2 is shown.

### Round 2: Do the winner, the price and every bidder's payoff and balance follow the plan's rule? **Pass.**

**Inputs:**

| Input | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| value | 80 | 29 | 4 | 6 |
| bid | 60 | 29 | 2 | 4 |

| Input | All players |
|---|---|
| tie-break order | 4, 1, 2, 3 |


**Expected by the rule, and what the game settled:**

| Value | Rule | Game |  |
|---|---|---|---|
| 1.won | yes | yes | same |
| 1.payoff | 20 | 20 | same |
| 1.balance | 20 | 20 | same |
| 2.won | no | no | same |
| 2.payoff | 0 | 0 | same |
| 2.balance | 0 | 0 | same |
| 3.won | no | no | same |
| 3.payoff | 0 | 0 | same |
| 3.balance | 33 | 33 | same |
| 4.won | no | no | same |
| 4.payoff | 0 | 0 | same |
| 4.balance | 0 | 0 | same |
| price | 60 | 60 | same |


---

## Round 2

Round 2 stands for the phase: the first round that receives what an earlier round carried over. Messages: 4 x ready (handled); ended by rules.

### Inputs

**Handed in by earlier phases** (`properties.computed`):

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| own.balance | 0 | 0 | 33 | 0 |
| own.value | 80 | 29 | 4 | 6 |
| bids.bid | 60 | 29 | 2 | 4 |


**Results of earlier rounds handed in:** 1 round(s).


**Messages from players**, in the order the server received them:

| Order | Game time (ms) | Player | Message | Content | Server's answer |
|---|---|---|---|---|---|
| 1 | 182 | P1 | ready | (empty) | handled |
| 2 | 183 | P2 | ready | (empty) | handled |
| 3 | 183 | P3 | ready | (empty) | handled |
| 4 | 184 | P4 | ready | (empty) | handled |


The phase ended: {"by":"rules","gametime":184,"after":4}.


### Game

Phase **results**, round 2. The rule: the phase's whole contract, as docs/dev/phases.md states it:

|  | Contract |
|---|---|
| Purpose | The round's auction is settled; each bidder sees their own result and the price |
| Components | `game:components/results` (new), `standard:ready`, `standard:phase_timeout` |
| Players send | `ready` (each bidder; a repeat is harmless) |
| Server sends | the snapshot to each bidder, with this round's result filtered for them; `ready-received {readyCount, totalExpected}` to all |
| Stores | `ReadyState.readyPlayers`; the round's settled result in `results` |
| Ends when | all bidders are ready, or after the configured timeout (`standard:phase_timeout`) |
| Reads | `computed.own` (each bidder's value and balance), `computed.bids` (each bid, or null), this round's `tieBreak` from the configuration |
| Writes for later phases | before the phase, a hook settles the round into `results`: the winner is the highest bid (among equal highest bids, the first in the round's tie-break order); a bidder with no bid cannot win; price = the winning bid; the winner's payoff = value - price, everyone else's 0; each bidder's balance = last balance + payoff. With no bids, nobody wins and there is no price. The next round's introduction reads the balances |
| Each player may see | their own value, own bid (or "no bid"), whether they won, own payoff, own balance; the price (the winning bid). **Not** who won (unless they did), another bidder's value, bid or balance, or the losing bids |
| Automata | every strategy sends `ready` |
| Test | `backend/tests/game/results.test.ts` |
| Status | contract agreed by Makig on 2026-12-08 (own-history table; 30 s Play, 5 s test game; "you won" or "you did not win" only; "No bids this round. Nobody won."; total earnings after the last round; negative payoffs allowed and shown). **Done** (2026-12-08): gate run, report signed off by the researcher. Screen not yet seen in a browser at 360 × 740 |


### Outputs


**The round's result, settled by this phase** (in `results`): read next by the next round's introduction phase; after the last round it is the game's result.

Winner: P1.

| Value | Result |
|---|---|
| price | 60 |

| Field | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| value | 80 | 29 | 4 | 6 |
| bid | 60 | 29 | 2 | 4 |
| won | yes | no | no | no |
| payoff | 20 | 0 | 0 | 0 |
| balance | 20 | 0 | 33 | 0 |


**Sent by the server**, in order:

| Order | To | Message | Content |
|---|---|---|---|
| 1 | all | set-timer | (empty) |
| 2 | all | phase-transition | {"round":2,"phase":"results"} |
| 3 | all | ready-received | {"readyCount":1,"totalExpected":4} |
| 4 | all | ready-received | {"readyCount":2,"totalExpected":4} |
| 5 | all | ready-received | {"readyCount":3,"totalExpected":4} |
| 6 | all | ready-received | {"readyCount":4,"totalExpected":4} |


**What each player was shown at the phase's end.** "(own)" stands for the viewing player's own number. A "-" means that player was not shown the value. Compare with "Each player may see" above.


Components:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| game:components/results.settled.price | 60 | 60 | 60 | 60 |
| game:components/results.settled.players.(own).value | 80 | 29 | 4 | 6 |
| game:components/results.settled.players.(own).bid | 60 | 29 | 2 | 4 |
| game:components/results.settled.players.(own).won | yes | no | no | no |
| game:components/results.settled.players.(own).payoff | 20 | 0 | 0 | 0 |
| game:components/results.settled.players.(own).balance | 20 | 0 | 33 | 0 |
| standard:ready.readyPlayers | 1, 2, 3, 4 | 1, 2, 3, 4 | 1, 2, 3, 4 | 1, 2, 3, 4 |
| standard:ready.totalExpected | 4 | 4 | 4 | 4 |
| standard:phase_timeout.expired | no | no | no | no |


Computed properties:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| totalRounds | 3 | 3 | 3 | 3 |
| own.(own).balance | 0 | 0 | 33 | 0 |
| own.(own).value | 80 | 29 | 4 | 6 |
| bids.(own).bid | 60 | 29 | 2 | 4 |


This round's results:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| round | 2 | 2 | 2 | 2 |
| settled.price | 60 | 60 | 60 | 60 |
| settled.players.(own).value | 80 | 29 | 4 | 6 |
| settled.players.(own).bid | 60 | 29 | 2 | 4 |
| settled.players.(own).won | yes | no | no | no |
| settled.players.(own).payoff | 20 | 0 | 0 | 0 |
| settled.players.(own).balance | 20 | 0 | 33 | 0 |


---

## The other rounds

Rounds 1 and 3: the same messages and the same rule as round 2, on other numbers. Checked automatically (checks 5, 8 and 9), not shown.

---

## Sign-off

Checked by: atakan  Date: 08/12/26

<!-- ibex-checks sign-off: {"fingerprint":"22a52966bc4efd85f3b89b7f01b4ca8246f5f629a992a0a0cf08249b9e6b45d6","parts":{"backend/src/components/results/ResultsLoader.ts":"f3522e6c2759c5b8196e12adaa48de33b908026baebcda7bf748c7409afc1235","backend/src/components/results/ResultsRuntime.ts":"94e840cab5d7088dcfb30f13fc4c2ae0bd05a040a4bf6ad2eaff61f820d68f81","backend/src/hooks/ResultsPhaseBeginningHook.ts":"710d5b7c8deac132b8c3f77bce19dfb2d2c6cac9c2b174eef05fbac1129c34a1","backend/src/settle.ts":"90d074bc18463b477fff92583fbea4dee5153a7ba8aecd175db250d4df61ce31","contract":"48765aef6336bb90ea628a8154b724cb67ad7fe3111dddfbf3e618b279179026"}} -->
