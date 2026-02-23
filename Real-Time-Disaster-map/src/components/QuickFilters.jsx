function QuickFilters({ categories, onToggle, onClearAll, onSelectAll }) {
  const all = ["earthquake", "fire", "flood", "storm", "volcano", "other"]
  const allSelected = all.every((c) => categories.has(c))
  const noneSelected = all.every((c) => !categories.has(c))
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
      <button className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-800/80 hover:bg-slate-700 border border-slate-600/50" onClick={allSelected ? onClearAll : onSelectAll}>
        {allSelected ? "Clear all" : "Show all"}
      </button>
      {all.map((c) => (
        <button key={c} onClick={() => onToggle(c)} className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${categories.has(c) ? "bg-cyan-500/90 text-slate-900" : "bg-slate-800/80 hover:bg-slate-700 border border-slate-600/50"}`}>
          {c}
        </button>
      ))}
    </div>
  )
}

export default QuickFilters
