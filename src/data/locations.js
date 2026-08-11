export const countyCoordinates = {
  'Taita-Taveta': { lat: -3.3988, lon: 38.3691, town: 'Taveta' },
  Nairobi: { lat: -1.2864, lon: 36.8172, town: 'Nairobi' },
  Mombasa: { lat: -4.0435, lon: 39.6682, town: 'Mombasa' },
  Nakuru: { lat: -0.3031, lon: 36.08, town: 'Nakuru' },
  Kisumu: { lat: -0.1022, lon: 34.7617, town: 'Kisumu' },
  Kiambu: { lat: -1.1714, lon: 36.8356, town: 'Kiambu' },
  Meru: { lat: 0.047, lon: 37.6498, town: 'Meru' },
  Machakos: { lat: -1.5167, lon: 37.2667, town: 'Machakos' },
}

export function coordsForCounty(county) {
  return countyCoordinates[county] || { lat: -0.0236, lon: 37.9062, town: county || 'Kenya' }
}

export async function coordsForPlace(place) {
  const normalizedPlace = place?.trim()

  if (!normalizedPlace) {
    return { lat: -0.0236, lon: 37.9062, town: 'Kenya' }
  }

  if (countyCoordinates[normalizedPlace]) {
    return countyCoordinates[normalizedPlace]
  }

  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(normalizedPlace)}&count=1&language=en&format=json&country=KE`
  )
  const data = await response.json()
  const result = data?.results?.[0]

  if (result) {
    return {
      lat: result.latitude,
      lon: result.longitude,
      town: result.name,
    }
  }

  return { lat: -0.0236, lon: 37.9062, town: normalizedPlace }
}
