import { createCore, type Geography } from './core.ts'
import { createGlobe } from './globe.js'
import { createReader } from './reader.js'
import { createCalculator } from './calculator.ts'
import { createExplain } from './explain.ts'
import { createMeaning } from './meaning.ts'
import { createSummary } from './summary.ts'
import { createCompare } from './compare.ts'
import { createExplore } from './explore.js'
import { createFacts } from './facts.js'
import { createReporting } from './reporting.ts'
import { createLearn } from './learn.js'
import { createDiscover } from './discover.js'
import { createStudy } from './study.js'
import { createJourneys } from './journeys.js'
import { createFieldbook } from './fieldbook.js'
import { createConnections } from './connections.js'
import { createChains } from './chains.js'
import { createTrade } from './trade.js'
import { createLanguage } from './language.ts'
import { createTime } from './time.js'
import { createStories } from './stories.js'
import { createEras } from './eras.js'
import { createPlay } from './play.js'
import { createNetwork } from './network.js'
import { createClassroom } from './classroom.js'
import { createDetail } from './detail.js'
import { createNavigation } from './navigation.js'
import { createAtlas } from './atlas.js'

declare global {
  interface ImportMeta {
    readonly community?: boolean
  }
}

// Snapshot fields used at the composition boundary. Dataset-specific formats are
// validated by their builders; this is not a parser for arbitrary user uploads.
interface Snapshot {
  readonly d3: typeof import('d3-geo')
  readonly topojson: typeof import('topojson-client')
  readonly topology: Geography
  readonly world: readonly number[]
  readonly profiles: Readonly<
    Record<string, { name: string; code: string; region: string; label?: string }>
  >
  readonly catalog: Readonly<
    Record<string, { id: string; title: string; years: readonly string[] }>
  >
  readonly routes: readonly { id: string; title: string }[]
  readonly sources: readonly (string | null)[]
  readonly tradeProducts: readonly {
    id: string
    title: string
    titleId: string
    definition: string
  }[]
}

type Eras = Readonly<Record<string, unknown>>
type Mode =
  | { sample: true; reportingEnabled: false; eraData: Eras }
  | { sample: false; reportingEnabled: boolean; eraData: Eras | undefined }

export function mount(data: Snapshot & Mode) {
  if (data.sample !== import.meta.community || (data.sample && data.reportingEnabled))
    throw Error('Unexpected reader mode')
  // Only delayed callbacks may use these references. The first render runs after
  // all feature factories have returned. Never retain a reader outside this call.
  const late = {
    get atlasApi() {
      return atlasApi
    },
    get exploreApi() {
      return exploreApi
    },
    get discoverApi() {
      return discoverApi
    },
    get explainApi() {
      return explainApi
    },
    get factsApi() {
      return factsApi
    },
    get languageApi() {
      return languageApi
    },
    get timeApi() {
      return timeApi
    },
    get detailApi() {
      return detailApi
    },
    get studyApi() {
      return studyApi
    },
    get fieldbookApi() {
      return fieldbookApi
    },
    get navigationApi() {
      return navigationApi
    },
    get playApi() {
      return playApi
    },
    get networkApi() {
      return networkApi
    },
    get erasApi() {
      return erasApi
    },
  }
  const coreApi = createCore(data, late)
  const globeApi = createGlobe(data, { coreApi }, late)
  const readerApi = createReader(data, { coreApi })
  const calculatorApi = createCalculator({ coreApi, readerApi }, late)
  const explainApi = createExplain(data, { coreApi, readerApi, calculatorApi }, late)
  const meaningApi = createMeaning(data, { coreApi, readerApi, explainApi })
  createSummary(data, { coreApi, readerApi, explainApi })
  createCompare({ coreApi, readerApi, explainApi, meaningApi })
  const exploreApi = createExplore(data, { coreApi, globeApi, readerApi, explainApi }, late)
  const factsApi = createFacts(data, { coreApi, readerApi, exploreApi }, late)
  const reportingApi = createReporting({ coreApi, readerApi, exploreApi })
  const learnApi = createLearn(data, { coreApi, readerApi, exploreApi, factsApi }, late)
  const discoverApi = createDiscover(data, { coreApi, globeApi, readerApi, exploreApi }, late)
  const studyApi = createStudy(
    data,
    { coreApi, globeApi, readerApi, exploreApi, discoverApi },
    late,
  )
  const journeysApi = createJourneys(data, { coreApi, readerApi, exploreApi, factsApi }, late)
  const fieldbookApi = createFieldbook(data, { coreApi, readerApi, exploreApi, journeysApi }, late)
  const connectionsApi = createConnections(data, { coreApi, readerApi, exploreApi })
  const chainsApi = createChains({ coreApi, readerApi, exploreApi })
  const tradeApi = createTrade(data, { coreApi, readerApi, exploreApi, chainsApi }, late)
  const languageApi = createLanguage(data, { coreApi, readerApi, exploreApi }, late)
  const timeApi = createTime(
    data,
    { coreApi, readerApi, exploreApi, discoverApi, languageApi },
    late,
  )
  // The trusted preview omits this entire block at build time.
  let storiesApi: Partial<ReturnType<typeof createStories>> = {}
  let erasApi: Partial<ReturnType<typeof createEras>> = {}
  let playApi: Partial<ReturnType<typeof createPlay>> = {}
  let networkApi: Partial<ReturnType<typeof createNetwork>> = {}
  let classroomApi: Partial<ReturnType<typeof createClassroom>> = {}
  let detailApi: Partial<ReturnType<typeof createDetail>> = {}
  let navigationApi: Partial<ReturnType<typeof createNavigation>> = {}
  COMMUNITY: {
    storiesApi = createStories(
      data,
      { coreApi, globeApi, readerApi, exploreApi, discoverApi },
      late,
    )
    erasApi = createEras(data, { coreApi, readerApi, exploreApi, discoverApi }, late)
    playApi = createPlay(data, { coreApi, readerApi, exploreApi, discoverApi, studyApi }, late)
    networkApi = createNetwork(
      data,
      { coreApi, readerApi, exploreApi, chainsApi, tradeApi, languageApi },
      late,
    )
    classroomApi = createClassroom(
      data,
      { coreApi, globeApi, readerApi, exploreApi, discoverApi },
      late,
    )
    detailApi = createDetail(
      {
        coreApi,
        globeApi,
        readerApi,
        exploreApi,
        factsApi,
        learnApi,
        discoverApi,
        timeApi,
        storiesApi,
        classroomApi,
      },
      late,
    )
    navigationApi = createNavigation(
      data,
      {
        coreApi,
        readerApi,
        exploreApi,
        factsApi,
        learnApi,
        discoverApi,
        studyApi,
        languageApi,
        timeApi,
        storiesApi,
        erasApi,
        playApi,
        classroomApi,
        detailApi,
      },
      late,
    )
  }
  const atlasApi = createAtlas(data, {
    coreApi,
    globeApi,
    readerApi,
    exploreApi,
    factsApi,
    reportingApi,
    learnApi,
    discoverApi,
    studyApi,
    journeysApi,
    fieldbookApi,
    connectionsApi,
    tradeApi,
    timeApi,
    storiesApi,
    erasApi,
    playApi,
    networkApi,
    classroomApi,
    detailApi,
    navigationApi,
  })
  atlasApi.start()
}
