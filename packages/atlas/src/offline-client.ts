// Pages only. Inlined as the third, integrity-pinned classic script.
;(() => {
  const status = document.querySelector<HTMLElement>('#offline [role=status]')
  const control = document.querySelector<HTMLButtonElement>('#offline button')
  if (!status || !control) return
  const button = control
  type Message = [string, string]
  const unavailable: Message = [
    'Offline copy unavailable. Try again online.',
    'Salinan luring tidak tersedia. Coba lagi saat daring.',
  ]
  const ready: Message = ['Ready offline', 'Siap digunakan luring']
  const pending: Message = [
    'Update ready. This tab will refresh when idle. Unsaved learning progress pauses updates.',
    'Pembaruan siap. Tab ini akan dimuat ulang saat tidak digunakan. Kemajuan belajar yang belum disimpan menunda pembaruan.',
  ]
  let message = unavailable
  const render = () => {
    status.textContent = message[document.documentElement.lang === 'id' ? 1 : 0]
  }
  function show(next: Message) {
    message = next
    render()
  }
  new MutationObserver(render).observe(document.documentElement, { attributeFilter: ['lang'] })
  render()
  const canonical = document.querySelector<HTMLLinkElement>('link[rel=canonical]')
  if (
    !isSecureContext ||
    !('serviceWorker' in navigator) ||
    !canonical ||
    !['https:', 'http:'].includes(location.protocol)
  )
    return
  const target = new URL(canonical.href)
  if (
    new URL('./', location.href).pathname !== target.pathname ||
    (location.protocol === 'https:' && location.origin !== target.origin)
  )
    return

  const workers = navigator.serviceWorker
  let controller = workers.controller
  let refresh = false
  let reloading = false
  let timer: number | undefined
  const held = new Set<number>()
  const pause = 5000
  function schedule() {
    if (!refresh || reloading) return
    clearTimeout(timer)
    if (
      document.hidden ||
      held.size ||
      (!navigator.onLine && location.search && !/^\?lang=(id|en)$/.test(location.search))
    )
      return
    timer = window.setTimeout(() => {
      if (document.hidden || held.size || reloading) return
      if (
        document.querySelector(
          'dialog[open], [data-play-time][aria-pressed=true], #stream [data-preview]',
        ) ||
        document.activeElement?.matches('input, textarea, select, [contenteditable=true]') ||
        !window.dispatchEvent(new Event('worlens:before-update', { cancelable: true }))
      ) {
        schedule()
        return
      }
      reloading = true
      location.reload()
    }, pause)
  }
  window.addEventListener(
    'pointerdown',
    (event) => {
      held.add(event.pointerId)
      schedule()
    },
    true,
  )
  for (const event of ['pointerup', 'pointercancel'] as const)
    window.addEventListener(
      event,
      (e) => {
        held.delete(e.pointerId)
        schedule()
      },
      true,
    )
  window.addEventListener('blur', () => {
    held.clear()
    schedule()
  })
  for (const event of ['keydown', 'input', 'scroll', 'wheel', 'focusin', 'click', 'close'])
    window.addEventListener(event, schedule, { capture: true, passive: true })

  // The first claim only prepares offline reading. Later replacements apply
  // independently in each open tab, even if registration is still resolving.
  function changed() {
    const next = workers.controller
    if (!next || next === controller) return
    if (controller) {
      refresh = true
      button.disabled = true
      show(pending)
      schedule()
    }
    controller = next
  }
  const preparing: Message = ['Preparing offline copy…', 'Menyiapkan salinan luring…']
  let registration: ServiceWorkerRegistration | undefined
  let checking = false
  function enable() {
    button.disabled =
      refresh ||
      checking ||
      !navigator.onLine ||
      !workers.controller ||
      !!registration?.installing ||
      !!registration?.waiting
  }
  function failed() {
    if (refresh) return
    if (!workers.controller) return show(unavailable)
    show(
      registration?.waiting
        ? [
            'Update failed. Another update is ready. Close all tabs and reopen.',
            'Pembaruan gagal. Pembaruan lain sudah siap. Tutup semua tab dan buka kembali.',
          ]
        : ['Update failed. Try again online.', 'Pembaruan gagal. Coba lagi saat daring.'],
    )
  }
  function check() {
    changed()
    enable()
    if (refresh || !workers.controller) return
    if (registration?.waiting) {
      // Only legacy workers can remain in the waiting slot.
      show([
        'Update ready. Close all tabs and reopen.',
        'Pembaruan siap. Tutup semua tab dan buka kembali.',
      ])
    } else if (message === preparing) {
      const channel = new MessageChannel()
      channel.port1.onmessage = (event) => {
        channel.port1.close()
        if (message === preparing) show(event.data === true ? ready : unavailable)
      }
      workers.controller.postMessage('check', [channel.port2])
    }
  }
  function watch() {
    const worker = registration?.installing
    if (!worker) return
    enable()
    worker.addEventListener('statechange', () => {
      if (worker.state === 'redundant') {
        enable()
        failed()
      } else check()
    })
  }
  async function update(manual = false) {
    if (checking || refresh || registration?.installing || registration?.waiting) return
    if (registration && (!navigator.onLine || (!manual && document.hidden))) return
    checking = true
    enable()
    try {
      // Either the script or an asset can fail on the first visit. A failed
      // installation may leave a registration without an active worker.
      if (!registration || !workers.controller) {
        show(preparing)
        const next = await workers.register('./sw.js', { scope: './', updateViaCache: 'none' })
        if (registration !== next) {
          registration?.removeEventListener('updatefound', watch)
          registration = next
          registration.addEventListener('updatefound', watch)
          watch()
        }
        check()
      }
      if (
        !workers.controller ||
        refresh ||
        document.hidden ||
        !navigator.onLine ||
        registration.installing ||
        registration.waiting
      )
        return
      if (manual) show(['Checking for updates…', 'Memeriksa pembaruan…'])
      await registration.update()
      if (manual && !refresh && !registration.installing && !registration.waiting)
        show(['No update found.', 'Tidak ada pembaruan.'])
    } catch {
      if (manual || !workers.controller || !registration) failed()
    } finally {
      checking = false
      enable()
    }
  }
  function resume() {
    changed()
    schedule()
    if (!document.hidden && navigator.onLine) void update()
  }
  workers.addEventListener('controllerchange', check)
  window.addEventListener('online', resume)
  window.addEventListener('focus', resume)
  window.addEventListener('offline', () => {
    enable()
    schedule()
  })
  document.addEventListener('visibilitychange', resume)
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) resume()
  })
  window.setInterval(
    () => {
      if (!document.hidden && navigator.onLine) void update()
    },
    15 * 60 * 1000,
  )
  button.onclick = () => void update(true)
  void update()
})()
