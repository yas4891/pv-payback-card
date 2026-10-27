# Solar Payback Card

[![HACS custom repository](https://img.shields.io/badge/HACS-Custom-orange.svg?style=flat-square)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)
[![Validate](https://github.com/yas4891/pv-payback-card/actions/workflows/validate.yml/badge.svg)](https://github.com/yas4891/pv-payback-card/actions/workflows/validate.yml)

Solar Payback Card is a custom Lovelace card for [Home Assistant](https://www.home-assistant.io/). It estimates when a photovoltaic installation reaches payback from cumulative self-consumption and grid-export energy.

The card calculates the financial benefit directly in the browser. It needs no companion integration and no vendor-specific inverter integration. Configure cumulative production and export energy entities, or a direct self-consumption entity when available.

The card accepts `Wh`, `kWh`, and `MWh` sensors. It preserves the latest valid reading during a temporary overnight `unknown` or `unavailable` state. When the browser cache is empty, the card can restore that reading from Home Assistant recorder history.

## Screenshots

These examples show fixed-price configurations.
See [Electricity price tiers](#electricity-price-tiers) for the tier editor and breakdown.

### Standard progress bar

![Solar Payback Card with the standard blue-to-green progress bar](docs/images/solar-payback-card-standard.png)

### Separate self-consumption and export contributions

![Solar Payback Card with blue self-consumption and green export contributions](docs/images/solar-payback-card-contribution-segments.png)

## Features

- Configurable start date, investment cost, electricity price, and feed-in tariff.
- Cumulative production and export-energy entities, or a direct self-consumption entity, chosen in the visual editor.
- Fixed electricity prices or cumulative quantity tiers after subtracting individual consumers.
- Payback forecasts that account for upcoming quantity tiers and their prices.
- Optional location-aware seasonal forecast, calculated locally from the Home Assistant location.
- Optional baseline values for counters that started before the accounting period.
- Individual PV-only consumers with custom per-kWh values and baselines.
- Optional energy and monetary values in the detailed breakdown.
- Progress tooltip with self-consumption and export contributions shown as percentages and money.
- Optional blue and green contribution segments with permanent percentage labels and clickable source-entity details.
- Clickable benefit and payback values with a localized comparison of linear, seasonal, and discounted scenarios.
- Optional payback duration in years, months, and days, measured from today or the accounting start date.
- Cached last valid readings and visible warnings for unavailable or decreasing counters.
- Localized German and English output.
- Responsive layout for desktop and mobile dashboards.

### Scenario comparison

Click the displayed benefit or estimated payback date to open the scenario comparison. The dialog always shows a linear forecast, a seasonal forecast, and a seasonal forecast using `annual_discount_rate`. Every scenario includes the calendar date, remaining time from today, and total duration from the accounting start. It also shows the annual return as `benefit ÷ investment_cost ÷ elapsed calendar years × 100`. The card calculates elapsed calendar years from the start date with `365.2425` days per year. This annual return is not an internal rate of return because it does not model dated cash flows. When `annual_discount_rate` is not configured, only the comparison dialog uses a clearly marked default rate of 3%. The main card remains nominal until the parameter is configured. These comparisons remain available when the corresponding display options are disabled. Without a valid Home Assistant location, the seasonal rows transparently fall back to the linear forecast.

## Installation

### Via HACS

This repository is currently installed as a HACS custom repository.

[![Open this repository in your Home Assistant instance](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=yas4891&repository=pv-payback-card&category=plugin)

1. Select the button above from a device that can open your Home Assistant instance.
2. Confirm the custom repository as type **Dashboard**.
3. Open HACS, select **Solar Payback Card**, and choose **Download**.
4. Reload the browser when HACS finishes.
5. Add the card through the dashboard editor and configure its entities.

HACS usually registers the dashboard resource automatically. Add the following resource manually only when Home Assistant does not load the card:

```yaml
url: /hacsfiles/pv-payback-card/pv-payback-card.js
type: module
```

### Manual installation

1. Download `dist/pv-payback-card.js` from this repository.
2. Copy it to `config/www/pv-payback-card/pv-payback-card.js`.
3. Register the following Home Assistant dashboard resource.

```yaml
url: /local/pv-payback-card/pv-payback-card.js
type: module
```

4. Reload the browser and add `custom:pv-payback-card` in the dashboard editor.

## Quick configuration

```yaml
type: custom:pv-payback-card
name: Solar payback
start_date: "2024-12-01"
investment_cost: 17653.06
electricity_price: 0.20
feed_in_tariff: 0.075
production_energy_entity: sensor.pv_production_total
export_energy_entity: sensor.pv_export_total
use_location_seasonality: true
annual_discount_rate: 3.5
apply_annual_discount: true
```

The card calculates self-consumption as production minus export. The card uses cumulative energy values, not current power values.
When enabled, valid Home Assistant coordinates confirm the location. The latitude determines the seasonal curve. No location fields are required in the card configuration.

## Energy input models

Use `production_energy_entity` and `export_energy_entity` for most installations. The card calculates self-consumption as production minus export.

Alternatively, configure `self_consumption_entity` and `export_energy_entity`. A configured direct self-consumption entity always takes priority over the production-based calculation.

### Individual consumers with custom values

Use `individual_consumers` to value selected parts of PV self-consumption differently. Each sensor must already contain only the PV energy assigned to that consumer. Remove grid energy beforehand with a Home Assistant helper or template.

```yaml
individual_consumers:
  - name: Bitcoin miner
    entity: sensor.bitcoin_miner_pv_energy_total
    value_per_kwh: 0.05
    baseline: 1200
  - name: Wallbox
    entity: sensor.wallbox_external_cars_pv_energy_total
    value_per_kwh: 0.13
    baseline: 350
```

The card subtracts these values from regular self-consumption. It then values every individual consumer with its configured `value_per_kwh`. The main breakdown shows the complete self-consumption total and opens individual consumers as a simple list from a small link. The sensors must expose cumulative energy in `Wh`, `kWh`, or `MWh`. Power sensors are not supported.

### Combining several energy sources

See [Combining production from multiple inverters](https://github.com/yas4891/pv-payback-card/wiki/Combining-production-from-multiple-inverters) for a generic Template helper workflow and a concrete two-inverter example.

## Electricity price tiers

Use quantity tiers when different parts of your cumulative self-consumption have different electricity values.
Quantities accumulate from `start_date`, after applying baselines and subtracting all `individual_consumers`.
The quantities never reset annually.
Each price applies only to the energy within its own tier.
Crossing a threshold never changes the value of earlier energy.

```yaml
type: custom:pv-payback-card
start_date: "2024-12-01"
investment_cost: 17653.06
production_energy_entity: sensor.pv_production_total
export_energy_entity: sensor.pv_export_total
feed_in_tariff: 0.075
electricity_pricing:
  mode: tiers
  tiers:
    - from_kwh: 0
      price: 0.16
    - from_kwh: 30000
      price: 0.24
    - from_kwh: 35000
      price: 0.30
```

The example values the first 30,000 kWh at 0.16 per kWh.
It values the next 5,000 kWh at 0.24 per kWh.
All further energy receives 0.30 per kWh.
For 40,000 kWh of regular self-consumption, the nominal saving is `4800 + 1200 + 1500 = 7500`.
Individual consumers and export add their own separately calculated values.

### Configure tiers in the visual editor

1. Choose **Quantity tiers** under **Electricity pricing**.
2. Enter the first price. The first threshold stays at `0` kWh.
3. Choose **Add tier** for each additional price.
4. Set each cumulative threshold and its price.
5. Resolve any inline validation messages before saving.

The editor labels prices with your currency per kWh.
For EUR, enter `0.16` for 16 cents per kWh.
Each new tier initially copies the previous price and starts 1,000 kWh after the previous threshold.
You can edit both values before saving.
The final tier has no upper limit.
Remove a later tier to extend the preceding tier to the next remaining threshold.
The editor retains your tier entries while you switch between pricing modes within the current editor session.

Open **Electricity price tiers** below self-consumption to inspect each tier's quantity, price, and savings.
The dialog marks the tier that receives the next kWh.
The card's main self-consumption amount still includes individual consumers.
The tier dialog shows only regular self-consumption after subtracting those consumers.

### Rules and forecasting

- The first `from_kwh` must equal `0`.
- Further thresholds must increase strictly. Enter cumulative thresholds, such as `30000` and `35000`.
- Thresholds and prices must be finite, nonnegative numbers. Zero prices and fractional thresholds are supported.
- Prices use the configured currency per kWh, with a decimal point in YAML.
- `electricity_price` is optional and ignored while `electricity_pricing.mode` is `tiers`.
- Existing fixed-price configurations keep their behavior. Omit `electricity_pricing` or set its `mode` to `fixed`.
- Fixed mode requires `electricity_price`.
- Date-based price periods are not supported.

Tiered forecasts project observed regular self-consumption, individual consumption, and export into the future.
Future regular self-consumption advances through the remaining tiers at their configured prices.
The forecast supports rising prices, falling prices, and free tiers.
It assumes observed energy rates continue and estimates payback by day, up to 50 years ahead.
It shows no date when payback does not occur within that horizon.
Already achieved payback dates use an estimated historical energy distribution.

Seasonality and annual discounting also work with tiers, including all three comparison scenarios.
Nominal tier savings need only current counters and baselines, without historical statistics.
With discounting, the card uses historical statistics when available and estimates missing timing as before.
Counter totals remain authoritative; historical statistics influence the timing of energy within those totals.
The tier dialog shows discounted savings when annual discounting is enabled with a positive rate.

## Configuration options

### Standard configuration

These options cover the normal production-based setup, pricing, card identity, and the primary display style.

| Option                       | Required      | Default                   | Description and example                                                                                                                                                                                                                                                                          |
| ---------------------------- | ------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `start_date`                 | Yes           | —                         | Installation or accounting start date in `YYYY-MM-DD` format. Example: `"2024-12-01"`. Tier quantities accumulate from this date.                                                                                                                                                                |
| `investment_cost`            | Yes           | —                         | Net investment cost after grants, entered as a number without a currency symbol or thousands separator. Example: `17653.06`.                                                                                                                                                                     |
| `electricity_price`          | In fixed mode | —                         | Value of one regularly self-consumed `kWh`, in the selected currency. Example: `0.2` means 0.20 per `kWh`. Use a decimal point in YAML. This fixed price applies to the complete accounting period. Ignored in tier mode.                                                                        |
| `electricity_pricing`        | No            | Fixed price               | Set `mode: tiers` and provide `tiers` containing cumulative `from_kwh` thresholds and `price` values. See [Electricity price tiers](#electricity-price-tiers).                                                                                                                                   |
| `feed_in_tariff`             | Yes           | —                         | Remuneration for one exported `kWh`, in the selected currency. Use a decimal point, never a comma. Example: `0.075` means EUR/USD 0.075 per `kWh`; `0,075` is not valid. This fixed value applies to the complete selected accounting period.                                                    |
| `production_energy_entity`   | No            | —                         | Entity with total PV production energy. Configure this entity when no direct self-consumption entity exists. The card calculates self-consumption as production minus export. The entity must expose a cumulative numeric value in `Wh`, `kWh`, or `MWh`. Example: `sensor.pv_production_total`. |
| `export_energy_entity`       | Yes           | —                         | Entity with total energy exported to the grid. The entity must expose a cumulative numeric value in `Wh`, `kWh`, or `MWh`. Example: `sensor.pv_export_total`.                                                                                                                                    |
| `production_energy_baseline` | No            | `0`                       | Production counter reading at `start_date`, in `kWh`. Negative values can carry production forward after a counter replacement. Example: `-20000`.                                                                                                                                               |
| `export_energy_baseline`     | No            | `0`                       | Export counter reading at `start_date`, in `kWh`. Negative values can carry exported energy forward after a counter replacement. Example: `-5000`.                                                                                                                                               |
| `name`                       | No            | Localized title           | Card heading. Example: `"Solar payback"`.                                                                                                                                                                                                                                                        |
| `icon`                       | No            | `mdi:solar-power-variant` | Material Design icon in the card heading. Example: `mdi:solar-power-variant`.                                                                                                                                                                                                                    |
| `currency`                   | No            | Home Assistant currency   | ISO 4217 currency code for displayed monetary values. Example: `EUR`, `USD`, or `GBP`.                                                                                                                                                                                                           |
| `locale`                     | No            | Home Assistant language   | Language and number format override. Example: `de-DE` or `en-US`. German and English card texts are included.                                                                                                                                                                                    |
| `display_style`              | No            | `full`                    | Selects the card layout. Use `full` for visible labels or `compact` for a shorter two-row value layout with localized tooltips. Example: `compact`.                                                                                                                                              |
| `show_contribution_segments` | No            | `false`                   | Shows self-consumption as a blue segment and export as a green segment in the progress bar. The corresponding breakdown values use the same colors and open source details when clicked.                                                                                                         |
| `individual_consumers`       | No            | `[]`                      | List of PV-only consumer energy sensors with custom values. Each entry requires `name`, `entity`, and `value_per_kwh`. An optional `baseline` configures the accounting start. Grid energy must already be removed.                                                                              |

### Advanced settings

These options provide a direct self-consumption input, detailed visibility controls, location-based seasonality, and annual discounting.

| Option                            | Required | Default    | Description and example                                                                                                                                                                                                                                                   |
| --------------------------------- | -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `self_consumption_entity`         | No       | —          | Entity with total self-consumed PV energy. It has priority over `production_energy_entity`. Configure this entity or `production_energy_entity`. The entity must expose a cumulative numeric value in `Wh`, `kWh`, or `MWh`. Example: `sensor.pv_self_consumption_total`. |
| `self_consumption_baseline`       | No       | `0`        | Self-consumption counter reading at `start_date`, in `kWh`. Negative values can carry energy forward after a counter replacement. Example: `-20000`.                                                                                                                      |
| `show_breakdown`                  | No       | `true`     | Shows separate self-consumption and export values. Set `false` for a smaller card.                                                                                                                                                                                        |
| `show_energy_values`              | No       | `true`     | Shows cumulative self-consumption and export energy in `kWh`. The card rounds displayed energy values to whole `kWh`. Set `false` to hide energy values.                                                                                                                  |
| `show_money_values`               | No       | `true`     | Shows the calculated monetary value for self-consumption and export. Set `false` to hide these monetary values from the breakdown.                                                                                                                                        |
| `show_payback_date`               | No       | `true`     | Shows the estimated payback date. Set `false` when only the progress is needed.                                                                                                                                                                                           |
| `payback_date_format`             | No       | `absolute` | Use `absolute` for a calendar date or `relative` for a duration. Example: `relative`.                                                                                                                                                                                     |
| `payback_date_relative_reference` | No       | `now`      | For relative durations, use `now` to show remaining time or `start_date` to show total time since the accounting start. Example: `start_date`.                                                                                                                            |
| `show_progress`                   | No       | `true`     | Shows the percentage and progress bar. Set `false` when the financial value is sufficient.                                                                                                                                                                                |
| `use_location_seasonality`        | No       | `false`    | Uses a local seasonal solar-potential forecast after valid Home Assistant coordinates confirm the location. The latitude determines the seasonal curve. The card uses the existing linear forecast when the location is missing or invalid.                               |
| `annual_discount_rate`            | No       | `0`        | Annual discount rate as a percentage. Example: `3.5` means 3.5% per year. The main card only uses this value when `apply_annual_discount` is `true`.                                                                                                                      |
| `apply_annual_discount`           | No       | `false`    | Applies `annual_discount_rate` to benefit, contribution, progress, and payback calculations. It also uses Home Assistant daily recorder statistics when available.                                                                                                        |

## Calculation and data availability

The card calculates regular self-consumption after subtracting all configured individual consumers.
It values regular self-consumption with `electricity_price` or the configured quantity tiers.
Each individual consumer retains its `value_per_kwh`, and export retains its `feed_in_tariff`.
With production input, total self-consumption equals production since the baseline minus export since the baseline.
The editor shows the baseline that matches the selected input model.
Fixed-price forecasts use the average benefit since `start_date`.
Tiered forecasts project observed energy and apply each future tier's price.

See [Seasonality and discounting](https://github.com/yas4891/pv-payback-card/wiki/Seasonality-and-discounting) for configuration, calculation details, recorder usage, and limitations.

During a temporary `unknown` or `unavailable` state, the card uses the latest valid browser-stored reading. When no browser-stored reading exists, it requests the previous 24 hours from Home Assistant recorder history. The request includes the state immediately before that period. The card saves the newest valid historical reading in the browser and never treats a missing value as zero. This fallback needs recorder history for the configured entity.

If a cumulative counter briefly reports a lower value, the card keeps the higher cached value. It displays a localized warning that names the affected entity. Changing the selected input model, entities, date, or baselines starts a separate cache scope.

See [Correct configuration after replacing an energy meter](https://github.com/yas4891/pv-payback-card/wiki/Correct-configuration-after-replacing-an-energy-meter) for baseline formulas and practical replacement examples.

## Development

```sh
npm ci
npm run format:check
npm run lint
npm test
npm run build
```
