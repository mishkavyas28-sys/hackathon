"""Project Flow — Smart Mobility & Road Safety for Jabalpur (FastAPI Backend).

Prototype backend providing:
- Simulated Jabalpur mobility KPIs and intersection telemetry
- Interactive adaptive traffic-signal timing simulation
- Citizen hazard reporting with SQLite persistence & local photo storage
- School commute route-safety scoring incorporating nearby active hazards

Note: All traffic volumes, signal timings, and safety scores are simulated
for demonstration purposes and do not represent live municipal sensor feeds.
"""

from __future__ import annotations

import os
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Generator, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "project_flow.db"
UPLOAD_DIR = BASE_DIR / "uploads"
STATIC_DIR = BASE_DIR / "static"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
STATIC_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB

app = FastAPI(
    title="Project Flow — Jabalpur Smart Mobility API",
    description=(
        "Simulated smart-mobility, adaptive traffic-signal, citizen hazard reporting, "
        "and school commute safety API for Jabalpur."
    ),
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/", include_in_schema=False)
def serve_index() -> FileResponse:
    """Serve the standalone Project Flow Jabalpur web dashboard."""
    return FileResponse(STATIC_DIR / "index.html")


@contextmanager
def get_db() -> Generator[sqlite3.Connection, None, None]:
    """Yield a SQLite connection with row factory and automatic close."""
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


def init_db() -> None:
    """Create tables and seed illustrative Jabalpur data if empty."""
    with get_db() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS intersections (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                corridor TEXT NOT NULL,
                lat REAL NOT NULL,
                lng REAL NOT NULL,
                ns_flow_vph INTEGER NOT NULL,
                ew_flow_vph INTEGER NOT NULL,
                pedestrian_surge INTEGER NOT NULL,
                emergency_priority INTEGER NOT NULL DEFAULT 0,
                cycle_seconds INTEGER NOT NULL,
                ns_green_seconds INTEGER NOT NULL,
                ew_green_seconds INTEGER NOT NULL,
                ped_phase_seconds INTEGER NOT NULL,
                avg_wait_seconds REAL NOT NULL,
                congestion_level TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS hazards (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                category TEXT NOT NULL,
                severity TEXT NOT NULL,
                location_name TEXT NOT NULL,
                lat REAL NOT NULL,
                lng REAL NOT NULL,
                description TEXT NOT NULL,
                reporter_name TEXT NOT NULL,
                photo_url TEXT,
                status TEXT NOT NULL DEFAULT 'open',
                created_at TEXT NOT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS school_routes (
                id TEXT PRIMARY KEY,
                school_name TEXT NOT NULL,
                corridor_name TEXT NOT NULL,
                distance_km REAL NOT NULL,
                base_safety_score INTEGER NOT NULL,
                lighting_score INTEGER NOT NULL,
                footpath_coverage_pct INTEGER NOT NULL,
                crossing_guards INTEGER NOT NULL,
                speed_limit_kmh INTEGER NOT NULL,
                waypoints_json TEXT NOT NULL,
                notes TEXT NOT NULL
            )
            """
        )

        now = datetime.now(timezone.utc).isoformat()

        if cur.execute("SELECT COUNT(*) FROM intersections").fetchone()[0] == 0:
            intersections_seed = [
                (
                    "teen-patti",
                    "Teen Patti Chowk",
                    "Civic Centre – Malviya Chowk",
                    23.1686,
                    79.9339,
                    1420,
                    980,
                    38,
                    0,
                    90,
                    48,
                    30,
                    12,
                    29.4,
                    "High",
                    now,
                ),
                (
                    "russel-chowk",
                    "Russel Chowk",
                    "Napier Town – Civic Centre",
                    23.1631,
                    79.9378,
                    1180,
                    1120,
                    28,
                    0,
                    90,
                    41,
                    39,
                    10,
                    24.8,
                    "Moderate",
                    now,
                ),
                (
                    "madan-mahal",
                    "Madan Mahal Crossing",
                    "Nagpur Road – Shastri Bridge",
                    23.1560,
                    79.9145,
                    1650,
                    890,
                    42,
                    0,
                    100,
                    56,
                    30,
                    14,
                    34.2,
                    "Severe",
                    now,
                ),
                (
                    "shastri-bridge",
                    "Shastri Bridge Junction",
                    "Wright Town – Gorakhpur",
                    23.1610,
                    79.9301,
                    1260,
                    1040,
                    34,
                    0,
                    90,
                    43,
                    35,
                    12,
                    26.1,
                    "Moderate",
                    now,
                ),
                (
                    "adhartal-tiraha",
                    "Adhartal Tiraha",
                    "Katni Road – Suhagi",
                    23.2098,
                    79.9512,
                    950,
                    720,
                    20,
                    0,
                    80,
                    40,
                    30,
                    10,
                    19.5,
                    "Low",
                    now,
                ),
                (
                    "ranjhi-crossing",
                    "Ranjhi Main Market Crossing",
                    "Ranjhi – Khamaria",
                    23.2041,
                    80.0124,
                    1080,
                    840,
                    45,
                    0,
                    90,
                    43,
                    33,
                    14,
                    25.0,
                    "Moderate",
                    now,
                ),
            ]
            cur.executemany(
                """
                INSERT INTO intersections (
                    id, name, corridor, lat, lng, ns_flow_vph, ew_flow_vph,
                    pedestrian_surge, emergency_priority, cycle_seconds,
                    ns_green_seconds, ew_green_seconds, ped_phase_seconds,
                    avg_wait_seconds, congestion_level, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                intersections_seed,
            )

        if cur.execute("SELECT COUNT(*) FROM hazards").fetchone()[0] == 0:
            hazards_seed = [
                (
                    "haz-001",
                    "Deep pothole near school bus stop",
                    "Pothole / Road Surface",
                    "High",
                    "Wright Town (Near St. Aloysius School)",
                    23.1604,
                    79.9234,
                    "Water-filled pothole forcing two-wheelers into the bus lane during morning drop-off.",
                    "Aarav Tiwari",
                    None,
                    "open",
                    now,
                ),
                (
                    "haz-002",
                    "Faded zebra crossing & missing school zone sign",
                    "Missing Signage / Markings",
                    "High",
                    "Civil Lines (Christ Church School Gate)",
                    23.1681,
                    79.9482,
                    "Crosswalk paint has worn off completely; vehicles approach at 50+ km/h.",
                    "Meera Dubey",
                    None,
                    "in_review",
                    now,
                ),
                (
                    "haz-003",
                    "Non-functional street lights on bridge approach",
                    "Streetlight Outage",
                    "Medium",
                    "Madan Mahal Flyover Approach",
                    23.1568,
                    79.9165,
                    "Three consecutive LED poles out after 7 PM creating blind spots for cyclists.",
                    "Rohan Verma",
                    None,
                    "open",
                    now,
                ),
                (
                    "haz-004",
                    "Footpath encroachment near evening market",
                    "Footpath Obstruction",
                    "Medium",
                    "Teen Patti – Civic Centre Stretch",
                    23.1675,
                    79.9331,
                    "Pedestrians forced onto carriageway due to parked delivery vans.",
                    "Priya Patel",
                    None,
                    "open",
                    now,
                ),
            ]
            cur.executemany(
                """
                INSERT INTO hazards (
                    id, title, category, severity, location_name, lat, lng,
                    description, reporter_name, photo_url, status, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                hazards_seed,
            )

        if cur.execute("SELECT COUNT(*) FROM school_routes").fetchone()[0] == 0:
            import json

            routes_seed = [
                (
                    "route-christ-church",
                    "Christ Church Boys' & Girls' Senior Secondary",
                    "Civil Lines – Russel Chowk Corridor",
                    2.4,
                    84,
                    88,
                    78,
                    1,
                    30,
                    json.dumps(
                        [
                            [23.1631, 79.9378],
                            [23.1655, 79.9425],
                            [23.1681, 79.9482],
                        ]
                    ),
                    "Tree-lined avenue with partial footpath continuity; needs fresh zebra markings at gate.",
                ),
                (
                    "route-st-aloysius",
                    "St. Aloysius Senior Secondary School",
                    "Shastri Bridge – Wright Town – Stadium Road",
                    2.9,
                    74,
                    76,
                    62,
                    1,
                    30,
                    json.dumps(
                        [
                            [23.1610, 79.9301],
                            [23.1606, 79.9265],
                            [23.1604, 79.9234],
                        ]
                    ),
                    "Heavy 07:30–08:30 AM two-wheeler congestion; pothole repair prioritized.",
                ),
                (
                    "route-joy-school",
                    "Joy Senior Secondary School",
                    "Napier Town – Teen Patti – Russel Chowk",
                    1.9,
                    79,
                    82,
                    71,
                    1,
                    30,
                    json.dumps(
                        [
                            [23.1686, 79.9339],
                            [23.1645, 79.9348],
                            [23.1608, 79.9351],
                        ]
                    ),
                    "High pedestrian volume; adaptive pedestrian phase reduces crossing conflicts.",
                ),
                (
                    "route-kv-ranjhi",
                    "Kendriya Vidyalaya (Ranjhi / GCF)",
                    "Ranjhi Market – Vehicle Factory Road",
                    3.2,
                    68,
                    69,
                    54,
                    0,
                    40,
                    json.dumps(
                        [
                            [23.2041, 80.0124],
                            [23.2065, 80.0180],
                            [23.2088, 80.0235],
                        ]
                    ),
                    "Mixed heavy-vehicle traffic corridor; recommended for speed-calming cushions.",
                ),
            ]
            cur.executemany(
                """
                INSERT INTO school_routes (
                    id, school_name, corridor_name, distance_km,
                    base_safety_score, lighting_score, footpath_coverage_pct,
                    crossing_guards, speed_limit_kmh, waypoints_json, notes
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                routes_seed,
            )

        conn.commit()


@app.on_event("startup")
def on_startup() -> None:
    init_db()


class SignalSimulationRequest(BaseModel):
    intersection_id: str = Field(..., description="Target intersection ID")
    ns_flow_vph: int = Field(..., ge=100, le=3500)
    ew_flow_vph: int = Field(..., ge=100, le=3500)
    pedestrian_surge: int = Field(..., ge=0, le=100)
    emergency_priority: bool = False


class HazardStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(open|in_review|resolved)$")


class RouteScoreRequest(BaseModel):
    route_id: str
    time_of_day: str = Field("morning_peak", pattern="^(morning_peak|midday|evening_peak|night)$")
    rain_mode: bool = False
    crossing_guard_active: Optional[bool] = None


def compute_adaptive_timing(
    ns_flow_vph: int,
    ew_flow_vph: int,
    pedestrian_surge: int,
    emergency_priority: bool,
) -> dict[str, Any]:
    """Compute simulated adaptive signal split from directional flow and pedestrian demand."""
    total_flow = ns_flow_vph + ew_flow_vph

    # Scale cycle length between 70s and 120s based on total demand
    if total_flow > 2400:
        cycle_seconds = 110
    elif total_flow > 1800:
        cycle_seconds = 95
    else:
        cycle_seconds = 80

    # Pedestrian scramble/all-red clearance scales with pedestrian surge
    ped_phase = 8 + round((pedestrian_surge / 100) * 12)
    usable_green = max(40, cycle_seconds - ped_phase - 6)  # 6s inter-green clearance

    ns_share = ns_flow_vph / max(1, total_flow)
    if emergency_priority:
        # Bias primary corridor green phase for emergency green-wave clearance
        ns_share = min(0.75, ns_share + 0.16)

    ns_green = max(18, round(usable_green * ns_share))
    ew_green = max(18, usable_green - ns_green)

    # Simulated average wait time vs fixed-time 45/45 baseline
    fixed_wait = 18.0 + (total_flow / 120.0) + (pedestrian_surge * 0.12)
    imbalance_penalty = abs(ns_flow_vph - ew_flow_vph) / 140.0
    adaptive_wait = max(11.0, round(fixed_wait - (imbalance_penalty * 0.65) - (4.5 if emergency_priority else 2.2), 1))
    wait_reduction_pct = max(4.0, round(((fixed_wait - adaptive_wait) / fixed_wait) * 100, 1))

    if total_flow >= 2450:
        congestion_level = "Severe"
    elif total_flow >= 2050:
        congestion_level = "High"
    elif total_flow >= 1500:
        congestion_level = "Moderate"
    else:
        congestion_level = "Low"

    return {
        "cycle_seconds": cycle_seconds,
        "ns_green_seconds": ns_green,
        "ew_green_seconds": ew_green,
        "ped_phase_seconds": ped_phase,
        "avg_wait_seconds": adaptive_wait,
        "baseline_fixed_wait_seconds": round(fixed_wait, 1),
        "estimated_wait_reduction_pct": wait_reduction_pct,
        "congestion_level": congestion_level,
    }


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Approximate great-circle distance in kilometers."""
    from math import atan2, cos, radians, sin, sqrt

    r = 6371.0
    dlat = radians(lat2 - lat1)
    dlng = radians(lng2 - lng1)
    a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlng / 2) ** 2
    return r * 2 * atan2(sqrt(a), sqrt(1 - a))


def score_school_route(
    route_row: sqlite3.Row,
    hazards: list[sqlite3.Row],
    time_of_day: str = "morning_peak",
    rain_mode: bool = False,
    crossing_guard_override: Optional[bool] = None,
) -> dict[str, Any]:
    """Compute a dynamic simulated safety score for a Jabalpur school commute corridor."""
    import json

    waypoints = json.loads(route_row["waypoints_json"])
    nearby_hazards: list[dict[str, Any]] = []
    hazard_penalty = 0

    for h in hazards:
        if h["status"] == "resolved":
            continue
        min_dist = min(haversine_km(h["lat"], h["lng"], wp[0], wp[1]) for wp in waypoints)
        if min_dist <= 0.85:
            penalty = 10 if h["severity"] == "High" else (6 if h["severity"] == "Medium" else 3)
            hazard_penalty += penalty
            nearby_hazards.append(
                {
                    "id": h["id"],
                    "title": h["title"],
                    "severity": h["severity"],
                    "distance_km": round(min_dist, 2),
                }
            )

    score = int(route_row["base_safety_score"]) - min(28, hazard_penalty)

    guard_active = bool(route_row["crossing_guards"]) if crossing_guard_override is None else crossing_guard_override
    if guard_active and not bool(route_row["crossing_guards"]):
        score += 7
    elif not guard_active and bool(route_row["crossing_guards"]):
        score -= 8

    if time_of_day == "morning_peak":
        score -= 4
    elif time_of_day == "evening_peak":
        score -= 5
    elif time_of_day == "night":
        lighting_deficit = max(0, 90 - int(route_row["lighting_score"]))
        score -= round(lighting_deficit * 0.35)

    if rain_mode:
        score -= 8

    score = max(20, min(98, score))
    if score >= 80:
        band = "Safe"
    elif score >= 65:
        band = "Caution"
    else:
        band = "High Risk"

    return {
        "id": route_row["id"],
        "school_name": route_row["school_name"],
        "corridor_name": route_row["corridor_name"],
        "distance_km": route_row["distance_km"],
        "base_safety_score": route_row["base_safety_score"],
        "effective_safety_score": score,
        "safety_band": band,
        "lighting_score": route_row["lighting_score"],
        "footpath_coverage_pct": route_row["footpath_coverage_pct"],
        "crossing_guards": guard_active,
        "speed_limit_kmh": route_row["speed_limit_kmh"],
        "waypoints": waypoints,
        "nearby_hazards": nearby_hazards,
        "notes": route_row["notes"],
    }


@app.get("/api/health")
def health() -> dict[str, str]:
    """Health check endpoint."""
    return {
        "status": "ok",
        "service": "project-flow-jabalpur-api",
        "mode": "simulated-prototype",
    }


@app.get("/api/dashboard")
def get_dashboard() -> dict[str, Any]:
    """Return aggregate simulated KPIs and full datasets for the command centre."""
    with get_db() as conn:
        intersections = [dict(r) for r in conn.execute("SELECT * FROM intersections ORDER BY name").fetchall()]
        hazards_rows = conn.execute("SELECT * FROM hazards ORDER BY created_at DESC").fetchall()
        routes_rows = conn.execute("SELECT * FROM school_routes ORDER BY school_name").fetchall()

    hazards = [dict(r) for r in hazards_rows]
    routes = [score_school_route(r, hazards_rows) for r in routes_rows]

    avg_wait = round(
        sum(i["avg_wait_seconds"] for i in intersections) / max(1, len(intersections)), 1
    )
    open_hazards = sum(1 for h in hazards if h["status"] != "resolved")
    avg_school_safety = round(
        sum(r["effective_safety_score"] for r in routes) / max(1, len(routes)), 1
    )
    total_vph = sum(i["ns_flow_vph"] + i["ew_flow_vph"] for i in intersections)

    return {
        "city": "Jabalpur, Madhya Pradesh",
        "disclaimer": (
            "Prototype simulation: Traffic volumes, adaptive signal splits, map corridors, "
            "and school route scores are illustrative simulated values—not live municipal feeds."
        ),
        "kpis": {
            "monitored_junctions": len(intersections),
            "simulated_hourly_volume": total_vph,
            "avg_junction_wait_seconds": avg_wait,
            "active_citizen_hazards": open_hazards,
            "avg_school_route_safety": avg_school_safety,
        },
        "intersections": intersections,
        "hazards": hazards,
        "school_routes": routes,
    }


@app.get("/api/signals")
def list_signals() -> list[dict[str, Any]]:
    """List all simulated Jabalpur traffic intersections."""
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM intersections ORDER BY name").fetchall()
    return [dict(r) for r in rows]


@app.post("/api/signals/simulate")
def simulate_signal(payload: SignalSimulationRequest) -> dict[str, Any]:
    """Run an adaptive traffic-signal timing simulation and persist the new state."""
    with get_db() as conn:
        existing = conn.execute(
            "SELECT * FROM intersections WHERE id = ?", (payload.intersection_id,)
        ).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Intersection not found")

        result = compute_adaptive_timing(
            ns_flow_vph=payload.ns_flow_vph,
            ew_flow_vph=payload.ew_flow_vph,
            pedestrian_surge=payload.pedestrian_surge,
            emergency_priority=payload.emergency_priority,
        )
        now = datetime.now(timezone.utc).isoformat()
        conn.execute(
            """
            UPDATE intersections
            SET ns_flow_vph = ?, ew_flow_vph = ?, pedestrian_surge = ?,
                emergency_priority = ?, cycle_seconds = ?,
                ns_green_seconds = ?, ew_green_seconds = ?,
                ped_phase_seconds = ?, avg_wait_seconds = ?,
                congestion_level = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                payload.ns_flow_vph,
                payload.ew_flow_vph,
                payload.pedestrian_surge,
                1 if payload.emergency_priority else 0,
                result["cycle_seconds"],
                result["ns_green_seconds"],
                result["ew_green_seconds"],
                result["ped_phase_seconds"],
                result["avg_wait_seconds"],
                result["congestion_level"],
                now,
                payload.intersection_id,
            ),
        )
        conn.commit()
        updated = dict(
            conn.execute(
                "SELECT * FROM intersections WHERE id = ?", (payload.intersection_id,)
            ).fetchone()
        )

    return {
        "intersection": updated,
        "simulation_metrics": result,
    }


@app.get("/api/hazards")
def list_hazards() -> list[dict[str, Any]]:
    """List citizen-reported road safety hazards."""
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM hazards ORDER BY created_at DESC").fetchall()
    return [dict(r) for r in rows]


@app.post("/api/hazards", status_code=201)
async def create_hazard(
    title: str = Form(..., min_length=3, max_length=140),
    category: str = Form(...),
    severity: str = Form(...),
    location_name: str = Form(..., min_length=2, max_length=140),
    lat: float = Form(...),
    lng: float = Form(...),
    description: str = Form(..., min_length=5, max_length=600),
    reporter_name: str = Form("Citizen Volunteer"),
    photo: Optional[UploadFile] = File(None),
) -> dict[str, Any]:
    """Create a citizen hazard report with optional local photo upload."""
    if severity not in {"Low", "Medium", "High"}:
        raise HTTPException(status_code=400, detail="Severity must be Low, Medium, or High")

    photo_url: Optional[str] = None
    if photo is not None and photo.filename:
        ext = Path(photo.filename).suffix.lower()
        if ext not in ALLOWED_IMAGE_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail="Unsupported image format. Use JPG, PNG, WEBP, or GIF.",
            )
        content = await photo.read()
        if len(content) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=400, detail="Image exceeds 5 MB limit.")
        safe_name = f"{uuid.uuid4().hex}{ext}"
        dest = UPLOAD_DIR / safe_name
        dest.write_bytes(content)
        photo_url = f"/uploads/{safe_name}"

    hazard_id = f"haz-{uuid.uuid4().hex[:8]}"
    now = datetime.now(timezone.utc).isoformat()

    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO hazards (
                id, title, category, severity, location_name, lat, lng,
                description, reporter_name, photo_url, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?)
            """,
            (
                hazard_id,
                title.strip(),
                category.strip(),
                severity,
                location_name.strip(),
                lat,
                lng,
                description.strip(),
                reporter_name.strip() or "Citizen Volunteer",
                photo_url,
                now,
            ),
        )
        conn.commit()
        created = dict(
            conn.execute("SELECT * FROM hazards WHERE id = ?", (hazard_id,)).fetchone()
        )

    return created


@app.patch("/api/hazards/{hazard_id}/status")
def update_hazard_status(hazard_id: str, payload: HazardStatusUpdate) -> dict[str, Any]:
    """Update hazard triage status (open, in_review, resolved)."""
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM hazards WHERE id = ?", (hazard_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Hazard not found")
        conn.execute(
            "UPDATE hazards SET status = ? WHERE id = ?", (payload.status, hazard_id)
        )
        conn.commit()
        updated = dict(
            conn.execute("SELECT * FROM hazards WHERE id = ?", (hazard_id,)).fetchone()
        )
    return updated


@app.delete("/api/hazards/{hazard_id}")
def delete_hazard(hazard_id: str) -> dict[str, str]:
    """Delete a hazard report and any uploaded photo file."""
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM hazards WHERE id = ?", (hazard_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Hazard not found")
        photo_url = existing["photo_url"]
        conn.execute("DELETE FROM hazards WHERE id = ?", (hazard_id,))
        conn.commit()

    if photo_url and photo_url.startswith("/uploads/"):
        file_path = UPLOAD_DIR / os.path.basename(photo_url)
        if file_path.exists():
            file_path.unlink(missing_ok=True)

    return {"deleted": hazard_id}


@app.get("/api/routes")
def list_school_routes() -> list[dict[str, Any]]:
    """Return Jabalpur school commute corridors with hazard-adjusted safety scores."""
    with get_db() as conn:
        routes_rows = conn.execute("SELECT * FROM school_routes ORDER BY school_name").fetchall()
        hazards_rows = conn.execute("SELECT * FROM hazards").fetchall()
    return [score_school_route(r, hazards_rows) for r in routes_rows]


@app.post("/api/routes/score")
def simulate_route_score(payload: RouteScoreRequest) -> dict[str, Any]:
    """Evaluate a school commute corridor under simulated time-of-day and weather conditions."""
    with get_db() as conn:
        route_row = conn.execute(
            "SELECT * FROM school_routes WHERE id = ?", (payload.route_id,)
        ).fetchone()
        if not route_row:
            raise HTTPException(status_code=404, detail="School route not found")
        hazards_rows = conn.execute("SELECT * FROM hazards").fetchall()

    return score_school_route(
        route_row,
        hazards_rows,
        time_of_day=payload.time_of_day,
        rain_mode=payload.rain_mode,
        crossing_guard_override=payload.crossing_guard_active,
    )
