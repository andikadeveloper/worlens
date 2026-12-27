import type { ExtendedFeature, GeoContext, GeoGeometryObjects, GeoProjection } from 'd3-geo'
import type { TopicView } from './routes.ts'
import type { NumericTopic } from '../../domain/src/registry.ts'

export interface ExplorePlace {
  readonly id: string
  readonly n: string
  readonly f: ExtendedFeature<GeoGeometryObjects, { id: string; n: string }> & { type: 'Feature' }
}

export interface Citation {
  url: string | null
  label: string
}

interface TextRow {
  label?: string
  text?: string
  url?: string
  routes?: readonly string[]
  milestones?: readonly number[]
  notes?: readonly {
    title: string
    text: string
    url: string | null
    source: string
    severity?: string | null
  }[]
}

// The preview also has text records and resource links outside the public registry.
// Text-only fields cannot be confused with a numeric observation key.
type Series = Readonly<Partial<Record<string, number>>> & { url?: never; routes?: never }
export type TopicRow = Series | TextRow
export type ExploreTopic = {
  id: string
  title: string
  group: string
  definition: string
  unit: string
  source: string
  url: string | null
  years: readonly string[]
  resource?: string
  scope?: string
  idLabels?: NumericTopic['idLabels']
  rankable?: boolean
  additive?: boolean
} & (
  | {
      kind: 'text'
      rows: Readonly<Partial<Record<string, TextRow>>>
      world?: Record<string, never>
    }
  | { kind?: 'conflict'; rows: Readonly<Partial<Record<string, Series>>>; world?: Series }
)

export interface Milestone {
  period: string
  category: string
  title: string
  summary: string
  sources: readonly Citation[]
  featured?: boolean
}

export type Direction = NonNullable<TopicView['direction']>
export type Trade = {
  resources: readonly string[]
  source: string
  url: string | null
} & Partial<Record<Direction, readonly { country: string; share: number; year: string | number }[]>>

export interface ExploreProfile {
  region: string
  profile: { insight: string; sources: readonly Citation[] }
  cities: readonly string[]
  topics: readonly {
    id: string
    title: string
    fact: string
    impact: string
    buffer: string
    sources: readonly Citation[]
  }[]
  history: readonly Milestone[]
  leaders: readonly {
    roleTitle: string
    sourceUrl: string | null
    personName: string
    verifiedAt: string
  }[]
  statistics: {
    indicators: readonly {
      value: number | null
      sourceUrl: string | null
      label: string
      year: string | number
      provider?: string
      licenseUrl?: string | null
    }[]
  }
  trade?: Trade | null
}

export interface Passage {
  id: string
  title: string
  lat: number
  lng: number
  path: readonly (readonly [number, number])[]
  origins: readonly string[]
  destinations: readonly string[]
  coasts: readonly string[]
  flow: readonly { period: string; oil: number | null }[]
  fact: string
  impact: string
  buffer: string
}

export interface ExploreData {
  readonly d3: Pick<typeof import('d3-geo'), 'geoPath' | 'geoCentroid'>
  readonly profiles: Readonly<Record<string, ExploreProfile>>
  readonly catalog: Readonly<Record<string, ExploreTopic>>
  readonly sample: boolean
}

export interface ExploreDeps<P extends ExplorePlace = ExplorePlace> {
  coreApi: {
    readonly places: readonly P[]
    readonly tone: readonly string[]
    readonly m: ExploreTopic
    readonly mode: string
    readonly period: string
    readonly profile: boolean
    readonly a: ExplorePlace | null
    readonly passage: Passage | null | undefined
    readonly flowDir: string
    shading: ((p: P) => number) | null
    $(selector: '#legend'): { innerHTML: string; classList: Pick<DOMTokenList, 'toggle'> }
    esc(value: string | number | undefined): string
  }
  globeApi: {
    ctx: GeoContext & Pick<CanvasRenderingContext2D, 'lineWidth' | 'strokeStyle' | 'stroke'>
    proj: GeoProjection
  }
  readerApi: {
    modal: Pick<HTMLDialogElement, 'open' | 'scrollTop'>
    q: Pick<HTMLInputElement, 'value' | 'placeholder' | 'setAttribute' | 'focus'>
    content: Pick<HTMLElement, 'innerHTML' | 'querySelector'>
    normal(s: string): string
    pretty(p: ExplorePlace): string
    select(id: string, options: [string, string][], value: string, label: string): string
  }
  explainApi: { fmt(n: number, precision: number): string }
}

export interface ExploreLate {
  readonly atlasApi: {
    pickerNext: string
    pickerEmpty(title: string, hint: string): string
    refreshPicker(): void
    linkedPassages(place: ExplorePlace | null): readonly Pick<Passage, 'id' | 'title'>[]
    footer(): string
  }
  readonly languageApi: {
    idLabel(s: string): string
    languageTopic(topic: ExploreTopic): string
  }
  readonly timeApi: {
    readonly timeBase: string
    timeScale(): readonly (number | null | undefined)[]
  }
  readonly factsApi: { missing(p: ExplorePlace): string }
  readonly discoverApi: { placeOverview(p: ExplorePlace, quick: string[]): string }
}
