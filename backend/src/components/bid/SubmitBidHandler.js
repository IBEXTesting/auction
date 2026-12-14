"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubmitBidHandler = void 0;
exports.refusal = refusal;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
/** The reasons a bid is refused (docs/dev/phases.md, "bid"). A bid above one's own value is accepted. */
function refusal(alreadyBid, bid) {
    if (alreadyBid)
        return "already bid";
    if (!Number.isInteger(bid))
        return "not a whole number";
    if (bid < 0 || bid > 100)
        return "outside 0 to 100";
    return null;
}
/** Takes each bidder's one sealed bid; the phase ends when every bidder has bid. */
class SubmitBidHandler extends ibex_core_1.MessageHandler {
    constructor(runtime, emitter, validate) {
        super("submit-bid", runtime, emitter, validate);
    }
    handle(message, gameState, playerNumber) {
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
exports.SubmitBidHandler = SubmitBidHandler;
