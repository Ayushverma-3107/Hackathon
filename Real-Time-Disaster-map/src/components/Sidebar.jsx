function Sidebar({ open, onClose, stats, filters, onFilterChange, categories, onToggleCategory, searchQuery, onSearchChange, events, onFlyTo, expandedId, onExpand, loading }) {
  const { earthquakes, eonet, reports } = filters
  const q = (searchQuery || "").toLowerCase().trim()
  const matchesSearch = (text) => !q || (text || "").toLowerCase().includes(q)
  const filteredEvents = events.filter((e) =>
    matchesSearch(e.title) || matchesSearch(e.place) || matchesSearch(e.category) || matchesSearch(e.description)
  )

  return (
    <aside className={`absolute md:relative z-40 h-full w-72 bg-slate-900/95 backdrop-blur-xl border-r border-slate-700/50 flex flex-col transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
      <div className="p-4 flex-1 overflow-y-auto custom-scroll">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-cyan-400">Filters</h2>
          <button className="btn btn-ghost md:hidden p-2" onClick={onClose}>✕</button>
        </div>
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="stat text-cyan-400 text-xs">USGS {stats.usgs}</div>
          <div className="stat text-amber-400 text-xs">EONET {stats.eonet}</div>
          <div className="stat text-emerald-400 text-xs">Reports {stats.reports}</div>
        </div>
        <div className="space-y-2 mb-4">
          <label className="flex items-center gap-2 cursor-pointer hover:text-white">
            <input type="checkbox" checked={earthquakes} onChange={(e) => onFilterChange("earthquakes", e.target.checked)} className="rounded accent-cyan-500" />
            <span className="text-sm">Earthquakes</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer hover:text-white">
            <input type="checkbox" checked={eonet} onChange={(e) => onFilterChange("eonet", e.target.checked)} className="rounded accent-amber-500" />
            <span className="text-sm">NASA EONET</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer hover:text-white">
            <input type="checkbox" checked={reports} onChange={(e) => onFilterChange("reports", e.target.checked)} className="rounded accent-emerald-500" />
            <span className="text-sm">Crowd Reports</span>
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {["earthquake", "fire", "flood", "storm", "volcano", "other"].map((c) => (
            <button key={c} onClick={() => onToggleCategory(c)} className={`chip text-xs ${categories.has(c) ? "chip-active" : ""}`}>
              {c}
            </button>
          ))}
        </div>
        <input type="search" placeholder="Search events..." value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-800/80 border border-slate-600/50 text-sm mb-3 focus:ring-2 focus:ring-cyan-500/50" />
        <div className="text-sm font-semibold text-slate-400 mb-2">Events</div>
        <div className="space-y-2">
          {loading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} className="card p-2.5 animate-pulse">
                <div className="h-4 bg-slate-700/50 rounded w-3/4 mb-2" />
                <div className="h-3 bg-slate-700/50 rounded w-1/2" />
              </div>
            ))
          ) : filteredEvents.slice(0, 25).map((ev) => (
            <div key={ev.id} className="card p-2.5">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm truncate">{ev.title || ev.place || "Event"}</div>
                  <div className="text-xs text-slate-400">{ev.category}</div>
                </div>
                <button className="btn btn-primary text-xs shrink-0" onClick={() => onFlyTo(ev.lat, ev.lon)}>View</button>
              </div>
              {(ev.severity || ev.mag) && <div className="text-xs mt-1 opacity-80">Severity {ev.severity ?? ev.mag ?? "—"}</div>}
              {expandedId === ev.id && ev.description && <div className="text-xs mt-2 text-slate-400">{ev.description}</div>}
              {expandedId === ev.id && ev.time && <div className="text-xs mt-1 text-slate-500">{new Date(ev.time).toLocaleString()}</div>}
              {(ev.description || ev.time) && (
                <button className="text-xs text-cyan-400 mt-1" onClick={() => onExpand(expandedId === ev.id ? null : ev.id)}>
                  {expandedId === ev.id ? "Hide" : "Details"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
