import world from '@cublya/world-atlas/countries-50m.json' with { type: 'json' }
export const places = world.objects.countries.geometries.map(({ properties: p }) => ({
  name: p.name,
  code: p.isoA3 || p.adm0A3,
}))
export const names = new Map(places.map((p) => [p.code, p.name]))
export const codes = new Map(places.map((p) => [p.name, p.code]))
