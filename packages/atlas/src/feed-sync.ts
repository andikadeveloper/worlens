import { say } from './locale.ts'
import { readProfile, type Profile } from './feed-profile.ts'

const requestLimit = 65536

async function readResponse(res: Response) {
  // A full-size creation can replace a one-digit zero with a 16-digit revision.
  const responseLimit = requestLimit + String(Number.MAX_SAFE_INTEGER).length - 1
  const type = res.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (res.status !== 200 || type !== 'application/json' || !res.body)
    throw Error('Account unavailable')
  const reader = res.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0,
    text = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > responseLimit) throw Error('Oversized account response')
    text += decoder.decode(value, { stream: true })
  }
  text += decoder.decode()
  const data: unknown = JSON.parse(text)
  if (
    !data ||
    typeof data !== 'object' ||
    Object.keys(data).length !== 2 ||
    !('version' in data) ||
    typeof data.version !== 'number' ||
    !Number.isSafeInteger(data.version) ||
    data.version < 0 ||
    !('profile' in data)
  )
    throw Error('Invalid copy')
  const token = data.version,
    copy = readProfile(data.profile)
  if ((data.profile !== null && !copy) || (token === 0) !== (copy === null))
    throw Error('Invalid preferences')
  // As on the server, reject duplicate members and revisions rounded by JSON.parse.
  const structure = (json: string) => json.replace(/"(?:[^"\\]|\\.)*"|\s+/g, '')
  if (structure(text) !== structure(JSON.stringify(data))) throw Error('Ambiguous copy')
  return { token, copy }
}

// Only the self-hosted bundle has a same-origin account gateway. A login
// is not consent to migrate an existing browser or tab's preferences.
export function mountAccount(root: HTMLElement, profile: Profile, restore: (p: Profile) => void) {
  const box = document.createElement('section')
  root.append(box)
  box.innerHTML = `<h2>${say('Account copy', 'Salinan akun')}</h2><p>${say('Sync interests, follows, saved and hidden stories manually. Session activity stays here.', 'Sinkronkan minat, ikutan, cerita tersimpan dan tersembunyi secara manual. Aktivitas sesi tetap di sini.')}</p><button data-check-account>${say('Check account', 'Periksa akun')}</button><p role="status" data-account-status></p>
    <div class="feedList" data-account-actions></div>
    <div class="feedList"><a href="/account/logout">${say('Sign out', 'Keluar')}</a></div>`
  const status = box.querySelector('p[role]'),
    actions = box.querySelector('[data-account-actions]'),
    check = box.querySelector('button')
  if (!status || !actions || !check) throw Error('Missing profile controls')
  const lifetime = new AbortController()
  let pending = new AbortController()
  const prompt = (m: string) => {
    status.textContent = m
    actions.replaceChildren()
  }
  const onAction = (selector: string, run: () => void) => {
    const button = actions.querySelector(selector)
    button?.addEventListener('click', () => {
      if (actions.contains(button)) run()
    })
  }
  const conflict = () =>
    prompt(
      say(
        'The account copy changed. Check again before replacing it.',
        'Salinan akun berubah. Periksa lagi sebelum menggantinya.',
      ),
    )
  const tooLarge = () =>
    prompt(
      say(
        'Too many preferences to sync. Remove some saved stories or follows, restore hidden stories, or choose fewer options in Edit interests. Then check the account again.',
        'Preferensi terlalu banyak untuk disinkronkan. Kurangi cerita tersimpan atau ikutan, tampilkan lagi cerita tersembunyi, atau kurangi pilihan di Ubah minat. Lalu periksa akun lagi.',
      ),
    )
  function clear() {
    pending.abort()
    pending = new AbortController()
    if (check) check.disabled = false
    prompt('')
  }
  box.querySelector('a')?.addEventListener('click', clear)
  window.addEventListener('pagehide', clear, { signal: lifetime.signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) clear()
    },
    { signal: lifetime.signal },
  )
  async function request(method: 'GET' | 'PUT' | 'DELETE', version?: number, ticket?: string) {
    const controller = pending
    if (!check || check.disabled || !actions || !status || !box.isConnected) return
    const transfer = new AbortController()
    check.disabled = true
    prompt(say('Checking…', 'Memeriksa…'))
    try {
      // The library can edit the live profile without remounting these controls.
      const restoring = method === 'GET' && version !== undefined
      const initial = method === 'PUT' || restoring ? readProfile(profile) : null
      const snapshot = JSON.stringify(initial)
      const tabChanged = () => !initial || JSON.stringify(readProfile(profile)) !== snapshot
      const body =
        method === 'GET'
          ? undefined
          : JSON.stringify(method === 'PUT' ? { version, profile: initial } : { version })
      if (
        method === 'PUT' &&
        (!initial || new window.TextEncoder().encode(body).length > requestLimit)
      )
        return tooLarge()
      const res = await fetch('/api/account/v1/profile', {
        method,
        credentials: 'same-origin',
        mode: 'same-origin',
        redirect: 'error',
        cache: 'no-store',
        referrerPolicy: 'origin',
        signal: AbortSignal.any([controller.signal, transfer.signal, AbortSignal.timeout(8000)]),
        headers: {
          'Content-Type': 'application/json',
          ...(ticket ? { 'X-Worlens-Create': ticket } : {}),
        },
        body,
      })
      if (!box.isConnected || controller.signal.aborted) return
      if (res.status === 401) {
        prompt(say('Sign in to sync.', 'Masuk untuk menyinkronkan.'))
        actions.innerHTML = `<a href="/account/login" target="_blank" rel="noreferrer">${say('Sign in in a new tab, then check again', 'Masuk di tab baru lalu periksa kembali')} ↗</a>`
        return
      }
      if (res.status === 403)
        return prompt(
          say(
            'The server rejected the origin of this request. Open the atlas at its usual address and check again. This tab is unchanged.',
            'Server menolak asal permintaan ini. Buka atlas di alamat biasanya dan periksa lagi. Tab ini tidak berubah.',
          ),
        )
      if (res.status === 400 || res.status === 415)
        return prompt(
          say(
            'Invalid request. This tab is unchanged. Check the account again before retrying.',
            'Permintaan tidak valid. Tab ini tidak berubah. Periksa lagi akunmu sebelum mencoba lagi.',
          ),
        )
      if (res.status === 409) return conflict()
      if (res.status === 413) return tooLarge()
      const { token, copy } = await readResponse(res)
      const create =
        method === 'GET' && !copy ? (res.headers.get('X-Worlens-Create') ?? undefined) : undefined
      if (method === 'GET' && !copy && (!create || !/^[a-f0-9]{48}$/.test(create)))
        throw Error('Missing account check')
      if (!box.isConnected || controller.signal.aborted) return
      // Restore only the freshly authenticated copy of the revision the reader chose.
      if (restoring) {
        if (!copy || token !== version || token <= 0) return conflict()
        if (tabChanged())
          return prompt(
            say(
              'Preferences changed in this tab. Nothing was restored. Check the account again.',
              'Preferensi di tab ini berubah. Tidak ada yang dipulihkan. Periksa akun lagi.',
            ),
          )
        return restore(copy)
      }
      if (method === 'DELETE') {
        if (copy !== null) throw Error('Deletion not confirmed')
        return prompt(say('Account copy deleted.', 'Salinan akun dihapus.'))
      }
      if (method === 'PUT') {
        if (!copy || token === version || JSON.stringify(copy) !== snapshot)
          throw Error('Sync not confirmed')
        status.textContent = tabChanged()
          ? say(
              'Account copy updated. Newer changes in this tab were not uploaded.',
              'Salinan akun diperbarui. Perubahan terbaru di tab ini tidak ikut diunggah.',
            )
          : say('Account copy updated.', 'Salinan akun diperbarui.')
      } else {
        status.textContent = copy
          ? say('An account copy is available.', 'Ada salinan di akun.')
          : say('No preferences saved to this account.', 'Belum ada preferensi di akun ini.')
      }
      actions.innerHTML = `${copy ? `<button data-restore-account>${say('Replace this tab with account copy', 'Ganti preferensi tab ini dengan salinan akun')}</button>` : ''}<button data-upload-account>${copy ? say('Replace account copy with this tab', 'Ganti salinan akun dengan preferensi tab ini') : say('Save this tab’s preferences to account', 'Simpan preferensi tab ini ke akun')}</button>${copy ? `<button data-delete-account>${say('Delete account copy', 'Hapus salinan akun')}</button>` : ''}`
      if (copy) {
        const summary = document.createElement('p')
        summary.dataset.accountSummary = ''
        summary.textContent = say(
          `Account copy · Following: ${copy.following.length} · Saved: ${copy.saved.length} · Hidden: ${copy.hidden.length}`,
          `Salinan akun · Diikuti: ${copy.following.length} · Tersimpan: ${copy.saved.length} · Tersembunyi: ${copy.hidden.length}`,
        )
        actions.prepend(summary)
      }
      onAction('[data-restore-account]', () => request('GET', token))
      onAction('[data-upload-account]', () => request('PUT', token, create))
      onAction('[data-delete-account]', () => {
        if (
          window.confirm(
            say(
              'Delete your saved preferences from the server?',
              'Hapus preferensi tersimpan dari server?',
            ),
          )
        )
          void request('DELETE', token)
      })
    } catch {
      if (!controller.signal.aborted)
        prompt(
          say(
            'Could not confirm changes. Recheck the account. This tab is unchanged.',
            'Perubahan belum dapat dikonfirmasi. Periksa lagi akunmu. Tab ini tidak berubah.',
          ),
        )
    } finally {
      transfer.abort()
      if (!controller.signal.aborted) check.disabled = false
    }
  }
  check.onclick = () => request('GET')
  return () => {
    lifetime.abort()
    pending.abort()
  }
}
