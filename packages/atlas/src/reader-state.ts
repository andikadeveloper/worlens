import { configureStore, createSlice, createAction, type PayloadAction } from '@reduxjs/toolkit'
import { fresh, type Progress } from '../../domain/src/progression.ts'
import type { Profile } from './feed-profile.ts'

export const navigation = /* @__PURE__ */ createSlice({
  name: 'navigation',
  initialState: { collapsed: false, section: '' },
  reducers: {
    toggle(state) {
      state.collapsed = !state.collapsed
    },
    visit(state, { payload }: PayloadAction<string>) {
      state.section = payload
    },
  },
})
export const globe = /* @__PURE__ */ createSlice({
  name: 'globe',
  initialState: { lastMap: '' },
  reducers: {
    park(state, { payload }: PayloadAction<string>) {
      state.lastMap = payload
    },
  },
})
function initialStories() {
  return { selections: {} as Record<string, number>, revealed: {} as Record<string, boolean> }
}
export const stories = /* @__PURE__ */ createSlice({
  name: 'stories',
  initialState: /* @__PURE__ */ initialStories(),
  reducers: {
    select(state, { payload: { id, index } }: PayloadAction<{ id: string; index: number }>) {
      state.selections[id] = index
    },
    reveal(state, { payload }: PayloadAction<string>) {
      state.revealed[payload] = true
    },
    clear: initialStories,
  },
})

export const loadProfile = /* @__PURE__ */ createAction<Profile>('reader/loadProfile')
type Library = Pick<Profile, 'saved' | 'following' | 'hidden'>
const empty: Library = { saved: [], following: [], hidden: [] }
export const library = /* @__PURE__ */ createSlice({
  name: 'library',
  initialState: empty,
  reducers: {
    saved(state, { payload }: PayloadAction<string[]>) {
      state.saved = [...payload]
    },
    following(state, { payload }: PayloadAction<string[]>) {
      state.following = [...payload]
    },
    hidden(state, { payload }: PayloadAction<string[]>) {
      state.hidden = [...payload]
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadProfile, (_, { payload: p }) => ({
      saved: [...p.saved],
      following: [...p.following],
      hidden: [...p.hidden],
    }))
  },
})
const defaults: Omit<Profile, keyof Library> & { language: string } = {
  topics: [],
  countries: [],
  regions: [],
  formats: [],
  level: '',
  language: 'en',
}
export const preferences = /* @__PURE__ */ createSlice({
  name: 'preferences',
  initialState: defaults,
  reducers: {
    language(state, { payload }: PayloadAction<string>) {
      state.language = payload
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadProfile, (state, { payload: p }) => {
      for (const key of ['topics', 'countries', 'regions', 'formats'] as const)
        state[key] = [...p[key]]
      state.level = p.level
    })
  },
})
export const learning = /* @__PURE__ */ createSlice({
  name: 'learning',
  initialState: fresh,
  reducers: { replace: (_state, { payload }: PayloadAction<Progress>) => payload },
})
export function createReaderStore() {
  return configureStore({
    devTools: false,
    reducer: {
      navigation: navigation.reducer,
      globe: globe.reducer,
      learning: learning.reducer,
      stories: stories.reducer,
      library: library.reducer,
      preferences: preferences.reducer,
    },
  })
}

// Existing local copies contain exactly eight fields. Keep transport, session
// language and navigation independent even when a sheet stays mounted.
export function readerProfile(store: ReturnType<typeof createReaderStore>): Profile {
  return {
    get topics() {
      return store.getState().preferences.topics
    },
    get countries() {
      return store.getState().preferences.countries
    },
    get regions() {
      return store.getState().preferences.regions
    },
    get formats() {
      return store.getState().preferences.formats
    },
    get level() {
      return store.getState().preferences.level
    },
    get following() {
      return store.getState().library.following
    },
    set following(value) {
      store.dispatch(library.actions.following(value))
    },
    get saved() {
      return store.getState().library.saved
    },
    set saved(value) {
      store.dispatch(library.actions.saved(value))
    },
    get hidden() {
      return store.getState().library.hidden
    },
    set hidden(value) {
      store.dispatch(library.actions.hidden(value))
    },
  }
}
