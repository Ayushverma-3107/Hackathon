// Mock dataset for hackathon demo when APIs are empty/slow
export const MOCK_EARTHQUAKES = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", geometry: { type: "Point", coordinates: [-118.2437, 34.0522] }, properties: { mag: 4.2, place: "Los Angeles, CA", time: Date.now() - 3600000 } },
    { type: "Feature", geometry: { type: "Point", coordinates: [139.6917, 35.6895] }, properties: { mag: 5.1, place: "Tokyo, Japan", time: Date.now() - 7200000 } },
    { type: "Feature", geometry: { type: "Point", coordinates: [-87.6298, 41.8781] }, properties: { mag: 3.8, place: "Chicago, IL", time: Date.now() - 10800000 } },
    { type: "Feature", geometry: { type: "Point", coordinates: [2.3522, 48.8566] }, properties: { mag: 4.5, place: "Paris, France", time: Date.now() - 14400000 } },
    { type: "Feature", geometry: { type: "Point", coordinates: [151.2093, -33.8688] }, properties: { mag: 5.8, place: "Sydney, Australia", time: Date.now() - 18000000 } },
    { type: "Feature", geometry: { type: "Point", coordinates: [-74.006, 40.7128] }, properties: { mag: 3.2, place: "New York, NY", time: Date.now() - 21600000 } },
    { type: "Feature", geometry: { type: "Point", coordinates: [77.209, 28.6139] }, properties: { mag: 4.9, place: "New Delhi, India", time: Date.now() - 25200000 } },
    { type: "Feature", geometry: { type: "Point", coordinates: [-43.1729, -22.9068] }, properties: { mag: 5.3, place: "Rio de Janeiro, Brazil", time: Date.now() - 28800000 } },
    { type: "Feature", geometry: { type: "Point", coordinates: [31.2357, 30.0444] }, properties: { mag: 4.1, place: "Cairo, Egypt", time: Date.now() - 32400000 } },
    { type: "Feature", geometry: { type: "Point", coordinates: [103.8198, 1.3521] }, properties: { mag: 5.6, place: "Singapore region", time: Date.now() - 36000000 } },
  ],
}

export const MOCK_EONET = [
  { id: "mock-1", title: "Wildfire - California", category: "Wildfires", lat: 36.7783, lon: -119.4179, t: Date.now() - 3600000 },
  { id: "mock-2", title: "Tropical Cyclone - Pacific", category: "Severe Storms", lat: 15.0, lon: -140.0, t: Date.now() - 7200000 },
  { id: "mock-3", title: "Flood - Southeast Asia", category: "Floods", lat: 14.5995, lon: 120.9842, t: Date.now() - 10800000 },
  { id: "mock-4", title: "Volcanic Eruption - Hawaii", category: "Volcanoes", lat: 19.4210, lon: -155.2871, t: Date.now() - 14400000 },
  { id: "mock-5", title: "Drought - East Africa", category: "Drought", lat: -1.2921, lon: 36.8219, t: Date.now() - 18000000 },
  { id: "mock-6", title: "Landslide - Himalayas", category: "Landslides", lat: 27.7172, lon: 85.3240, t: Date.now() - 21600000 },
]
