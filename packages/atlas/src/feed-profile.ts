import { say } from './locale.ts'

import type { Preferences } from '../../domain/src/feed-rank.ts'
export type Profile = Preferences
export const emptyProfile = (): Profile => ({
  topics: [],
  countries: [],
  regions: [],
  formats: [],
  level: '',
  following: [],
  saved: [],
  hidden: [],
})
export type Labels = ReadonlyMap<string, string>
const listLimit = 256
export function readProfile(value: unknown): Profile | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const out = emptyProfile()
  if (Object.keys(value).length !== Object.keys(out).length) return null
  for (const key of [
    'topics',
    'countries',
    'regions',
    'formats',
    'level',
    'following',
    'saved',
    'hidden',
  ] as const) {
    if (!Object.hasOwn(value, key)) return null
    const field: unknown = Reflect.get(value, key)
    if (key === 'level') {
      if (
        typeof field !== 'string' ||
        !['', 'beginner', 'intermediate', 'advanced'].includes(field)
      )
        return null
      out.level = field
      continue
    }
    const pattern =
      key === 'countries'
        ? /^[A-Z]{3}$/
        : key === 'following'
          ? /^(?:[A-Z]{3}|[a-z0-9][a-z0-9-]{0,95})$/
          : /^[a-z0-9][a-z0-9-]{0,95}$/
    if (!Array.isArray(field) || field.length > listLimit || new Set(field).size !== field.length)
      return null
    for (const item of field) {
      if (typeof item !== 'string' || !pattern.test(item)) return null
      out[key].push(item)
    }
  }
  return out
}
export function labels(): Labels {
  return new Map<string, string>([
    ['resources', say('Natural resources', 'Sumber daya alam')],
    ['trade', say('Trade', 'Perdagangan')],
    ['energy', say('Energy', 'Energi')],
    ['economy', say('Economy', 'Ekonomi')],
    ['conflict', say('Conflict', 'Konflik')],
    ['history', say('History', 'Sejarah')],
    ['diplomacy', say('Diplomacy', 'Diplomasi')],
    ['security', say('Security', 'Keamanan')],
    ['geography', say('Geography', 'Geografi')],
    ['technology', say('Technology', 'Teknologi')],
    ['population', say('Population', 'Penduduk')],
    ['politics', say('Politics', 'Politik')],
    ['climate', say('Climate', 'Iklim')],
    ['southeast-asia', say('Southeast Asia', 'Asia Tenggara')],
    ['east-asia', say('East Asia', 'Asia Timur')],
    ['south-asia', say('South Asia', 'Asia Selatan')],
    ['central-asia', say('Central Asia', 'Asia Tengah')],
    ['middle-east', say('Middle East', 'Timur Tengah')],
    ['africa', say('Africa', 'Afrika')],
    ['europe', say('Europe', 'Eropa')],
    ['north-america', say('North America', 'Amerika Utara')],
    ['latin-america', say('Latin America', 'Amerika Latin')],
    ['oceania', say('Oceania', 'Oseania')],
    ['map', say('Maps', 'Peta')],
    ['fact', say('Quick facts', 'Fakta singkat')],
    ['scenario', say('Scenarios', 'Skenario')],
    ['quiz', say('Data stories', 'Cerita data')],
    ['compare', say('Comparisons', 'Perbandingan')],
    ['beginner', say('Beginner', 'Pemula')],
    ['intermediate', say('Intermediate', 'Menengah')],
    ['advanced', say('Advanced', 'Mahir')],
  ])
}
export function toggle(values: string[], key: string) {
  const at = values.indexOf(key)
  if (at < 0 && values.length >= listLimit) return false
  if (at < 0) values.push(key)
  else values.splice(at, 1)
  return true
}
export const limitMessage = () =>
  say(
    `List full (max ${listLimit}). Nothing added.`,
    `Daftar penuh (maks. ${listLimit}). Tidak ada yang ditambahkan.`,
  )
export function toggleChoice(button: HTMLButtonElement, values: string[], key: string) {
  button.parentElement?.querySelector('output')?.remove()
  if (toggle(values, key)) return true
  const warning = document.createElement('output')
  warning.textContent = limitMessage()
  button.after(warning)
  warning.scrollIntoView({ block: 'nearest' })
  return false
}
export interface Choices {
  topics: readonly string[]
  regions: readonly string[]
  countries: readonly string[]
  formats: readonly string[]
}
// Only survey fields are editable. A bookmark, follow or hide can change
// while this entry is in browser history.
export function interestDraft(
  { topics, countries, regions, formats, level }: Profile,
  adaptive: boolean,
) {
  return {
    choices: window.structuredClone({ topics, countries, regions, formats, level }),
    adaptive,
    search: '',
    // Clearing search lists selected places. Deselecting one leaves its
    // button available until the next search, even across a history return.
    listed: new Set([...regions, ...countries]),
  }
}
export function mountInterests(
  root: HTMLElement,
  editing: boolean,
  choices: Choices,
  names: Labels,
  survey: ReturnType<typeof interestDraft>,
  finish: (apply: boolean) => void,
) {
  const draft = survey.choices
  const prompt = editing
    ? say(
        'Choose the topics you want to see in your feed.',
        'Pilih topik yang ingin kamu lihat di beranda.',
      )
    : say(
        'Pick topics for your first stories, or skip this step.',
        'Pilih topik untuk cerita pertamamu atau lewati langkah ini.',
      )
  root.innerHTML = `<div class="feedSheet"><div class="feedLine"><a href="#home" aria-label="Worlens"><strong>Worlens</strong></a><button data-lang>${say('ID', 'EN')}</button><button data-skip>${editing ? say('Cancel', 'Batal') : say('Skip →', 'Lewati →')}</button></div>
 <h1 tabindex="-1">${say('What draws you in?', 'Apa yang menarik bagimu?')}</h1>
 <p>${prompt}</p><div data-options="topics"></div>
 <h2>${say('Which places?', 'Wilayah mana?')}</h2><p>${say('Leave blank for a global mix.', 'Kosongkan untuk melihat seluruh dunia.')}</p>
 <input type="search" data-search-place autocomplete="off" placeholder="${say('Search countries or regions', 'Cari negara atau kawasan')}" aria-label="${say('Search countries or regions', 'Cari negara atau kawasan')}"><div data-options="regions"></div><div data-options="countries"></div>
 <details><summary>${say('Format and difficulty', 'Format dan tingkat kesulitan')}</summary><h2>${say('How do you like to learn?', 'Bagaimana kamu suka belajar?')}</h2><div data-options="formats"></div><h2>${say('Your level', 'Tingkatmu')}</h2><div data-options="level"></div></details>
 <label class="feedSession"><input type="checkbox" data-session-choice ${survey.adaptive ? 'checked' : ''}>${say('Adapt to activity in this tab', 'Sesuaikan dengan aktivitas tab ini')}</label>
 <div class="feedFoot"><small>${say('Only in this tab unless you save. Change anytime in You.', 'Hanya di tab ini kecuali disimpan. Ubah kapan saja di Kamu.')}</small><button class="feedPrimary" data-apply>${say('Show my feed', 'Lihat berandaku')}</button></div></div>`
  if (!editing) {
    const links = document.querySelector(`#welcome [lang="${root.lang}"] .guideLinks`)
    if (links) root.querySelector('.feedFoot')?.before(links.cloneNode(true))
  }
  const session = root.querySelector<HTMLInputElement>('[data-session-choice]')
  if (session)
    session.onchange = () => {
      survey.adaptive = session.checked
    }
  const input = root.querySelector<HTMLInputElement>('[data-search-place]')
  if (!input) throw Error('Missing place search')
  const removeLabels = {
    topics: say('Remove unavailable topics', 'Hapus topik yang tidak tersedia'),
    countries: say('Remove unavailable countries', 'Hapus negara yang tidak tersedia'),
    regions: say('Remove unavailable regions', 'Hapus kawasan yang tidak tersedia'),
    formats: say('Remove unavailable formats', 'Hapus format yang tidak tersedia'),
  }
  function group(key: keyof Choices | 'level', values: readonly string[]) {
    const box = root.querySelector(`[data-options="${key}"]`)
    if (!box) throw Error('Missing interest group')
    box.replaceChildren()
    if (key !== 'level') {
      // A filtered-out place is still a valid selection. Check the entire list.
      const available = (id: string) => choices[key].includes(id)
      const missing = draft[key].filter((id) => !available(id)).length
      if (missing) {
        const remove = document.createElement('button')
        remove.dataset.removeUnavailable = key
        remove.textContent = `${removeLabels[key]} (${missing})`
        remove.onclick = () => {
          draft[key] = draft[key].filter(available)
          remove.remove()
          box.querySelector('output')?.remove()
          const target = box.querySelector<HTMLButtonElement>('[data-choice]') ?? input
          target?.focus()
          target?.scrollIntoView({ block: 'center' })
        }
        box.append(remove)
      }
    }
    for (const value of values) {
      const b = document.createElement('button')
      b.dataset.choice = value
      b.textContent = names.get(value) ?? value
      const pressed = () => (key === 'level' ? draft.level === value : draft[key].includes(value))
      b.setAttribute('aria-pressed', String(pressed()))
      b.onclick = () => {
        if (key === 'level') {
          draft.level = pressed() ? '' : value
          for (const sibling of box.children) sibling.setAttribute('aria-pressed', 'false')
        } else toggleChoice(b, draft[key], value)
        b.setAttribute('aria-pressed', String(pressed()))
      }
      box.append(b)
    }
  }
  function places() {
    const q = survey.search.trim().toLowerCase()
    const match = (id: string) => `${names.get(id)} ${id}`.toLowerCase().includes(q)
    group(
      'regions',
      choices.regions.filter((id) =>
        q ? match(id) : survey.listed.has(id) || choices.regions.indexOf(id) < 4,
      ),
    )
    group(
      'countries',
      choices.countries.filter((id) => (q ? match(id) : survey.listed.has(id))),
    )
  }
  input.value = survey.search
  input.oninput = () => {
    survey.search = input.value
    if (!survey.search.trim()) survey.listed = new Set([...draft.regions, ...draft.countries])
    places()
  }
  places()
  group('topics', choices.topics)
  group('formats', choices.formats)
  group('level', ['beginner', 'intermediate', 'advanced'])
  root.querySelector('[data-apply]')?.addEventListener('click', () => finish(true))
  root.querySelector('[data-skip]')?.addEventListener('click', () => finish(false))
}

export function toggleItem(
  profile: Profile,
  list: 'saved' | 'hidden' | 'following',
  id: string,
  button?: HTMLButtonElement,
) {
  const values = [...profile[list]]
  if (!(button ? toggleChoice(button, values, id) : toggle(values, id))) return false
  profile[list] = values
  return true
}
