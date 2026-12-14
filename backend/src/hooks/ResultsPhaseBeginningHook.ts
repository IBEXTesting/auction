import { Hook } from "@ibex-tudelft/ibex-core";
import type { ResultsState } from "@game/components/results/state/ResultsState";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { RESULTS } from "../components/results/ResultsRuntime";
import { settle } from "../settle";

/** Settles the round when the results phase begins: for the results screen, and into results for the rounds to come. */
export class ResultsPhaseBeginningHook extends Hook<GameSpecificState> {
  async execute(gameState: GameSpecificState): Promise<void> {
    const { properties: { computed, primitive }, currentRound } = gameState;
    const settled = settle({ own: computed.own ?? {}, bids: computed.bids ?? {}, tieBreak: primitive.draws[currentRound - 1]!.tieBreak });
    this.getState<ResultsState>(gameState, RESULTS).settled = settled;
    gameState.results.push({ round: currentRound, timestamp: gameState.gametime ?? 0, settled });
  }
}
