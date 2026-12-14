/**
 * Auction, the bid phase on its own (`npm test`: no timers, no network).
 *
 * Each round of the recorded game starts directly at the bid phase, from the
 * state the introduction handed over (fixtures/automata.boundaries.json),
 * plays only this phase's recorded bids and stops. It must hand on exactly
 * what the full game handed on. Then the contract (docs/dev/phases.md, "bid"):
 * each bidder gets their own value and only theirs, one bid each, the
 * refusals, the count, the end, "no bid", and the bots' rules.
 */
import * as path from "path";
import { boundaryOf, componentState, normalize, phase, projectBench, readBoundaries, readRecord, replay, replayPhase, script, send } from "@ibex-tudelft/ibex-core/testing";
import type { GameGenericConfiguration, PhaseRunResult } from "@ibex-tudelft/ibex-core/testing";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { botBid, STRATEGIES } from "../../src/automata";
import { refusal } from "../../src/components/bid/SubmitBidHandler";

const PROJECT = path.resolve(__dirname, "..", "..", "..");
const FIXTURE = path.join(__dirname, "fixtures", "automata");
const bench = () => projectBench({ projectRoot: PROJECT });
const record = readRecord(`${FIXTURE}.record.json`);
const boundaries = readBoundaries(`${FIXTURE}.boundaries.json`);
const PLAYERS = [1, 2, 3, 4];
const ROUNDS = [1, 2, 3];
const BID = "game:components/bid";
type Primitive = { draws: { values: Record<string, number> }[]; botSeed?: number };
const primitive = (record.config as unknown as { properties: { primitive: Primitive } }).properties.primitive;
const valueOf = (round: number, player: number) => primitive.draws[round - 1]!.values[player]!;
const stateOf = (view: unknown) => view as GameSpecificState;

const runs = new Map<number, PhaseRunResult>();
beforeAll(async () => {
  for (const round of ROUNDS) runs.set(round, await replayPhase(bench(), { record, round, phase: "bid", state: boundaryOf(boundaries, "bid", round).before }));
});

describe.each(ROUNDS)("round %i, as recorded", (round) => {
  test("hands on what the full game did", () => {
    expect(normalize(runs.get(round)!.stateAfter)).toEqual(normalize(boundaryOf(boundaries, "bid", round).after));
  });

  test("each bidder is shown their own value, and no one else's value or bid", () => {
    for (const player of PLAYERS) {
      const view = stateOf(runs.get(round)!.observation.atEnd("bid", player, round));
      expect(view.properties.computed.own).toEqual({ [player]: { balance: stateOf(boundaryOf(boundaries, "bid", round).before).properties.computed.own![player]!.balance, value: valueOf(round, player) } });
      expect(view.properties.primitive).not.toHaveProperty("draws");
      expect(view.properties.primitive).not.toHaveProperty("botSeed");
      expect(Object.keys(componentState<{ bids: object }>(view, BID).bids)).toEqual([String(player)]);
    }
  });

  test("ends when all four have bid; the count goes to all, the bid only to the bidder", () => {
    const run = runs.get(round)!;
    expect(record.rounds[round - 1]!.phases.find((p) => p.phase === "bid")!.ended!.by).toBe("rules");
    const progress = run.observation.inPhase("bid", round).filter((d) => d.type === "bid-progress");
    expect(progress.map((d) => d.payload)).toEqual([{ answered: 1 }, { answered: 2 }, { answered: 3 }, { answered: 4 }]);
    expect(progress.every((d) => d.recipients.length === 0)).toBe(true);
    for (const d of run.observation.inPhase("bid", round).filter((x) => x.type === "bid-confirmed")) expect(d.recipients).toHaveLength(1);
  });

  test("hands on each bid for the results", () => {
    const bids = stateOf(boundaryOf(boundaries, "bid", round).after).properties.computed.bids!;
    const sent = record.rounds[round - 1]!.phases.find((p) => p.phase === "bid")!.events;
    for (const e of sent) expect(bids[e.playerNumber!]).toEqual({ bid: (e.raw as { payload: { bid: number } }).payload.bid });
  });

  test("each bot bid by its rule", () => {
    const sent = record.rounds[round - 1]!.phases.find((p) => p.phase === "bid")!.events;
    for (const e of sent) {
      const player = e.playerNumber!;
      const strategy = STRATEGIES[player - 1]!;
      expect((e.raw as { payload: { bid: number } }).payload.bid).toBe(botBid(strategy, valueOf(round, player), primitive.botSeed ?? 1, round, player));
    }
  });
});

describe("hand-written cases", () => {
  const oneRound = { ...(record.config as GameGenericConfiguration), rounds: 1 } as GameGenericConfiguration;
  (oneRound as unknown as { properties: { primitive: Primitive } }).properties = { primitive: { ...primitive, draws: primitive.draws.slice(0, 1) } };
  const ready = PLAYERS.map((p) => send(p, "standard:ready", "ready"));
  const bid = (player: number, amount: number) => send(player, BID, "submit-bid", { bid: amount });
  const answers = async (...bids: ReturnType<typeof bid>[]) => {
    const run = await replay(bench(), script(oneRound).round(phase("introduction", ...ready), phase("bid", ...bids), phase("results")).build());
    return { run, to: (player: number) => run.observation.received(player, "bid").filter((d) => d.type.startsWith("bid-")).map((d) => [d.type, d.payload]) };
  };

  test("a second bid is refused and changes nothing", async () => {
    const { run, to } = await answers(bid(1, 10), bid(1, 20), bid(2, 5), bid(3, 5), bid(4, 5));
    expect(to(1)).toContainEqual(["bid-refused", { reason: "already bid" }]);
    expect(stateOf(run.observation.stateAfter("bid")).properties.computed.bids![1]).toEqual({ bid: 10 });
  });

  test("a bid that is not whole, or outside 0 to 100, is refused; the bidder may then bid", async () => {
    const { run, to } = await answers(bid(1, 12.5), bid(1, 101), bid(1, -1), bid(1, 40), bid(2, 5), bid(3, 5), bid(4, 5));
    expect(to(1).filter(([t]) => t === "bid-refused")).toEqual([
      ["bid-refused", { reason: "not a whole number" }],
      ["bid-refused", { reason: "outside 0 to 100" }],
      ["bid-refused", { reason: "outside 0 to 100" }],
    ]);
    expect(stateOf(run.observation.stateAfter("bid")).properties.computed.bids![1]).toEqual({ bid: 40 });
  });

  test("a refusal goes only to the bidder, and the count does not move", async () => {
    const { to } = await answers(bid(1, 101), bid(2, 5), bid(3, 5), bid(4, 5));
    for (const other of [2, 3, 4]) expect(to(other).some(([t]) => t === "bid-refused")).toBe(false);
    expect(to(2).filter(([t]) => t === "bid-progress").map(([, p]) => p)).toEqual([{ answered: 1 }, { answered: 2 }, { answered: 3 }]);
  });

  test("a bid above one's own value is accepted", async () => {
    const above = Math.min(100, valueOf(1, 1) + 10);
    const { run } = await answers(bid(1, above), bid(2, 5), bid(3, 5), bid(4, 5));
    expect(stateOf(run.observation.stateAfter("bid")).properties.computed.bids![1]).toEqual({ bid: above });
  });

  test("a bidder who does not bid sits out: the phase ends on its timer and hands on null", async () => {
    const { run } = await answers(bid(1, 30), bid(2, 20), bid(4, 10));
    expect(run.observation.endedAt("bid")).toBeDefined();
    expect(stateOf(run.observation.stateAfter("bid")).properties.computed.bids).toEqual({ 1: { bid: 30 }, 2: { bid: 20 }, 3: { bid: null }, 4: { bid: 10 } });
  });

  test("nobody bids: everyone sits out", async () => {
    const { run } = await answers();
    expect(stateOf(run.observation.stateAfter("bid")).properties.computed.bids).toEqual({ 1: { bid: null }, 2: { bid: null }, 3: { bid: null }, 4: { bid: null } });
  });
});

describe("the rules, on their own", () => {
  test("refusals", () => {
    expect(refusal(true, 10)).toBe("already bid");
    expect(refusal(false, 10.5)).toBe("not a whole number");
    expect(refusal(false, -1)).toBe("outside 0 to 100");
    expect(refusal(false, 101)).toBe("outside 0 to 100");
    expect(refusal(false, 0)).toBeNull();
    expect(refusal(false, 100)).toBeNull();
  });

  test("the bots' bids", () => {
    expect(botBid("equilibrium", 81, 1, 1, 1)).toBe(60);
    expect(botBid("truthful", 81, 1, 1, 2)).toBe(81);
    expect(botBid("shader", 81, 1, 1, 3)).toBe(40);
    for (let value = 0; value <= 100; value++) {
      const b = botBid("random", value, 1, 2, 4);
      expect(Number.isInteger(b) && b >= 0 && b <= value).toBe(true);
      expect(botBid("random", value, 1, 2, 4)).toBe(b); // the same seed, round and bidder: the same bid
    }
  });
});
