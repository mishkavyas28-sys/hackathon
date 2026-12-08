# Project Flow — Smart Mobility & Road Safety for Jabalpur

> **Prototype Disclaimer:** All traffic volumes, adaptive signal timings, map geometry, and school commute safety scores in this prototype are **simulated illustrative data** for planning and demonstration purposes. It does not claim live municipal CCTV/sensor integration or automated AI image recognition.

## Architecture

- **Frontend (`frontend/`)**: Next.js (App Router, TypeScript, Tailwind CSS) + Leaflet & OpenStreetMap (no API key required)
- **Backend (`backend/`)**: Python FastAPI + SQLite (`project_flow.db`) + local hazard photo upload storage (`backend/uploads/`)
- **Repository**: Linked to [mishkavyas28-sys/hackathon](https://github.com/mishkavyas28-sys/hackathon)

## Features

1. **Mobility Command-Centre Dashboard** — Simulated city-wide KPIs across major Jabalpur junctions (Teen Patti Chowk, Russel Chowk, Madan Mahal Crossing, Shastri Bridge, Adhartal Tiraha, Ranjhi Crossing).
2. **Interactive Jabalpur Mobility Map** — Leaflet + OpenStreetMap layer showing adaptive signal markers, citizen hazard pins with uploaded photo previews, and color-coded school commute corridors, plus click-to-pick coordinates for new reports.
3. **Interactive Adaptive Traffic-Signal Simulator** — Adjust N-S / E-W traffic volume, pedestrian surge, and emergency green-wave priority to compute simulated cycle splits and wait-time reductions.
4. **Citizen Hazard-Report Form** — Submit potholes, streetlight outages, footpath obstructions, or missing signage with optional photo upload (stored in SQLite + local disk, and mirrored in browser `localStorage`).
5. **School Commute Route-Safety Demonstration** — Dynamically scores key Jabalpur school corridors based on lighting, footpath coverage, crossing guards, weather, time of day, and nearby active hazards.

## Running Locally

### Terminal 1 — Python FastAPI Backend (`http://localhost:8000`)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API docs available at: `http://localhost:8000/docs`

### Terminal 2 — Next.js Frontend (`http://localhost:3000`)

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.
