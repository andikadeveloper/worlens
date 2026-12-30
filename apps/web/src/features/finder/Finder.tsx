import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { geoAzimuthalEqualArea, geoCentroid, geoEquirectangular, geoPath } from 'd3-geo'
import { createFinderIndex } from './find.js'
import { features, type Country } from '../globe/geometry'
import { VisuallyHidden } from 'radix-ui'
import { SearchGlass } from '../../components/SearchGlass'
import { useModal } from '../../components/useModal'

interface Row {
  name: string
  label: string
  country: Country
  region: string
  letter: string
}
const find: (query: string) => Row[] = createFinderIndex(features)
const byName = new Map(find('').map((row) => [row.name, row]))
const paths = new Map<string, string>()
function outline({ name, country }: Row) {
  if (!paths.has(name)) {
    const projection =
      name === 'Antarctica'
        ? geoAzimuthalEqualArea().rotate([0, 90])
        : geoEquirectangular().rotate([-geoCentroid(country)[0], 0])
    const path = geoPath(
      projection.fitExtent(
        [
          [2, 2],
          [50, 40],
        ],
        country,
      ),
    ).digits(1)
    paths.set(name, path(country) ?? '')
  }
  return paths.get(name)
}
const storageKey = 'worlens.open.recent.v1'
function recentNames(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(saved))
      return [...new Set<string>(saved.filter((name) => byName.has(name)))].slice(0, 3)
  } catch {
    /* Optional, including malformed data. */
  }
  return []
}

interface Props {
  brief: string[]
  onChoose: (name: string) => void
  onClose: () => void
}
export default function Finder({ brief, onChoose, onClose }: Props) {
  const modal = useModal(onClose)
  const search = useRef<HTMLInputElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const results = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')
  const [recent, setRecent] = useState(recentNames)
  const [clearFailed, setClearFailed] = useState(false)
  const visible = useMemo(() => find(query), [query])
  const picks = [...new Set(brief)].flatMap((name) => byName.get(name) ?? []).slice(0, 3)
  useLayoutEffect(() => {
    search.current?.focus()
  }, [])
  useLayoutEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0
  }, [query])

  // Keep the entire keyboard list mounted. Only project distant SVG paths as they approach
  // the scrolling viewport; the static 52 × 42 viewBox already reserves their space.
  useLayoutEffect(() => {
    const list = results.current
    if (!list || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || !list.contains(target)) continue
          const row = byName.get(target.getAttribute('data-outline') ?? '')
          if (row) target.querySelector('path')?.setAttribute('d', outline(row) ?? '')
          observer.unobserve(target)
        }
      },
      { root: scroll.current, rootMargin: '200px 0px' },
    )
    for (const button of list.querySelectorAll('button[data-outline]')) observer.observe(button)
    return () => observer.disconnect()
  }, [visible])

  function choose(name: string) {
    const next = [name, ...recentNames().filter((n) => n !== name)].slice(0, 3)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      /* Navigation still works. */
    }
    onChoose(name)
  }
  function clear() {
    try {
      localStorage.removeItem(storageKey)
    } catch {
      setClearFailed(true)
      return
    }
    setRecent([])
    search.current?.focus()
  }
  function focus(index: number, block: ScrollLogicalPosition = 'nearest') {
    const button = results.current?.children[index]?.querySelector('button')
    button?.focus({ preventScroll: true })
    button?.scrollIntoView?.({ block })
  }
  function navigate(e: KeyboardEvent, index: number) {
    if (!visible.length || e.nativeEvent.isComposing || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'ArrowDown') focus(index + 1)
    else if (index === -1) {
      if (e.key !== 'Enter' || !query.trim()) return
      choose(visible[0].name)
    } else if (e.key === 'ArrowUp') {
      if (index) focus(index - 1)
      else search.current?.focus()
    } else if (e.key === 'Home') focus(0)
    else if (e.key === 'End') focus(visible.length - 1)
    else return
    e.preventDefault()
  }
  function choice(row: Row, index?: number) {
    const quick = index === undefined
    const defer = !quick && index >= 12 && typeof IntersectionObserver !== 'undefined'
    return (
      <button
        key={row.name}
        type="button"
        data-outline={defer ? row.name : undefined}
        className={quick ? 'finder-pick' : 'place-choice'}
        aria-label={quick ? undefined : row.label}
        aria-description={quick ? undefined : row.region}
        onClick={() => choose(row.name)}
        onKeyDown={quick ? undefined : (e) => navigate(e, index)}
      >
        <span className="finder-icon">
          <svg viewBox="0 0 52 42" aria-hidden="true">
            <path d={defer ? undefined : outline(row)} />
          </svg>
        </span>
        <span className="finder-name" data-region={quick ? undefined : row.region}>
          {row.label}
        </span>
      </button>
    )
  }
  return (
    <dialog id="place-finder" aria-labelledby="finder-title" {...modal}>
      <form method="dialog">
        <button className="close" aria-label="Close country finder">
          ×
        </button>
      </form>
      <h2 id="finder-title">Find a country</h2>
      <label htmlFor="place-search">Search countries and territories</label>
      <div className="finder-search">
        <SearchGlass />
        <input
          id="place-search"
          ref={search}
          type="search"
          autoComplete="off"
          aria-controls="place-results"
          placeholder="Country, territory or code"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => navigate(event, -1)}
        />
      </div>
      <VisuallyHidden.Root role="status" hidden={!visible.length}>
        {query.trim() && `${visible.length} result${visible.length === 1 ? '' : 's'}`}
      </VisuallyHidden.Root>
      <div className="finder-scroll" ref={scroll}>
        <div id="finder-shortcuts">
          {!query.trim() && (
            <>
              {!!picks.length && (
                <>
                  <h3 className="finder-brief">In this pack</h3>
                  <div className="finder-picks">{picks.map((row) => choice(row))}</div>
                </>
              )}
              {!!recent.length && (
                <>
                  <div className="finder-bar">
                    <h3>Recently viewed</h3>
                    <button
                      type="button"
                      className="finder-clear"
                      aria-label={`${clearFailed ? 'Could not clear' : 'Clear'} recently viewed countries`}
                      onClick={clear}
                    >
                      {clearFailed ? 'Could not clear' : 'Clear'}
                    </button>
                  </div>
                  <div className="finder-recent">
                    {recent.map((name) => (
                      <button key={name} onClick={() => choose(name)}>
                        {byName.get(name)?.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <div className="finder-bar">
                <h3>All countries &amp; territories</h3>
                <span className="selectField finder-jump">
                  Jump to letter
                  <select
                    aria-label="Jump to letter"
                    value=""
                    onChange={(e) =>
                      focus(
                        visible.findIndex((r) => r.letter === e.target.value),
                        'start',
                      )
                    }
                  >
                    <option value="">Jump to letter</option>
                    {[...new Set(visible.map((r) => r.letter))].map((letter) => (
                      <option key={letter}>{letter}</option>
                    ))}
                  </select>
                </span>
              </div>
            </>
          )}
        </div>
        <p id="place-empty" className="place-empty" role="status" hidden={!!visible.length}>
          No countries found
        </p>
        <ul id="place-results" ref={results} className="place-results">
          {visible.map((row, index) => (
            <li key={row.name}>{choice(row, index)}</li>
          ))}
        </ul>
      </div>
    </dialog>
  )
}
