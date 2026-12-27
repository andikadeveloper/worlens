import world from '@cublya/world-atlas/countries-50m.json'
import { feature } from 'topojson-client'

export const topology = world as unknown as Parameters<typeof feature>[0]
const collection = feature(topology, topology.objects.countries)
if (!('features' in collection)) throw new Error('Atlas must be a feature collection')
export type Country = (typeof collection.features)[number] & {
  properties: { name: string; isoA3?: string }
}
export const features = collection.features as Country[]
