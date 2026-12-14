"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.STRATEGIES = void 0;
exports.botBid = botBid;
exports.automatons = automatons;
/**
 * The bots of the plan, one per strategy. In the introduction and the results
 * every strategy says ready. In the bid phase each bids at once by its rule (docs/dev/phases.md, "bid").
 * The random bot draws from a seeded generator: the botSeed of the
 * configuration (1 when left out), combined with the round and its player
 * number, so a game played again bids the same.
 */
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const BidRuntime_1 = require("../components/bid/BidRuntime");
exports.STRATEGIES = ["equilibrium", "truthful", "shader", "random"];
/** mulberry32, as scripts/draw.mjs: a small fixed generator. */
function generator(seed) {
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
function botBid(strategy, value, botSeed, round, playerNumber) {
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
const readyLayer = {
    onPhaseStart(_snapshot, send) {
        send("standard:ready", "ready", {});
    },
};
const bidLayer = (strategy, botSeed) => ({
    onPhaseStart({ playerNumber, currentRound, properties: { computed } }, send) {
        send(BidRuntime_1.BID, "submit-bid", { bid: botBid(strategy, computed.own[playerNumber].value, botSeed, currentRound, playerNumber) });
    },
});
const bidder = (strategy, botSeed) => (getSnapshot) => new ibex_core_1.PhaseAwareScript(getSnapshot, {
    introduction: new ibex_core_1.PhaseLayeredStrategy((raw) => raw, [readyLayer]),
    bid: new ibex_core_1.PhaseLayeredStrategy((raw) => raw, [bidLayer(strategy, botSeed)]),
    results: new ibex_core_1.PhaseLayeredStrategy((raw) => raw, [readyLayer]),
});
/** The bots of a session: the loader passes the configuration's botSeed, which the players' snapshots never carry. */
function automatons(botSeed = 1) {
    return Object.fromEntries(exports.STRATEGIES.map((s) => [s, bidder(s, botSeed)]));
}
