"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BidPhaseBeginningHook = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
/** Gives each bidder this round's value, drawn in advance (properties.primitive.draws). */
class BidPhaseBeginningHook extends ibex_core_1.Hook {
    async execute(gameState) {
        const { properties: { computed, primitive }, currentRound, players } = gameState;
        const { values } = primitive.draws[currentRound - 1];
        computed.own = Object.fromEntries(players.map(({ playerNumber }) => [playerNumber, { ...computed.own[playerNumber], value: values[playerNumber] }]));
    }
}
exports.BidPhaseBeginningHook = BidPhaseBeginningHook;
