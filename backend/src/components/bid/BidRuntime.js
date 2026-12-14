"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BidRuntime = exports.BID = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
exports.BID = "game:components/bid";
/** The sealed bids of one round. A bidder's snapshot carries only their own bid and the count. */
class BidRuntime extends ibex_core_1.ComponentRuntime {
    constructor(componentName) {
        super(exports.BID, componentName);
        this.config = {};
        this.state = { bids: {}, answered: 0 };
    }
    filterStateForPlayer(playerNumber) {
        const mine = this.state.bids[playerNumber];
        return { ...this.state, bids: mine ? { [playerNumber]: mine } : {} };
    }
}
exports.BidRuntime = BidRuntime;
