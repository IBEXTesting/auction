"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameSpecificInstance = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const settle_1 = require("./settle");
const ownEntry = (map, playerNumber) => map && { [playerNumber]: map[playerNumber] };
/**
 * A bidder's snapshot carries only their own private entries, and none of the
 * draws (every bidder's values) or the bots' seed. Of each settled round, a
 * bidder sees the price and their own entry only.
 */
class GameSpecificInstance extends ibex_core_1.GameInstance {
    filterPropertiesForPlayer(properties, playerNumber) {
        const { computed, primitive } = properties;
        const { draws: _draws, botSeed: _botSeed, drawSeed: _drawSeed, ...shared } = primitive;
        return {
            ...properties,
            primitive: shared,
            computed: { totalRounds: this.config.rounds, own: ownEntry(computed.own, playerNumber), bids: ownEntry(computed.bids, playerNumber) },
        };
    }
    filterResultsForPlayer(results, playerNumber) {
        return (results ?? []).map((result) => ({ ...result, settled: (0, settle_1.seenBy)(result.settled, playerNumber) }));
    }
}
exports.GameSpecificInstance = GameSpecificInstance;
