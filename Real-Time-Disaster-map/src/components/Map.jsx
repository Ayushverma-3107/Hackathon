import { useEffect, useMemo, useState, useRef, useCallback } from "react"
import L from "leaflet"
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap } from "react-leaflet"
import { fetchUSGSEarthquakes, fetchNASAEONET } from "../services/disasterApi.js"
import { MOCK_EARTHQUAKES, MOCK_EONET } from "../data/mockData.js"
import { DISASTER_COLORS } from "../utils/constants.js"
import "leaflet/dist/leaflet.css"

function getTypeColor(category) {
  const c = (category || "").toLowerCase()
  return DISASTER_COLORS[c]?.bg || DISASTER_COLORS.other.bg
}

function getSevClass(magOrSev) {
  const v = Number(magOrSev) || 0
  if (v >= 6 || v >= 4) return "sev-critical"
  if (v >= 5 || v >= 3) return "sev-high"
  if (v >= 4 || v >= 2) return "sev-moderate"
  return "sev-low"
}

function categoryMatches(eventCat, filterCats) {
  if (!filterCats?.size) return true
  const ec = (eventCat || "").toLowerCase()
  for (const fc of filterCats) {
    if (ec.includes(fc) || fc.includes(ec)) return true
    if ((fc === "fire" && ec.includes("wildfire")) || (fc === "storm" && (ec.includes("cyclone") || ec.includes("hurricane")))) return true
  }
  return false
}

const MAP_STYLES = {
  colorful: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
  dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
}

function Map({ filters, centerAt, zoomTo, onDataUpdate, timeWindowMinutes, onViewChange, refreshTrigger, onLoadingChange, mapStyle = "colorful" }) {
  const [usgsData, setUsgsData] = useState(null)
  const [eonetEvents, setEonetEvents] = useState([])
  const [reportsCloud, setReportsCloud] = useState([])
  const [reportsLocal, setReportsLocal] = useState([])
  const [lastUpdated, setLastUpdated] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [usgsJson, eonetJson] = await Promise.all([
        fetchUSGSEarthquakes(timeWindowMinutes),
        fetchNASAEONET(),
      ])
      const usgsFeatures = usgsJson?.features || []
      setUsgsData(usgsFeatures.length > 0 ? usgsJson : MOCK_EARTHQUAKES)
      const events = (eonetJson?.events || []).flatMap((e) => {
        const latest = e.geometry?.[e.geometry.length - 1]
        if (!latest?.coordinates?.length) return []
        const [lon, lat] = latest.coordinates
        const t = latest.date ? new Date(latest.date).getTime() : null
        return [{ id: e.id, title: e.title, category: e.categories?.[0]?.title || "Event", lat, lon, t }]
      })
      setEonetEvents(events.length > 0 ? events : MOCK_EONET)
      setLastUpdated(Date.now())
    } catch {
      setUsgsData(MOCK_EARTHQUAKES)
      setEonetEvents(MOCK_EONET)
      setLastUpdated(Date.now())
    } finally {
      setLoading(false)
    }
  }, [timeWindowMinutes])

  useEffect(() => {
    if (typeof onLoadingChange === "function") onLoadingChange(loading)
  }, [loading, onLoadingChange])

  useEffect(() => {
    loadData()
    const id = setInterval(loadData, 120000)
    return () => clearInterval(id)
  }, [loadData])

  useEffect(() => {
    if (refreshTrigger) loadData()
  }, [refreshTrigger, loadData])

  useEffect(() => {
    import("../lib/firebase.js").then(async ({ getDb, isFirebaseEnabled }) => {
      if (!isFirebaseEnabled()) return
      const db = getDb()
      if (!db) return
      const { onSnapshot, collection } = await import("firebase/firestore")
      return onSnapshot(collection(db, "reports"), (snap) => {
        const arr = []
        snap.forEach((d) => {
          const v = d.data()
          if (typeof v.lat !== "number" || typeof v.lon !== "number") return
          let t = null
          if (v.createdAt?.toMillis) t = v.createdAt.toMillis()
          else if (v.createdAt?.seconds) t = v.createdAt.seconds * 1000
          arr.push({ id: d.id, ...v, t })
        })
        setReportsCloud(arr)
      })
    })
  }, [])

  useEffect(() => {
    import("../lib/localReports.js").then(({ getLocalReports, subscribeLocalReports }) => {
      setReportsLocal(getLocalReports())
      return subscribeLocalReports(setReportsLocal)
    })
  }, [])

  const allReports = useMemo(() => [...reportsCloud, ...reportsLocal.map((r) => ({ ...r, t: r.createdAt ? new Date(r.createdAt).getTime() : null }))], [reportsCloud, reportsLocal])

  const filteredEonet = useMemo(() => {
    const cutoff = Date.now() - timeWindowMinutes * 60_000
    return eonetEvents.filter((e) => {
      if (!categoryMatches(e.category, filters?.categories)) return false
      if (e.t) return e.t >= cutoff
      return true
    })
  }, [eonetEvents, filters, timeWindowMinutes])

  const filteredReports = useMemo(() => {
    const cutoff = Date.now() - timeWindowMinutes * 60_000
    return allReports.filter((r) => {
      if (!categoryMatches(r.category, filters?.categories)) return false
      if (r.t) return r.t >= cutoff
      return true
    })
  }, [allReports, filters, timeWindowMinutes])

  useEffect(() => {
    if (typeof onDataUpdate === "function") {
      onDataUpdate({
        usgs: usgsData?.features || [],
        eonet: filteredEonet,
        reports: filteredReports,
        events: [
          ...filteredReports.map((r) => ({ id: r.id, title: r.title, place: r.title, category: r.category, lat: r.lat, lon: r.lon, severity: r.severity, description: r.description, time: r.t })),
          ...(usgsData?.features || []).map((f, i) => {
            const p = f.properties || {}
            const coords = f.geometry?.coordinates
            return { id: `usgs-${i}`, title: p.place, place: p.place, category: "Earthquake", lat: coords?.[1], lon: coords?.[0], mag: p.mag, time: p.time }
          }),
          ...filteredEonet.map((e) => ({ id: e.id, title: e.title, place: e.title, category: e.category, lat: e.lat, lon: e.lon, time: e.t })),
        ],
      })
    }
  }, [usgsData, filteredEonet, filteredReports, onDataUpdate])

  function CenterEffect() {
    const map = useMap()
    const last = useRef(null)
    useEffect(() => {
      if (Array.isArray(centerAt) && centerAt.length === 2) {
        const z = typeof zoomTo === "number" ? zoomTo : 12
        if (!last.current || last.current[0] !== centerAt[0] || last.current[1] !== centerAt[1]) {
          map.flyTo(centerAt, z)
          last.current = centerAt
        }
      }
    }, [centerAt, zoomTo])
    return null
  }

  function MapStateReporter() {
    const map = useMap()
    const cbRef = useRef(onViewChange)
    useEffect(() => { cbRef.current = onViewChange }, [onViewChange])
    useEffect(() => {
      const handler = () => {
        const c = map.getCenter()
        cbRef.current?.({ center: [c.lat, c.lng], zoom: map.getZoom() })
      }
      handler()
      map.on("moveend", handler)
      return () => map.off("moveend", handler)
    }, [map])
    return null
  }

  const usgsLayer = useMemo(() => {
    if (!usgsData || filters?.earthquakes === false) return null
    const pointToLayer = (feature, latlng) => {
      const mag = feature?.properties?.mag || 0
      const color = getTypeColor("earthquake")
      const icon = L.divIcon({
        className: "",
        html: `<div class="marker-pulse" style="background:${color};box-shadow:0 0 12px ${color}80"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      })
      return L.marker(latlng, { icon })
    }
    const onEachFeature = (feature, layer) => {
      const p = feature.properties || {}
      layer.bindPopup(`<strong>${p.place || "Earthquake"}</strong><br/>Mag: ${p.mag ?? "N/A"}<br/>${p.time ? new Date(p.time).toLocaleString() : ""}`)
      layer.on({ mouseover: () => layer.openPopup(), mouseout: () => layer.closePopup() })
    }
    return { data: usgsData, pointToLayer, onEachFeature }
  }, [usgsData, filters?.earthquakes])

  return (
    <div className="absolute inset-0 w-full h-full" style={{ minHeight: "300px" }}>
      <MapContainer center={[20, 0]} zoom={2} style={{ width: "100%", height: "100%" }} scrollWheelZoom attributionControl={false} className="h-full w-full">
        <CenterEffect />
        <MapStateReporter />
        <TileLayer url={MAP_STYLES[mapStyle] || MAP_STYLES.colorful} />
        {usgsLayer && (
          <GeoJSON
            data={usgsLayer.data}
            pointToLayer={usgsLayer.pointToLayer}
            onEachFeature={usgsLayer.onEachFeature}
          />
        )}
        {filters?.eonet !== false && filteredEonet.map((ev) => {
          const color = getTypeColor(ev.category)
          const icon = L.divIcon({
            className: "",
            html: `<div class="marker-pulse" style="background:${color};box-shadow:0 0 12px ${color}80"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          })
          return (
            <Marker key={ev.id} position={[ev.lat, ev.lon]} icon={icon} eventHandlers={{ mouseover: (e) => e.target.openPopup(), mouseout: (e) => e.target.closePopup() }}>
              <Popup>
                <div className="text-sm">
                  <div className="font-semibold">{ev.title}</div>
                  <div className="text-slate-500">{ev.category}</div>
                </div>
              </Popup>
            </Marker>
          )
        })}
        {filters?.reports !== false && filteredReports.map((rp) => {
          const sevClass = getSevClass(rp.severity)
          const icon = L.divIcon({
            className: "",
            html: `<div class="marker-pulse ${sevClass}"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          })
          return (
            <Marker key={rp.id} position={[rp.lat, rp.lon]} icon={icon} eventHandlers={{ mouseover: (e) => e.target.openPopup(), mouseout: (e) => e.target.closePopup() }}>
              <Popup>
                <div className="text-sm">
                  <div className="font-semibold">{rp.title}</div>
                  <div>{rp.category} · Severity {rp.severity ?? "—"}</div>
                  {rp.image && <img src={rp.image} alt="" className="mt-2 rounded max-w-40 max-h-24 object-cover" />}
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
      {loading && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-slate-900/90 backdrop-blur rounded-lg text-sm flex items-center gap-2 z-[1000]">
          <span className="animate-spin w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full" />
          Loading...
        </div>
      )}
    </div>
  )
}

export default Map
