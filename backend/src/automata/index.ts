/**
 * The bots of the plan, one per strategy. In the introduction and the results
 * every strategy says ready. In the bid phase each bids at once by its rule (docs/dev/phases.md, "bid").
 * The random bot draws from a seeded generator: the botSeed of the
 * configuration (1 when left out), combined with the round and its player
 * number, so a game played again bids the same.
 */
import { PhaseAwareScript, PhaseLayeredStrategy } from "@ibex-tudelft/ibex-core";
import type { AutomatonFactory, AutomatonRegistry, Layer } from "@ibex-tudelft/ibex-core";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { BID } from "../components/bid/BidRuntime";

export const STRATEGIES = ["equilibrium", "truthful", "shader", "random"] as const;
export type Strategy = (typeof STRATEGIES)[number];
type Snapshot = GameSpecificState & { playerNumber: number };

/** mulberry32, as scripts/draw.mjs: a small fixed generator. */
function generator(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A bot's bid for a value, by its strategy. */
export function botBid(strategy: Strategy, value: number, botSeed: number, round: number, playerNumber: number): number {
  switch (strategy) {
    case "equilibrium":
      return Math.floor((3 * value) / 4);
    case "truthful":
      return value;
    case "shader":
      return Math.floor(value / 2);
    case "random":
      return Math.floor(generator(botSeed * 1_000_003 + round * 101 + playerNumber)() * (value + 1));
  }
}

const readyLayer: Layer<unknown> = {
  onPhaseStart(_snapshot, send) {
    send("standard:ready", "ready", {});
  },
};

const bidLayer = (strategy: Strategy, botSeed: number): Layer<Snapshot> => ({
  onPhaseStart({ playerNumber, currentRound, properties: { computed } }, send) {
    send(BID, "submit-bid", { bid: botBid(strategy, computed.own![playerNumber]!.value!, botSeed, currentRound, playerNumber) });
  },
});

const bidder = (strategy: Strategy, botSeed: number): AutomatonFactory => (getSnapshot) =>
  new PhaseAwareScript(getSnapshot, {
    introduction: new PhaseLayeredStrategy((raw) => raw, [readyLayer]),
    bid: new PhaseLayeredStrategy((raw) => raw as unknown as Snapshot, [bidLayer(strategy, botSeed)]),
    results: new PhaseLayeredStrategy((raw) => raw, [readyLayer]),
  });

/** The bots of a session: the loader passes the configuration's botSeed, which the players' snapshots never carry. */
export function automatons(botSeed = 1): AutomatonRegistry {
  return Object.fromEntries(STRATEGIES.map((s) => [s, bidder(s, botSeed)]));
}
