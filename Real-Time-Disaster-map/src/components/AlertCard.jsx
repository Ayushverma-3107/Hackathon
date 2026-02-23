function AlertCard({ stats, lastUpdated, loading }) {
  return (
    <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-[1000]">
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/50 rounded-xl p-4 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <span className="font-semibold text-slate-200">Live Summary</span>
          {loading && <span className="animate-pulse text-cyan-400 text-xs">Updating...</span>}
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-slate-800/60 rounded-lg p-2">
            <div className="text-cyan-400 font-bold">{stats.usgs}</div>
            <div className="text-xs text-slate-400">Earthquakes</div>
          </div>
          <div className="bg-slate-800/60 rounded-lg p-2">
            <div className="text-amber-400 font-bold">{stats.eonet}</div>
            <div className="text-xs text-slate-400">EONET</div>
          </div>
          <div className="bg-slate-800/60 rounded-lg p-2">
            <div className="text-emerald-400 font-bold">{stats.reports}</div>
            <div className="text-xs text-slate-400">Reports</div>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-700/50 text-xs text-slate-500">
          Updated {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : "—"}
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full bg-blue-500" title="Flood" />
          <span className="w-2 h-2 rounded-full bg-red-500" title="Fire" />
          <span className="w-2 h-2 rounded-full bg-orange-500" title="Earthquake" />
          <span className="w-2 h-2 rounded-full bg-purple-500" title="Cyclone" />
          <span className="text-slate-500">Type legend</span>
        </div>
      </div>
    </div>
  )
}

export default AlertCard
