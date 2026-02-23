import { useEffect, useRef, useState } from "react"

export function useAlerts(events, onNotify) {
  const notifiedIds = useRef(new Set())

  useEffect(() => {
    const critical = events.filter((e) => {
      const sev = e.severity ?? e.mag ?? 0
      return Number(sev) >= 4 || Number(e.mag) >= 5
    })
    critical.forEach((e) => {
      const id = e.id || `${e.lat}-${e.lon}`
      if (!notifiedIds.current.has(id) && typeof onNotify === "function") {
        notifiedIds.current.add(id)
        onNotify({
          id,
          title: "⚠️ Critical Alert",
          body: `${e.title || e.place || "Disaster"} - ${e.category || ""} (Severity ${e.severity ?? e.mag ?? "—"})`,
          event: e,
        })
      }
    })
  }, [events, onNotify])
}

function AlertNotification({ alerts, onDismiss, onViewOnMap }) {
  const [permission, setPermission] = useState(Notification?.permission || "default")

  const requestNotification = async () => {
    if (!("Notification" in window)) return
    const p = await Notification.requestPermission()
    setPermission(p)
  }

  if (alerts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 bottom-20 w-80 z-[2500] flex flex-col gap-3 overflow-y-auto custom-scroll">
      {permission === "default" && (
        <div className="bg-amber-600 border-2 border-amber-400 rounded-xl p-4 flex items-center justify-between gap-3 shadow-2xl">
          <span className="text-base font-medium text-amber-950">Enable browser alerts?</span>
          <button className="px-4 py-2 rounded-lg bg-amber-400 text-amber-950 font-semibold hover:bg-amber-300" onClick={requestNotification}>Enable</button>
        </div>
      )}
      {alerts.slice(0, 5).map((a) => (
        <div key={a.id} className="bg-red-600 border-2 border-red-400 rounded-xl p-5 shadow-2xl flex gap-4 animate-alert-pulse">
          <span className="text-4xl shrink-0">🚨</span>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-lg text-white">{a.title}</div>
            <div className="text-base text-red-100 mt-2 leading-relaxed">{a.body}</div>
            <button className="mt-3 px-4 py-2 rounded-lg bg-white text-red-600 font-semibold hover:bg-red-50 transition" onClick={() => a.event && onViewOnMap?.(a.event)}>View on map</button>
          </div>
          <button className="shrink-0 w-10 h-10 rounded-lg bg-red-500/50 hover:bg-red-500 text-white text-xl flex items-center justify-center transition" onClick={() => onDismiss?.(a.id)}>✕</button>
        </div>
      ))}
    </div>
  )
}

export default AlertNotification
