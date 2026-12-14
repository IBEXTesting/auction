import { Hook } from "@ibex-tudelft/ibex-core";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";

/** Gives each bidder this round's value, drawn in advance (properties.primitive.draws). */
export class BidPhaseBeginningHook extends Hook<GameSpecificState> {
  async execute(gameState: GameSpecificState): Promise<void> {
    const { properties: { computed, primitive }, currentRound, players } = gameState;
    const { values } = primitive.draws[currentRound - 1]!;
    computed.own = Object.fromEntries(players.map(({ playerNumber }) => [playerNumber, { ...computed.own![playerNumber]!, value: values[playerNumber]! }]));
  }
}
