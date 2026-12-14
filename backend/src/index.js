"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
const GameSpecificExporter_1 = require("./GameSpecificExporter");
const GameSpecificLoader_1 = require("./GameSpecificLoader");
/**
 * Registers this game with the engine, without naming it: the game knows only
 * its id (game.yaml), and whoever loads it knows its organization. The server
 * calls it when it serves the game; the test bench and `npx ibex run` /
 * `npx ibex replay` call it too, so tests see exactly the game the server
 * serves.
 */
function register(games) {
    games.register((config) => new GameSpecificLoader_1.GameSpecificLoader(config));
    // The admin pages' Export: bids.csv and results.csv (docs/dev/plan.md, "Data to export").
    games.registerExporter(new GameSpecificExporter_1.GameSpecificExporter());
}
