import { createCore, type Geography } from './core.ts'
import { createGlobe } from './globe.ts'
import { createReader } from './reader.ts'
import { createCalculator } from './calculator.ts'
import { createExplain } from './explain.ts'
import { createMeaning } from './meaning.ts'
import { createSummary } from './summary.ts'
import { createCompare } from './compare.ts'
import { createExplore } from './explore.ts'
import { createFacts, type ReadingCatalog } from './facts.ts'
import { createReporting } from './reporting.ts'
import { createLearn } from './learn.ts'
import { createDiscover } from './discover.ts'
import { createStudy, type StudyCatalog } from './study.ts'
import { createJourneys } from './journeys.ts'
import { createFieldbook } from './fieldbook.ts'
import { createConnections, type Archive } from './connections.ts'
import { createChains } from './chains.ts'
import { createTrade, type TradeProduct } from './trade.ts'
import { createLanguage } from './language.ts'
import { createTime } from './time.ts'
import { createStories, type StoryCatalog } from './stories.ts'
import { createEras, type EraData } from './eras.ts'
import { createPlay } from './play.ts'
import { createNetwork } from './network.ts'
import { createClassroom, type ClassroomCatalog } from './classroom.ts'
import { createDetail } from './detail.ts'
import { createNavigation } from './navigation.ts'
import { createStream } from './stream.ts'
import { createAtlas, hasMapOptions, hasListOptions } from './atlas.ts'
import type { ExploreProfile, Passage } from './explore-types.ts'
import type { AtlasSnapshot } from './atlas-types.ts'

declare global {
  interface ImportMeta {
    readonly community?: boolean
  }
}

// Snapshot fields used at the composition boundary. Dataset-specific formats are
// validated by their builders; this is not a parser for arbitrary user uploads.
type Topic = AtlasSnapshot['catalog'][string] & ReadingCatalog[string]
type Profile = AtlasSnapshot['profiles'][string] & ExploreProfile & { archive?: Archive }
type Snapshot = {
  readonly d3: AtlasSnapshot['d3']
  readonly topojson: typeof import('topojson-client')
  readonly topology: Geography
  readonly world: readonly number[]
  readonly profiles: Readonly<Record<string, Profile>>
  readonly catalog: Readonly<Record<string, Topic>> & StudyCatalog
  readonly routes: readonly Passage[]
  readonly sources: readonly (string | null)[]
  readonly tradeProducts: readonly TradeProduct[]
}

type Mode =
  | {
      sample: true
      reportingEnabled: false
      eraData: EraData
      readonly catalog: StoryCatalog & ClassroomCatalog
    }
  | {
      sample: false
      reportingEnabled: boolean
      eraData: Readonly<Record<string, unknown>> | undefined
    }

type Community = {
  streamApi: ReturnType<typeof createStream>
  storiesApi: ReturnType<typeof createStories>
  erasApi: ReturnType<typeof createEras>
  playApi: ReturnType<typeof createPlay>
  networkApi: ReturnType<typeof createNetwork>
  classroomApi: ReturnType<typeof createClassroom>
  detailApi: ReturnType<typeof createDetail>
  navigationApi: ReturnType<typeof createNavigation>
}

export function mount(data: Snapshot & Mode) {
  if (data.sample !== import.meta.community || (data.sample && data.reportingEnabled))
    throw Error('Unexpected reader mode')
  // Only delayed callbacks may use these references. The first render runs after
  // all feature factories have returned. Never retain a reader outside this call.
  let community: Community | undefined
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
    get factsApi(): ReturnType<typeof createFacts<Topic>> {
      return factsApi
    },
    get languageApi() {
      return languageApi
    },
    get timeApi() {
      return timeApi
    },
    get detailApi() {
      return community?.detailApi
    },
    get studyApi() {
      return studyApi
    },
    get fieldbookApi() {
      return fieldbookApi
    },
    get navigationApi() {
      return community?.navigationApi
    },
    get playApi() {
      return community?.playApi
    },
    get networkApi() {
      return community?.networkApi
    },
    get erasApi() {
      return community?.erasApi
    },
  }
  const coreApi = createCore<Topic, Passage>(data, late)
  const globeApi = createGlobe(data, { coreApi }, late)
  const readerApi = createReader(data, { coreApi })
  const calculatorApi = createCalculator({ coreApi, readerApi }, late)
  const explainApi = createExplain(data, { coreApi, readerApi, calculatorApi }, late)
  const meaningApi = createMeaning(data, { coreApi, readerApi, explainApi })
  createSummary(data, { coreApi, readerApi, explainApi })
  createCompare({ coreApi, readerApi, explainApi, meaningApi })
  const exploreApi = createExplore(data, { coreApi, globeApi, readerApi, explainApi }, late)
  const factsApi = createFacts<Topic>(data, { coreApi, readerApi, exploreApi }, late)
  const reportingApi = createReporting({ coreApi, readerApi, exploreApi })
  const learnApi = createLearn(data, { coreApi, readerApi, exploreApi, factsApi }, late)
  const discoverApi = createDiscover(data, { coreApi, globeApi, readerApi, exploreApi }, late)
  const studyApi = createStudy(
    data,
    { coreApi, globeApi, readerApi, exploreApi, discoverApi },
    late,
  )
  const journeysApi = createJourneys(data, { coreApi, readerApi, exploreApi, factsApi }, late)
  const fieldbookApi = createFieldbook<Topic>(
    data,
    { coreApi, readerApi, exploreApi, journeysApi },
    late,
  )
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
  COMMUNITY: if (data.sample) {
    // Inside this build label navigation is guaranteed by the first render.
    const communityLate = {
      get atlasApi() {
        return atlasApi
      },
      get navigationApi() {
        return navigationApi
      },
    }
    const storiesApi = createStories(
      data,
      { coreApi, globeApi, readerApi, exploreApi, discoverApi },
      communityLate,
    )
    const erasApi = createEras(data, { coreApi, readerApi, exploreApi, discoverApi }, communityLate)
    const playApi = createPlay(
      data,
      { coreApi, readerApi, exploreApi, discoverApi, studyApi },
      communityLate,
    )
    const networkApi = createNetwork(
      data,
      { coreApi, readerApi, exploreApi, chainsApi, tradeApi, languageApi },
      late,
    )
    const classroomApi = createClassroom(
      data,
      { coreApi, globeApi, readerApi, exploreApi, discoverApi },
      late,
    )
    const detailApi = createDetail(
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
      communityLate,
    )
    const navigationApi = createNavigation(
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
    const streamApi = createStream(coreApi, data.d3, navigationApi.atlasIcon)
    community = {
      storiesApi,
      erasApi,
      playApi,
      networkApi,
      classroomApi,
      detailApi,
      navigationApi,
      streamApi,
    }
  }
  if (!hasMapOptions(coreApi) || !hasListOptions(readerApi)) throw Error('Invalid reader options')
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
    community,
  })
  atlasApi.start()
}
