import { GameGenericExporter } from "@ibex-tudelft/ibex-core";
import type { BidState } from "@game/components/bid/state/BidState";
import type { ResultsState } from "@game/components/results/state/ResultsState";
import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";
import { BID } from "./components/bid/BidRuntime";
import { RESULTS } from "./components/results/ResultsRuntime";

/** The part of the game's analytics record that is exported. */
export interface ExportedRecord {
  gameId: string | number;
  config: GameSpecificConfiguration;
  rounds: { round: number; phases: { phase: string; components: { type: string; state: unknown }[] }[] }[];
}

type Cell = string | number | boolean | null | undefined;
const csv = (header: string[], rows: Cell[][]) => [header, ...rows].map((row) => row.map((cell) => cell ?? "").join(",")).join("\n");

/**
 * The plan's two tables (docs/dev/plan.md, "Data to export"), one row per
 * bidder per round. Times are game time (ms since the game started). ibex adds
 * the record and the behavioral log to every export.
 */
export class GameSpecificExporter extends GameGenericExporter<ExportedRecord> {
  protected exportRecord({ gameId, config, rounds }: ExportedRecord): Map<string, string> {
    const players = config.players.definitions.map((d) => d.playerNumber!).sort((a, b) => a - b);
    const { draws } = config.properties.primitive;
    const strategyOf = (player: number) => {
      const seat = config.players.definitions.find((d) => d.playerNumber === player) as { automaton?: { strategy?: string }; agent?: unknown } | undefined;
      return seat?.automaton?.strategy ?? (seat?.agent ? "agent" : "human");
    };
    const stateOf = <T>(round: ExportedRecord["rounds"][number], type: string) =>
      round.phases.flatMap(({ components }) => components).find((c) => c.type === type)?.state as T | undefined;

    const bids = rounds.flatMap((round) => {
      const state = stateOf<BidState>(round, BID);
      return players.map((p): Cell[] => [gameId, round.round, p, strategyOf(p), draws[round.round - 1]?.values[p], state?.bids[p]?.bid, state?.bids[p]?.at]);
    });
    const results = rounds.flatMap((round) => {
      const settled = stateOf<ResultsState>(round, RESULTS)?.settled;
      if (!settled) return [];
      return players.map((p): Cell[] => {
        const r = settled.players[p]!;
        return [gameId, round.round, p, r.value, r.bid, r.won, settled.price, r.payoff, r.balance];
      });
    });

    return new Map([
      [`${gameId}.bids.csv`, csv(["game", "round", "player", "strategy", "value", "bid", "submitted"], bids)],
      [`${gameId}.results.csv`, csv(["game", "round", "player", "value", "bid", "won", "price", "payoff", "balance"], results)],
    ]);
  }
}
