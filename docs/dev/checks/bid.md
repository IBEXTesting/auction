# Check report: Auction, phase bid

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
| 2 Schemas | ibex validate (structure, references) | pass |  |
| 2 Schemas | Manifest and examples agree | pass | 3 phases, 2 examples |
| 3 Build | npm run build (types, screens) | pass | 8.7 s |
| 4 Determinism | No chance, clock or kept state in the mechanics | pass | backend/src scanned |
| 4 Determinism | Replays twice the same | pass | ibex replay played the record twice with one outcome |
| 5 Phase alone | bid.test.ts | pass | 23 test(s) pass |
| 6 Edge cases | Hand-written cases | pass | bid.test.ts plays scripted cases |
| 7 Who sees what | Hidden values stay hidden: bid | pass | checked by noninterference.test.ts |
| 8 Regression | Replay matches the committed outcome | pass |  |
| 8 Regression | npm test (every test) | pass | 97 tests in 8 files pass |


---

## Round 2

Round 2 stands for the phase: the first round that receives what an earlier round carried over. Messages: 4 x submit-bid (handled); ended by rules.

### Inputs

**Handed in by earlier phases** (`properties.computed`):

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| own.balance | 0 | 0 | 33 | 0 |


**Results of earlier rounds handed in:** 1 round(s).


**Messages from players**, in the order the server received them:

| Order | Game time (ms) | Player | Message | Content | Server's answer |
|---|---|---|---|---|---|
| 1 | 165 | P1 | submit-bid | {"bid":60} | handled |
| 2 | 165 | P2 | submit-bid | {"bid":29} | handled |
| 3 | 166 | P3 | submit-bid | {"bid":2} | handled |
| 4 | 167 | P4 | submit-bid | {"bid":4} | handled |


The phase ended: {"by":"rules","gametime":167,"after":4}.


### Game

Phase **bid**, round 2. The rule: the phase's whole contract, as docs/dev/phases.md states it:

|  | Contract |
|---|---|
| Purpose | Each bidder sees their own value for the round and submits one sealed bid |
| Components | `game:components/bid` (new), `standard:phase_timeout` |
| Players send | `submit-bid {bid}`, each bidder, once. Refused, changing nothing: a second bid, a bid that is not a whole number, or one outside 0 to 100. A bid above one's own value is accepted |
| Server sends | `bid-confirmed {bid}` or `bid-refused {reason}` to the sender only; `bid-progress {answered}` (how many have bid, a count) to all |
| Stores | `BidState.bids`: per bidder, the bid and the game time it arrived, or nothing |
| Ends when | all bidders have bid, or after 60 s (`standard:phase_timeout`, set in the configuration) |
| Reads | this round's values from the configuration (drawn in advance from a seed, one per bidder per round), written by a `phaseBeginning` hook to `computed.own` (per bidder: value, balance) |
| Writes for later phases | after the phase, a hook writes `computed.bids` (per bidder: the bid, or `null` for "no bid": the bidder sits out, cannot win, payoff 0) |
| Each player may see | their own value; their own bid once confirmed; how many have bid. **Not** another bidder's value or bid, before or after they bid |
| Automata | bid at once when the phase starts: equilibrium floor(3/4 x value), truthful value, shader floor(value / 2), random a whole number uniform from 0 to value, from a seeded generator (never `Math.random`) |
| Test | `backend/tests/game/bid.test.ts` |
| Status | **done** (2026-12-08): contract agreed by Makig on 2026-12-07; gate run, report signed off by the researcher. Screen not yet seen in a browser at 360 × 740 |


### Outputs

**Written for later phases** (in `properties.computed`): every value this phase writes, with its value before and after the phase. `own` is read next by the results phase; `bids` is read next by the results phase.

| Value | Player | Before this phase | After this phase |
|---|---|---|---|
| own.balance | P1 | 0 | 0 |
| own.balance | P2 | 0 | 0 |
| own.balance | P3 | 33 | 33 |
| own.balance | P4 | 0 | 0 |
| own.value | P1 | (not set) | 80 |
| own.value | P2 | (not set) | 29 |
| own.value | P3 | (not set) | 4 |
| own.value | P4 | (not set) | 6 |
| bids.bid | P1 | (not set) | 60 |
| bids.bid | P2 | (not set) | 29 |
| bids.bid | P3 | (not set) | 2 |
| bids.bid | P4 | (not set) | 4 |


**Sent by the server**, in order:

| Order | To | Message | Content |
|---|---|---|---|
| 1 | all | set-timer | (empty) |
| 2 | all | phase-transition | {"round":2,"phase":"bid"} |
| 3 | P1 | bid-confirmed | {"bid":60} |
| 4 | all | bid-progress | {"answered":1} |
| 5 | P2 | bid-confirmed | {"bid":29} |
| 6 | all | bid-progress | {"answered":2} |
| 7 | P3 | bid-confirmed | {"bid":2} |
| 8 | all | bid-progress | {"answered":3} |
| 9 | P4 | bid-confirmed | {"bid":4} |
| 10 | all | bid-progress | {"answered":4} |


**What each player was shown at the phase's end.** "(own)" stands for the viewing player's own number. A "-" means that player was not shown the value. Compare with "Each player may see" above.


Components:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| game:components/bid.bids.(own).bid | 60 | 29 | 2 | 4 |
| game:components/bid.answered | 4 | 4 | 4 | 4 |
| standard:phase_timeout.expired | no | no | no | no |


Computed properties:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| totalRounds | 3 | 3 | 3 | 3 |
| own.(own).balance | 0 | 0 | 33 | 0 |
| own.(own).value | 80 | 29 | 4 | 6 |


---

## The other rounds

Rounds 1 and 3: the same messages and the same rule as round 2, on other numbers. Checked automatically (checks 5, 8 and 9), not shown.

---

## Sign-off

Checked by: atakan  Date: 08/12/26

<!-- ibex-checks sign-off: {"fingerprint":"8f7489379119273b7bdba349171d6ff0c6713abc6c42d06ee9a7d5e3fe6257a7","parts":{"backend/src/components/bid/BidLoader.ts":"f6ab99c2b83d3156bc7706fb1cd1b230c1cfe86afd6a54a09a41f811e8bfe26d","backend/src/components/bid/BidRuntime.ts":"0526b59d4c9bfc98ac6c375e4ca749940346e2102a929b4745c9e0c2d168507b","backend/src/components/bid/SubmitBidHandler.ts":"5e7e577ed86fa9698021209d2af24bb372901c7c24d3e83ea3bc6af3a62c6e65","backend/src/hooks/BidAfterPhaseHook.ts":"a2b69090790be5b03d1eee71073bec6533828cf6045e1fa7083961610737a831","backend/src/hooks/BidPhaseBeginningHook.ts":"5e3ac0b0735472445f5f6fd8b06fbbc19aab8e6485966e057e6b34ac2fbcf4cb","contract":"242630de8340ab9414596e236b993f317b50d91cc7bfde852a6b38c40100643e"}} -->
