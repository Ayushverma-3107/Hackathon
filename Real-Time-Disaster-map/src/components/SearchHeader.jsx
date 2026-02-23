function SearchHeader({ searchQuery, onSearchChange, timeWindow, onTimeWindowChange, onOpenFilters, eventCount }) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-xl px-4">
      <div className="flex gap-2 items-center bg-slate-900/90 backdrop-blur-xl border border-slate-600/50 rounded-2xl px-4 py-2 shadow-2xl">
        <span className="text-slate-400 text-xl">🔍</span>
        <input
          type="search"
          placeholder="Search disasters..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500"
        />
        <select className="bg-slate-800/80 border-0 rounded-lg px-2 py-1 text-xs text-slate-300" value={timeWindow} onChange={(e) => onTimeWindowChange(parseInt(e.target.value, 10))}>
          <option value={15}>15m</option>
          <option value={60}>1h</option>
          <option value={360}>6h</option>
          <option value={1440}>24h</option>
        </select>
        <button onClick={onOpenFilters} className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 transition flex items-center gap-1" title="Filters & events">
          <span>☰</span>
          {eventCount > 0 && <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-900 text-[10px] font-bold flex items-center justify-center">{eventCount > 99 ? "99+" : eventCount}</span>}
        </button>
      </div>
    </div>
  )
}

export default SearchHeader
