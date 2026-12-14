/**
 * Auction, the introduction phase on its own (`npm test`: no timers, no network).
 *
 * The game starts directly at the introduction, from the state the recorded
 * game had there (fixtures/automata.boundaries.json, written with the record:
 * see ../e2e/live.test.ts), plays only this phase's recorded messages and
 * stops. It must hand on exactly the state the full game handed on. Then the
 * contract (docs/dev/phases.md, "introduction"): ends when all are ready,
 * a repeat is harmless, each bidder sees only their own balance, and the
 * balance carries over from the last round's results.
 */
import * as path from "path";
import { boundaryOf, componentState, normalize, phase, projectBench, readBoundaries, readRecord, replay, replayPhase, script, send } from "@ibex-tudelft/ibex-core/testing";
import type { GameGenericConfiguration, PhaseRunResult } from "@ibex-tudelft/ibex-core/testing";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { RoundBeginningHook } from "../../src/hooks/RoundBeginningHook";

const PROJECT = path.resolve(__dirname, "..", "..", "..");
const FIXTURE = path.join(__dirname, "fixtures", "automata");
const bench = () => projectBench({ projectRoot: PROJECT });
const record = readRecord(`${FIXTURE}.record.json`);
const boundaries = readBoundaries(`${FIXTURE}.boundaries.json`);
const PLAYERS = [1, 2, 3, 4];
const ROUNDS = [1, 2, 3];
const ownOf = (view: unknown) => (view as GameSpecificState).properties.computed.own ?? {};

const runs = new Map<number, PhaseRunResult>();
beforeAll(async () => {
  for (const round of ROUNDS) {
    runs.set(round, await replayPhase(bench(), { record, round, phase: "introduction", state: boundaryOf(boundaries, "introduction", round).before }));
  }
});

describe.each(ROUNDS)("round %i, as recorded", (round) => {
  test("hands on what the full game did", () => {
    expect(normalize(runs.get(round)!.stateAfter)).toEqual(normalize(boundaryOf(boundaries, "introduction", round).after));
  });

  test("ends when every bidder has said ready, and tells everyone the count", () => {
    const run = runs.get(round)!;
    for (const player of PLAYERS) {
      const ready = componentState<{ readyPlayers: number[] }>(run.observation.atEnd("introduction", player, round), "standard:ready");
      expect([...ready.readyPlayers].sort()).toEqual(PLAYERS);
    }
    const progress = run.observation.inPhase("introduction", round).filter((d) => d.type === "ready-received");
    expect(progress.every((d) => d.recipients.length === 0)).toBe(true);
    expect(progress.at(-1)!.payload).toEqual({ readyCount: 4, totalExpected: 4 });
  });

  test("each bidder sees their own balance, and nobody else's", () => {
    for (const player of PLAYERS) {
      const own = ownOf(runs.get(round)!.observation.atEnd("introduction", player, round));
      expect(Object.keys(own)).toEqual([String(player)]);
      expect(own[player]).toEqual(ownOf(runs.get(round)!.stateAfter)[player]); // round 1: 0; later: the last round's balance (results.test.ts)
    }
  });
});

describe("hand-written cases", () => {
  // One round: the first round's draws only. The bid phase is played with no bids (it ends on its timer).
  const config = record.config as unknown as { properties: { primitive: { draws: unknown[] } } };
  const oneRound = { ...(record.config as GameGenericConfiguration), rounds: 1, properties: { primitive: { ...config.properties.primitive, draws: config.properties.primitive.draws.slice(0, 1) } } } as unknown as GameGenericConfiguration;
  const ready = (player: number) => send(player, "standard:ready", "ready");

  test("a repeated ready is harmless: the count does not go up twice", async () => {
    const scripted = script(oneRound).round(phase("introduction", ready(1), ready(1), ready(2), ready(3), ready(4)), phase("bid"), phase("results")).build();
    const { observation } = await replay(bench(), scripted);
    const counts = observation.inPhase("introduction").filter((d) => d.type === "ready-received").map((d) => (d.payload as { readyCount: number }).readyCount);
    expect(Math.max(...counts)).toBe(4);
    expect(counts.filter((c) => c === 1).length).toBeLessThanOrEqual(2);
    expect(observation.endedAt("introduction")).toBeDefined();
  });

  test("while a bidder has not said ready, the count stays below the total", async () => {
    const scripted = script(oneRound).round(phase("introduction", ready(1), ready(2), ready(3)), phase("bid"), phase("results")).build();
    const { observation } = await replay(bench(), scripted);
    const last = observation.inPhase("introduction").filter((d) => d.type === "ready-received").at(-1)!;
    expect(last.payload).toEqual({ readyCount: 3, totalExpected: 4 });
  });
});

describe("the round's balance", () => {
  const stateWith = (results: unknown[]) =>
    ({ properties: { computed: {}, primitive: {} }, results, players: PLAYERS.map((playerNumber) => ({ playerNumber })) }) as unknown as GameSpecificState;

  test("is 0 in the first round", async () => {
    const state = stateWith([]);
    await new RoundBeginningHook().execute(state);
    expect(state.properties.computed.own).toEqual({ 1: { balance: 0 }, 2: { balance: 0 }, 3: { balance: 0 }, 4: { balance: 0 } });
  });

  test("carries over each bidder's balance from the last round's results", async () => {
    const settled = (b: number[]) => ({ settled: { players: Object.fromEntries(PLAYERS.map((p, i) => [p, { balance: b[i] }])) } });
    const state = stateWith([settled([5, 0, 0, 0]), settled([5, 12, 0, -3])]);
    await new RoundBeginningHook().execute(state);
    expect(state.properties.computed.own).toEqual({ 1: { balance: 5 }, 2: { balance: 12 }, 3: { balance: 0 }, 4: { balance: -3 } });
  });
});
