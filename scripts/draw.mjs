#!/usr/bin/env node
// Draws an auction instance's values and tie-break orders in advance, from a
// seed, and writes them into the instance (properties.primitive.draws). The
// same seed, rounds and players always give the same draws. The game itself
// never draws: it reads them.
//
//   node scripts/draw.mjs <instance.json> --seed <n>
//
// Per round: each bidder's value, a whole number from 0 to 100 (uniform), and a
// tie-break order (every player number once, in a random order).
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

/** mulberry32: a small, fixed generator, so the draws do not depend on the machine. */
export function generator(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function drawRounds(seed, rounds, players) {
  const next = generator(seed);
  return Array.from({ length: rounds }, () => {
    const values = Object.fromEntries(players.map((p) => [String(p), Math.floor(next() * 101)]));
    const tieBreak = [...players];
    for (let i = tieBreak.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [tieBreak[i], tieBreak[j]] = [tieBreak[j], tieBreak[i]];
    }
    return { values, tieBreak };
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [file, flag, seedText] = process.argv.slice(2);
  const seed = Number(seedText);
  if (!file || flag !== "--seed" || !Number.isInteger(seed)) {
    console.error("Usage: node scripts/draw.mjs <instance.json> --seed <whole number>");
    process.exit(1);
  }
  const instance = JSON.parse(fs.readFileSync(file, "utf-8"));
  const players = instance.players.definitions.map((d) => d.playerNumber).sort((a, b) => a - b);
  const primitive = (instance.properties ??= {}).primitive ?? {};
  instance.properties.primitive = { ...primitive, drawSeed: seed, draws: drawRounds(seed, instance.rounds, players) };
  fs.writeFileSync(file, JSON.stringify(instance, null, 2) + "\n");
  console.log(`${file}: ${instance.rounds} round(s) drawn for players ${players.join(", ")} from seed ${seed}.`);
}
