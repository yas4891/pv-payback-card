import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { Session } from "node:inspector";
import { tmpdir } from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

// Run with: node scripts/benchmark-performance.mjs [report.json]
// Uses HEAD as baseline and working-tree source as the optimized version.
// Temporary transpilation never changes the distributable bundle.
const root = fileURLToPath(new URL("../", import.meta.url));
const script = fileURLToPath(import.meta.url);
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

async function workload(directory, name) {
  const calc = await import(pathToFileURL(path.join(directory, "calc.js")));
  const now = new Date("2026-11-29T12:00:00+01:00");
  const consumers = Array.from({ length: 4 }, (_, index) => ({
    name: `Consumer ${index}`,
    entity: `sensor.consumer_${index}`,
    value_per_kwh: 0.1 + index * 0.02,
    energy: 500 + index * 100,
    value: 0,
  }));
  const config = {
    type: "custom:pv-payback-card",
    start_date: "2024-01-01",
    investment_cost: 40_000,
    electricity_price: 0.3,
    feed_in_tariff: 0.08,
    self_consumption_entity: "sensor.own",
    export_energy_entity: "sensor.export",
    locale: "de-DE",
    currency: "EUR",
  };
  const location = { latitude: 49.45, longitude: 11.08 };
  if (name === "history") {
    const historical = Array.from({ length: 300 }, (_, index) => ({
      date: calc.dateKey(new Date(2025, 0, index + 1)),
      selfConsumption: 10 + (index % 5),
      exported: 5 + (index % 3),
      individualConsumers: Object.fromEntries(consumers.map((consumer) => [consumer.entity, 1])),
    }));
    return {
      memoryIterations: 12,
      run: () =>
        calc.distributeHistoricalEnergy(
          { ...config, start_date: "2016-01-01", use_location_seasonality: true },
          40_000,
          20_000,
          now,
          location,
          historical,
          consumers,
        ),
    };
  }
  if (name === "tier-forecast" || name === "tier-50-year-limit") {
    const tiered = {
      ...config,
      investment_cost: name === "tier-50-year-limit" ? 1_000_000_000 : 40_000,
      electricity_pricing: {
        mode: "tiers",
        tiers: [
          { from_kwh: 0, price: 0.16 },
          { from_kwh: 30_000, price: 0.24 },
          { from_kwh: 35_000, price: 0.3 },
        ],
      },
    };
    return {
      memoryIterations: 20,
      run: () => calc.calculatePayback(tiered, 12_000, 6_000, now, location),
    };
  }

  const { Window } = await import("happy-dom");
  const window = new Window({ url: "http://localhost" });
  for (const key of [
    "window",
    "document",
    "customElements",
    "HTMLElement",
    "Document",
    "CSSStyleSheet",
    "navigator",
    "localStorage",
  ]) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: key === "window" ? window : window[key],
    });
  }
  await import(pathToFileURL(path.join(directory, "card.js")));
  const card = document.createElement("pv-payback-card");
  card.setConfig(config);
  card.hass = {
    states: {
      "sensor.own": {
        state: "12000",
        last_updated: now.toISOString(),
        attributes: { unit_of_measurement: "kWh" },
      },
      "sensor.export": {
        state: "6000",
        last_updated: now.toISOString(),
        attributes: { unit_of_measurement: "kWh" },
      },
    },
    locale: { language: "de-DE" },
    config: { currency: "EUR", ...location },
  };
  // Measure the card's actual JS render method, without DOM or browser layout.
  if (name === "card-render") return { memoryIterations: 300, run: () => card.render() };
  return {
    memoryIterations: 500,
    run: () => [
      card.formatMoney(12345),
      card.formatMoney(12345.67, 2),
      card.formatEnergy(12345),
      card.formatPercentage(35.5),
      card.formatDate(now),
    ],
  };
}

async function worker(directory, name) {
  const { run, memoryIterations } = await workload(directory, name);
  const fingerprint = createHash("sha256").update(JSON.stringify(run())).digest("hex");
  let sink;
  const batch = (count) => {
    const start = performance.now();
    for (let index = 0; index < count; index += 1) sink = run();
    return performance.now() - start;
  };
  // Warm JIT compilation and formatter/calculation caches before timing.
  let iterations = 1;
  while (batch(iterations) < 80 && iterations < 131072) iterations *= 2;
  const samples = [];
  for (let sample = 0; sample < 5; sample += 1) {
    global.gc();
    samples.push(batch(iterations) / iterations);
  }
  assert.equal(createHash("sha256").update(JSON.stringify(sink)).digest("hex"), fingerprint);
  sink = undefined;
  global.gc();
  const retainedBefore = process.memoryUsage().heapUsed;
  for (let index = 0; index < memoryIterations; index += 1) sink = run();
  sink = undefined;
  global.gc();
  const retainedHeapDelta = process.memoryUsage().heapUsed - retainedBefore;
  // Measure retained heap before starting the allocation profiler, whose own
  // profile tree would otherwise distort this independent measurement.
  const inspector = new Session();
  inspector.connect();
  const post = (method, params = {}) =>
    new Promise((resolve, reject) => {
      inspector.post(method, params, (error, result) => (error ? reject(error) : resolve(result)));
    });
  await post("HeapProfiler.startSampling", {
    samplingInterval: 4096,
    includeObjectsCollectedByMajorGC: true,
    includeObjectsCollectedByMinorGC: true,
  });
  for (let index = 0; index < memoryIterations; index += 1) sink = run();
  const { profile } = await post("HeapProfiler.stopSampling");
  const allocationSize = (node) =>
    node.selfSize + node.children.reduce((total, child) => total + allocationSize(child), 0);
  const allocatedBytesPerOperation = allocationSize(profile.head) / memoryIterations;
  inspector.disconnect();
  assert.equal(createHash("sha256").update(JSON.stringify(sink)).digest("hex"), fingerprint);
  console.log(
    JSON.stringify({
      fingerprint,
      samples,
      allocatedBytesPerOperation,
      retainedHeapDelta,
      iterations,
      memoryIterations,
    }),
  );
  process.exit(0);
}

async function main() {
  const directory = await mkdtemp(path.join(tmpdir(), "pv-payback-benchmark-"));
  const baselineCommit = execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  }).trim();
  const names = ["formatting", "card-render", "tier-forecast", "tier-50-year-limit", "history"];
  const report = {
    node: process.version,
    platform: `${process.platform}/${process.arch}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    baselineCommit,
    rounds: 3,
    samplesPerRound: 5,
    sourceHashes: { baseline: {}, optimized: {} },
    note: "Warm Node.js measurements; card-render excludes DOM/layout. Allocation sampling estimates JS heap allocations, including garbage; native Intl memory is excluded. Retained heap deltas are noisy diagnostics, not total application RAM.",
    workloads: {},
  };
  try {
    await writeFile(path.join(directory, "package.json"), '{"type":"module"}');
    await symlink(path.join(root, "node_modules"), path.join(directory, "node_modules"));
    for (const variant of ["baseline", "optimized"]) {
      await mkdir(path.join(directory, variant));
      for (const filename of (await readdir(path.join(root, "src"))).filter((name) =>
        name.endsWith(".ts"),
      )) {
        const source =
          variant === "baseline"
            ? execFileSync("git", ["show", `${baselineCommit}:src/${filename}`], {
                cwd: root,
                encoding: "utf8",
              })
            : await readFile(path.join(root, "src", filename), "utf8");
        report.sourceHashes[variant][filename] = createHash("sha256").update(source).digest("hex");
        const output = ts
          .transpileModule(source, {
            compilerOptions: {
              target: ts.ScriptTarget.ES2022,
              module: ts.ModuleKind.ESNext,
              useDefineForClassFields: true,
            },
          })
          .outputText.replace(/from "(\.\/[^"\n]+)"/g, 'from "$1.js"');
        await writeFile(path.join(directory, variant, filename.replace(/\.ts$/, ".js")), output);
      }
    }
    for (const name of names) {
      const results = { baseline: [], optimized: [] };
      for (let round = 0; round < report.rounds; round += 1) {
        const order = round % 2 === 0 ? ["baseline", "optimized"] : ["optimized", "baseline"];
        for (const variant of order) {
          const output = execFileSync(
            process.execPath,
            ["--expose-gc", script, "--worker", path.join(directory, variant), name],
            {
              cwd: root,
              encoding: "utf8",
              timeout: 60000,
              env: { ...process.env, NODE_ENV: "production", TZ: "Europe/Berlin" },
            },
          );
          results[variant].push(JSON.parse(output.trim()));
        }
        assert.equal(
          results.baseline[round].fingerprint,
          results.optimized[round].fingerprint,
          `${name}: output changed`,
        );
        console.log(
          `${name}: comparison ${round + 1}/${report.rounds} finished; outputs identical`,
        );
      }
      const summarize = (runs) => ({
        medianMilliseconds: median(runs.flatMap((run) => run.samples)),
        medianAllocatedBytes: median(runs.map((run) => run.allocatedBytesPerOperation)),
        retainedHeapDeltas: runs.map((run) => run.retainedHeapDelta),
        runs,
      });
      const baseline = summarize(results.baseline);
      const optimized = summarize(results.optimized);
      report.workloads[name] = {
        baseline,
        optimized,
        timeReductionPercent:
          (1 - optimized.medianMilliseconds / baseline.medianMilliseconds) * 100,
        allocationReductionPercent:
          (1 - optimized.medianAllocatedBytes / baseline.medianAllocatedBytes) * 100,
      };
    }
    const json = JSON.stringify(report, null, 2);
    if (process.argv[2]) await writeFile(path.resolve(process.argv[2]), `${json}\n`);
    console.table(
      Object.fromEntries(
        Object.entries(report.workloads).map(([name, result]) => [
          name,
          {
            beforeMs: result.baseline.medianMilliseconds.toFixed(4),
            afterMs: result.optimized.medianMilliseconds.toFixed(4),
            lessTimePercent: result.timeReductionPercent.toFixed(1),
            beforeAllocatedBytes: Math.round(result.baseline.medianAllocatedBytes),
            afterAllocatedBytes: Math.round(result.optimized.medianAllocatedBytes),
            lessAllocationPercent: result.allocationReductionPercent.toFixed(1),
          },
        ]),
      ),
    );
    if (process.argv[2]) console.log(`Full report: ${path.resolve(process.argv[2])}`);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

if (process.argv[2] === "--worker") await worker(process.argv[3], process.argv[4]);
else await main();
