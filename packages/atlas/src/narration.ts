import { say } from './locale.ts'

// A document-local bookmark, not part of the reader profile or browser history.
const positions = new Map<string, number>()

export function forgetNarration(key: string) {
  for (const language of ['en', 'id']) positions.delete(language + ':' + key)
}

// Short utterances also give engines without pause support a useful restart point.
function chunks(paragraphs: string[]) {
  const parts: string[] = []
  for (const paragraph of paragraphs) {
    let text = paragraph.trim()
    while (text.length > 180) {
      const sample = text.slice(0, 180)
      const sentence = Math.max(...['. ', '? ', '! '].map((mark) => sample.lastIndexOf(mark)))
      const word = sample.lastIndexOf(' ')
      const cut =
        sentence >= 0 ? sentence + 1 : word > 0 ? word : /[\uD800-\uDBFF]$/.test(sample) ? 179 : 180
      parts.push(text.slice(0, cut))
      text = text.slice(cut).trimStart()
    }
    if (text) parts.push(text)
  }
  return parts
}

function localVoice(engine: SpeechSynthesis | undefined, language: string) {
  try {
    if (
      typeof window.SpeechSynthesisUtterance !== 'function' ||
      typeof engine?.speak !== 'function' ||
      typeof engine.cancel !== 'function'
    )
      return
    return engine
      .getVoices()
      .find((v) => v.localService === true && v.lang.toLowerCase().split('-')[0] === language)
  } catch {
    // Voice discovery can be disabled by browser policy.
    return undefined
  }
}

export function mountNarration(panel: HTMLElement, key: string, paragraphs: string[]): () => void {
  const parts = chunks(paragraphs)
  if (!parts.length) return () => {}
  const language = say('en', 'id')
  const bookmark = language + ':' + key
  let engine: SpeechSynthesis | undefined
  try {
    engine = window.speechSynthesis
  } catch {
    // A denied property read is equivalent to an unavailable API.
  }
  const root = document.createElement('div')
  root.className = 'narration'
  root.setAttribute('role', 'group')
  root.setAttribute('aria-label', say('Listen on this device', 'Dengarkan di perangkat ini'))
  root.innerHTML = `<div class="narrationControls" hidden>
    <button type="button" data-listen></button>
    <button type="button" data-previous aria-label="${say('Previous part', 'Bagian sebelumnya')}">←</button>
    <span></span>
    <button type="button" data-next aria-label="${say('Next part', 'Bagian berikutnya')}">→</button>
    <label>${say('Speed', 'Kecepatan')} <select>${[0.75, 1, 1.25, 1.5, 2].map((rate) => `<option value="${rate}" ${rate === 1 ? 'selected' : ''}>${say(String(rate), String(rate).replace('.', ','))}×</option>`).join('')}</select></label>
    </div><small role="status"></small>`
  panel.append(root)
  const controls = root.querySelector<HTMLElement>('.narrationControls')!
  const play = root.querySelector<HTMLButtonElement>('[data-listen]')!
  const previous = root.querySelector<HTMLButtonElement>('[data-previous]')!
  const next = root.querySelector<HTMLButtonElement>('[data-next]')!
  const counter = root.querySelector('span')!
  const speed = root.querySelector('select')!
  const status = root.querySelector('small')!
  let index = Math.min(positions.get(bookmark) ?? 0, parts.length - 1)
  let current: SpeechSynthesisUtterance | undefined
  let disposed = false
  const failed = say(
    'Playback failed. Try again or keep reading.',
    'Pemutaran gagal. Coba lagi atau lanjutkan membaca.',
  )
  function update(message = '') {
    // Both playing and paused positions belong to this document only.
    root.toggleAttribute('data-update-hold', positions.has(bookmark))
    play.textContent = current
      ? say('Pause', 'Jeda')
      : positions.has(bookmark)
        ? say('Resume', 'Lanjutkan')
        : say('Listen', 'Dengarkan')
    previous.disabled = index === 0
    next.disabled = index === parts.length - 1
    counter.textContent = `${index + 1} / ${parts.length}`
    status.textContent =
      message ||
      say(
        'On-device voice · Resume from the start of this part in this tab.',
        'Suara di perangkat · Lanjutkan dari awal bagian ini di tab ini.',
      )
  }
  function stop() {
    if (!current) return true
    // Invalidate before cancel: engines can report end/error even after a skip.
    current = undefined
    try {
      engine?.cancel()
    } catch {
      // Allow cleanup, but don't queue another part over speech that may still be playing.
      update(failed)
      return false
    }
    update()
    return true
  }
  function refresh() {
    const voice = localVoice(engine, language)
    controls.hidden = !voice
    if (!voice) {
      stop()
      update(
        say(
          'No on-device English voice available. Read the text below.',
          'Suara bahasa Indonesia di perangkat tidak tersedia. Baca teks di bawah.',
        ),
      )
    } else update()
    return voice
  }
  function speak() {
    if (disposed) return
    const voice = refresh()
    if (!voice || !engine) return
    positions.set(bookmark, index)
    try {
      const part = new window.SpeechSynthesisUtterance(parts[index])
      part.lang = voice.lang
      part.voice = voice
      part.rate = Number(speed.value)
      if (part.voice !== voice) return update(failed)
      current = part
      part.onend = () => {
        if (current !== part) return
        current = undefined
        if (index + 1 < parts.length) {
          index++
          speak()
        } else {
          positions.delete(bookmark)
          index = 0
          update(say('Finished', 'Selesai'))
        }
      }
      part.onerror = () => {
        if (current !== part) return
        current = undefined
        update(failed)
      }
      update()
      engine.speak(part)
    } catch {
      current = undefined
      update(failed)
    }
  }
  function move(to: number) {
    const playing = !!current
    if (!stop()) return
    index = to
    positions.set(bookmark, index)
    if (playing) speak()
    else update()
  }
  play.onclick = () => (current ? stop() : speak())
  previous.onclick = () => move(index - 1)
  next.onclick = () => move(index + 1)
  speed.onchange = () => {
    if (current) move(index)
  }
  engine?.addEventListener?.('voiceschanged', refresh)
  window.addEventListener('pagehide', stop)
  refresh()
  return () => {
    disposed = true
    engine?.removeEventListener?.('voiceschanged', refresh)
    window.removeEventListener('pagehide', stop)
    stop()
    root.remove()
  }
}
