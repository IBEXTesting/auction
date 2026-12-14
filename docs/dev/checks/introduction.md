# Check report: Auction, phase introduction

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
| 2 Schemas | ibex validate (structure, references) | pass |  |
| 2 Schemas | Manifest and examples agree | pass | 3 phases, 2 examples |
| 3 Build | npm run build (types, screens) | pass | 6.8 s |
| 4 Determinism | No chance, clock or kept state in the mechanics | pass | backend/src scanned |
| 4 Determinism | Replays twice the same | pass | ibex replay played the record twice with one outcome |
| 5 Phase alone | introduction.test.ts | pass | 13 test(s) pass |
| 6 Edge cases | Hand-written cases | pass | introduction.test.ts plays scripted cases |
| 7 Who sees what | Hidden values stay hidden: introduction | pass | checked by noninterference.test.ts |
| 8 Regression | Replay matches the committed outcome | pass |  |
| 8 Regression | npm test (every test) | pass | 97 tests in 8 files pass |


---

## Round 2

Round 2 stands for the phase: the first round that receives what an earlier round carried over. Messages: 4 x ready (handled); ended by rules.

### Inputs

**Handed in by earlier phases** (`properties.computed`):

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| own.balance | 0 | 0 | 33 | 0 |


**Results of earlier rounds handed in:** 1 round(s).


**Messages from players**, in the order the server received them:

| Order | Game time (ms) | Player | Message | Content | Server's answer |
|---|---|---|---|---|---|
| 1 | 154 | P1 | ready | (empty) | handled |
| 2 | 154 | P2 | ready | (empty) | handled |
| 3 | 155 | P3 | ready | (empty) | handled |
| 4 | 155 | P4 | ready | (empty) | handled |


The phase ended: {"by":"rules","gametime":155,"after":4}.


### Game

Phase **introduction**, round 2. The rule: the phase's whole contract, as docs/dev/phases.md states it:

|  | Contract |
|---|---|
| Purpose | Every bidder reads the instructions, with the session's numbers, and confirms they are ready |
| Components | `standard:ready` |
| Players send | `ready` (each bidder; a repeat is harmless) |
| Server sends | the snapshot to each bidder, filtered for them; `ready-received {readyCount, totalExpected}` to all |
| Stores | `ReadyState.readyPlayers` |
| Ends when | all bidders are ready. No timer |
| Reads | the configuration (bidders, rounds); the last round's balances in `results` |
| Writes for later phases | before the phase, a `roundBeginning` hook writes `computed.own` (per bidder: balance, 0 in the first round) |
| Each player may see | the rules; the number of bidders and rounds; the round; their own balance. **Not** another bidder's balance. The value for the round is not shown here: it is shown in the bid phase |
| Automata | every strategy (equilibrium, truthful, shader, random) sends `ready` |
| Test | `backend/tests/game/introduction.test.ts` |
| Status | **done** (2026-12-07): gate run, report signed off by the researcher. Screen reviewed in code for 360 px; not yet seen in a browser at 360 × 740 |


### Outputs

**Written for later phases** (in `properties.computed`): every value this phase writes, with its value before and after the phase. `own` is read next by the bid and results phases. `own` is written before the phase starts (by a hook, as the contract says), so the values are the same before and after.

| Value | Player | Before this phase | After this phase |
|---|---|---|---|
| own.balance | P1 | 0 | 0 |
| own.balance | P2 | 0 | 0 |
| own.balance | P3 | 33 | 33 |
| own.balance | P4 | 0 | 0 |


**Sent by the server**, in order:

| Order | To | Message | Content |
|---|---|---|---|
| 1 | all | phase-transition | {"round":2,"phase":"introduction"} |
| 2 | all | ready-received | {"readyCount":1,"totalExpected":4} |
| 3 | all | ready-received | {"readyCount":2,"totalExpected":4} |
| 4 | all | ready-received | {"readyCount":3,"totalExpected":4} |
| 5 | all | ready-received | {"readyCount":4,"totalExpected":4} |


**What each player was shown at the phase's end.** "(own)" stands for the viewing player's own number. A "-" means that player was not shown the value. Compare with "Each player may see" above.


Components:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| standard:ready.readyPlayers | 1, 2, 3, 4 | 1, 2, 3, 4 | 1, 2, 3, 4 | 1, 2, 3, 4 |
| standard:ready.totalExpected | 4 | 4 | 4 | 4 |


Computed properties:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| totalRounds | 3 | 3 | 3 | 3 |
| own.(own).balance | 0 | 0 | 33 | 0 |


---

## The other rounds

Rounds 1 and 3: the same messages and the same rule as round 2, on other numbers. Checked automatically (checks 5, 8 and 9), not shown.

---

## Sign-off

Checked by: atakan  Date: 08/12/26

<!-- ibex-checks sign-off: {"fingerprint":"f105402d3d140eab7e2f822251cdf6ed3eb3185e85c9772b13993a4b7d09e6d8","parts":{"backend/src/hooks/RoundBeginningHook.ts":"9e9af68ae6393b31e12d4ff84821c273a1473c26756ce265f5c913b7300af959","contract":"fc5800be9a2969fbfbd1bb3bd039c960605d68db1677cfd99f6321ddddcd9541"}} -->
