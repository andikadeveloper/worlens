import type { OilCore, OilReader, Place } from './reader-types.ts'
import { say, localNumber } from './locale.ts'

type Edge = readonly [exporter: string, importer: string, usd: number]
interface Flows {
  readonly edges: readonly Edge[]
  readonly imports: Readonly<Record<string, number>>
  readonly exports: Readonly<Record<string, number>>
}
interface ChainDeps {
  coreApi: Pick<OilCore, 'esc' | 'byID'>
  readerApi: Pick<OilReader, 'pretty'>
  exploreApi: { link(url: string, label: string): string }
}

// Restoring a scenario only needs to know which suppliers are mapped.
interface RuleDeps {
  coreApi: { byID: Pick<ReadonlySet<string>, 'has'> }
  readerApi?: Record<string, never>
  exploreApi?: Record<string, never>
}
function tradeRules({ byID }: RuleDeps['coreApi']) {
  function otherSuppliers(f: Pick<Flows, 'edges'>, from: string, to: string) {
    return f.edges
      .filter(([x, y]) => y === to && x !== from && x !== to && byID.has(x))
      .sort((l, r) => r[2] - l[2])
  }
  function validTradePercent(v: number) {
    return Number.isInteger(v) && v >= 0 && v <= 100
  }
  return { otherSuppliers, validTradePercent }
}

function hasReader(deps: ChainDeps | RuleDeps): deps is ChainDeps {
  return (
    'esc' in deps.coreApi &&
    'get' in deps.coreApi.byID &&
    !!deps.readerApi?.pretty &&
    !!deps.exploreApi?.link
  )
}

export function createChains(deps: RuleDeps): ReturnType<typeof tradeRules>
export function createChains(deps: ChainDeps): ReturnType<typeof chainReader>
export function createChains(deps: ChainDeps | RuleDeps) {
  return hasReader(deps) ? chainReader(deps) : tradeRules(deps.coreApi)
}

function chainReader({ coreApi, readerApi, exploreApi }: ChainDeps) {
  const { esc, byID } = coreApi
  const { pretty } = readerApi
  const { link } = exploreApi
  function supplierName(id: string) {
    const place = byID.get(id)
    if (!place) throw Error(`Unmapped supplier: ${id}`)
    return pretty(place)
  }
  function supplyList(others: readonly Edge[], importer: Place) {
    const title = say(
      `Who else supplied ${pretty(importer)}?`,
      `Siapa lagi yang memasok ${pretty(importer)}?`,
    )
    const list = others.length
      ? `<p class="hint">${say('Same product · ranked by 2024 value, not spare capacity. Select a supplier.', 'Produk yang sama · urutan nilai 2024, bukan kapasitas tersisa. Pilih pemasok.')}</p>
 <div id="suppliers">${others.map(([id, , amount], i) => `<button data-supplier="${esc(id)}"><span>${i + 1}. ${supplierName(id)}</span><b>USD ${localNumber(amount, 0)}</b></button>`).join('')}</div>`
      : `<p>${say('No other mapped supplier. Missing is not zero.', 'Tidak ada pemasok lain di peta. Data yang tidak ada bukan berarti nol.')}</p>`
    return `<section id="alternatives"><h3>${title}</h3>${list}</section>`
  }
  function showRipple(
    f: Pick<Flows, 'imports' | 'exports'>,
    x: Place,
    y: Place,
    lost: number,
    edge: Edge | undefined | null,
    replace: number,
  ) {
    const extra = (lost * replace) / 100,
      gap = (lost * (100 - replace)) / 100
    const usd = (v: number) => `USD ${localNumber(v, 2)}`
    const ratio = (n: number, d: number) => `${localNumber((n * 100) / d, 2)}%`
    const exposure = ratio(lost, f.exports[x.id])
    let change = ''
    if (edge) {
      const supplier = supplierName(edge[0])
      const bilateral = ratio(extra, edge[2]),
        overall = ratio(extra, f.exports[edge[0]])
      change = `<p><b>${supplier}: +${usd(extra)}</b><br>${say(`Extra sales equal ${bilateral} of its sales to ${pretty(y)}, or ${overall} of its total exports.`, `Tambahan penjualan setara dengan ${bilateral} dari penjualannya ke ${pretty(y)}, atau ${overall} dari total ekspornya.`)}</p>`
    }
    return `<p>${say('Export cut', 'Penurunan ekspor')} · ${pretty(x)}: <b>${usd(lost)}</b> (${exposure} ${say('of total exports', 'dari total ekspor')})</p>${change}<p><b>${say('Gap', 'Selisih')} · ${pretty(y)}: ${usd(gap)}</b><br>${ratio(gap, f.imports[y.id])} ${say('of original imports', 'dari impor awal')}</p><small>${say('All shares use 2024 values for this product. Other flows stay fixed. No price response or spare capacity estimated.', 'Semua persentase memakai nilai produk ini pada 2024. Arus lain tetap. Perubahan harga dan kapasitas tersisa tidak dihitung.')}</small>`
  }
  function endUses(id: string) {
    const nickel = id.includes('nickel')
    let note = ''
    const eia = (url: string) => link(url, 'US EIA')
    if (nickel) {
      note =
        (id === 'ferronickel'
          ? ''
          : say('Compare different nickel products: ', 'Bandingkan berbagai produk nikel: ')) +
        say(
          'Steelmakers use ferronickel to make stainless steel.',
          'Produsen baja memakai feronikel untuk membuat baja tahan karat.',
        ) +
        ' ' +
        link('https://pubs.usgs.gov/myb/vol1/2018/myb1-2018-ferroalloys.pdf', 'USGS · PDF') +
        ' ' +
        say(
          'Electric car batteries differ: NMC cathodes use nickel; LFP (lithium iron phosphate) cathodes contain no nickel.',
          'Baterai mobil listrik berbeda-beda: katode NMC memakai nikel, sedangkan katode LFP (litium besi fosfat) dibuat tanpa nikel.',
        ) +
        ' ' +
        link(
          'https://www.iea.org/reports/global-critical-minerals-outlook-2025/beyond-nmc-batteries-supply-chain-issues-for-emerging-battery-technologies',
          'IEA',
        )
    } else if (id === 'crude')
      note =
        say(
          'Oil refineries turn crude into several products, including gasoline and diesel. A dollar of crude is not a litre of fuel.',
          'Kilang mengolah minyak mentah menjadi berbagai produk, termasuk bensin dan solar. Nilai minyak mentah bukan ukuran volume bahan bakar.',
        ) +
        ' ' +
        eia('https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil.php')
    else if (id === 'lignite')
      note =
        say(
          'One use for coal is generating electricity in power plants.',
          'Salah satu kegunaan batu bara adalah menghasilkan listrik di pembangkit.',
        ) +
        ' ' +
        eia('https://www.eia.gov/energyexplained/coal/use-of-coal.php')
    else if (['coal', 'iron-ore'].includes(id))
      note =
        say(
          'Power plants can burn coal to generate electricity. In steelmaking, coke made from coal helps turn iron ore into iron. These uses are not interchangeable.',
          'Pembangkit dapat membakar batu bara untuk menghasilkan listrik. Dalam pembuatan baja, kokas dari batu bara membantu mengolah bijih besi menjadi besi. Kegunaan ini tidak dapat saling menggantikan.',
        ) +
        ' ' +
        eia('https://www.eia.gov/energyexplained/coal/use-of-coal.php')
    else if (['lng', 'gaseous-natural-gas'].includes(id))
      note =
        say(
          'Natural gas can fuel power plants or provide heating in homes.',
          'Gas alam dapat menjadi bahan bakar pembangkit listrik atau pemanas rumah.',
        ) +
        ' ' +
        eia('https://www.eia.gov/energyexplained/natural-gas/use-of-natural-gas.php')
    return note
      ? `<section id="tradeUses"><h3>${say('Where might it go next?', 'Apa kegunaan selanjutnya?')}</h3><p>${note}</p><small>${say('Examples only. These records do not identify the end user or show an effect on production.', 'Hanya contoh. Catatan ini tidak menunjukkan pengguna akhir atau dampak terhadap produksi.')}</small></section>`
      : ''
  }

  return { ...tradeRules(coreApi), supplyList, showRipple, endUses }
}
