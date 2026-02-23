# Real-Time Disaster Map

A professional disaster tracking application built with modern web technologies.

## Tech Stack (Perfect for Hackathon / Viva)

- **React** + **Vite** - Fast, modern frontend
- **Tailwind CSS** - Utility-first styling
- **Leaflet** - Interactive maps
- **Firebase** - Real-time reports, Firestore
- **Axios** - API data fetching
- **Disaster APIs** - USGS (earthquakes), NASA EONET (wildfires, floods, storms)

## Features

- **Live disaster feeds**: USGS earthquakes, NASA EONET events
- **Crowd reports**: Submit disasters with image upload (Firebase or local)
- **Filters**: By type (earthquake, fire, flood, storm, volcano)
- **Search**: Find events by keyword
- **Share**: Copy map view URL to clipboard
- **My Location**: Fly to user's GPS position
- **Color-coded markers**: Flood (blue), Fire (red), Earthquake (orange), Cyclone (purple)
- **Severity indicators**: Low → Critical
- **Bottom info card**: Live summary stats
- **Notification toasts**: User feedback

## Project Structure

```
src/
├── components/
│   ├── Map.jsx        # Leaflet map, markers, popups
│   ├── Navbar.jsx     # Top navigation
│   ├── Sidebar.jsx    # Filters + event list
│   ├── ReportForm.jsx # Submit disaster (with image)
│   └── AlertCard.jsx  # Bottom info panel
├── data/
│   └── mockData.js    # Fallback dataset
├── services/
│   └── disasterApi.js # USGS, EONET, GDACS APIs
├── lib/
│   ├── firebase.js    # Firebase config
│   └── localReports.js # Local storage fallback
└── utils/
    └── constants.js   # Colors, feeds
```

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
