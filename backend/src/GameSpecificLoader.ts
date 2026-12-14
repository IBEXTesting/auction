/**
 * First-price sealed-bid auction (docs/dev/plan.md). Built one phase at a
 * time (docs/dev/phases.md): introduction, bid, results.
 */
import { GameGenericLoader } from "@ibex-tudelft/ibex-core";
import { PhaseTimeoutLoader, ReadyLoader } from "@ibex-tudelft/ibex-std";
import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";
import { automatons } from "./automata";
import { checkConfiguration } from "./checkConfiguration";
import { BidLoader } from "./components/bid/BidLoader";
import { BID } from "./components/bid/BidRuntime";
import { ResultsLoader } from "./components/results/ResultsLoader";
import { RESULTS } from "./components/results/ResultsRuntime";
import { GameSpecificInstance } from "./GameSpecificInstance";
import { BidAfterPhaseHook } from "./hooks/BidAfterPhaseHook";
import { BidPhaseBeginningHook } from "./hooks/BidPhaseBeginningHook";
import { ResultsPhaseBeginningHook } from "./hooks/ResultsPhaseBeginningHook";
import { RoundBeginningHook } from "./hooks/RoundBeginningHook";

type Base = GameGenericLoader<GameSpecificConfiguration>;

export class GameSpecificLoader extends GameGenericLoader<GameSpecificConfiguration> {
  constructor(config: GameSpecificConfiguration) {
    const players = config.players.definitions.filter((p) => "playerNumber" in p && p.playerNumber !== undefined);
    super({
      components: {
        "standard:ready": new ReadyLoader(players.length),
        "standard:phase_timeout": new PhaseTimeoutLoader(),
        [BID]: new BidLoader(),
        [RESULTS]: new ResultsLoader(),
      },
      hooks: {
        roundBeginning: [new RoundBeginningHook()],
        phases: {
          bid: { phaseBeginning: [new BidPhaseBeginningHook()], afterPhase: [new BidAfterPhaseHook()] },
          results: { phaseBeginning: [new ResultsPhaseBeginningHook()] },
        },
      },
      automatons: automatons(config.properties?.primitive?.botSeed ?? 1),
    });
  }

  override createInstance(...[id, type, config, definition, services]: Parameters<Base["createInstance"]>): GameSpecificInstance {
    checkConfiguration(config);
    return new GameSpecificInstance(id, type, config, definition, this.buildGamePlan(config, definition), services, this.hooks);
  }
}
