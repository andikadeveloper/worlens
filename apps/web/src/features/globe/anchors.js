import { geoArea, geoCentroid, geoContains } from 'd3-geo'

export function countryLabelPoint(country) {
  const inside = ([lng, lat]) =>
    Number.isFinite(lng) && Number.isFinite(lat) && geoContains(country, [lng, lat])
  const center = geoCentroid(country)
  if (inside(center)) return { lng: center[0], lat: center[1] }
  const polygons =
    country.geometry.type === 'Polygon'
      ? [country.geometry.coordinates]
      : country.geometry.coordinates
  for (const rings of [...polygons].sort(
    (a, b) =>
      geoArea({ type: 'Polygon', coordinates: b }) - geoArea({ type: 'Polygon', coordinates: a }),
  )) {
    const polygon = { type: 'Polygon', coordinates: rings }
    const point = geoCentroid(polygon)
    if (inside(point)) return { lng: point[0], lat: point[1] }
    const outer = rings[0]
    const minLng = Math.min(...outer.map((p) => p[0])),
      maxLng = Math.max(...outer.map((p) => p[0]))
    const minLat = Math.min(...outer.map((p) => p[1])),
      maxLat = Math.max(...outer.map((p) => p[1]))
    for (const fraction of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9]) {
      for (const fy of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9]) {
        const sample = [minLng + (maxLng - minLng) * fraction, minLat + (maxLat - minLat) * fy]
        if (inside(sample)) return { lng: sample[0], lat: sample[1] }
      }
    }
  }
  // A boundary point is only a last resort for a tiny or unusually shaped atlas feature.
  const first = polygons[0]?.[0]?.[0] || [NaN, NaN]
  return { lng: first[0], lat: first[1] }
}
