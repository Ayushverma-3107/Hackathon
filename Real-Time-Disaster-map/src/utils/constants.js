// Disaster type color coding (industry standard)
export const DISASTER_COLORS = {
  flood: { bg: "#3b82f6", class: "type-flood" },
  fire: { bg: "#ef4444", class: "type-fire" },
  earthquake: { bg: "#f97316", class: "type-earthquake" },
  storm: { bg: "#a855f7", class: "type-storm" },
  cyclone: { bg: "#a855f7", class: "type-cyclone" },
  volcano: { bg: "#dc2626", class: "type-volcano" },
  wildfire: { bg: "#ef4444", class: "type-fire" },
  floods: { bg: "#3b82f6", class: "type-flood" },
  "severe storms": { bg: "#a855f7", class: "type-storm" },
  volcanoes: { bg: "#dc2626", class: "type-volcano" },
  wildfires: { bg: "#ef4444", class: "type-fire" },
  drought: { bg: "#eab308", class: "type-drought" },
  landslide: { bg: "#78716c", class: "type-landslide" },
  other: { bg: "#64748b", class: "type-other" },
}

export const SEVERITY_LEVELS = {
  low: { min: 0, class: "sev-low", label: "Low" },
  moderate: { min: 2, class: "sev-moderate", label: "Moderate" },
  high: { min: 3, class: "sev-high", label: "High" },
  critical: { min: 4, class: "sev-critical", label: "Critical" },
}

export const USGS_FEEDS = {
  15: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson",
  60: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
  360: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson",
  1440: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson",
}
