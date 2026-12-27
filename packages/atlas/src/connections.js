import { say, isIndonesian } from './locale.ts'

export function createConnections({ profiles }, { coreApi, readerApi, exploreApi }) {
  const { esc } = coreApi
  const { pretty } = readerApi
  const { link, refs, eyebrow } = exploreApi
  // An archive entry never claims present-day office or territorial status.
  function archiveBody(p) {
    const d = profiles[p.n].archive,
      localized = (row, k) => esc((isIndonesian() && row[k + 'Id']) || row[k])
    const field = (k, en, id) => (d[k] ? `<p><b>${say(en, id)}</b> · ${localized(d, k)}</p>` : '')
    const cite = (u) => link(u, say('Source', 'Sumber'))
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
