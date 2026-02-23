function DashboardStats({ stats, lastUpdated, loading, onToggle, isOpen }) {
  const total = (stats.usgs || 0) + (stats.eonet || 0) + (stats.reports || 0)
  const maxVal = Math.max(stats.usgs || 0, stats.eonet || 0, stats.reports || 0, 1)
  const items = [
    { label: "Earthquakes", value: stats.usgs, color: "orange", icon: "🌋", bg: "bg-orange-500", light: "bg-orange-500/30" },
    { label: "EONET Events", value: stats.eonet, color: "amber", icon: "🔥", bg: "bg-amber-500", light: "bg-amber-500/30" },
    { label: "Crowd Reports", value: stats.reports, color: "emerald", icon: "📋", bg: "bg-emerald-500", light: "bg-emerald-500/30" },
  ]

  return (
    <div className="absolute top-20 left-4 z-[1000] w-72">
      <div className="rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-600/50 shadow-2xl overflow-hidden">
        <button onClick={onToggle} className="w-full flex items-center justify-between p-4 hover:bg-slate-800/50 transition">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📊</span>
            <span className="font-bold text-white">Dashboard</span>
          </div>
          <span className={`text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}>▼</span>
        </button>
        {isOpen && (
          <div className="p-4 pt-0 space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 border border-cyan-500/30">
              <span className="text-slate-300 font-medium">Total Events</span>
              <span className="text-3xl font-bold text-cyan-400">{total}</span>
            </div>
            {items.map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">{item.icon} {item.label}</span>
                  <span className="font-bold text-white">{item.value}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-700/50 overflow-hidden">
                  <div className={`h-full rounded-full ${item.light} transition-all duration-500`} style={{ width: `${Math.min(100, (item.value / maxVal) * 100)}%` }} />
                </div>
              </div>
            ))}
            <div className="pt-3 border-t border-slate-700/50 flex items-center justify-between text-xs text-slate-500">
              <span>Last updated</span>
              <span>{lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : "—"}</span>
            </div>
            {loading && <div className="flex items-center gap-2 text-xs text-cyan-400"><span className="animate-spin">↻</span> Updating...</div>}
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardStats
