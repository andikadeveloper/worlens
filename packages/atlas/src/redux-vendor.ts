// The standalone builder loads these from its pinned, inline library script.
// Node and the event demo resolve the same imports directly from the package.
type Vendor = typeof import('@reduxjs/toolkit') & typeof import('@reduxjs/toolkit/query')
function vendor<K extends keyof Vendor>(key: K) {
  return (window as Window & typeof globalThis & { WorlensRedux: Vendor }).WorlensRedux[key]
}
export const createAction = /* @__PURE__ */ vendor('createAction')
export const createSlice = /* @__PURE__ */ vendor('createSlice')
export const configureStore = /* @__PURE__ */ vendor('configureStore')
export const createApi = /* @__PURE__ */ vendor('createApi')
export const fakeBaseQuery = /* @__PURE__ */ vendor('fakeBaseQuery')
