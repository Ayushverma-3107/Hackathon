function FloatingActionButton({ onClick, label }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-[1000] w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-emerald-500 text-slate-900 font-bold text-xl shadow-xl hover:shadow-cyan-500/40 hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
      title={label}
    >
      +
    </button>
  )
}

export default FloatingActionButton
