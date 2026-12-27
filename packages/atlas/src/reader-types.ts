// Only the oil series is optional. A reported zero still has observations.
export type Series = readonly number[]
export interface OilData {
  readonly world: Series
}
export interface OilPlace {
  readonly id: string
  readonly n: string
  readonly note?: string
  readonly v: Series
}
export type Place = OilPlace | (Omit<OilPlace, 'v'> & { readonly v?: undefined })

// The legacy core owns selection and updates it between renders. Consumers
// read the getters when invoked, not while registering their callbacks.
export interface OilCore {
  readonly year: number
  readonly mode: string
  readonly producers: readonly OilPlace[]
  readonly places: readonly Place[]
  readonly rank: ReadonlyMap<string, number>
  readonly byID: ReadonlyMap<string, Place>
  name(p: Place): string
  esc(s: string | undefined): string
  value(p: OilPlace): number
  value(p: Place): number | undefined
  share(p: OilPlace, year?: number): number
  amount(n: number): string
  percent(n: number, digits?: number): string
}

export interface OilReader {
  pretty(p: Place): string
  mark(p: OilPlace): string
  delta(series: Series): number | null
  deltaText(change: number | null): string
  dialogMode: string
}

export type Sheet = [title: string, render: (p: OilPlace) => string]
export type Sheets = Partial<Record<string, Sheet>>
export interface OilSheets {
  readonly earth: OilPlace
  readonly sheets: Sheets
  now(): number
  proof(p: OilPlace, formula: string, ids?: number[]): string
  fmt(n: number, digits?: number): string
}
