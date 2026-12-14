"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameSpecificExporter = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const BidRuntime_1 = require("./components/bid/BidRuntime");
const ResultsRuntime_1 = require("./components/results/ResultsRuntime");
const csv = (header, rows) => [header, ...rows].map((row) => row.map((cell) => cell ?? "").join(",")).join("\n");
/**
 * The plan's two tables (docs/dev/plan.md, "Data to export"), one row per
 * bidder per round. Times are game time (ms since the game started). ibex adds
 * the record and the behavioral log to every export.
 */
class GameSpecificExporter extends ibex_core_1.GameGenericExporter {
    exportRecord({ gameId, config, rounds }) {
        const players = config.players.definitions.map((d) => d.playerNumber).sort((a, b) => a - b);
        const { draws } = config.properties.primitive;
        const strategyOf = (player) => {
            const seat = config.players.definitions.find((d) => d.playerNumber === player);
            return seat?.automaton?.strategy ?? (seat?.agent ? "agent" : "human");
        };
        const stateOf = (round, type) => round.phases.flatMap(({ components }) => components).find((c) => c.type === type)?.state;
        const bids = rounds.flatMap((round) => {
            const state = stateOf(round, BidRuntime_1.BID);
            return players.map((p) => [gameId, round.round, p, strategyOf(p), draws[round.round - 1]?.values[p], state?.bids[p]?.bid, state?.bids[p]?.at]);
        });
        const results = rounds.flatMap((round) => {
            const settled = stateOf(round, ResultsRuntime_1.RESULTS)?.settled;
            if (!settled)
                return [];
            return players.map((p) => {
                const r = settled.players[p];
                return [gameId, round.round, p, r.value, r.bid, r.won, settled.price, r.payoff, r.balance];
            });
        });
        return new Map([
            [`${gameId}.bids.csv`, csv(["game", "round", "player", "strategy", "value", "bid", "submitted"], bids)],
            [`${gameId}.results.csv`, csv(["game", "round", "player", "value", "bid", "won", "price", "payoff", "balance"], results)],
        ]);
    }
}
exports.GameSpecificExporter = GameSpecificExporter;
