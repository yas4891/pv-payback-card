import { describe, expect, it } from "vitest";
import {
  calculatePayback,
  calculateScenarioComparisons,
  electricityTierContributions,
  validConfig,
  type ElectricityPricing,
  type PVPaybackCardConfig,
} from "../src/pv-payback-card";

const tiers = [
  { from_kwh: 0, price: 0.16 },
  { from_kwh: 30_000, price: 0.24 },
  { from_kwh: 35_000, price: 0.3 },
];
const config: PVPaybackCardConfig = {
  type: "custom:pv-payback-card",
  start_date: "2026-01-01",
  investment_cost: 10_000,
  electricity_pricing: { mode: "tiers", tiers },
  feed_in_tariff: 0.08,
  self_consumption_entity: "sensor.own",
  export_energy_entity: "sensor.export",
};
const now = new Date("2026-01-11T00:00:00");

describe("quantity pricing", () => {
  it.each([
    [0, 0],
    [30_000, 4_800],
    [30_001, 4_800.24],
    [35_000, 6_000],
    [40_000, 7_500],
  ])("values %i kWh at its own tier prices", (energy, expected) => {
    const result = calculatePayback(config, energy, 0, now);
    expect(result.ownValue).toBeCloseTo(expected);
    expect(result.electricityPriceTiers?.reduce((sum, tier) => sum + tier.energy, 0)).toBeCloseTo(
      energy,
    );
  });

  it("splits an interval across several boundaries", () => {
    expect(
      electricityTierContributions(tiers, 10_000, 29_000).map(({ energy, value }) => ({
        energy,
        value,
      })),
    ).toEqual([
      { energy: 1_000, value: 160 },
      { energy: 5_000, value: 1_200 },
      { energy: 4_000, value: 1_200 },
    ]);
  });

  it("subtracts baselines and individual consumers before counting tier quantities", () => {
    const result = calculatePayback(
      {
        ...config,
        self_consumption_baseline: 1_000,
        export_energy_baseline: 500,
        individual_consumers: [
          { name: "Miner", entity: "sensor.miner", baseline: 200, value_per_kwh: 0.05 },
        ],
      },
      43_000,
      1_500,
      now,
      undefined,
      undefined,
      { "sensor.miner": 2_200 },
    );
    expect(result.regularSelfConsumption).toBe(40_000);
    expect(result.ownValue).toBe(7_600);
    expect(result.exportValue).toBe(80);
    expect(result.benefit).toBe(7_680);
  });

  it("also supports production input and replaced counters", () => {
    const result = calculatePayback(
      {
        ...config,
        self_consumption_entity: undefined,
        production_energy_entity: "sensor.production",
        production_energy_baseline: -30_000,
      },
      15_000,
      5_000,
      now,
    );
    expect(result.regularSelfConsumption).toBe(40_000);
    expect(result.ownValue).toBe(7_500);
  });

  it("does not consume tiers when individual consumption exceeds self-consumption", () => {
    const result = calculatePayback(
      {
        ...config,
        individual_consumers: [{ name: "Miner", entity: "sensor.miner", value_per_kwh: 0.05 }],
      },
      500,
      0,
      now,
      undefined,
      undefined,
      { "sensor.miner": 600 },
    );
    expect(result.regularSelfConsumption).toBe(0);
    expect(result.ownValue).toBe(30);
    expect(result.individualConsumptionExceedsTotal).toBe(true);
    expect(result.electricityPriceTiers?.every((tier) => tier.energy === 0)).toBe(true);
  });

  it("projects future quantities through a price increase", () => {
    const result = calculatePayback(
      {
        ...config,
        investment_cost: 500,
        electricity_pricing: {
          mode: "tiers",
          tiers: [
            { from_kwh: 0, price: 0.1 },
            { from_kwh: 2_000, price: 0.3 },
          ],
        },
      },
      1_000,
      0,
      now,
    );
    // 100 kWh/day: another 1,000 at 0.1 and then 1,000 at 0.3.
    expect(result.ownValue).toBe(100);
    expect(result.paybackDate).toEqual(new Date("2026-01-31T00:00:00"));
  });

  it("projects lower and zero future prices without revaluing past quantities", () => {
    const result = calculatePayback(
      {
        ...config,
        investment_cost: 500,
        electricity_pricing: {
          mode: "tiers",
          tiers: [
            { from_kwh: 0, price: 0.3 },
            { from_kwh: 2_000, price: 0 },
          ],
        },
      },
      1_000,
      0,
      now,
    );
    expect(result.paybackDate).toEqual(new Date("2026-01-18T00:00:00"));
    const impossible = calculatePayback(
      {
        ...config,
        investment_cost: 700,
        electricity_pricing: {
          mode: "tiers",
          tiers: [
            { from_kwh: 0, price: 0.3 },
            { from_kwh: 2_000, price: 0 },
          ],
        },
      },
      1_000,
      0,
      now,
    );
    expect(impossible.paybackDate).toBeUndefined();
  });

  it("can forecast through a free initial tier before any benefit exists", () => {
    const result = calculatePayback(
      {
        ...config,
        investment_cost: 100,
        electricity_pricing: {
          mode: "tiers",
          tiers: [
            { from_kwh: 0, price: 0 },
            { from_kwh: 2_000, price: 0.1 },
          ],
        },
      },
      1_000,
      0,
      now,
    );
    expect(result.benefit).toBe(0);
    expect(result.paybackDate).toEqual(new Date("2026-01-31T00:00:00"));
  });

  it("includes export and individually priced consumption in the forecast", () => {
    const result = calculatePayback(
      {
        ...config,
        investment_cost: 400,
        electricity_pricing: { mode: "tiers", tiers: [{ from_kwh: 0, price: 0 }] },
        individual_consumers: [{ name: "Miner", entity: "sensor.miner", value_per_kwh: 0.1 }],
      },
      2_000,
      1_250,
      now,
      undefined,
      undefined,
      { "sensor.miner": 1_000 },
    );
    expect(result.benefit).toBe(200);
    expect(result.paybackDate).toEqual(new Date("2026-01-21T00:00:00"));
  });

  it("keeps nominal results identical when discounting is zero or disabled", () => {
    const nominal = calculatePayback(config, 40_000, 1_000, now);
    expect(
      calculatePayback(
        { ...config, apply_annual_discount: true, annual_discount_rate: 0 },
        40_000,
        1_000,
        now,
      ),
    ).toEqual(nominal);
    expect(
      calculatePayback(
        { ...config, apply_annual_discount: false, annual_discount_rate: 5 },
        40_000,
        1_000,
        now,
      ),
    ).toEqual(nominal);
  });

  it("discounts each tier on its historical day, including a boundary within a day", () => {
    const result = calculatePayback(
      {
        ...config,
        apply_annual_discount: true,
        annual_discount_rate: 10,
        electricity_pricing: {
          mode: "tiers",
          tiers: [
            { from_kwh: 0, price: 0.1 },
            { from_kwh: 1_500, price: 0.3 },
          ],
        },
      },
      2_000,
      0,
      new Date("2026-01-02T00:00:00"),
      undefined,
      [
        { date: "2026-01-01", selfConsumption: 1_000, exported: 0 },
        { date: "2026-01-02", selfConsumption: 1_000, exported: 0 },
      ],
    );
    const factor = 1 / 1.1 ** (1 / 365.2425);
    expect(result.ownValue).toBeCloseTo(100 + 200 * factor);
    expect(result.electricityPriceTiers?.[0].value).toBeCloseTo(100 + 50 * factor);
    expect(result.electricityPriceTiers?.[1].value).toBeCloseTo(150 * factor);
  });

  it("preserves regular quantities when consumer and self-consumption histories differ", () => {
    const result = calculatePayback(
      {
        ...config,
        apply_annual_discount: true,
        annual_discount_rate: 5,
        individual_consumers: [{ name: "Miner", entity: "sensor.miner", value_per_kwh: 0.05 }],
      },
      40_000,
      0,
      new Date("2026-01-02T00:00:00"),
      undefined,
      [
        {
          date: "2026-01-01",
          selfConsumption: 1_000,
          exported: 0,
          individualConsumers: { "sensor.miner": 1_900 },
        },
        {
          date: "2026-01-02",
          selfConsumption: 39_000,
          exported: 0,
          individualConsumers: { "sensor.miner": 100 },
        },
      ],
      { "sensor.miner": 2_000 },
    );
    expect(result.regularSelfConsumption).toBe(38_000);
    const nominalRegular = electricityTierContributions(tiers, 38_000).reduce(
      (sum, tier) => sum + tier.value,
      0,
    );
    expect(result.electricityPriceTiers?.reduce((sum, tier) => sum + tier.value, 0)).toBeCloseTo(
      nominalRegular / 1.05 ** (1 / 365.2425),
    );
  });

  it("keeps all benefit after an estimated historical payback", () => {
    const result = calculatePayback({ ...config, investment_cost: 100 }, 40_000, 1_000, now);
    expect(result.paybackDate!.getTime()).toBeLessThanOrEqual(now.getTime());
    expect(result.benefit).toBe(7_580);
    expect(result.progress).toBe(100);
  });

  it("uses tiers in every scenario and falls back when location is missing", () => {
    const scenarios = calculateScenarioComparisons(config, 40_000, 0, now);
    expect(scenarios.linear.ownValue).toBe(7_500);
    expect(scenarios.seasonal).toEqual(scenarios.linear);
    expect(scenarios.discounted.ownValue).toBeLessThan(7_500);
    expect(scenarios.discounted.electricityPriceTiers).toHaveLength(3);
    const located = calculateScenarioComparisons(config, 40_000, 0, now, {
      latitude: 52,
      longitude: 13,
    });
    expect(located.seasonal.ownValue).toBe(7_500);
    expect(located.seasonal.paybackDate).toBeDefined();
    expect(located.discounted.paybackDate!.getTime()).toBeGreaterThanOrEqual(
      located.seasonal.paybackDate!.getTime(),
    );
  });

  it("keeps tiered nominal accounting independent of historical data", () => {
    const result = calculatePayback(config, 40_000, 0, now, undefined, [
      { date: "2026-01-01", selfConsumption: 1, exported: 0 },
    ]);
    expect(result.ownValue).toBe(7_500);
  });

  it("does not forecast before the configured start date", () => {
    expect(
      calculatePayback(config, 100, 0, new Date("2025-12-31T00:00:00")).paybackDate,
    ).toBeUndefined();
  });
});

describe("quantity pricing validation", () => {
  it("requires a fixed price only outside tier mode", () => {
    expect(validConfig(config)).toBeUndefined();
    expect(validConfig({ ...config, electricity_price: 99 })).toBeUndefined();
    expect(validConfig({ ...config, electricity_pricing: undefined })).toBe("electricity_price");
    expect(
      validConfig({ ...config, electricity_pricing: { mode: "fixed" }, electricity_price: 0.2 }),
    ).toBeUndefined();
  });

  it.each([
    [null, "mode"],
    ["tiers", "mode"],
    [{ mode: "dates" }, "mode"],
    [{ mode: "tiers", tiers: [] }, "tiers"],
    [{ mode: "tiers", tiers: [null] }, "tiers"],
    [{ mode: "tiers", tiers: [{ from_kwh: 1, price: 0.2 }] }, "from_kwh"],
    [
      {
        mode: "tiers",
        tiers: [
          { from_kwh: 0, price: 0.2 },
          { from_kwh: 0, price: 0.3 },
        ],
      },
      "from_kwh",
    ],
    [
      {
        mode: "tiers",
        tiers: [
          { from_kwh: 0, price: 0.2 },
          { from_kwh: -1, price: 0.3 },
        ],
      },
      "from_kwh",
    ],
    [{ mode: "tiers", tiers: [{ from_kwh: 0, price: -0.1 }] }, "price"],
    [{ mode: "tiers", tiers: [{ from_kwh: 0, price: Number.NaN }] }, "price"],
    [{ mode: "tiers", tiers: [{ from_kwh: 0, price: "0.16" }] }, "price"],
    [
      {
        mode: "tiers",
        tiers: [
          { from_kwh: 0, price: 0.2 },
          { from_kwh: Number.POSITIVE_INFINITY, price: 0.3 },
        ],
      },
      "from_kwh",
    ],
  ])("rejects invalid pricing %j", (pricing, error) => {
    expect(validConfig({ ...config, electricity_pricing: pricing as ElectricityPricing })).toBe(
      `electricity_pricing.${error}`,
    );
  });
});
