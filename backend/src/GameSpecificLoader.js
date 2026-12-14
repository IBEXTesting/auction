"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameSpecificLoader = void 0;
/**
 * First-price sealed-bid auction (docs/dev/plan.md). Built one phase at a
 * time (docs/dev/phases.md): introduction, bid, results.
 */
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const ibex_std_1 = require("@ibex-tudelft/ibex-std");
const automata_1 = require("./automata");
const checkConfiguration_1 = require("./checkConfiguration");
const BidLoader_1 = require("./components/bid/BidLoader");
const BidRuntime_1 = require("./components/bid/BidRuntime");
const ResultsLoader_1 = require("./components/results/ResultsLoader");
const ResultsRuntime_1 = require("./components/results/ResultsRuntime");
const GameSpecificInstance_1 = require("./GameSpecificInstance");
const BidAfterPhaseHook_1 = require("./hooks/BidAfterPhaseHook");
const BidPhaseBeginningHook_1 = require("./hooks/BidPhaseBeginningHook");
const ResultsPhaseBeginningHook_1 = require("./hooks/ResultsPhaseBeginningHook");
const RoundBeginningHook_1 = require("./hooks/RoundBeginningHook");
class GameSpecificLoader extends ibex_core_1.GameGenericLoader {
    constructor(config) {
        const players = config.players.definitions.filter((p) => "playerNumber" in p && p.playerNumber !== undefined);
        super({
            components: {
                "standard:ready": new ibex_std_1.ReadyLoader(players.length),
                "standard:phase_timeout": new ibex_std_1.PhaseTimeoutLoader(),
                [BidRuntime_1.BID]: new BidLoader_1.BidLoader(),
                [ResultsRuntime_1.RESULTS]: new ResultsLoader_1.ResultsLoader(),
            },
            hooks: {
                roundBeginning: [new RoundBeginningHook_1.RoundBeginningHook()],
                phases: {
                    bid: { phaseBeginning: [new BidPhaseBeginningHook_1.BidPhaseBeginningHook()], afterPhase: [new BidAfterPhaseHook_1.BidAfterPhaseHook()] },
                    results: { phaseBeginning: [new ResultsPhaseBeginningHook_1.ResultsPhaseBeginningHook()] },
                },
            },
            automatons: (0, automata_1.automatons)(config.properties?.primitive?.botSeed ?? 1),
        });
    }
    createInstance(...[id, type, config, definition, services]) {
        (0, checkConfiguration_1.checkConfiguration)(config);
        return new GameSpecificInstance_1.GameSpecificInstance(id, type, config, definition, this.buildGamePlan(config, definition), services, this.hooks);
    }
}
exports.GameSpecificLoader = GameSpecificLoader;
