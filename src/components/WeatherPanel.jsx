import { useEffect, useState } from 'react'
import { coordsForPlace } from '../data/locations'

const weatherCodes = {
  0: 'Clear sky',
  1: 'Mostly clear',
  2: 'Partly cloudy',
  3: 'Cloudy',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  80: 'Rain showers',
  95: 'Thunderstorm',
}

export function WeatherPanel({ county = 'Taita-Taveta' }) {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [locationQuery, setLocationQuery] = useState(county)
  const [activeLocation, setActiveLocation] = useState(county)

  useEffect(() => {
    let mounted = true

    async function loadWeather() {
      setLoading(true)

      try {
        const { lat, lon, town } = await coordsForPlace(activeLocation)
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Africa%2FNairobi`
        const response = await fetch(url)
        const data = await response.json()

        if (!mounted) {
          return
        }

        const current = data.current || {}
        setWeather({
          town,
          county: activeLocation,
          temperature: current.temperature_2m,
          humidity: current.relative_humidity_2m,
          wind: current.wind_speed_10m,
          code: current.weather_code,
          time: current.time,
        })
      } catch {
        if (mounted) {
          setWeather(null)
        }
      }

      if (mounted) {
        setLoading(false)
      }
    }

    loadWeather()
    return () => {
      mounted = false
    }
  }, [activeLocation])

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = locationQuery.trim()

    if (trimmed) {
      setActiveLocation(trimmed)
    }
  }

  return (
    <section className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">Kenya Weather Watch</p>
      <div className="mt-1 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <h3 className="font-poppins text-xl font-semibold text-soil-900">
          {activeLocation === 'Taita-Taveta' ? 'Taveta Live Weather' : `${activeLocation} Live Weather`}
        </h3>
        <form onSubmit={handleSubmit} className="flex gap-2 md:min-w-80">
          <input
            value={locationQuery}
            onChange={(event) => setLocationQuery(event.target.value)}
            placeholder="Search town or county, e.g. Malindi"
            className="min-w-0 flex-1 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm text-soil-900 outline-none focus:border-sky-400"
          />
          <button type="submit" className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white">
            Check
          </button>
        </form>
      </div>

      <div className="mt-2 flex flex-wrap gap-2 text-xs text-soil-700">
        {['Mombasa', 'Malindi', 'Nairobi', 'Kisumu', 'Eldoret'].map((place) => (
          <button
            key={place}
            type="button"
            onClick={() => {
              setLocationQuery(place)
              setActiveLocation(place)
            }}
            className="rounded-full border border-sky-200 bg-white px-3 py-1 font-medium hover:bg-sky-100"
          >
            {place}
          </button>
        ))}
      </div>

      {loading ? <p className="mt-2 text-sm text-soil-700">Loading weather...</p> : null}

      {!loading && weather ? (
        <div className="mt-2 grid gap-2 text-sm text-soil-800 md:grid-cols-2">
          <p>
            <span className="font-semibold">Area:</span> {weather.town}
          </p>
          <p>
            <span className="font-semibold">Condition:</span> {weatherCodes[weather.code] || 'Unspecified'}
          </p>
          <p>
            <span className="font-semibold">Temperature:</span> {weather.temperature} degC
          </p>
          <p>
            <span className="font-semibold">Humidity:</span> {weather.humidity}%
          </p>
          <p>
            <span className="font-semibold">Wind:</span> {weather.wind} km/h
          </p>
          <p>
            <span className="font-semibold">Updated:</span> {weather.time?.replace('T', ' ') || 'now'}
          </p>
        </div>
      ) : null}

      {!loading && !weather ? <p className="mt-2 text-sm text-soil-700">Weather service is unavailable.</p> : null}
    </section>
  )
}
