import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";

/** What the schema cannot say about the draws. Throws, naming the problem. */
export function checkConfiguration(config: GameSpecificConfiguration): void {
  const { draws } = config.properties.primitive;
  const players = config.players.definitions.map((d) => ("playerNumber" in d ? d.playerNumber : undefined)).filter((n): n is number => n !== undefined).sort((a, b) => a - b);
  const problem = (text: string) => new Error(`[auction] properties.primitive.${text} (draw them with: node scripts/draw.mjs <instance.json> --seed <n>)`);
  if (draws.length !== config.rounds) throw problem(`draws has ${draws.length} round(s), the game plays ${config.rounds}`);
  draws.forEach(({ values, tieBreak }, i) => {
    const keys = Object.keys(values).map(Number).sort((a, b) => a - b);
    if (keys.join() !== players.join()) throw problem(`draws[${i}].values is for players ${keys.join(", ")}, the game has ${players.join(", ")}`);
    if ([...tieBreak].sort((a, b) => a - b).join() !== players.join()) throw problem(`draws[${i}].tieBreak must list every player number once`);
  });
}
