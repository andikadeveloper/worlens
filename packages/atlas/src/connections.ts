import type { OilCore, OilReader, Place } from './reader-types.ts'
import { say, isIndonesian } from './locale.ts'

type Field =
  | 'region'
  | 'terrain'
  | 'why'
  | 'capital'
  | 'government'
  | 'industries'
  | 'resources'
  | 'relations'
  | 'developments'
type Localized<K extends string> = Partial<Record<K | `${K}Id`, string>>
interface Source {
  label: string
  url: string
}
export interface Archive extends Localized<Field> {
  readonly appointments: readonly { role: string; name: string; date: string; url: string }[]
  readonly milestones: readonly { year: string; text: string; textId?: string; url: string }[]
  readonly sources: readonly Source[]
}
interface ConnectionDeps {
  coreApi: Pick<OilCore, 'esc'>
  readerApi: Pick<OilReader, 'pretty'>
  exploreApi: {
    link(url: string, label: string): string
    refs(sources: readonly Source[]): string
    eyebrow(label: string): string
  }
}

export function createConnections(
  { profiles }: { profiles: Readonly<Record<string, { archive?: Archive }>> },
  { coreApi, readerApi, exploreApi }: ConnectionDeps,
) {
  const { esc } = coreApi
  const { pretty } = readerApi
  const { link, refs, eyebrow } = exploreApi
  // An archive entry never claims present-day office or territorial status.
  function archiveBody(p: Place) {
    const d = profiles[p.n].archive
    if (!d) throw Error(`Missing archive: ${p.id}`)
    function localized<K extends Field | 'text'>(row: Localized<K>, k: K) {
      const translation: `${K}Id` = `${k}Id`
      return esc((isIndonesian() && row[translation]) || row[k])
    }
    const field = (k: Field, en: string, id: string) =>
      d[k] ? `<p><b>${say(en, id)}</b> · ${localized(d, k)}</p>` : ''
    const cite = (u: string) => link(u, say('Source', 'Sumber'))
    const roles = d.appointments.map(
      (r) => `<li>${esc(r.role)} · ${esc(r.name)}<br>${esc(r.date)} · ${cite(r.url)}</li>`,
    )
    const events = d.milestones.map(
      (r) => `<li><b>${esc(r.year)}</b> · ${localized(r, 'text')} ${cite(r.url)}</li>`,
    )
    return `<section id="background">${eyebrow(say('Historical snapshot', 'Catatan historis'))}<p>${localized(d, 'region')} · ${localized(d, 'terrain')}</p>${field('why', `Why ${pretty(p)} matters`, `Peran ${pretty(p)}`)}
 <details><summary>${say('Government and economy', 'Pemerintahan dan ekonomi')}</summary>${field('capital', 'Capital in source', 'Ibu kota menurut sumber')}${field('government', 'Government', 'Pemerintahan')}${field('industries', 'Selected industries', 'Contoh industri')}${field('resources', 'Natural resources', 'Sumber daya alam')}${field('relations', 'Connections abroad', 'Hubungan luar negeri')}
 ${roles.length ? `<div id="appointments"><b>${say('Reported start date · not a current officeholder list', 'Tanggal mulai menurut sumber · bukan daftar pejabat saat ini')}</b><ul>${roles.join('')}</ul></div>` : `<p>${say('No dated leadership entries in this selection.', 'Tidak ada data pejabat bertanggal dalam pilihan ini.')}</p>`}</details>
 <details id="milestones"><summary>${say('Selected history', 'Sejarah pilihan')} · ${events.length}</summary><ol>${events.join('')}</ol>${field('developments', 'Dated developments', 'Perkembangan terdokumentasi')}</details>
 <details><summary>${say('Archive sources', 'Sumber arsip')}</summary><p>${say('Selected historical records. Dates vary. A missing entry does not imply a vacancy or absence.', 'Catatan historis pilihan dengan tahun berbeda. Data yang tidak ada bukan berarti jabatan kosong atau tidak ada.')}</p>${refs(d.sources)}</details></section>`
  }

  return { archiveBody }
}
