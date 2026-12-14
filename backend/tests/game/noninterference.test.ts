/**
 * Auction, who sees what (`npm test`): noninterference checks.
 * In the committed recording, one bidder's private information is changed and
 * the game is replayed: every other bidder must be shown exactly the same
 * (every message as projected for them, ibex's own included, and the snapshot
 * they would get by asking, after every input).
 *
 * - "introduction", "bid": a bidder's value for a round (drawn in advance, in
 *   the configuration) is never shown to anyone else, in any phase.
 * - "bid": a bidder's bid is not shown to anyone else before the results of
 *   that round.
 * - "results": a losing bid is never shown to anyone else (only the price is),
 *   and who won is never shown to the other bidders: in round 1's tie
 *   (bidders 1 and 3 at 33), the tie-break order reversed makes bidder 1 win
 *   instead of 3, and bidders 2 and 4 must see exactly the same.
 */
import * as fs from "fs";
import * as path from "path";
import { checkNoninterference, projectBench, readRecord } from "@ibex-tudelft/ibex-core/testing";
import type { GameRecord } from "@ibex-tudelft/ibex-core/testing";

const PROJECT = path.resolve(__dirname, "..", "..", "..");
const record = readRecord(path.join(__dirname, "fixtures", "automata.record.json"));
const bench = () => projectBench({ projectRoot: PROJECT });
const PLAYERS = [1, 2, 3, 4];
const ROUNDS = [1, 2, 3];
const CASES = ROUNDS.flatMap((round) => PLAYERS.map((player) => [round, player] as const));

jest.setTimeout(600_000);

type Draws = { draws: { values: Record<string, number> }[] };
/** The bidder's value in this round changed: 100 - value (another value, always in 0 to 100, never the same unless it is 50, then 0). */
const otherValue = (round: number, player: number) => (r: GameRecord): GameRecord => {
  // The configuration as written and as resolved for play (what a replay reads) both change.
  for (const config of [r.config, (r as { resolved?: unknown }).resolved]) {
    if (!config) continue;
    const values = (config as { properties: { primitive: Draws } }).properties.primitive.draws[round - 1]!.values;
    const v = values[player]!;
    values[player] = v === 50 ? 0 : 100 - v;
  }
  return r;
};

/** The bidder's bid in this round changed to another valid bid. */
const otherBid = (round: number, player: number) => (r: GameRecord): GameRecord => {
  const phase = r.rounds.find((x) => x.round === round)!.phases.find((p) => p.phase === "bid")!;
  for (const e of phase.events) {
    if (e.playerNumber !== player) continue;
    const payload = (e.raw as { payload: { bid: number } }).payload;
    payload.bid = payload.bid === 100 ? 0 : payload.bid + 1;
  }
  return r;
};

test.each(CASES)("phases \"introduction\" and \"bid\", round %i: bidder %i's value is never seen by the others", async (round, player) => {
  const report = await checkNoninterference(bench(), record, { player, variant: otherValue(round, player) });
  expect(report.changed).toBe(true);
  for (const other of PLAYERS.filter((p) => p !== player)) expect(report.compared[other]).toBeGreaterThan(0);
});

test.each(CASES)("phase \"bid\", round %i: bidder %i's bid is not seen by the others before the results", async (round, player) => {
  const report = await checkNoninterference(bench(), record, { player, variant: otherBid(round, player), until: { round, phase: "results", at: "start" } });
  expect(report.changed).toBe(true);
  for (const other of PLAYERS.filter((p) => p !== player)) expect(report.compared[other]).toBeGreaterThan(0);
});

type Settled = { price: number | null; players: Record<string, { bid: number | null; won: boolean }> };
const OUTCOME = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "automata.outcome.json"), "utf-8")) as { results: { round: number; settled: Settled }[] };
const settledOf = (round: number) => OUTCOME.results.find((r) => r.round === round)!.settled;

/** Every losing bid below the price, in every round: changed to another bid still below the price. */
const LOSING = ROUNDS.flatMap((round) => PLAYERS.filter((p) => {
  const { price, players } = settledOf(round);
  const own = players[p]!;
  return !own.won && own.bid !== null && price !== null && own.bid < price && (own.bid > 0 || price > 1);
}).map((player) => [round, player] as const));

const lowerBid = (round: number, player: number) => (r: GameRecord): GameRecord => {
  const phase = r.rounds.find((x) => x.round === round)!.phases.find((p) => p.phase === "bid")!;
  for (const e of phase.events) {
    if (e.playerNumber !== player) continue;
    const payload = (e.raw as { payload: { bid: number } }).payload;
    payload.bid = payload.bid > 0 ? payload.bid - 1 : 1;
  }
  return r;
};

test("the recording has losing bids to check in every round", () => {
  for (const round of ROUNDS) expect(LOSING.some(([r]) => r === round)).toBe(true);
});

test.each(LOSING)("phase \"results\", round %i: bidder %i's losing bid is never seen by the others", async (round, player) => {
  const report = await checkNoninterference(bench(), record, { player, variant: lowerBid(round, player) });
  expect(report.changed).toBe(true);
  for (const other of PLAYERS.filter((p) => p !== player)) expect(report.compared[other]).toBeGreaterThan(0);
});

test("phase \"results\", round 1: who won the tie is never seen by the bidders not in it", async () => {
  const { price, players } = settledOf(1);
  expect([players[1]!.bid, players[3]!.bid, price, players[3]!.won]).toEqual([33, 33, 33, true]);
  const reversed = (r: GameRecord): GameRecord => {
    for (const config of [r.config, (r as { resolved?: unknown }).resolved]) {
      if (!config) continue;
      const draw = (config as { properties: { primitive: { draws: { tieBreak: number[] }[] } } }).properties.primitive.draws[0]!;
      draw.tieBreak = [...draw.tieBreak].reverse();
    }
    return r;
  };
  const report = await checkNoninterference(bench(), record, { player: 1, variant: reversed, observers: [2, 4] });
  expect(report.changed).toBe(true);
  for (const other of [2, 4]) expect(report.compared[other]).toBeGreaterThan(0);
});
