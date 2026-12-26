# Connected trade scenarios

Open **Explore trade** in the Community Edition. Choose a product, a place, the direction of the search and a partner. Exports and imports refer to the search place; the arrows always run from seller to buyer. The figures come from the bundled provisional 2024 CEPII BACI HS22 V202601 estimates in `atlas/flows.json`, in current USD (FOB). **Product, scope and source** identifies the exact product and credit.

## Compare suppliers

The alternatives are other mapped exporters to the same importer for the same product and year, sorted by bilateral value. The solid line marks the original pair; the dashed line marks the selected alternative. **Study** makes the latter the primary pair while keeping the buyer. Lines join geographic centroids; they do not trace shipping routes. An absent pair or a missing alternative is not a recorded zero. The ranking excludes unmapped places; the denominators retain them.

The default cut (20%) and replacement (0%) are editable assumptions, not estimates of likelihood. Both take whole percentages from 0 to 100. With cut fraction `c`, replacement fraction `r` and original bilateral value `V`:

- The original exporter gives up `L = V × c`. Compare this with its total exports and the buyer’s total imports of this product.
- The selected seller adds `A = L × r`. Compare this with its original sales to this buyer and its total exports of this product. A percentage over 100 means the increment alone exceeds that baseline, not that it is feasible.
- The remaining gap is `L × (1 − r)` relative to the buyer’s original imports. Without a mapped alternative the calculator assumes no replacement; it does not assert no substitute exists.

All other flows stay fixed. Calculations precede display rounding. No price adjustment, production response, spare capacity, physical equivalence or effect on a downstream business is inferred.

## End-use context

Refineries make several products from crude, including gasoline and diesel.[1] Coal can fuel electricity generation; coal coke is used in processing iron ore for steelmaking.[2] Natural gas can provide heat or generate electricity.[3]

Ferronickel is used in stainless steel.[4] Electric vehicle cathodes differ: NMC uses nickel, while lithium iron phosphate (LFP) does not.[5] A ferronickel trade record is not evidence of battery production. The reader shows these general examples only for related product families. The links are reader-initiated citations, not data requests by the app.

## Direct links

**Share scenario** selects a read-only link without changing the current history entry. On HTTP(S) it uses the page origin and path and an explicit language, not the incoming query or saved views. On disk it provides only a fragment: replace the old fragment on another copy of the atlas. No file path is included.

Example: `#trade=2024.ferronickel.in.IDN.CHN.COL.20.25`. Fields are year, product, search direction, exporter, importer, alternative exporter, cut and replacement. The alternative is `-` only when no other supplier is mapped and replacement is zero. Only one fragment parameter is accepted. Restoration checks both edges against the bundled data, the direction and canonical percentages. Invalid combinations do not open the dialog. Edits invalidate any previously generated link in the dialog; generate a new one to share the change.

## Sources

[1] https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil.php
[2] https://www.eia.gov/energyexplained/coal/use-of-coal.php
[3] https://www.eia.gov/energyexplained/natural-gas/use-of-natural-gas.php
[4] https://pubs.usgs.gov/myb/vol1/2018/myb1-2018-ferroalloys.pdf
[5] https://www.iea.org/reports/global-critical-minerals-outlook-2025/beyond-nmc-batteries-supply-chain-issues-for-emerging-battery-technologies
