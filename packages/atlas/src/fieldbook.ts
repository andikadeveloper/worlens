import type { OilCore, OilReader, Place } from './reader-types.ts'
import type { GeoPermissibleObjects } from 'd3-geo'
import type { NumericTopic } from '../../domain/src/registry.ts'
import { say, localNumber } from './locale.ts'

type FieldTopic = Pick<NumericTopic, 'id' | 'title' | 'years' | 'source'>
interface FieldbookDeps<T extends FieldTopic> {
  coreApi: Pick<OilCore, 'esc' | 'name'> & { readonly a: Place | null }
  readerApi: Pick<OilReader, 'pretty'>
  exploreApi: {
    num(p: Place | null, year: string | undefined, topic: T): number | undefined
    has(p: Place, year: string, topic: T): boolean
  }
  journeysApi: { readonly products: readonly string[] }
}

export function createFieldbook<T extends FieldTopic>(
  {
    d3,
    catalog,
  }: {
    d3: Pick<typeof import('d3-geo'), 'geoBounds'>
    catalog: Readonly<Record<string, T>>
  },
  { coreApi, readerApi, exploreApi, journeysApi }: FieldbookDeps<T>,
  late: { readonly atlasApi: { dialog(mode: 'info', title: string, html: string): void } },
) {
  const { esc, name } = coreApi
  const { pretty } = readerApi
  const { num, has } = exploreApi
  const { products } = journeysApi
  // Latitude comes from the generalized outline, not the administrative center.
  function fieldbook(p: Place & { readonly f: GeoPermissibleObjects }) {
    const [[, south], [, north]] = d3.geoBounds(p.f)
    const side =
      south < 0 && north > 0
        ? say('on both sides of the equator', 'di kedua sisi khatulistiwa')
        : north <= 0
          ? say('south of the equator', 'di selatan khatulistiwa')
          : say('north of the equator', 'di utara khatulistiwa')
    const latitude = (v: number) =>
      localNumber(Math.abs(v)) + '°' + (v < 0 ? say('S', 'LS') : say('N', 'LU'))
    const mapped = say(
      `The map shows land ${side}, from ${latitude(south)} to ${latitude(north)}.`,
      `Peta menunjukkan daratan ${side}, dari ${latitude(south)} hingga ${latitude(north)}.`,
    )
    const rows = [...products, 'gold', 'copper', 'lithium', 'population', 'gdp']
      .flatMap((id) => {
        const t = catalog[id],
          y = t.years.at(-1),
          v = num(p, y, t),
          worldValue = num(null, y, t)
        return v !== undefined && worldValue !== undefined && v > 0 && worldValue >= v
          ? [{ t, y, share: (100 * v) / worldValue }]
          : []
      })
      .sort((l, r) => r.share - l.share)
    const top = rows[0]
    return `<section id="landscape"><p>${mapped} <small>Natural Earth · 1:50m</small></p>${top ? `<button id="standout" class="sug" data-view="#topic=${top.t.id}&amp;country=${p.id}&amp;year=${top.y}">${esc(top.t.title)} · ${top.y}<br><b>${localNumber(top.share, 2)}% ${say('of the world total', 'dari total dunia')}</b> →<small>${esc(top.t.source)}</small></button>` : ''}${stops(p).length >= 2 ? `<button class="plain" id="trail">${say('A guided tour of', 'Jelajahi')} ${pretty(p)} →</button>` : ''}</section>`
  }
  function stops(p: Place) {
    return [
      ['population', 'How many people live here?', 'Berapa jumlah penduduknya?'],
      ['population-density', 'How crowded is the land?', 'Seberapa padat penduduknya?'],
      ['gdp', 'How large is the economy?', 'Seberapa besar perekonomiannya?'],
      ['gdp-per-capita', 'What does that mean per person?', 'Berapa nilainya per orang?'],
      ['gdp-growth', 'How fast did real output change?', 'Seberapa cepat PDB riil berubah?'],
    ].flatMap(([id, en, idText]) => {
      const t = catalog[id],
        y = t?.years.findLast((year) => has(p, year, t))
      return y ? [{ id, y, prompt: say(en, idText) }] : []
    })
  }
  function countryTrail() {
    const p = coreApi.a
    if (!p) return
    late.atlasApi.dialog(
      'info',
      name(p),
      `<p>${say('From people to production. Follow the questions in order or pick one. Return with Back. Each stop uses its latest available year.', 'Dari penduduk hingga produksi. Pilih pertanyaan lalu kembali dengan tombol Kembali. Setiap langkah memakai tahun terbaru yang tersedia.')}</p>` +
        stops(p)
          .map(
            ({ id, y, prompt }, i) =>
              `<button class="sug" data-stop="${id}" data-view="#topic=${id}&amp;country=${p.id}&amp;year=${y}">${i + 1}. ${prompt} <small>${y} →</small></button>`,
          )
          .join(''),
    )
  }

  return { fieldbook, countryTrail }
}
