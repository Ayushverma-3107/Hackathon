const KEY = "rt_disaster_reports"

export function getLocalReports() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    if (!Array.isArray(arr)) return []
    return arr
  } catch {
    return []
  }
}

export function addLocalReport(r) {
  const base = getLocalReports()
  const item = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    ...r,
    createdAt: new Date().toISOString(),
  }
  base.push(item)
  localStorage.setItem(KEY, JSON.stringify(base))
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("localReportsUpdated"))
  }
  return item
}

export function subscribeLocalReports(cb) {
  const handler = () => cb(getLocalReports())
  window.addEventListener("localReportsUpdated", handler)
  cb(getLocalReports())
  return () => window.removeEventListener("localReportsUpdated", handler)
}

