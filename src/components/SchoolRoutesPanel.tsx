import { useEffect, useState } from "react";
import { CloudRain, GraduationCap, ShieldAlert, ShieldCheck } from "lucide-react";
import { SCHOOL_ROUTES_BASE, scoreSchoolRoute } from "../data/jabalpurSeed";
import { HazardReport, SchoolRoute } from "../types/mobility";

interface SchoolRoutesPanelProps {
  routes: SchoolRoute[];
  hazards: HazardReport[];
}

export default function SchoolRoutesPanel({
  routes,
  hazards,
}: SchoolRoutesPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(routes[0]?.id ?? "");
  const [timeOfDay, setTimeOfDay] = useState<
    "morning_peak" | "midday" | "evening_peak" | "night"
  >("morning_peak");
  const [rainMode, setRainMode] = useState(false);
  const [guardOverride, setGuardOverride] = useState(true);

  useEffect(() => {
    if (!selectedId && routes[0]) {
      setSelectedId(routes[0].id);
      setGuardOverride(routes[0].crossing_guards);
    }
  }, [routes, selectedId]);

  const baseSelected =
    SCHOOL_ROUTES_BASE.find((r) => r.id === selectedId) ??
    SCHOOL_ROUTES_BASE[0];
  if (!baseSelected) return null;

  const activeRoute = scoreSchoolRoute(
    baseSelected,
    hazards,
    timeOfDay,
    rainMode,
    guardOverride
  );

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <div className="panel-title-row">
            <GraduationCap size={16} className="text-emerald" />
            <h2>School Commute Route-Safety Demonstration</h2>
          </div>
          <p className="panel-sub">
            Simulated safety scoring combining footpath coverage, street
            lighting, crossing guards, and nearby active hazards.
          </p>
        </div>
        <span className="pill-amber">Illustrative Score Model</span>
      </div>

      <div className="routes-grid">
        <div className="routes-list">
          {routes.map((route) => {
            const isSelected = route.id === activeRoute.id;
            const bandClass =
              route.effective_safety_score >= 80
                ? "band-safe"
                : route.effective_safety_score >= 65
                ? "band-caution"
                : "band-risk";
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => {
                  setSelectedId(route.id);
                  setGuardOverride(route.crossing_guards);
                }}
                className={`route-item ${isSelected ? "active" : ""}`}
              >
                <div className="route-item-top">
                  <span>{route.school_name}</span>
                  <span className={`route-score-pill ${bandClass}`}>
                    {route.effective_safety_score}/100
                  </span>
                </div>
                <div className="panel-sub">
                  {route.corridor_name} &middot; {route.distance_km} km
                </div>
              </button>
            );
          })}
        </div>

        <div className="route-detail">
          <div className="route-detail-head">
            <div>
              <h2>{activeRoute.school_name}</h2>
              <p className="panel-sub">{activeRoute.corridor_name}</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="route-big-score">
                {activeRoute.effective_safety_score}
                <span
                  style={{ fontSize: 13, fontWeight: 400, color: "#94a3b8" }}
                >
                  /100
                </span>
              </div>
              <div
                className={
                  activeRoute.safety_band === "Safe"
                    ? "text-emerald"
                    : activeRoute.safety_band === "Caution"
                    ? "text-amber"
                    : "text-rose"
                }
                style={{ fontSize: 12, fontWeight: 600 }}
              >
                {activeRoute.safety_band} Band
              </div>
            </div>
          </div>

          <div className="route-controls">
            <div className="field">
              <label htmlFor="route-tod">Commute Window</label>
              <select
                id="route-tod"
                value={timeOfDay}
                onChange={(e) =>
                  setTimeOfDay(
                    e.target.value as
                      | "morning_peak"
                      | "midday"
                      | "evening_peak"
                      | "night"
                  )
                }
                className="input"
              >
                <option value="morning_peak">Morning Drop-off (7–9 AM)</option>
                <option value="midday">Midday (12–2 PM)</option>
                <option value="evening_peak">Evening Rush (5–8 PM)</option>
                <option value="night">Night / Low Light</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setRainMode((v) => !v)}
              className={`btn-secondary ${rainMode ? "active" : ""}`}
              style={{ marginTop: 21 }}
            >
              <CloudRain size={14} />
              Monsoon / Rain: {rainMode ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() => setGuardOverride((v) => !v)}
              className={`btn-secondary ${guardOverride ? "active" : ""}`}
              style={{ marginTop: 21 }}
            >
              <ShieldCheck size={14} />
              Crossing Guard: {guardOverride ? "Active" : "None"}
            </button>
          </div>

          <div className="route-metrics">
            <div className="metric-box">
              <div className="label">Footpath Coverage</div>
              <div className="val">{activeRoute.footpath_coverage_pct}%</div>
            </div>
            <div className="metric-box">
              <div className="label">Lighting Score</div>
              <div className="val">{activeRoute.lighting_score}/100</div>
            </div>
            <div className="metric-box">
              <div className="label">Posted Limit</div>
              <div className="val">{activeRoute.speed_limit_kmh} km/h</div>
            </div>
          </div>

          <p style={{ marginTop: 12, fontSize: 12, color: "#cbd5e1" }}>
            {activeRoute.notes}
          </p>

          <div className="nearby-box">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                fontWeight: 600,
                color: "#e2e8f0",
              }}
            >
              <ShieldAlert size={14} className="text-amber" />
              Active Hazards Near This School Corridor (
              {activeRoute.nearby_hazards.length})
            </div>
            {activeRoute.nearby_hazards.length === 0 ? (
              <p className="panel-sub text-emerald" style={{ marginTop: 6 }}>
                No unresolved citizen hazard reports within 850m of this
                corridor.
              </p>
            ) : (
              <div>
                {activeRoute.nearby_hazards.map((hz) => (
                  <div key={hz.id} className="nearby-item">
                    <span>{hz.title}</span>
                    <span className="text-amber">
                      {hz.severity} &middot; {hz.distance_km} km
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
