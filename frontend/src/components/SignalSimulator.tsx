"use client";

import React, { useEffect, useState } from "react";
import { Activity, Siren, Sliders } from "lucide-react";
import { Intersection } from "@/types/mobility";

interface SignalSimulatorProps {
  apiBaseUrl: string;
  intersections: Intersection[];
  selectedId: string;
  onSelectId: (id: string) => void;
  onSimulated: () => Promise<void>;
}

interface SimMetrics {
  cycle_seconds: number;
  ns_green_seconds: number;
  ew_green_seconds: number;
  ped_phase_seconds: number;
  avg_wait_seconds: number;
  baseline_fixed_wait_seconds: number;
  estimated_wait_reduction_pct: number;
  congestion_level: string;
}

export default function SignalSimulator({
  apiBaseUrl,
  intersections,
  selectedId,
  onSelectId,
  onSimulated,
}: SignalSimulatorProps) {
  const current =
    intersections.find((item) => item.id === selectedId) ?? intersections[0];

  const [nsFlow, setNsFlow] = useState(1400);
  const [ewFlow, setEwFlow] = useState(980);
  const [pedSurge, setPedSurge] = useState(35);
  const [emergencyPriority, setEmergencyPriority] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastMetrics, setLastMetrics] = useState<SimMetrics | null>(null);

  useEffect(() => {
    if (!current) return;
    setNsFlow(current.ns_flow_vph);
    setEwFlow(current.ew_flow_vph);
    setPedSurge(current.pedestrian_surge);
    setEmergencyPriority(Boolean(current.emergency_priority));
    setLastMetrics(null);
  }, [current?.id]);

  if (!current) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 text-sm text-slate-400">
        Loading intersections...
      </div>
    );
  }

  async function runSimulation(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiBaseUrl}/api/signals/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intersection_id: current.id,
          ns_flow_vph: nsFlow,
          ew_flow_vph: ewFlow,
          pedestrian_surge: pedSurge,
          emergency_priority: emergencyPriority,
        }),
      });
      if (!res.ok) {
        throw new Error(`Simulation request failed (${res.status})`);
      }
      const data = await res.json();
      setLastMetrics(data.simulation_metrics);
      await onSimulated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not reach Python backend"
      );
    } finally {
      setLoading(false);
    }
  }

  const cycle = lastMetrics?.cycle_seconds ?? current.cycle_seconds;
  const nsGreen = lastMetrics?.ns_green_seconds ?? current.ns_green_seconds;
  const ewGreen = lastMetrics?.ew_green_seconds ?? current.ew_green_seconds;
  const pedPhase = lastMetrics?.ped_phase_seconds ?? current.ped_phase_seconds;
  const avgWait = lastMetrics?.avg_wait_seconds ?? current.avg_wait_seconds;
  const congestion = lastMetrics?.congestion_level ?? current.congestion_level;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-sky-400" />
            <h2 className="text-base font-semibold text-white">
              Interactive Adaptive Traffic-Signal Simulator
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Test simulated queue-proportional green splits and emergency green-wave
            priority at Jabalpur junctions.
          </p>
        </div>
        <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
          Python FastAPI Engine
        </span>
      </div>

      <form onSubmit={runSimulation} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Select Jabalpur Junction
          </label>
          <select
            value={current.id}
            onChange={(e) => onSelectId(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
          >
            {intersections.map((sig) => (
              <option key={sig.id} value={sig.id}>
                {sig.name} ({sig.corridor})
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-300">North–South Volume</span>
              <span className="font-semibold text-emerald-400">{nsFlow} vph</span>
            </div>
            <input
              type="range"
              min={200}
              max={2800}
              step={50}
              value={nsFlow}
              onChange={(e) => setNsFlow(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-300">East–West Volume</span>
              <span className="font-semibold text-amber-400">{ewFlow} vph</span>
            </div>
            <input
              type="range"
              min={200}
              max={2800}
              step={50}
              value={ewFlow}
              onChange={(e) => setEwFlow(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-300">Pedestrian Crossing Surge</span>
              <span className="font-semibold text-sky-400">{pedSurge}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={pedSurge}
              onChange={(e) => setPedSurge(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="flex items-center gap-2">
              <Siren className="h-4 w-4 text-rose-400" />
              <div>
                <div className="text-xs font-medium text-white">
                  Emergency Green-Wave
                </div>
                <div className="text-[11px] text-slate-400">
                  Prioritize primary ambulance/fire corridor
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={emergencyPriority}
              onChange={(e) => setEmergencyPriority(e.target.checked)}
              className="h-4 w-4 accent-rose-500"
            />
          </label>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60"
        >
          <Activity className="h-4 w-4" />
          {loading ? "Simulating Signal Timing..." : "Run Adaptive Signal Simulation"}
        </button>
      </form>

      <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-300">
            Simulated Signal Split ({cycle}s cycle)
          </span>
          <span className="text-slate-400">
            Congestion:{" "}
            <strong className="text-white">{congestion}</strong> &middot; Avg Wait:{" "}
            <strong className="text-emerald-400">{avgWait}s</strong>
          </span>
        </div>

        <div className="flex h-6 w-full overflow-hidden rounded-lg bg-slate-800 text-[11px] font-semibold">
          <div
            style={{ width: `${(nsGreen / cycle) * 100}%` }}
            className="flex items-center justify-center bg-emerald-500 text-slate-950"
          >
            N-S {nsGreen}s
          </div>
          <div
            style={{ width: `${(ewGreen / cycle) * 100}%` }}
            className="flex items-center justify-center bg-amber-400 text-slate-950"
          >
            E-W {ewGreen}s
          </div>
          <div
            style={{ width: `${(pedPhase / cycle) * 100}%` }}
            className="flex items-center justify-center bg-sky-400 text-slate-950"
          >
            Ped {pedPhase}s
          </div>
        </div>

        {lastMetrics && (
          <p className="mt-2.5 text-xs text-emerald-300">
            Simulated wait reduced by{" "}
            <strong>{lastMetrics.estimated_wait_reduction_pct}%</strong> compared
            to fixed-time baseline ({lastMetrics.baseline_fixed_wait_seconds}s →{" "}
            {lastMetrics.avg_wait_seconds}s).
          </p>
        )}
      </div>
    </div>
  );
}
