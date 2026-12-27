import { localNumber, say } from './locale.ts'

interface Selection {
  m: {
    id: string
    kind?: string
    title: string
    unit: string
    source: string
    rows: Record<string, Record<string, number>>
    world: Record<string, number>
  }
  a: { id: string; n: string } | null
  period: string
  profile: boolean
}

// Query one historical source value, never a derived share, a saved view or an entire route.
export function offerEditionCheck(
  { m, a, period: year, profile }: Selection,
  modal: HTMLDialogElement,
) {
  if (profile || m.kind === 'text' || !/^\d{4}$/.test(year) || !/^https?:$/.test(location.protocol))
    return
  const value = a ? m.rows[a.n]?.[year] : m.world[year]
  if (!Number.isFinite(value)) return
  const country = a?.id ?? 'WLD'
  const button = document.createElement('button')
  button.className = 'sug'
  button.id = 'checkEdition'
  button.textContent =
    say('Check source value on this server', 'Cek nilai sumber di server ini') +
    ` · ${m.id} / ${country} / ${year}`
  const result = document.createElement('p')
  result.id = 'editionResult'
  result.setAttribute('role', 'status')
  modal.querySelector('#about')?.after(button, result)
  button.onclick = async () => {
    if (button.hasAttribute('aria-busy')) return
    button.setAttribute('aria-busy', 'true')
    const request = new AbortController()
    const close = () => {
      if (!modal.open || !button.isConnected) request.abort()
    }
    modal.addEventListener('close', close)
    result.textContent = say('Checking…', 'Memeriksa…')
    try {
      const params = new URLSearchParams({ topic: m.id, country, year })
      const response = await fetch('/api/live/v1/observations?' + params, {
        mode: 'same-origin',
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(6000)]),
      })
      if (!response.ok) throw Error('Unavailable')
      const data = await response.json()
      const row = data.items?.[0]
      if (
        data.version !== 1 ||
        data.historical !== true ||
        data.hasMore !== false ||
        data.topic?.id !== m.id ||
        data.topic.unit !== m.unit ||
        data.topic.source !== m.source ||
        !Array.isArray(data.items) ||
        data.items.length !== 1 ||
        row?.year !== year ||
        row.country !== country ||
        !Number.isFinite(row.value) ||
        typeof data.checkedAt !== 'string' ||
        !Number.isFinite(Date.parse(data.checkedAt))
      )
        throw Error('Incompatible edition')
      const match =
        row.value === value
          ? say('The source value matches.', 'Nilai sumber sesuai.')
          : say(
              'The server value differs. The map has not changed.',
              'Nilai server berbeda. Peta tidak berubah.',
            )
      const warning = [data.paused, data.checkFailed, data.overdue].every((v) => v === false)
        ? ''
        : say(
            ' Refresh paused, overdue or unsuccessful.',
            ' Pembaruan dijeda, terlambat, atau gagal.',
          )
      result.textContent = `${match} ${country} · ${year} · ${localNumber(row.value, 15)} ${m.unit} · ${m.source}. ${say('Server check', 'Pemeriksaan server')}: ${new Date(data.checkedAt).toISOString().slice(0, 10)} UTC.${warning}`
    } catch {
      result.textContent = say(
        'Check unavailable. Keep reading or try again.',
        'Pemeriksaan tidak tersedia. Lanjutkan membaca atau coba lagi.',
      )
    } finally {
      modal.removeEventListener('close', close)
      button.removeAttribute('aria-busy')
    }
  }
}
