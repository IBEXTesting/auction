"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResultsRuntime = exports.RESULTS = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const settle_1 = require("../../settle");
exports.RESULTS = "game:components/results";
/** Holds the round's settled result for the results screen; each bidder gets the price and only their own entry. */
class ResultsRuntime extends ibex_core_1.ComponentRuntime {
    constructor(componentName) {
        super(exports.RESULTS, componentName);
        this.config = {};
        this.state = {};
    }
    filterStateForPlayer(playerNumber) {
        const { settled } = this.state;
        return settled ? { settled: (0, settle_1.seenBy)(settled, playerNumber) } : {};
    }
}
exports.ResultsRuntime = ResultsRuntime;
