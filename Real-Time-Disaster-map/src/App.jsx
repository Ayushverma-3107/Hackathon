import { useMemo, useState, useCallback, useEffect } from "react"
import Map from "./components/Map.jsx"
import MapControls from "./components/MapControls.jsx"
import SearchHeader from "./components/SearchHeader.jsx"
import QuickFilters from "./components/QuickFilters.jsx"
import EventDrawer from "./components/EventDrawer.jsx"
import ReportForm from "./components/ReportForm.jsx"
import FloatingActionButton from "./components/FloatingActionButton.jsx"
import AlertNotification, { useAlerts } from "./components/AlertNotification.jsx"
import DashboardStats from "./components/DashboardStats.jsx"

function App() {

  /* ================= INIT FROM URL ================= */

  const init = (() => {
    try {
      const url = new URL(window.location.href)
      const q = url.searchParams

      const center =
        q.has("lat") && q.has("lon")
          ? [parseFloat(q.get("lat")), parseFloat(q.get("lon"))]
          : null

      const zoom = q.has("z") ? parseInt(q.get("z"), 10) || 2 : 2
      const eq = q.has("eq") ? q.get("eq") === "1" : true
      const eo = q.has("eo") ? q.get("eo") === "1" : true
      const rp = q.has("rp") ? q.get("rp") === "1" : true

      const cats = q.has("cats")
        ? new Set(q.get("cats").split(",").map(s => s.trim()).filter(Boolean))
        : new Set(["earthquake", "fire", "flood", "storm", "volcano", "other"])

      const win = q.has("win") ? parseInt(q.get("win"), 10) || 60 : 60

      return { center, zoom, eq, eo, rp, cats, win }
    } catch {
      return {
        center: null,
        zoom: 2,
        eq: true,
        eo: true,
        rp: true,
        cats: new Set(["earthquake", "fire", "flood", "storm", "volcano", "other"]),
        win: 60
      }
    }
  })()

  /* ================= STATES ================= */

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)

  const [filters, setFilters] = useState({
    earthquakes: init.eq,
    eonet: init.eo,
    reports: init.rp
  })

  const [categories, setCategories] = useState(init.cats)
  const [center, setCenter] = useState(init.center)
  const [zoom, setZoom] = useState(init.zoom)
  const [timeWindow, setTimeWindow] = useState(init.win)

  const [data, setData] = useState({ usgs: [], eonet: [], reports: [], events: [] })
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedId, setExpandedId] = useState(null)
  const [toast, setToast] = useState(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showHelp, setShowHelp] = useState(() => !localStorage.getItem("disaster-map-help-seen"))
  const [alerts, setAlerts] = useState([])
  const [dashboardOpen, setDashboardOpen] = useState(true)
  const [mapStyle, setMapStyle] = useState("colorful")
  const [focusLocation, setFocusLocation] = useState(null)

  /* ================= HELPERS ================= */

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }, [])

  const filterMemo = useMemo(() => ({ ...filters, categories }), [filters, categories])

  const toggleCategory = (c) => {
    const n = new Set(categories)
    n.has(c) ? n.delete(c) : n.add(c)
    setCategories(n)
  }

  const selectAllCategories = () =>
    setCategories(new Set(["earthquake", "fire", "flood", "storm", "volcano", "other"]))

  const clearAllCategories = () => setCategories(new Set())

  const onFilterChange = (key, value) =>
    setFilters((f) => ({ ...f, [key]: value }))

  /* ================= GEOLOCATION ================= */

  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      showToast("Geolocation not supported")
      return
    }

    showToast("Getting location...")

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter([pos.coords.latitude, pos.coords.longitude])
        setZoom(10)
        showToast("Location found!")
      },
      () => showToast("Location access denied")
    )
  }, [showToast])

  const flyTo = (lat, lon) => {
    setCenter([lat, lon])
    setZoom(12)
    setDrawerOpen(false)
  }

  const onViewChange = ({ zoom: z, center: c }) => {
    setZoom(z)
    if (Array.isArray(c) && c.length === 2) setCenter(c)
  }

  const resetView = () => {
    setCenter([20, 0])
    setZoom(2)
    showToast("Reset to world view")
  }

  /* ================= FULLSCREEN ================= */

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
      showToast("Fullscreen on")
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
      showToast("Fullscreen off")
    }
  }, [showToast])

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener("fullscreenchange", handler)
    return () => document.removeEventListener("fullscreenchange", handler)
  }, [])

  /* ================= KEYBOARD SHORTCUTS ================= */

  useEffect(() => {
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return

      if (e.key === "r" || e.key === "R") { setReportOpen(true); e.preventDefault() }
      if (e.key === "f" || e.key === "F") { toggleFullscreen(); e.preventDefault() }
      if (e.key === "l" || e.key === "L") { locate(); e.preventDefault() }
      if (e.key === "Escape") { setDrawerOpen(false); setReportOpen(false); setShowHelp(false) }
    }

    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [toggleFullscreen, locate])

  /* ================= SHARE ================= */

  const share = async () => {
    const url = new URL(window.location.href)

    url.searchParams.set("lat", String(center?.[0] ?? 20))
    url.searchParams.set("lon", String(center?.[1] ?? 0))
    url.searchParams.set("z", String(zoom))
    url.searchParams.set("eq", filters.earthquakes ? "1" : "0")
    url.searchParams.set("eo", filters.eonet ? "1" : "0")
    url.searchParams.set("rp", filters.reports ? "1" : "0")
    url.searchParams.set("win", String(timeWindow))
    url.searchParams.set("cats", Array.from(categories).join(","))

    window.history.replaceState({}, "", url.toString())

    try {
      await navigator.clipboard.writeText(url.toString())
      showToast("Link copied!")
    } catch {
      showToast("Could not copy")
    }
  }

  const refresh = () => {
    setRefreshTrigger((t) => t + 1)
    showToast("Refreshing...")
  }

  const onDataUpdate = useCallback((d) => {
    setData(d)
    setLastUpdated(Date.now())
  }, [])

  const stats = {
    usgs: data.usgs?.length ?? 0,
    eonet: data.eonet?.length ?? 0,
    reports: data.reports?.length ?? 0
  }

  const events = (data.events || []).map((e) => ({
    ...e,
    id: e.id || `ev-${e.lat}-${e.lon}`,
    title: e.title || e.place
  }))

  /* ================= ALERTS ================= */

  const handleAlert = useCallback((alert) => {
    setAlerts((a) => [...a.filter((x) => x.id !== alert.id), alert])

    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(alert.title, { body: alert.body })
    }
  }, [])

  useAlerts(events, handleAlert)

  const dismissAlert = (id) =>
    setAlerts((a) => a.filter((x) => x.id !== id))

  const viewAlertOnMap = (ev) => {
    if (ev?.lat != null && ev?.lon != null) {
      flyTo(ev.lat, ev.lon)
      setFocusLocation({
        lat: ev.lat,
        lon: ev.lon,
        title: ev.title || ev.place
      })
    }
  }

  const dismissHelp = () => {
    setShowHelp(false)
    localStorage.setItem("disaster-map-help-seen", "1")
  }

  /* ================= UI ================= */

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden">
      <main className="relative w-full h-full">

        <Map
          filters={filterMemo}
          centerAt={center}
          zoomTo={zoom}
          onDataUpdate={onDataUpdate}
          timeWindowMinutes={timeWindow}
          onViewChange={onViewChange}
          refreshTrigger={refreshTrigger}
          onLoadingChange={setLoading}
          mapStyle={mapStyle}
          focusLocation={focusLocation}
        />

        <SearchHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          timeWindow={timeWindow}
          onTimeWindowChange={setTimeWindow}
          onOpenFilters={() => setDrawerOpen((o) => !o)}
          eventCount={events.length}
        />

        <MapControls
          onLocate={locate}
          onRefresh={refresh}
          onShare={share}
          onFullscreen={toggleFullscreen}
          onResetView={resetView}
          onMapStyle={() => setMapStyle((s) => (s === "colorful" ? "dark" : "colorful"))}
          isFullscreen={isFullscreen}
          mapStyle={mapStyle}
        />

        <DashboardStats
          stats={stats}
          lastUpdated={lastUpdated}
          loading={loading}
          onToggle={() => setDashboardOpen((o) => !o)}
          isOpen={dashboardOpen}
        />

        <AlertNotification
          alerts={alerts}
          onDismiss={dismissAlert}
          onViewOnMap={viewAlertOnMap}
        />

        <div className="absolute bottom-4 left-4 right-4 z-[1000]">
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-600/50 rounded-2xl p-3 shadow-2xl">
            <QuickFilters
              categories={categories}
              onToggle={toggleCategory}
              onClearAll={clearAllCategories}
              onSelectAll={selectAllCategories}
            />
          </div>
        </div>

        <FloatingActionButton
          onClick={() => setReportOpen(true)}
          label="Report disaster (R)"
        />

      </main>

      <EventDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        events={events}
        onFlyTo={flyTo}
        searchQuery={searchQuery}
        filters={filters}
        onFilterChange={onFilterChange}
        categories={categories}
        onToggleCategory={toggleCategory}
        loading={loading}
        expandedId={expandedId}
        onExpand={setExpandedId}
      />

      {showHelp && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/60">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-sm border border-slate-600/50 shadow-2xl">
            <h3 className="text-lg font-bold text-cyan-400 mb-3">Quick tips</h3>
            <button className="mt-4 w-full py-2 rounded-xl bg-cyan-500 text-slate-900 font-medium" onClick={dismissHelp}>
              Got it
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-slate-800 border border-cyan-500 rounded-lg shadow-xl">
          {toast}
        </div>
      )}

      <ReportForm
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        onSuccess={() => showToast("Report submitted!")}
      />
    </div>
  )
}

export default App