function MapControls({ onLocate, onRefresh, onShare, onFullscreen, onResetView, onMapStyle, isFullscreen, mapStyle }) {
  const btnClass = "w-10 h-10 rounded-xl bg-slate-900/90 backdrop-blur border border-slate-600/50 flex items-center justify-center text-lg hover:bg-slate-800 hover:border-cyan-500/50 transition-all shadow-lg"
  return (
    <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2">
      <button className={btnClass} onClick={onLocate} title="My location (L)">📍</button>
      <button className={btnClass} onClick={onRefresh} title="Refresh (R)">↻</button>
      <button className={btnClass} onClick={onShare} title="Share">⎘</button>
      <button className={btnClass} onClick={onMapStyle} title="Map style">
        {mapStyle === "colorful" ? "🗺️" : "🌙"}
      </button>
      <button className={btnClass} onClick={onFullscreen} title={isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}>
        {isFullscreen ? "⤢" : "⛶"}
      </button>
      <button className={btnClass} onClick={onResetView} title="Reset to world view">🌐</button>
    </div>
  )
}

export default MapControls
