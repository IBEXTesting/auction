import { Hook } from "@ibex-tudelft/ibex-core";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";

/** Writes what every bidder starts the round with into computed: their balance after the last round, 0 in the first. */
export class RoundBeginningHook extends Hook<GameSpecificState> {
  async execute(gameState: GameSpecificState): Promise<void> {
    const { properties: { computed }, results, players } = gameState;
    const last = results?.[results.length - 1]?.settled;
    computed.own = Object.fromEntries(players.map(({ playerNumber }) => [playerNumber, { balance: last?.players[playerNumber]?.balance ?? 0 }]));
  }
}
