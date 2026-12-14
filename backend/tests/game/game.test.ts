/**
 * Auction — the whole game, replayed (`npm test`): every phase in a row, as
 * the server plays them, from the recorded game (fixtures/automata.*).
 * The integration check: each phase's own test starts from fixed data; this one
 * checks the phases fit together.
 */
import * as path from "path";
import { expectSameOutcome, outcomeOf, projectBench, readOutcome, readRecord, replay } from "@ibex-tudelft/ibex-core/testing";

const PROJECT = path.resolve(__dirname, "..", "..", "..");
const FIXTURE = path.join(__dirname, "fixtures", "automata");

test("the whole game, replayed, reaches the committed outcome, and again the same", async () => {
  const bench = projectBench({ projectRoot: PROJECT });
  const record = readRecord(`${FIXTURE}.record.json`);
  const outcome = outcomeOf(await replay(bench, record));
  // The same play as recorded, whatever the game is called where it sits now (a clone, a fork).
  expectSameOutcome(outcome, readOutcome(`${FIXTURE}.outcome.json`));
  expect(outcome.phases.map((p) => p.phase)).toEqual([1, 2, 3].flatMap(() => ["introduction", "bid", "results"]));
  expectSameOutcome(outcomeOf(await replay(bench, record)), outcome);
});
