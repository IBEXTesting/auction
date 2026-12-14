import { MessageHandler } from "@ibex-tudelft/ibex-core";
import type { GameEmitter, ValidateFn } from "@ibex-tudelft/ibex-core";
import type { GameGenericState as GameState } from "@standard/games/common/runtime/GameGenericState";
import type { SubmitBidMessage } from "@game/components/bid/messages/client/SubmitBidMessage";
import type { BidRuntime } from "./BidRuntime";

/** The reasons a bid is refused (docs/dev/phases.md, "bid"). A bid above one's own value is accepted. */
export function refusal(alreadyBid: boolean, bid: number): "already bid" | "not a whole number" | "outside 0 to 100" | null {
  if (alreadyBid) return "already bid";
  if (!Number.isInteger(bid)) return "not a whole number";
  if (bid < 0 || bid > 100) return "outside 0 to 100";
  return null;
}

/** Takes each bidder's one sealed bid; the phase ends when every bidder has bid. */
export class SubmitBidHandler extends MessageHandler<SubmitBidMessage, BidRuntime> {
  constructor(runtime: BidRuntime, emitter: GameEmitter, validate: ValidateFn) {
    super("submit-bid", runtime, emitter, validate);
  }

  handle(message: SubmitBidMessage, gameState: GameState, playerNumber: number): void {
    const { state } = this.component;
    const { bid } = message.payload;
    const reason = refusal(state.bids[playerNumber] !== undefined, bid);
    if (reason) {
      this.sendEnvelop([playerNumber], "bid-refused", { reason });
      return;
    }
    state.bids[playerNumber] = { bid, at: this.component.gametime() };
    state.answered += 1;
    this.sendEnvelop([playerNumber], "bid-confirmed", { bid });
    this.sendEnvelop([], "bid-progress", { answered: state.answered });
    if (state.answered === gameState.players.length) {
      this.emitter.emit("phase-complete", { type: "phase-complete", phase: gameState.currentPhase, round: gameState.currentRound });
    }
  }
}
