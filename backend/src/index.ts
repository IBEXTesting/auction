import type { GameRegistry } from "@ibex-tudelft/ibex-core";
import { GameSpecificExporter } from "./GameSpecificExporter";
import { GameSpecificLoader } from "./GameSpecificLoader";

/**
 * Registers this game with the engine, without naming it: the game knows only
 * its id (game.yaml), and whoever loads it knows its organization. The server
 * calls it when it serves the game; the test bench and `npx ibex run` /
 * `npx ibex replay` call it too, so tests see exactly the game the server
 * serves.
 */
export function register(games: GameRegistry): void {
  games.register((config) => new GameSpecificLoader(config as never));
  // The admin pages' Export: bids.csv and results.csv (docs/dev/plan.md, "Data to export").
  games.registerExporter(new GameSpecificExporter());
}
