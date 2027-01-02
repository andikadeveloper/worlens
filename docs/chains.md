# Connected trade scenarios

From the feed, choose **World** or [open the globe](https://andikadeveloper.github.io/worlens/#home). Expand **Trade & supply chains**. Choose **Explore trade** for one buyer or **What if supply falls?** for the effects of two sellers cutting sales to many buyers.

Both tools use provisional 2024 CEPII BACI HS22 V202601 estimates in `atlas/flows.json`. Values are in current US dollars, free on board (FOB). Check **Product, scope and source** for the exact definition and credit. These are [trade values](flows.md), not quantities, shipping routes or measures of physical dependence.

## Compare suppliers

1. In **Explore trade**, pick a product, place, direction and partner. Imports and exports refer to the search place. Arrows always point from seller to buyer. Lines join geographic centers, not ports.
2. Compare the solid line for the original pair with the dashed line for an alternative. The list ranks other mapped sellers to the same buyer by value for the same product and year. **Study** makes the alternative the main seller and keeps the buyer.
3. Choose how much the first seller cuts and how much of that cut the alternative replaces. Both take whole percentages from 0 to 100. The starting values, 20% and 0%, are assumptions, not likelihoods.
4. Choose **See scenario on the map ↑** to return to the globe. The solid line shows what the original seller still supplies. The dashed line shows the alternative’s **additional** sale. Both use the original sale as the denominator. A thin line remains at zero to mark the recorded relationship. Use the percentages in the key rather than estimating from the lines.

Try [Indonesia’s ferronickel sales to China](https://andikadeveloper.github.io/worlens/?lang=en#trade=2024.ferronickel.out.IDN.CHN.COL.20.0) ([Bahasa Indonesia](https://andikadeveloper.github.io/worlens/?lang=id#trade=2024.ferronickel.out.IDN.CHN.COL.20.0)). Set the cut to **85%** and Colombia’s replacement to **80%**. Indonesia retains 15% of the original sale. Colombia replaces 80% of the cut, or 68% of the original sale. That leaves a gap of 17%. The recorded dollar value above the key does not change.

### Read the calculation

Let `V` be the original bilateral value, `c` the cut fraction and `r` the replacement fraction.

| Result                        | Calculation   | Compare with                                                           |
| ----------------------------- | ------------- | ---------------------------------------------------------------------- |
| Original seller’s loss        | `L = V × c`   | Its exports and the buyer’s imports of this product                    |
| Alternative seller’s increase | `A = L × r`   | Its original sales to this buyer and its total exports of this product |
| Remaining gap                 | `L × (1 − r)` | The buyer’s original imports of this product                           |

An increase over 100% exceeds the corresponding baseline. It doesn’t establish feasibility. When no alternative is mapped, the calculator assumes no replacement. An absent pair is not a recorded zero, and an absent alternative doesn’t rule out a substitute.

Both tools calculate before rounding. Rankings exclude unmapped places, but trade totals include them. All other flows stay fixed. Neither model estimates spare capacity, price or production responses, product equivalence or downstream business effects.

## Connected world · two sellers, many buyers

Start with **What if supply falls?** or choose **New scenario** on a trade pair. The latter keeps the product, seller and buyer. The second seller starts as the selected alternative if available, otherwise another mapped exporter. This is a new scenario. The reader doesn’t save or transmit it.

Pick a starting product or open **All products** below the source for all 18 groups. Changing product resets both sellers and cuts. The [end-use illustrations](#end-use-context) show possibilities, not tracked cargo.

### Read the lines and test a disruption

1. Choose two distinct mapped exporters. Apply a separate cut to each seller’s recorded sales to **every mapped buyer**. Use whole percentages from 0 to 100, initially 20 and 10. Set either to zero to isolate the other.
2. Compare the four buyers with the largest hypothetical dollar gaps. Ties use combined recorded sales, then place code. Curve thickness follows the square root of **recorded** bilateral value within this diagram, not the cut.
3. Read each percentage as the **scenario gap** divided by original imports. Rank the full list by that share or inspect a buyer’s arithmetic. An explicitly chosen buyer stays selected when you change sellers.
4. Check **Other suppliers** for recorded sellers to that buyer, excluding both selections, ranked by value. These aren’t offers or spare capacity. If a selected link exists, choosing an alternative starts a separate pair calculation with the first linked seller and default assumptions. Only the pair calculator offers **Share scenario**.

### Check the totals

For each product, the same recorded sale `V(s,b)` has two different shares: divide by the buyer’s imports or the seller’s exports. Both denominators include recorded partners outside the map. A zero or missing denominator gives no share. Small positive shares retain significant digits.

For cuts `c(s)` in **whole percentage points**, sum `V(s,b) × c(s)` over the selected recorded links. With values in whole dollars, this gives the buyer’s gap in cents. Divide by 100 for dollars. The cuts don’t compound. A recorded sale with a zero cut contributes zero. A buyer with neither link has no reported gap.

The headline adds each mapped buyer’s gap once and counts buyers with a positive gap. It isn’t a world total. Don’t add the sellers’ losses again. The network assumes no replacement, price response or downstream propagation.

<a name="sources"></a>

## End-use context

The chart never joins trade in two products or infers re-exports, routes or final customers. Only the relevant illustrations appear for a product. Citations open when you follow a link.

- **Energy:** [refineries](https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil.php) make diesel and gasoline from crude. Drivers use [gasoline](https://www.eia.gov/energyexplained/gasoline/use-of-gasoline.php) in cars. [Natural gas](https://www.eia.gov/energyexplained/natural-gas/use-of-natural-gas.php) can provide heat or generate electricity.
- **Food:** some [wheat classes](https://uswheat.org/working-with-buyers/wheat-classes) become flour for bread. The trade group also includes meslin.
- **Minerals:** [coal](https://www.eia.gov/energyexplained/coal/use-of-coal.php) can generate electricity. Coke made from coal helps process iron ore for steelmaking. Some [steels](https://periodic-table.rsc.org/element/26/iron) go into bicycle chains.
- **Manufacturing:** [ferronickel](https://pubs.usgs.gov/myb/vol1/2018/myb1-2018-ferroalloys.pdf) can go into stainless steel for [cookware](https://pubs.usgs.gov/fs/2012/3024). The measured product is ferronickel, not cookware. A trade record doesn’t prove battery production. [Cathode chemistries differ](https://www.iea.org/reports/global-critical-minerals-outlook-2025/beyond-nmc-batteries-supply-chain-issues-for-emerging-battery-technologies): NMC uses nickel, lithium iron phosphate (LFP) doesn’t.

## Direct links

Use **Share scenario** to select a read-only link without changing the current history entry. Regenerate it after any edit. On HTTP(S), the link includes the site origin, path and explicit language, not the incoming query or saved views. On disk, replace the fragment on another copy with the supplied fragment. No file path travels with it.

`#trade=2024.ferronickel.in.IDN.CHN.COL.20.25` encodes year, product, search direction, exporter, importer, alternative exporter, cut and replacement. The alternative is `-` only when there’s no mapped alternative and replacement is zero. Only one fragment parameter is valid. The reader checks links against the bundled data, direction and canonical percentages. Invalid combinations don’t open the dialog.
