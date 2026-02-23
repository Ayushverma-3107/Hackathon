function EventDrawer({ open, onClose, events, onFlyTo, searchQuery, filters, onFilterChange, categories, onToggleCategory, loading, expandedId, onExpand }) {
  const { earthquakes, eonet, reports } = filters
  const q = (searchQuery || "").toLowerCase().trim()
  const matchesSearch = (text) => !q || (text || "").toLowerCase().includes(q)
  const filteredEvents = events.filter((e) => matchesSearch(e.title) || matchesSearch(e.place) || matchesSearch(e.category) || matchesSearch(e.description))

  return (
    <>
      <div className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[2000] transition-opacity ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`} onClick={onClose} />
      <aside className={`fixed top-0 right-0 h-full w-full max-w-sm bg-slate-900/98 backdrop-blur-xl border-l border-slate-700/50 z-[2001] shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="p-4 h-full flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-cyan-400">Events & Filters</h2>
            <button className="p-2 rounded-lg hover:bg-slate-800" onClick={onClose}>✕</button>
          </div>
          <div className="space-y-2 mb-4">
            <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="checkbox" checked={earthquakes} onChange={(e) => onFilterChange("earthquakes", e.target.checked)} className="rounded accent-cyan-500" /> Earthquakes</label>
            <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="checkbox" checked={eonet} onChange={(e) => onFilterChange("eonet", e.target.checked)} className="rounded accent-amber-500" /> NASA EONET</label>
            <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="checkbox" checked={reports} onChange={(e) => onFilterChange("reports", e.target.checked)} className="rounded accent-emerald-500" /> Reports</label>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {["earthquake", "fire", "flood", "storm", "volcano", "other"].map((c) => (
              <button key={c} onClick={() => onToggleCategory(c)} className={`px-2.5 py-1 rounded-lg text-xs ${categories.has(c) ? "bg-cyan-500/90 text-slate-900" : "bg-slate-800/80"}`}>{c}</button>
            ))}
          </div>
          <div className="text-sm font-semibold text-slate-400 mb-2">Events ({filteredEvents.length})</div>
          <div className="flex-1 overflow-y-auto custom-scroll space-y-2">
            {loading ? (
              [...Array(5)].map((_, i) => <div key={i} className="h-16 bg-slate-800/50 rounded-xl animate-pulse" />)
            ) : (
              filteredEvents.slice(0, 30).map((ev) => (
                <div key={ev.id} className="bg-slate-800/60 rounded-xl p-3 hover:ring-1 hover:ring-cyan-500/50 transition">
                  <div className="flex justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm truncate">{ev.title || ev.place || "Event"}</div>
                      <div className="text-xs text-slate-400">{ev.category}</div>
                    </div>
                    <button className="shrink-0 px-2 py-1 rounded-lg bg-cyan-500/80 text-slate-900 text-xs font-medium hover:bg-cyan-400" onClick={() => onFlyTo(ev.lat, ev.lon)}>View</button>
                  </div>
                  {(ev.severity || ev.mag) && <div className="text-xs mt-1 opacity-80">Severity {ev.severity ?? ev.mag ?? "—"}</div>}
                  {expandedId === ev.id && (ev.description || ev.time) && (
                    <div className="text-xs mt-2 text-slate-400">
                      {ev.description}
                      {ev.time && <div className="mt-1">{new Date(ev.time).toLocaleString()}</div>}
                    </div>
                  )}
                  {(ev.description || ev.time) && (
                    <button className="text-xs text-cyan-400 mt-1" onClick={() => onExpand(expandedId === ev.id ? null : ev.id)}>{expandedId === ev.id ? "Hide" : "Details"}</button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </>
  )
}

export default EventDrawer
