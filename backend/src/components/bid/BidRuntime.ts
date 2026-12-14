import { ComponentRuntime } from "@ibex-tudelft/ibex-core";
import type { ComponentConfiguration } from "@ibex-tudelft/ibex-core";
import type { BidState } from "@game/components/bid/state/BidState";

export const BID = "game:components/bid";

/** The sealed bids of one round. A bidder's snapshot carries only their own bid and the count. */
export class BidRuntime extends ComponentRuntime<ComponentConfiguration, BidState> {
  readonly config: ComponentConfiguration = {};
  state: BidState = { bids: {}, answered: 0 };

  constructor(componentName?: string) {
    super(BID, componentName);
  }

  override filterStateForPlayer(playerNumber: number): BidState {
    const mine = this.state.bids[playerNumber];
    return { ...this.state, bids: mine ? { [playerNumber]: mine } : {} };
  }
}
