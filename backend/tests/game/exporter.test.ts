/**
 * Auction, the data export (`npm test`): the committed test game replayed on
 * a bench that writes its analytics record (the exporter's input on the
 * server), then exported. The two tables of the plan ("Data to export"), one
 * row per bidder per round, must hold what the game recorded and settled.
 */
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { analyticsRecordOf, projectBench, readOutcome, readRecord, replay } from "@ibex-tudelft/ibex-core/testing";
import { GameSpecificExporter } from "../../src/GameSpecificExporter";

const PROJECT = path.resolve(__dirname, "..", "..", "..");
const FIXTURE = path.join(__dirname, "fixtures", "automata");
const record = readRecord(`${FIXTURE}.record.json`);
const outcome = readOutcome(`${FIXTURE}.outcome.json`) as unknown as { results: { round: number; settled: { price: number | null; players: Record<string, { value: number; bid: number | null; won: boolean; payoff: number; balance: number }> } }[] };

let files: Map<string, string>;
let root: string;
beforeAll(async () => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "auction-export-"));
  // projectBench() does not pass analyticsRoot on (ibex 0.16.0), so it is added here.
  const run = await replay({ ...projectBench({ projectRoot: PROJECT }), analyticsRoot: root }, record);
  files = new GameSpecificExporter().export(analyticsRecordOf(root, run.instance));
});
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

const table = (suffix: string) => {
  const [name, text] = [...files].find(([n]) => n.endsWith(suffix))!;
  const [header, ...rows] = text.split("\n").map((line) => line.split(","));
  return { name, header: header!, rows: rows.map((r) => Object.fromEntries(header!.map((h, i) => [h, r[i]]))) };
};

test("exports bids.csv and results.csv, never a name ibex reserves", () => {
  expect([...files.keys()].map((n) => n.replace(/^[^.]+\./, "")).sort()).toEqual(["bids.csv", "results.csv"]);
  for (const name of files.keys()) expect(name).not.toMatch(/\.(log\.csv|record\.json)$/);
});

test("bids.csv: the plan's columns, one row per bidder per round, as bid", () => {
  const { header, rows } = table(".bids.csv");
  expect(header).toEqual(["game", "round", "player", "strategy", "value", "bid", "submitted"]);
  expect(rows).toHaveLength(12);
  for (const r of record.rounds) {
    const sent = r.phases.find((p) => p.phase === "bid")!.events;
    for (const e of sent) {
      const row = rows.find((x) => x["round"] === String(r.round) && x["player"] === String(e.playerNumber))!;
      expect(row["bid"]).toBe(String((e.raw as { payload: { bid: number } }).payload.bid));
      expect(Number(row["submitted"])).toBeGreaterThanOrEqual(0);
    }
  }
  expect(rows.filter((r) => r["round"] === "1").map((r) => r["strategy"])).toEqual(["equilibrium", "truthful", "shader", "random"]);
});

test("results.csv: the plan's columns, one row per bidder per round, as settled", () => {
  const { header, rows } = table(".results.csv");
  expect(header).toEqual(["game", "round", "player", "value", "bid", "won", "price", "payoff", "balance"]);
  expect(rows).toHaveLength(12);
  for (const { round, settled } of outcome.results) {
    for (const [player, p] of Object.entries(settled.players)) {
      const row = rows.find((x) => x["round"] === String(round) && x["player"] === player)!;
      expect(row).toMatchObject({ value: String(p.value), bid: String(p.bid ?? ""), won: String(p.won), price: String(settled.price ?? ""), payoff: String(p.payoff), balance: String(p.balance) });
    }
  }
});
