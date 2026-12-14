import { ComponentRuntime } from "@ibex-tudelft/ibex-core";
import type { ComponentConfiguration } from "@ibex-tudelft/ibex-core";
import type { ResultsState } from "@game/components/results/state/ResultsState";
import { seenBy } from "../../settle";

export const RESULTS = "game:components/results";

/** Holds the round's settled result for the results screen; each bidder gets the price and only their own entry. */
export class ResultsRuntime extends ComponentRuntime<ComponentConfiguration, ResultsState> {
  readonly config: ComponentConfiguration = {};
  state: ResultsState = {};

  constructor(componentName?: string) {
    super(RESULTS, componentName);
  }

  override filterStateForPlayer(playerNumber: number): ResultsState {
    const { settled } = this.state;
    return settled ? { settled: seenBy(settled, playerNumber) } : {};
  }
}
