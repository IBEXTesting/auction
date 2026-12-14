"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoundBeginningHook = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
/** Writes what every bidder starts the round with into computed: their balance after the last round, 0 in the first. */
class RoundBeginningHook extends ibex_core_1.Hook {
    async execute(gameState) {
        const { properties: { computed }, results, players } = gameState;
        const last = results?.[results.length - 1]?.settled;
        computed.own = Object.fromEntries(players.map(({ playerNumber }) => [playerNumber, { balance: last?.players[playerNumber]?.balance ?? 0 }]));
    }
}
exports.RoundBeginningHook = RoundBeginningHook;
