'use client'
import { useEffect, useState, useMemo, useRef } from 'react'
import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { Provider, useSelector, useDispatch } from 'react-redux'
import dynamic from 'next/dynamic'
import { useModal } from '../components/useModal'
import { SearchGlass } from '../components/SearchGlass'
import Finder from './finder/Finder'
import { names, codes } from '../lib/places'
import { parsePack, readPack, byteLimit, type Pack } from '../lib/pack'
import sample from '../lib/demo.json'
const demo = parsePack(sample)
const Globe = dynamic(() => import('./globe/GlobeLayer'), {
  ssr: false,
  loading: () => <p>Preparing the globe…</p>,
})
const date = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
function Packs({ close, load }: { close: () => void; load: (p: Pack) => void }) {
  const modal = useModal(close)
  const [message, error] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <dialog className="packs" aria-labelledby="pack-title" {...modal}>
      <button className="close" aria-label="Close data packs" onClick={close}>
        ×
      </button>
      <h2 id="pack-title">Data packs</h2>
      <p>
        Open a JSON pack from your device. It stays in this tab until you reload or restore the
        demo. No upload. Only follow links from sources you trust.
      </p>
      <label>
        Choose a pack · up to 1 MiB
        <input
          type="file"
          accept=".json,application/json"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            e.target.value = ''
            error('')
            setBusy(true)
            try {
              if (file.size > byteLimit) throw new Error('Pack exceeds 1 MiB.')
              const data = readPack(await file.text())
              if (modal.ref.current?.open) load(data)
            } catch (err) {
              error(err instanceof Error ? err.message : 'Could not open this pack.')
            } finally {
              setBusy(false)
            }
          }}
        />
      </label>
      {message && <p role="alert">{message}</p>}
      <a
        href={
          'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(demo, null, 2))
        }
        download="worlens-demo.json"
      >
        Download example
      </a>{' '}
      <button className="pill" onClick={() => load(demo)}>
        Restore demo
      </button>
      <p>
        Demo: selected earthquakes, UTC dates and magnitudes from the U.S. Geological Survey. Not a
        complete catalog or a warning service. Map made with Natural Earth. Borders and names are
        for navigation only.
      </p>
    </dialog>
  )
}

type View = { pack: Pack; selected?: string; dialog?: 'finder' | 'pack'; query: string }
const initialState: View = { pack: demo, query: '' }
const view = createSlice({
  name: 'events',
  initialState,
  reducers: {
    load(_, action: PayloadAction<Pack>) {
      return { pack: action.payload, query: '' }
    },
    select(state, { payload }: PayloadAction<string | undefined>) {
      state.selected = payload
    },
    show(state, { payload }: PayloadAction<View['dialog']>) {
      state.dialog = payload
    },
    search(state, { payload }: PayloadAction<string>) {
      state.query = payload
    },
  },
})
export default function AtlasShell() {
  const [store] = useState(() =>
    configureStore({ reducer: { view: view.reducer }, devTools: false }),
  )
  return (
    <Provider store={store}>
      <EventReader />
    </Provider>
  )
}
function EventReader() {
  const { pack, selected, dialog, query } = useSelector((state: { view: View }) => state.view)
  const dispatch = useDispatch()
  const show = (target: View['dialog']) => dispatch(view.actions.show(target))
  const search = (query: string) => dispatch(view.actions.search(query))
  const select = (name?: string) => dispatch(view.actions.select(name))
  const setPack = (p: Pack) => dispatch(view.actions.load(p))
  const pane = useRef<HTMLElement>(null)
  const places = useMemo(
    () => Array.from(new Set(pack.events.map((row) => names.get(row.code)!))),
    [pack],
  )
  const events = pack.events.filter(
    (e) =>
      (!selected || e.code === codes.get(selected)) &&
      [e.title, e.source, e.date, names.get(e.code), e.code, e.summary]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  function choose(name?: string) {
    show(undefined)
    search('')
    select(name)
    pane.current?.scrollTo(0, 0)
    if (window.innerWidth <= 760) window.scrollTo(0, 0)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (dialog || e.target instanceof HTMLInputElement || e.ctrlKey || e.altKey || e.metaKey)
        return
      if (e.key === '/') {
        e.preventDefault()
        show('finder')
      }
      if (e.key === 'Escape') choose()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [dialog])
  return (
    <div className="app">
      <header>
        <button className="brand" aria-label="Worlens home" onClick={() => choose()}>
          <svg
            width="35"
            height="35"
            viewBox="0 0 40 40"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <g transform="rotate(26 20 20)">
              <circle r="16" cx="20" cy="20" />
              <ellipse cx="20" cy="20" rx="8" ry="16" />
              <path d="M4 20h32" />
            </g>
            <circle cx="33" cy="10" r="4" stroke="none" fill="#bd4926" />
          </svg>
          Worlens
        </button>
        <button
          className="pill"
          aria-label="Find a country"
          aria-keyshortcuts="/"
          aria-haspopup="dialog"
          onClick={() => show('finder')}
        >
          <SearchGlass />
          Find a country
        </button>
        <button
          className="pack-link"
          aria-label="Data packs"
          aria-haspopup="dialog"
          onClick={() => show('pack')}
        >
          <span className="wide">Data </span>Packs
        </button>
      </header>
      <main>
        <section className="map">
          <Globe places={places} selected={selected} onPick={choose} />
          <div className="key">
            <b /> Place in pack <span>Drag to rotate · Tap to explore</span>
          </div>
        </section>
        <section ref={pane} className="brief" aria-label="Events">
          <div className="tag">{pack === demo ? 'Demo · not live' : 'Local pack · not live'}</div>
          {process.env.NODE_ENV === 'production' && <a href="/explore/">Explore topics →</a>}
          {selected && (
            <button className="back" aria-label="World Brief" onClick={() => choose()}>
              ← World Brief
            </button>
          )}
          <h1>{selected || 'World Brief'}</h1>
          <p className="subtitle">{pack.name}</p>
          <div className="meta" role="status">
            {events.length} {events.length === 1 ? 'event' : 'events'} ·{' '}
            {selected ? codes.get(selected) : `${places.length} places in pack`} · UTC
          </div>
          <label className="filter">
            <SearchGlass />
            <input
              type="search"
              value={query}
              aria-label="Filter events"
              placeholder="Filter events or dates"
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {!events.length && (
            <p>
              {query
                ? 'No matching events.'
                : 'No entries for this place in this pack. Missing data does not mean no events occurred.'}
            </p>
          )}
          {events.map((e) => (
            <article key={e.id}>
              <div className="line">
                {!selected && (
                  <button onClick={() => choose(names.get(e.code))}>{names.get(e.code)} ↗</button>
                )}
                <time dateTime={e.date}>{date.format(new Date(e.date))}</time>
              </div>
              <h2>
                {e.magnitude !== undefined && (
                  <span className="mag">M {e.magnitude.toFixed(1)}</span>
                )}{' '}
                {e.title}
              </h2>
              {e.summary && <p>{e.summary}</p>}
              <a href={e.url} target="_blank" rel="noopener noreferrer">
                {e.source} ↗{pack !== demo && ` · ${new URL(e.url).hostname}`}
              </a>
            </article>
          ))}
          <footer>
            Place markers are navigation aids, not exact event locations.{' '}
            {pack === demo && 'Credit: U.S. Geological Survey. '}Made with Natural Earth.
          </footer>
        </section>
      </main>
      {dialog === 'finder' && (
        <Finder brief={places.slice(0, 3)} onChoose={choose} onClose={() => show(undefined)} />
      )}
      {dialog === 'pack' && (
        <Packs
          close={() => show(undefined)}
          load={(p) => {
            setPack(p)
            choose()
          }}
        />
      )}
    </div>
  )
}
