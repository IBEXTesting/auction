# Final check: Auction

The whole game, once its last phase is built. The checks below ran on 2026-12-09. Flagged checks do not stop anything: fix them, or write next to them why they are accepted, before you sign off.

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
| 1 Paperwork | Sign-off: introduction | pass | by atakan |
| 1 Paperwork | Sign-off: bid | pass | by atakan |
| 1 Paperwork | Sign-off: results | pass | by atakan |
| 2 Schemas | ibex validate (structure, references) | pass |  |
| 2 Schemas | Manifest and examples agree | pass | 3 phases, 2 examples |
| 3 Build | npm run build (types, screens) | pass | 6.4 s |
| 4 Determinism | No chance, clock or kept state in the mechanics | pass | backend/src scanned |
| 4 Determinism | Replays twice the same | pass | ibex replay played the record twice with one outcome |
| 7 Who sees what | Hidden values stay hidden: introduction | pass | checked by noninterference.test.ts |
| 7 Who sees what | Hidden values stay hidden: bid | pass | checked by noninterference.test.ts |
| 7 Who sees what | Hidden values stay hidden: results | pass | checked by noninterference.test.ts |
| 8 Regression | Replay matches the committed outcome | pass |  |
| 8 Regression | npm test (every test) | pass | 97 tests in 8 files pass |
| 9 Payoffs | Rule oracle | pass | 3 round(s) follow the rule |
| 10 Examples | A Run example (automata only) | pass | automata |
| 10 Examples | A Play example (one human seat) | pass | play |
| 11 Live | npm run test:e2e (live game, timers) | pass | 2 test(s) pass, 5.1 s |
| 12 Robustness | checkSaves | pass | a saved and restored game ends the same (saves.test.ts) |
| 12 Robustness | checkIsolation | pass | games running together do not reach each other (isolation.test.ts) |
| 13 Data | Exporter registered | pass | compare its columns with the plan's "Data to export" by hand |


---

## Phase sign-offs

| Phase | Sign-off | By |
|---|---|---|
| introduction | signed | atakan, 08/12/26 |
| bid | signed | atakan, 08/12/26 |
| results | signed | atakan, 08/12/26 |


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

## Sign-off

Checked by: ______________________  Date: ____________

<!-- ibex-checks sign-off: {"fingerprint":"bee83b8e49383f22f8732deb4953179838b599ee86353aa5415c1935fd8702e5","parts":{"backend/src/GameSpecificExporter.ts":"9a7062f2871dbb5f204adc1650ffc395ffba3f267e6a75db7815915b00b93eab","backend/src/GameSpecificInstance.ts":"2b7474fc5fdc256bbf9b6a47b1f0f28dfd32451bf6783a5852753601dde5557a","backend/src/GameSpecificLoader.ts":"61e5251c96ac3b8bd0a90f25658c1217b359e6f50a2f2244fe552f3811a10b26","backend/src/automata/index.ts":"54b3038765c0e5f8926fee45be5f90763fb0e53efd607c5f5fc054ffff6141d0","backend/src/checkConfiguration.ts":"841b5bae7f74cc2727028a0931114a0e9df704c69a6945a009aca7988152d079","backend/src/components/bid/BidLoader.ts":"f6ab99c2b83d3156bc7706fb1cd1b230c1cfe86afd6a54a09a41f811e8bfe26d","backend/src/components/bid/BidRuntime.ts":"0526b59d4c9bfc98ac6c375e4ca749940346e2102a929b4745c9e0c2d168507b","backend/src/components/bid/SubmitBidHandler.ts":"5e7e577ed86fa9698021209d2af24bb372901c7c24d3e83ea3bc6af3a62c6e65","backend/src/components/results/ResultsLoader.ts":"f3522e6c2759c5b8196e12adaa48de33b908026baebcda7bf748c7409afc1235","backend/src/components/results/ResultsRuntime.ts":"94e840cab5d7088dcfb30f13fc4c2ae0bd05a040a4bf6ad2eaff61f820d68f81","backend/src/hooks/BidAfterPhaseHook.ts":"a2b69090790be5b03d1eee71073bec6533828cf6045e1fa7083961610737a831","backend/src/hooks/BidPhaseBeginningHook.ts":"5e3ac0b0735472445f5f6fd8b06fbbc19aab8e6485966e057e6b34ac2fbcf4cb","backend/src/hooks/ResultsPhaseBeginningHook.ts":"710d5b7c8deac132b8c3f77bce19dfb2d2c6cac9c2b174eef05fbac1129c34a1","backend/src/hooks/RoundBeginningHook.ts":"9e9af68ae6393b31e12d4ff84821c273a1473c26756ce265f5c913b7300af959","backend/src/index.ts":"c51546008feaa8c158390815f8d351352e0df3896fea246b202ec73e978257c8","backend/src/settle.ts":"90d074bc18463b477fff92583fbea4dee5153a7ba8aecd175db250d4df61ce31","checks/oracle.mjs":"4bfc52dc296fd418031898f332a4b6ce273daf6d56dba0b84c7bf52ec545e25a","contract: bid":"242630de8340ab9414596e236b993f317b50d91cc7bfde852a6b38c40100643e","contract: introduction":"fc5800be9a2969fbfbd1bb3bd039c960605d68db1677cfd99f6321ddddcd9541","contract: results":"48765aef6336bb90ea628a8154b724cb67ad7fe3111dddfbf3e618b279179026"}} -->
