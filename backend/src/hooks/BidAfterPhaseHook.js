"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BidAfterPhaseHook = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const BidRuntime_1 = require("../components/bid/BidRuntime");
/** Hands on every bidder's bid; a bidder who did not bid in time has null: they sit out the round. */
class BidAfterPhaseHook extends ibex_core_1.Hook {
    async execute(gameState) {
        const { bids } = this.getState(gameState, BidRuntime_1.BID);
        gameState.properties.computed.bids = Object.fromEntries(gameState.players.map(({ playerNumber }) => [playerNumber, { bid: bids[playerNumber]?.bid ?? null }]));
    }
}
exports.BidAfterPhaseHook = BidAfterPhaseHook;
