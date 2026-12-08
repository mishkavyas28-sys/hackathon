"use client";

import React, { useEffect, useState } from "react";
import { CloudRain, GraduationCap, ShieldAlert, ShieldCheck } from "lucide-react";
import { SchoolRoute } from "@/types/mobility";

interface SchoolRoutesPanelProps {
  apiBaseUrl: string;
  routes: SchoolRoute[];
}

export default function SchoolRoutesPanel({
  apiBaseUrl,
  routes,
}: SchoolRoutesPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(routes[0]?.id ?? "");
  const [timeOfDay, setTimeOfDay] = useState("morning_peak");
  const [rainMode, setRainMode] = useState(false);
  const [guardOverride, setGuardOverride] = useState(true);
  const [evaluated, setEvaluated] = useState<SchoolRoute | null>(null);

  useEffect(() => {
    if (!selectedId && routes[0]) {
      setSelectedId(routes[0].id);
      setGuardOverride(routes[0].crossing_guards);
    }
  }, [routes, selectedId]);

  const activeRoute =
    evaluated && evaluated.id === selectedId
      ? evaluated
      : routes.find((r) => r.id === selectedId) ?? routes[0];

  async function evaluateScenario(
    routeId: string,
    tod: string,
    rain: boolean,
    guard: boolean
  ) {
    try {
      const res = await fetch(`${apiBaseUrl}/api/routes/score`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          route_id: routeId,
          time_of_day: tod,
          rain_mode: rain,
          crossing_guard_active: guard,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setEvaluated(data);
      }
    } catch {
      // Fallback gracefully to existing route data
    }
  }

  if (!activeRoute) return null;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-semibold text-white">
              School Commute Route-Safety Demonstration
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Simulated safety scoring combining footpath coverage, street lighting,
            crossing guards, and nearby active hazards.
          </p>
        </div>
        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
          Illustrative Score Model
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-1">
          {routes.map((route) => {
            const isSelected = route.id === activeRoute.id;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => {
                  setSelectedId(route.id);
                  setGuardOverride(route.crossing_guards);
                  setEvaluated(null);
                }}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  isSelected
                    ? "border-emerald-500/60 bg-emerald-500/10"
                    : "border-slate-800 bg-slate-950/70 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">
                    {route.school_name}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                      route.effective_safety_score >= 80
                        ? "bg-emerald-500/20 text-emerald-300"
                        : route.effective_safety_score >= 65
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {route.effective_safety_score}/100
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  {route.corridor_name} &middot; {route.distance_km} km
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-semibold text-white">
                {activeRoute.school_name}
              </h3>
              <p className="text-xs text-slate-400">
                {activeRoute.corridor_name}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">
                {activeRoute.effective_safety_score}
                <span className="text-sm font-normal text-slate-400">/100</span>
              </div>
              <div
                className={`text-xs font-semibold ${
                  activeRoute.safety_band === "Safe"
                    ? "text-emerald-400"
                    : activeRoute.safety_band === "Caution"
                    ? "text-amber-400"
                    : "text-rose-400"
                }`}
              >
                {activeRoute.safety_band} Band
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">
                Commute Window
              </label>
              <select
                value={timeOfDay}
                onChange={(e) => {
                  const next = e.target.value;
                  setTimeOfDay(next);
                  evaluateScenario(activeRoute.id, next, rainMode, guardOverride);
                }}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              >
                <option value="morning_peak">Morning Drop-off (7–9 AM)</option>
                <option value="midday">Midday (12–2 PM)</option>
                <option value="evening_peak">Evening Rush (5–8 PM)</option>
                <option value="night">Night / Low Light</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !rainMode;
                setRainMode(next);
                evaluateScenario(activeRoute.id, timeOfDay, next, guardOverride);
              }}
              className={`mt-4 flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                rainMode
                  ? "border-sky-400 bg-sky-500/20 text-sky-200"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              <CloudRain className="h-3.5 w-3.5" />
              Monsoon / Rain: {rainMode ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !guardOverride;
                setGuardOverride(next);
                evaluateScenario(activeRoute.id, timeOfDay, rainMode, next);
              }}
              className={`mt-4 flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                guardOverride
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Crossing Guard: {guardOverride ? "Active" : "None"}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
              <div className="text-[11px] text-slate-400">Footpath Coverage</div>
              <div className="mt-0.5 text-sm font-semibold text-white">
                {activeRoute.footpath_coverage_pct}%
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
              <div className="text-[11px] text-slate-400">Lighting Score</div>
              <div className="mt-0.5 text-sm font-semibold text-white">
                {activeRoute.lighting_score}/100
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
              <div className="text-[11px] text-slate-400">Posted Limit</div>
              <div className="mt-0.5 text-sm font-semibold text-white">
                {activeRoute.speed_limit_kmh} km/h
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-300">{activeRoute.notes}</p>

          <div className="mt-4 border-t border-slate-800 pt-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              Active Hazards Near This School Corridor (
              {activeRoute.nearby_hazards.length})
            </div>
            {activeRoute.nearby_hazards.length === 0 ? (
              <p className="text-xs text-emerald-400">
                No unresolved citizen hazard reports within 850m of this corridor.
              </p>
            ) : (
              <div className="space-y-1.5">
                {activeRoute.nearby_hazards.map((hz) => (
                  <div
                    key={hz.id}
                    className="flex items-center justify-between rounded-lg bg-slate-900 px-3 py-1.5 text-xs"
                  >
                    <span className="text-slate-200">{hz.title}</span>
                    <span className="text-amber-300">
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
