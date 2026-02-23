function Navbar({ onMenuClick, onRefresh, onLocate, onShare, onReport, timeWindow, onTimeWindowChange, sidebarOpen }) {
  return (
    <nav className="h-14 px-4 flex items-center justify-between bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/50 shrink-0">
      <div className="flex items-center gap-3">
        <button className="btn btn-ghost md:hidden p-2" onClick={onMenuClick} aria-label="Menu">
          {sidebarOpen ? "✕" : "☰"}
        </button>
        <h1 className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
          Real-Time Disaster Map
        </h1>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <button className="btn btn-ghost text-sm" onClick={onRefresh} title="Refresh data">↻ Refresh</button>
        <button className="btn btn-accent text-sm" onClick={onLocate}>📍 My Location</button>
        <div className="hidden sm:flex items-center gap-2 text-xs">
          <span className="text-slate-400">Window</span>
          <select className="chip py-1.5" value={timeWindow} onChange={(e) => onTimeWindowChange(parseInt(e.target.value, 10))}>
            <option value={15}>15m</option>
            <option value={60}>1h</option>
            <option value={360}>6h</option>
            <option value={1440}>24h</option>
          </select>
        </div>
        <button className="btn btn-ghost text-sm" onClick={onShare}>Share</button>
        <button className="btn btn-primary text-sm" onClick={onReport}>+ Report Disaster</button>
      </div>
    </nav>
  )
}

export default Navbar
