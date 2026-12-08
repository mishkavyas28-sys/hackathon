"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  Activity,
  AlertTriangle,
  Car,
  Clock,
  GraduationCap,
  Info,
  RefreshCw,
  Server,
} from "lucide-react";
import SignalSimulator from "@/components/SignalSimulator";
import HazardForm from "@/components/HazardForm";
import SchoolRoutesPanel from "@/components/SchoolRoutesPanel";
import { DashboardPayload } from "@/types/mobility";

const JabalpurMap = dynamic(() => import("@/components/JabalpurMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/80 text-sm text-slate-400">
      Loading Jabalpur OpenStreetMap layer...
    </div>
  ),
});

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function HomePage() {
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [selectedIntersectionId, setSelectedIntersectionId] =
    useState("teen-patti");
  const [pickMode, setPickMode] = useState(false);
  const [pickedLocation, setPickedLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard`, {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`Backend responded with ${res.status}`);
      }
      const data: DashboardPayload = await res.json();
      setDashboard(data);
      setBackendError(null);
    } catch (err) {
      setBackendError(
        err instanceof Error
          ? `${err.message} — Make sure FastAPI is running on ${API_BASE_URL}`
          : "Unable to connect to backend"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <main className="min-h-screen bg-[#070d19] text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg bg-sky-500 px-2.5 py-1 text-xs font-extrabold tracking-wide text-slate-950">
                PROJECT FLOW
              </span>
              <h1 className="text-lg font-bold text-white sm:text-xl">
                Smart Mobility &amp; Road Safety — Jabalpur
              </h1>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Next.js Command Centre &middot; Python FastAPI Simulation Engine &middot;
              SQLite + Local Photo Storage &middot; OpenStreetMap
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                backendError
                  ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              <Server className="h-3.5 w-3.5" />
              {backendError ? "API Offline" : "FastAPI Connected (:8000)"}
            </span>
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <strong>Prototype Simulation Notice:</strong> Traffic volumes, adaptive
            signal timings, map geometry, and school commute safety scores displayed
            here are <strong>clearly simulated illustrative values</strong>—not live
            Jabalpur municipal camera feeds or automated AI computer vision.
          </div>
        </div>

        {backendError && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            {backendError}
          </div>
        )}

        {loading && !dashboard ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-400">
            Loading Jabalpur mobility telemetry...
          </div>
        ) : dashboard ? (
          <>
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Simulated Hourly Flow</span>
                  <Car className="h-4 w-4 text-sky-400" />
                </div>
                <div className="mt-2 text-2xl font-bold text-white">
                  {dashboard.kpis.simulated_hourly_volume.toLocaleString()} vph
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Across {dashboard.kpis.monitored_junctions} Jabalpur junctions
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Avg Simulated Junction Wait</span>
                  <Clock className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="mt-2 text-2xl font-bold text-emerald-400">
                  {dashboard.kpis.avg_junction_wait_seconds}s
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Adaptive split simulation active
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Open Citizen Hazards</span>
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                </div>
                <div className="mt-2 text-2xl font-bold text-rose-400">
                  {dashboard.kpis.active_citizen_hazards}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Saved in SQLite &amp; browser storage
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Avg School Route Safety</span>
                  <GraduationCap className="h-4 w-4 text-amber-400" />
                </div>
                <div className="mt-2 text-2xl font-bold text-white">
                  {dashboard.kpis.avg_school_route_safety}
                  <span className="text-sm font-normal text-slate-400">/100</span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Penalized by nearby active hazards
                </div>
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <JabalpurMap
                  apiBaseUrl={API_BASE_URL}
                  intersections={dashboard.intersections}
                  hazards={dashboard.hazards}
                  schoolRoutes={dashboard.school_routes}
                  selectedLocation={pickedLocation}
                  pickMode={pickMode}
                  onPickLocation={(lat, lng) => {
                    setPickedLocation({ lat, lng });
                    setPickMode(false);
                  }}
                  onSelectIntersection={(id) => setSelectedIntersectionId(id)}
                />
              </div>

              <div className="xl:col-span-5">
                <SignalSimulator
                  apiBaseUrl={API_BASE_URL}
                  intersections={dashboard.intersections}
                  selectedId={selectedIntersectionId}
                  onSelectId={setSelectedIntersectionId}
                  onSimulated={loadDashboard}
                />
              </div>
            </section>

            <section>
              <SchoolRoutesPanel
                apiBaseUrl={API_BASE_URL}
                routes={dashboard.school_routes}
              />
            </section>

            <section>
              <HazardForm
                apiBaseUrl={API_BASE_URL}
                hazards={dashboard.hazards}
                pickedLocation={pickedLocation}
                pickMode={pickMode}
                onTogglePickMode={() => setPickMode((v) => !v)}
                onHazardChanged={loadDashboard}
              />
            </section>
          </>
        ) : null}

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-4 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-sky-400" />
            <span>Project Flow — Jabalpur Smart Mobility Prototype</span>
          </div>
          <span>
            API Docs:{" "}
            <a
              href={`${API_BASE_URL}/docs`}
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 hover:underline"
            >
              {API_BASE_URL}/docs
            </a>
          </span>
        </footer>
      </div>
    </main>
  );
}
