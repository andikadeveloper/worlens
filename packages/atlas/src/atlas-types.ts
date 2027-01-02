import type { ExplorePlace, ExploreTopic, Passage, TopicRow } from './explore-types.ts'
import type { Place } from './reader-types.ts'
import type { TopicView } from './routes.ts'
import type { LayerView, WorldOverlay } from './strategic-data.ts'

// Snapshot projections used by the shell. The builders own dataset validation.
export type AtlasPlace = Place &
  ExplorePlace & {
    readonly two: string
    readonly long: string
  }
type Selection = AtlasPlace | null
type Source = { url: string; label: string }
type Values = Readonly<Record<string, number>>
type Topic = ExploreTopic & {
  readonly worldLow?: Values
  readonly worldHigh?: Values
  readonly default?: string
}
export interface AtlasSnapshot {
  readonly d3: typeof import('d3-geo')
  readonly profiles: Readonly<
    Record<
      string,
      {
        name: string
        label?: string
        code: string
        region: string
        aliases: readonly string[]
        cities: readonly string[]
        profile: { sources: readonly Source[] }
      }
    >
  >
  readonly catalog: Readonly<Record<string, Topic>>
  readonly routes: readonly Passage[]
}

interface Camera {
  lon: number
  lat: number
  zoom: number
}
export interface Story {
  hash: string
  id: 'nickel' | 'hormuz' | 'china' | 'income' | 'population'
  step: 1 | 2 | 3
  choice: 0 | 1
  camera?: [number, number, number]
}
interface ClassPosition {
  classIndex: number
  classShown: boolean
}
// History includes return focus and camera. Shared hashes never include this state.
export interface AtlasState extends Camera, Partial<ClassPosition> {
  id: string | null
  landing: boolean
  daily?: boolean
  questionDay?: number
  strategic?: LayerView
  storyChoice?: number
  y: number
  origin: Origin | null
  opened: boolean[]
}
export interface Origin extends AtlasState {
  origin: null
  topic: string
  routeId?: string | null
}
export type RestoreState = Partial<AtlasState> | null | undefined
type Remembered = Pick<TopicView, 'filter' | 'mode' | 'period'> & { expanded: boolean }
type Reading = number | undefined | null
export type Challenge = { mode: 'map' | 'outline' | 'mix'; level: 1 | 2 | 3; seed: number }
export type Usage = Record<'stream-start' | 'stream-browse' | 'stream-you' | 'surprise', number>
export type AtlasSection = '' | 'learn' | 'play' | 'library'

// Initialized together inside the COMMUNITY build label, absent in preview.
export interface CommunityFeatures {
  streamApi: {
    store: ReturnType<typeof import('./reader-state.ts').createReaderStore>
    open(): boolean
    prepareUpdate(): string | false | undefined
    readonly active: boolean
    atlasExit(e: MouseEvent): string | undefined
    atlasMenu(section: AtlasSection, classMode: string): void
  }
  storiesApi: {
    showStories(): void
    parseStory(hash: string, choice?: number): Story | null
    locateStory(): void
    drawStory(): void
  }
  erasApi: { showEras(): void }
  playApi: {
    readChallenge(hash: string): Challenge | null
    renderPlayPage(panel: HTMLElement): void
    playRound(challenge: Challenge): void
    offerStamp(p: AtlasPlace): void
  }
  networkApi: { showNetwork(initial?: undefined): void }
  classroomApi: {
    classPosition(): ClassPosition
    loadClassroom(state: RestoreState): string | undefined
    classOpen(hash: string): void
    showClassroom(): void
    renderClassroom(): boolean
  }
  detailApi: { organizeReader(): void }
  navigationApi: {
    section: AtlasSection
    readonly hub: HTMLElement
    atlasIcon(path: string): string
    mapHeading(fixedDate: boolean): void
    navigation(): void
    restoreSection(state: RestoreState): void
    refreshLibrary(): void
    showUtilities(): void
    mapScale(): void
    openingReader(): void
  }
}

export interface AtlasDependencies {
  community: CommunityFeatures | undefined
  coreApi: {
    $(selector: string): Element | null
    esc(text: string): string
    readonly places: readonly AtlasPlace[]
    readonly byID: ReadonlyMap<string, AtlasPlace>
    name(p: AtlasPlace): string
    show(p: AtlasPlace): string
    unit(): string
    oilRender(): void
    paint(): void
    a: Selection
    b: Selection
    m: Topic
    period: string
    mode: TopicView['mode']
    flowDir: NonNullable<TopicView['direction']>
    year: number
    profile: boolean
    passage: Passage | null | undefined
    shading: ((p: AtlasPlace) => number) | null
  }
  globeApi: {
    overlay: WorldOverlay | null
    globePosition(): Camera
    stopGlobeFlight(): void
    moveGlobe(lon: number, lat: number, zoom: number): void
    home(): void
    choose: (p: AtlasPlace, id: string) => void
  }
  readerApi: {
    readonly reader: HTMLElement
    readonly modal: HTMLDialogElement
    readonly q: HTMLInputElement
    readonly content: HTMLElement
    filter: TopicView['filter']
    expanded: boolean
    dialogMode: string
    origin: Origin | null
    normal(text: string): string
    alph(p: AtlasPlace, other: AtlasPlace): number
    pretty(p: AtlasPlace): string
    select(id: string, options: [string, string][], value: string, label: string): string
    row(p: AtlasPlace, group: string): string
    overview(): string
    country(): string
    restore(state: RestoreState): void
    notes(): string
  }
  exploreApi: {
    readonly groups: Readonly<Record<string, string>>
    listed: AtlasPlace[]
    facet: string
    readonly remember: Partial<Record<string, Remembered>>
    oil(): boolean
    records(): boolean
    war(): boolean
    onRoutes(): boolean
    tradeMap(): boolean
    data(p: Pick<AtlasPlace, 'n'> | null, topic?: Topic): TopicRow | undefined
    num(p: Selection): Reading
    has(p: Selection): boolean
    shares(): boolean
    canPair(): boolean
    shown(p: AtlasPlace): Reading
    units(): string
    nf(value: Reading): string
    short(value: number, unit?: string): string
    cell(p: AtlasPlace): string
    join(parts: string[]): string
    refs(sources: readonly Source[]): string
    card(topic: string, title?: string): string
    eyebrow(text: string): string
    readonly family: readonly (readonly string[])[]
    related(): string
    showTopics(): void
    mapKey(): void
    routesView(): string
    contextRows(p: AtlasPlace): string
    contextExtras(p: AtlasPlace): string
    profileBody(p: AtlasPlace): string
  }
  factsApi: {
    flag(p: Selection): string
    deltaUnit(): string
    prior(p: Selection): readonly string[]
    why(kind: string, p: Selection, text: string, hint?: string): string
    guide(): string
    citation(p: Selection): string
    changeOf(p: Selection): string
    trend(p: Selection, peer?: Selection): string
    updateScenario(): void
    explainOther(kind: string, p: Selection): void
    reportMetric(p: AtlasPlace): string
    conflictBody(p: Selection): string
  }
  reportingApi: {
    reportButton(): string
    resetReports(): void
    showReports(): Promise<void>
  }
  learnApi: {
    experiment(): void
    lessonContext(): string
    quiz(): void
    interval(): void
  }
  discoverApi: {
    readonly welcome: Topic
    daily: boolean
    landing: boolean
    readonly openingQuestion: { day: number } | undefined
    watchlist: string[]
    usage: Usage | null
    answers: number
    rightAnswers: number
    lastView: string
    updateSuggestions(): void
    surprise(): void
    discover(): void
    visit(hash: string, focusId: string): void
    readonly visited: { clear(): void }
    readViews(): void
    storeViews(): void
    tools(): void
    activityPanel(): string
    showLibrary(): void
    toggleView(): void
    refreshTools(): void
    shareView(): void
    readonly modelInputs: Readonly<Record<string, readonly string[]>>
    shareAssumptions(): void
    restoreModel(params: URLSearchParams): void
  }
  studyApi: {
    readonly unsavedProgress: boolean
    showStudy(): void
    studyPick(p: AtlasPlace): boolean
    studyWeek(): void
  }
  journeysApi: {
    scaleStory(): string
    supplyModel(): void
    comparePassages(): void
    perPersonLab(): void
    factCard(): void
    recentReading(): string
  }
  fieldbookApi: { countryTrail(): void }
  connectionsApi: { archiveBody(p: AtlasPlace): string }
  tradeApi: {
    tradeEntry(): void
    restoreTrade(params: URLSearchParams): void
    showTrade(savedTrade?: undefined): void
  }
  timeApi: {
    readonly playing: boolean
    timeBase: string
    timeEligible(topic: Topic): boolean
    pauseTime(): void
    renderTime(): void
  }
}
