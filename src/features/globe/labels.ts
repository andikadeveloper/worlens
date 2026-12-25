import { geoContains } from 'd3-geo'
import { countryLabelPoint } from './anchors.js'
import { features } from './geometry'
export const anchors = new Map(features.map((f) => [f.properties.name, countryLabelPoint(f)]))
export const pick = (point: [number, number]) =>
  features.find((f) => geoContains(f, point))?.properties.name
