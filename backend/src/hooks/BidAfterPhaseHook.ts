import { Hook } from "@ibex-tudelft/ibex-core";
import type { BidState } from "@game/components/bid/state/BidState";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { BID } from "../components/bid/BidRuntime";

/** Hands on every bidder's bid; a bidder who did not bid in time has null: they sit out the round. */
export class BidAfterPhaseHook extends Hook<GameSpecificState> {
  async execute(gameState: GameSpecificState): Promise<void> {
    const { bids } = this.getState<BidState>(gameState, BID);
    gameState.properties.computed.bids = Object.fromEntries(gameState.players.map(({ playerNumber }) => [playerNumber, { bid: bids[playerNumber]?.bid ?? null }]));
  }
}
