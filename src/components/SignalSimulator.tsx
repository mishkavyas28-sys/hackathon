import React, { useEffect, useState } from "react";
import { Activity, Siren, Sliders } from "lucide-react";
import { Intersection, SimulationMetrics } from "../types/mobility";

interface SignalSimulatorProps {
  intersections: Intersection[];
  selectedId: string;
  onSelectId: (id: string) => void;
  onSimulate: (
    intersectionId: string,
    nsFlow: number,
    ewFlow: number,
    pedSurge: number,
    emergencyPriority: boolean
  ) => SimulationMetrics;
}

export default function SignalSimulator({
  intersections,
  selectedId,
  onSelectId,
  onSimulate,
}: SignalSimulatorProps) {
  const current =
    intersections.find((item) => item.id === selectedId) ?? intersections[0];

  const [nsFlow, setNsFlow] = useState(1420);
  const [ewFlow, setEwFlow] = useState(980);
  const [pedSurge, setPedSurge] = useState(38);
  const [emergencyPriority, setEmergencyPriority] = useState(false);
  const [lastMetrics, setLastMetrics] = useState<SimulationMetrics | null>(null);

  useEffect(() => {
    if (!current) return;
    setNsFlow(current.ns_flow_vph);
    setEwFlow(current.ew_flow_vph);
    setPedSurge(current.pedestrian_surge);
    setEmergencyPriority(current.emergency_priority);
    setLastMetrics(null);
  }, [current?.id]);

  if (!current) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const metrics = onSimulate(
      current.id,
      nsFlow,
      ewFlow,
      pedSurge,
      emergencyPriority
    );
    setLastMetrics(metrics);
  }

  const cycle = lastMetrics?.cycle_seconds ?? current.cycle_seconds;
  const nsGreen = lastMetrics?.ns_green_seconds ?? current.ns_green_seconds;
  const ewGreen = lastMetrics?.ew_green_seconds ?? current.ew_green_seconds;
  const pedPhase = lastMetrics?.ped_phase_seconds ?? current.ped_phase_seconds;
  const avgWait = lastMetrics?.avg_wait_seconds ?? current.avg_wait_seconds;
  const congestion = lastMetrics?.congestion_level ?? current.congestion_level;

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <div className="panel-title-row">
            <Sliders size={16} className="text-sky" />
            <h2>Interactive Adaptive Traffic-Signal Simulator</h2>
          </div>
          <p className="panel-sub">
            Test simulated queue-proportional green splits and emergency
            green-wave priority at Jabalpur junctions.
          </p>
        </div>
        <span className="pill-sky">React Simulation Engine</span>
      </div>

      <form onSubmit={handleSubmit} className="stack-form">
        <div className="field">
          <label htmlFor="sim-junction">Select Jabalpur Junction</label>
          <select
            id="sim-junction"
            value={current.id}
            onChange={(e) => onSelectId(e.target.value)}
            className="input"
          >
            {intersections.map((sig) => (
              <option key={sig.id} value={sig.id}>
                {sig.name} ({sig.corridor})
              </option>
            ))}
          </select>
        </div>

        <div className="two-mini-grid">
          <div className="slider-box">
            <div className="slider-head">
              <span>North–South Volume</span>
              <strong className="text-emerald">{nsFlow} vph</strong>
            </div>
            <input
              type="range"
              min={200}
              max={2800}
              step={50}
              value={nsFlow}
              onChange={(e) => setNsFlow(Number(e.target.value))}
            />
          </div>

          <div className="slider-box">
            <div className="slider-head">
              <span>East–West Volume</span>
              <strong className="text-amber">{ewFlow} vph</strong>
            </div>
            <input
              type="range"
              min={200}
              max={2800}
              step={50}
              value={ewFlow}
              onChange={(e) => setEwFlow(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="two-mini-grid">
          <div className="slider-box">
            <div className="slider-head">
              <span>Pedestrian Crossing Surge</span>
              <strong className="text-sky">{pedSurge}%</strong>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={pedSurge}
              onChange={(e) => setPedSurge(Number(e.target.value))}
            />
          </div>

          <label className="checkbox-box">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Siren size={16} className="text-rose" />
              <div>
                <div className="cb-title">Emergency Green-Wave</div>
                <div className="cb-sub">
                  Prioritize primary ambulance/fire corridor
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={emergencyPriority}
              onChange={(e) => setEmergencyPriority(e.target.checked)}
            />
          </label>
        </div>

        <button type="submit" className="btn-primary-sky">
          <Activity size={16} />
          Run Adaptive Signal Simulation
        </button>
      </form>

      <div className="split-card">
        <div className="split-head">
          <span>Simulated Signal Split ({cycle}s cycle)</span>
          <span>
            Congestion: <strong style={{ color: "#fff" }}>{congestion}</strong>{" "}
            &middot; Avg Wait:{" "}
            <strong className="text-emerald">{avgWait}s</strong>
          </span>
        </div>

        <div className="split-bar">
          <div
            style={{ width: `${(nsGreen / cycle) * 100}%` }}
            className="seg-ns"
          >
            N-S {nsGreen}s
          </div>
          <div
            style={{ width: `${(ewGreen / cycle) * 100}%` }}
            className="seg-ew"
          >
            E-W {ewGreen}s
          </div>
          <div
            style={{ width: `${(pedPhase / cycle) * 100}%` }}
            className="seg-ped"
          >
            Ped {pedPhase}s
          </div>
        </div>

        {lastMetrics && (
          <p className="reduction-note">
            Simulated wait reduced by{" "}
            <strong>{lastMetrics.estimated_wait_reduction_pct}%</strong>{" "}
            compared to fixed-time baseline (
            {lastMetrics.baseline_fixed_wait_seconds}s &rarr;{" "}
            {lastMetrics.avg_wait_seconds}s).
          </p>
        )}
      </div>
    </div>
  );
}
