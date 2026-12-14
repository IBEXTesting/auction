/**
 * Auction, the results phase on its own (`npm test`: no timers, no network).
 *
 * Each round of the recorded game starts directly at the results phase, from
 * the state the bid phase handed over (fixtures/automata.boundaries.json),
 * plays only this phase's recorded ready messages and stops. It must hand on
 * exactly what the full game handed on. Then the contract (docs/dev/phases.md,
 * "results"): the settlement, what each bidder sees, the end, and hand-written
 * cases (a tie, no bids, one bid, a bid above the value).
 */
import * as path from "path";
import { boundaryOf, componentState, normalize, phase, projectBench, readBoundaries, readRecord, replay, replayPhase, script, send } from "@ibex-tudelft/ibex-core/testing";
import type { GameGenericConfiguration, PhaseRunResult } from "@ibex-tudelft/ibex-core/testing";
import type { SettledRound } from "@game/models/SettledRound";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { settle, winnerOf } from "../../src/settle";

const PROJECT = path.resolve(__dirname, "..", "..", "..");
const FIXTURE = path.join(__dirname, "fixtures", "automata");
const bench = () => projectBench({ projectRoot: PROJECT });
const record = readRecord(`${FIXTURE}.record.json`);
const boundaries = readBoundaries(`${FIXTURE}.boundaries.json`);
const PLAYERS = [1, 2, 3, 4];
const ROUNDS = [1, 2, 3];
const RESULTS = "game:components/results";
type Primitive = { draws: { values: Record<string, number>; tieBreak: number[] }[] };
const primitive = (record.config as unknown as { properties: { primitive: Primitive } }).properties.primitive;
const stateOf = (view: unknown) => view as GameSpecificState;
const settledOf = (state: unknown, round: number) => stateOf(state).results!.find((r) => r.round === round)!.settled;

const runs = new Map<number, PhaseRunResult>();
beforeAll(async () => {
  for (const round of ROUNDS) runs.set(round, await replayPhase(bench(), { record, round, phase: "results", state: boundaryOf(boundaries, "results", round).before }));
});

describe.each(ROUNDS)("round %i, as recorded", (round) => {
  test("hands on what the full game did", () => {
    expect(normalize(runs.get(round)!.stateAfter)).toEqual(normalize(boundaryOf(boundaries, "results", round).after));
  });

  test("settles each bidder's value, bid, payoff and balance from what the bid phase handed on", () => {
    const before = stateOf(boundaryOf(boundaries, "results", round).before).properties.computed;
    const settled = settledOf(runs.get(round)!.stateAfter, round);
    for (const player of PLAYERS) {
      const p = settled.players[player]!;
      expect(p.value).toBe(primitive.draws[round - 1]!.values[player]);
      expect(p.bid).toBe(before.bids![player]!.bid);
      expect(p.balance).toBe(before.own![player]!.balance + p.payoff);
    }
    expect(Object.values(settled.players).filter((p) => p.won)).toHaveLength(1);
  });

  test("each bidder is shown the price and their own result only, this round and before", () => {
    const settled = settledOf(runs.get(round)!.stateAfter, round);
    for (const player of PLAYERS) {
      const view = stateOf(runs.get(round)!.observation.atEnd("results", player, round));
      const shown = componentState<{ settled: SettledRound }>(view, RESULTS).settled;
      expect(shown).toEqual({ price: settled.price, players: { [player]: settled.players[player] } });
      for (const r of view.results!) expect(Object.keys(r.settled.players)).toEqual([String(player)]);
    }
  });

  test("ends when all four bidders are ready; every bot says ready", () => {
    const recorded = record.rounds[round - 1]!.phases.find((p) => p.phase === "results")!;
    expect(recorded.ended!.by).toBe("rules");
    expect(recorded.events.map((e) => [e.playerNumber, e.eventKey])).toEqual(PLAYERS.map((p) => [p, expect.stringContaining("ready")]));
  });
});

test("the next round starts from the balances settled in the last", () => {
  for (const round of [2, 3]) {
    const own = stateOf(boundaryOf(boundaries, "introduction", round).before).properties.computed.own;
    const last = settledOf(boundaryOf(boundaries, "results", round - 1).after, round - 1);
    for (const player of PLAYERS) expect(own![player]!.balance).toBe(last.players[player]!.balance);
  }
});

describe("hand-written cases (round 1's values 45, 31, 66, 62; tie-break order 3, 2, 4, 1)", () => {
  const oneRound = { ...(record.config as GameGenericConfiguration), rounds: 1 } as GameGenericConfiguration;
  (oneRound as unknown as { properties: { primitive: Primitive } }).properties = { primitive: { ...primitive, draws: primitive.draws.slice(0, 1) } };
  const ready = PLAYERS.map((p) => send(p, "standard:ready", "ready"));
  const bid = (player: number, amount: number) => send(player, "game:components/bid", "submit-bid", { bid: amount });
  const settledAfter = async (...bids: ReturnType<typeof bid>[]) => {
    const run = await replay(bench(), script(oneRound).round(phase("introduction", ...ready), phase("bid", ...bids), phase("results", ...ready)).build());
    return { run, settled: settledOf(run.observation.stateAfter("results"), 1) };
  };
  const payoffs = (s: SettledRound) => Object.fromEntries(PLAYERS.map((p) => [p, [s.players[p]!.won, s.players[p]!.payoff]]));

  test("a tie for the highest bid: the first of the tied bidders in the tie-break order wins", async () => {
    const { settled } = await settledAfter(bid(1, 50), bid(2, 10), bid(3, 50), bid(4, 10));
    expect(settled.price).toBe(50);
    expect(payoffs(settled)).toEqual({ 1: [false, 0], 2: [false, 0], 3: [true, 16], 4: [false, 0] });
  });

  test("nobody bids: nobody wins, no price, every payoff 0", async () => {
    const { settled } = await settledAfter();
    expect(settled.price).toBeNull();
    expect(payoffs(settled)).toEqual({ 1: [false, 0], 2: [false, 0], 3: [false, 0], 4: [false, 0] });
    for (const p of PLAYERS) expect(settled.players[p]!.bid).toBeNull();
  });

  test("one bid, of 0: it wins at a price of 0; the others sit out", async () => {
    const { settled } = await settledAfter(bid(4, 0));
    expect(settled.price).toBe(0);
    expect(payoffs(settled)).toEqual({ 1: [false, 0], 2: [false, 0], 3: [false, 0], 4: [true, 62] });
  });

  test("a winning bid above the value: the payoff and the balance go below 0, shown as they are", async () => {
    const { run, settled } = await settledAfter(bid(1, 10), bid(2, 40), bid(3, 20), bid(4, 30));
    expect(settled.price).toBe(40);
    expect(settled.players[2]).toEqual({ value: 31, bid: 40, won: true, payoff: -9, balance: -9 });
    const view = stateOf(run.observation.atEnd("results", 2, 1));
    expect(componentState<{ settled: SettledRound }>(view, RESULTS).settled.players[2]!.balance).toBe(-9);
  });

  test("a losing bidder is not told who won, nor anyone's value, bid or balance", async () => {
    const { run } = await settledAfter(bid(1, 50), bid(2, 10), bid(3, 50), bid(4, 10));
    const view = stateOf(run.observation.atEnd("results", 1, 1));
    expect(componentState<{ settled: SettledRound }>(view, RESULTS).settled).toEqual({ price: 50, players: { 1: { value: 45, bid: 50, won: false, payoff: 0, balance: 0 } } });
  });

  test("a bidder who is not ready: the phase ends on its timer", async () => {
    const run = await replay(bench(), script(oneRound).round(phase("introduction", ...ready), phase("bid", bid(1, 5), bid(2, 5), bid(3, 5), bid(4, 5)), phase("results", ...ready.slice(0, 3))).build());
    expect(run.observation.endedAt("results")).toBeDefined();
  });
});

describe("the rule, on its own", () => {
  const order = [3, 2, 4, 1];
  test("the winner", () => {
    expect(winnerOf({ 1: { bid: 10 }, 2: { bid: 20 } }, order)).toBe(2);
    expect(winnerOf({ 1: { bid: 20 }, 2: { bid: 20 } }, order)).toBe(2);
    expect(winnerOf({ 1: { bid: 20 }, 4: { bid: 20 } }, order)).toBe(4);
    expect(winnerOf({ 1: { bid: null }, 2: { bid: 0 } }, order)).toBe(2);
    expect(winnerOf({ 1: { bid: null }, 2: { bid: null } }, order)).toBeNull();
  });

  test("payoffs and balances", () => {
    const settled = settle({ own: { 1: { balance: 5, value: 40 }, 2: { balance: -3, value: 10 } }, bids: { 1: { bid: 30 }, 2: { bid: null } }, tieBreak: [2, 1] });
    expect(settled).toEqual({ price: 30, players: { 1: { value: 40, bid: 30, won: true, payoff: 10, balance: 15 }, 2: { value: 10, bid: null, won: false, payoff: 0, balance: -3 } } });
  });
});
