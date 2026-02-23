import axios from "axios"
import { USGS_FEEDS } from "../utils/constants.js"

const CACHE_MS = 60000
let usgsCache = { url: null, data: null, ts: 0 }
let eonetCache = { data: null, ts: 0 }

export async function fetchUSGSEarthquakes(timeWindowMinutes = 60) {
  const url = USGS_FEEDS[timeWindowMinutes] || USGS_FEEDS[60]
  if (usgsCache.url === url && Date.now() - usgsCache.ts < CACHE_MS) return usgsCache.data
  try {
    const { data } = await axios.get(url, { timeout: 10000 })
    usgsCache = { url, data, ts: Date.now() }
    return data
  } catch (e) {
    console.warn("USGS fetch failed:", e.message)
    return null
  }
}

export async function fetchNASAEONET() {
  if (Date.now() - eonetCache.ts < CACHE_MS) return eonetCache.data
  try {
    const { data } = await axios.get("https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=100", { timeout: 10000 })
    eonetCache = { data, ts: Date.now() }
    return data
  } catch (e) {
    console.warn("EONET fetch failed:", e.message)
    return null
  }
}

export async function fetchGDACS() {
  try {
    const { data } = await axios.get("https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH", { timeout: 8000 })
    return Array.isArray(data?.features) ? data.features : []
  } catch (e) {
    console.warn("GDACS fetch failed:", e.message)
    return []
  }
}
