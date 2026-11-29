# Changelog

## Unreleased

## 0.9.1 - 2026-11-29

- Card updates are faster through reuse of localized number and date formatters.
- Quantity-tier forecasts run faster and create fewer temporary objects.
- Historical energy calculations allocate less temporary memory.

## 0.9.0 - 2026-10-27

- You can now assign different electricity prices to cumulative self-consumption tiers after subtracting individual consumers.
- You can now configure quantity tiers in the visual editor with inline validation and an unlimited final tier.
- Payback forecasts now account for upcoming quantity tiers across linear, seasonal, and discounted scenarios.
- You can now inspect each tier's energy, price, and savings from the self-consumption breakdown.

## 0.8.0 - 2026-10-05

- You can now compare the annual return below each scenario's Benefit to date amount.
- Payback scenario values now align at the top for easier comparison.

## 0.7.2 - 2026-09-24

- Individual consumers now stay in a simple list behind a small link below self-consumption.
- The visual editor no longer offers icons for individual consumers.
- The self-consumption summary now shows the complete energy and mixed monetary value without a `Regular` prefix.

## 0.7.1 - 2026-09-24

- The scenario dialog now expands to show every payback value without clipping the final column.

## 0.7.0 - 2026-09-24

- You can now assign custom per-kWh values to individual PV-only consumers without counting their energy twice.
- You can now configure individual consumers, baselines, and icons directly in the visual editor.
- Scenario comparisons now show the calendar date, remaining time, and total payback duration together.

## 0.6.0 - 2026-09-22

- You can now show the payback duration in years, months, and days from today or your accounting start date.

## 0.5.2 - 2026-09-18

- Added permanently visible contribution percentages below separated self-consumption and export segments.

## 0.5.1 - 2026-09-18

- Restored a usable card width in Home Assistant sections dashboards.

## 0.5.0 - 2026-09-18

- Added an interactive progress tooltip with self-consumption and export contributions shown as percentages and money.
- Renamed the card to Solar Payback Card while keeping existing configurations compatible.

## 0.4.3 - 2026-08-31

- Restored the latest valid cumulative energy reading from Home Assistant recorder history when the browser cache is empty.
- Limited history recovery to a compact one-day request made only for unavailable required entities.

## 0.4.2 - 2026-08-31

- Added a collapsible Advanced settings section for direct self-consumption, visibility controls, seasonality, and discounting.
- Replaced every visible warning and error message with an interactive orange warning indicator and localized details dialog.
- Split the README configuration reference into Standard configuration and Advanced settings tables.

## 0.4.1 - 2026-08-31

- Fixed clearing an optional energy entity in the visual editor so production-based configurations can omit direct self-consumption.

## 0.4.0 - 2026-08-30

- Added the optional `display_style: compact` layout with localized tooltips and a visual-editor selector.
- Moved detailed seasonality and discounting guidance into a dedicated project wiki article.

## 0.3.4 - 2026-08-29

- Delayed cached-data warnings until the underlying problem persists continuously for three minutes.

## 0.3.3 - 2026-08-29

- Added negative baseline values for carrying energy forward after counter replacements.
- Added a meter-replacement guide with formulas and practical examples to the project wiki.
- Increased the scenario dialog borders for clearer visual separation.

## 0.3.2 - 2026-08-29

- Renamed the discount toggle to `apply_annual_discount` while preserving existing configurations.
- Added `production_energy_baseline` for production-based self-consumption calculations.
- Added input-specific baseline fields to the visual editor.
- Added category icons, colored borders, and matching pastel backgrounds to the scenario dialog.
- Added a dedicated scenario comparison section to the README.

## 0.3.1 - 2026-08-29

- Added a localized scenario comparison dialog for the displayed benefit and estimated payback date.
- Added linear, seasonal, and seasonally discounted values to every scenario comparison.
- Added a clearly marked 3% comparison rate when no annual discount rate is configured.
- Kept the main card nominal until an annual discount rate is explicitly configured.

## 0.3.0 - 2026-08-29

- Added an optional location-aware seasonal payback forecast using the configured Home Assistant location.
- Added an optional annual discount rate for benefit, contribution, progress, and payback calculations.
- Added optional daily recorder statistics for placing discounted historical cashflows on their actual days.
- Added shared statistics and calculation caches to reduce Home Assistant and browser load.
- Added automatic approximation fallbacks when location data or recorder statistics are unavailable.
- Added visual-editor controls and README guidance for every new forecasting option.

## 0.2.1 - 2026-08-29

- Replaced the cached-data notice with a yellow warning icon beside the payback percentage.
- Added a hover tooltip with the cached-data timestamp and warning details.
- Increased the payback percentage to match the benefit value size.
- Added card screenshots and linked the multi-inverter helper guide from the README.

## 0.2.0 - 2026-08-28

- Added an optional production-energy input that calculates self-consumption from production minus export.
- Kept direct self-consumption as the preferred input when both models are configured.
- Added separate cache scopes and warnings for production-based energy input.
- Added an optional blue and green contribution-segment progress bar.
- Added clickable more-info dialogs for configured self-consumption and export entities.
- Moved the payback percentage into the header beside the localized card title.
- Removed the redundant payback label above the progress bar.

## 0.1.2 - 2026-08-28

- Added optional energy and monetary values in the breakdown.
- Rounded energy values to whole kWh.
- Added a blue-to-green payback progress gradient.
- Localized the default card title and updated the default icon.
- Localize the former generated card title `PV-Amortisation` again.
- Fixed the visual editor to load existing configuration values.
- Fixed duplicate labels in energy entity selectors.

## 0.1.0

- Initial HACS-ready release.
- Configurable financial inputs and cumulative energy entities.
- German and English card rendering.
