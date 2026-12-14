import { GameInstance } from "@ibex-tudelft/ibex-core";
import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { seenBy } from "./settle";

const ownEntry = <T>(map: Record<string, T> | undefined, playerNumber: number) => map && { [playerNumber]: map[playerNumber]! };

/**
 * A bidder's snapshot carries only their own private entries, and none of the
 * draws (every bidder's values) or the bots' seed. Of each settled round, a
 * bidder sees the price and their own entry only.
 */
export class GameSpecificInstance extends GameInstance<GameSpecificConfiguration, GameSpecificState> {
  protected override filterPropertiesForPlayer(properties: GameSpecificState["properties"], playerNumber: number): GameSpecificState["properties"] {
    const { computed, primitive } = properties;
    const { draws: _draws, botSeed: _botSeed, drawSeed: _drawSeed, ...shared } = primitive;
    return {
      ...properties,
      primitive: shared as GameSpecificState["properties"]["primitive"],
      computed: { totalRounds: this.config.rounds, own: ownEntry(computed.own, playerNumber), bids: ownEntry(computed.bids, playerNumber) },
    };
  }

  protected override filterResultsForPlayer(results: GameSpecificState["results"], playerNumber: number): GameSpecificState["results"] {
    return (results ?? []).map((result) => ({ ...result, settled: seenBy(result.settled, playerNumber) }));
  }
}
