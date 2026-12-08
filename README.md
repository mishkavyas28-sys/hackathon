# Project Flow — Smart Mobility & Road Safety for Jabalpur (React)

> **Prototype Disclaimer:** All traffic volumes, adaptive signal timings, map geometry, and school commute safety scores in this prototype are **simulated illustrative data** for planning and demonstration purposes. It does not claim live municipal CCTV/sensor integration or automated AI image recognition.

## Stack

- **React 18 + TypeScript + Vite** — Single-page command centre dashboard (no Python/FastAPI backend or Next.js required)
- **Leaflet + OpenStreetMap** — Interactive Jabalpur mobility map (no Google Maps API key required)
- **Browser `localStorage`** — Persists citizen hazard reports (including uploaded photo previews) and simulated signal state locally
- **Repository**: Linked to [mishkavyas28-sys/hackathon](https://github.com/mishkavyas28-sys/hackathon)

## Features

1. **Mobility Command-Centre Dashboard** — Live KPIs across 6 major Jabalpur junctions (Teen Patti Chowk, Russel Chowk, Madan Mahal Crossing, Shastri Bridge Junction, Adhartal Tiraha, Ranjhi Main Market Crossing).
2. **Interactive Jabalpur Mobility Map** — OpenStreetMap + Leaflet layers for adaptive signal markers, citizen hazard pins with uploaded photo previews, and color-coded school commute corridors, plus click-to-pick coordinates.
3. **Interactive Adaptive Traffic-Signal Simulator** — Adjust N-S / E-W traffic volume, pedestrian surge, and emergency green-wave priority to simulate cycle splits and wait-time reductions.
4. **Citizen Hazard-Report Form** — Submit potholes, streetlight outages, footpath obstructions, or missing signage with optional photo upload stored in browser `localStorage`.
5. **School Commute Route-Safety Demonstration** — Dynamically scores Jabalpur school corridors based on lighting, footpath coverage, crossing guards, monsoon/rain mode, time of day, and nearby active hazards.

## Running Locally

```powershell
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.
