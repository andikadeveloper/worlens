# Learning with Worlens

## Read the result before changing an assumption

[Compare Indonesia and the Philippines](https://andikadeveloper.github.io/worlens/?lang=en#topic=nickel&year=2025&measure=output&country=IDN&vs=PHL) on the 2025 nickel map. Check the year and unit first: the USGS estimates the nickel content of what miners extracted, not the weight of the ore.

1. Choose **See calculation** beside the gap. Indonesia’s 2,600,000 tonnes minus the Philippines’ 270,000 gives **2,330,000 tonnes**. The gap says nothing about trade between them.
2. Close the calculation and choose **How?** beside Indonesia’s share. The reader divides by the rounded world estimate of 3,900,000 tonnes, not the sum of the listed countries. Close the dialog and open **Sources & notes** to check the [USGS table](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf).
3. Close the notes and choose **End comparison**. In Indonesia’s reading, expand **How we know** and then try **What if output fell?** The default 20% cut with no replacement leaves 520,000 tonnes uncovered. That’s a scenario, not an estimate of actual losses.
4. Close the scenario. Follow **Who uses the coal?** to continue the five-stop tour through coal, oil, population and GDP. Changing country or year leaves the tour. In the oil view, try **Compare sea routes**.

Other [place profiles](places.md) offer a local path when at least two of five population and economy indicators are available. Each stop uses the latest available year for that place. A profile highlight picks the largest available share of a published world total across oil, mined nickel, coal, gold, copper, lithium, population and GDP, using each topic’s last year. It doesn’t rank importance. Latitude limits come from generalized map outlines, not a boundary survey.

<a name="sources"></a>

## Why the product matters

- **Nickel** can go into [steel](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf). The [USGS Indonesia yearbook](https://pubs.usgs.gov/myb/vol3/2024/myb3-2024-indonesia.pdf) links higher 2024 mine output to demand from new and existing plants. It doesn’t quantify what drove the 2025 change.
- **Coal** can [heat water to make steam that turns turbines](https://www.eia.gov/energyexplained/coal/use-of-coal.php). In 2024 power generation was Indonesia’s largest domestic use of coal, according to the [EIA country analysis](https://www.eia.gov/international/content/analysis/countries_long/Indonesia/Indonesia_2025.pdf). Domestic use excludes exports.
- **Oil** goes into [several refinery products](https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil.php). A barrel of crude doesn’t yield a barrel of gasoline. The same EIA country analysis lists aging fields and limited exploration among the factors behind Indonesia’s 2024 oil decline. Production differs from exports and refinery output.

## Check the arithmetic

| Reading                   | Calculation                                                                                                       | Limit                                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| World share               | Divide the country reading by that year’s published world total.                                                  | Match topic, period and unit.                                        |
| Recent change             | Compare with the previous available observation. The tour cards require adjacent years for year-over-year change. | Rate differences use percentage points.                              |
| Output cut                | Multiply output by the cut fraction. Multiply that gap by the fraction left uncovered.                            | The result is a hypothetical shortfall.                              |
| Increase needed elsewhere | Divide the **whole** initial cut by world output outside the selected country, if positive.                       | No allowance for spare capacity, substitution, stockpiles or prices. |
| GDP per person            | Hold total GDP in current US dollars fixed and change population.                                                 | Average output per person isn’t a paycheck.                          |
| Detour                    | Divide extra nautical miles by assumed speed in knots for extra hours.                                            | Excludes port delays. Not a forecast or sailing advice.              |

The reader converts thousand barrels per day to barrels per day and thousand metric tons to tonnes before calculating. It rounds for display. Tank fills and vehicle-days use illustrative refinery and driving assumptions, not actual petrol deliveries. Check the [economic definitions](wdi.md) and [energy sources](resources.md).

**Make a fact card** creates a PNG on your device with the historical reading, place, year, world share and source. It doesn’t show routes or scenario inputs. Use **Share** for the view and [Share scenario](pages.md#sharing-and-reuse) for assumptions.
