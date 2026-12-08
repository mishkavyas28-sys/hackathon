import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Car,
  CheckCircle2,
  Clock,
  GraduationCap,
  Info,
  RotateCcw,
} from "lucide-react";
import HazardForm from "./components/HazardForm";
import JabalpurMap from "./components/JabalpurMap";
import SchoolRoutesPanel from "./components/SchoolRoutesPanel";
import SignalSimulator from "./components/SignalSimulator";
import {
  INITIAL_HAZARDS,
  INITIAL_INTERSECTIONS,
  SCHOOL_ROUTES_BASE,
  computeAdaptiveTiming,
  scoreSchoolRoute,
} from "./data/jabalpurSeed";
import { HazardReport, Intersection, SimulationMetrics } from "./types/mobility";

const HAZARDS_STORAGE_KEY = "project_flow_jabalpur_hazards_v2";
const SIGNALS_STORAGE_KEY = "project_flow_jabalpur_signals_v2";

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [intersections, setIntersections] = useState<Intersection[]>(() =>
    loadStored(SIGNALS_STORAGE_KEY, INITIAL_INTERSECTIONS)
  );
  const [hazards, setHazards] = useState<HazardReport[]>(() =>
    loadStored(HAZARDS_STORAGE_KEY, INITIAL_HAZARDS)
  );
  const [selectedIntersectionId, setSelectedIntersectionId] =
    useState("teen-patti");
  const [pickMode, setPickMode] = useState(false);
  const [pickedLocation, setPickedLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SIGNALS_STORAGE_KEY, JSON.stringify(intersections));
    } catch {
      // ignore storage errors
    }
  }, [intersections]);

  useEffect(() => {
    try {
      localStorage.setItem(HAZARDS_STORAGE_KEY, JSON.stringify(hazards));
    } catch {
      // ignore storage errors
    }
  }, [hazards]);

  const schoolRoutes = useMemo(
    () =>
      SCHOOL_ROUTES_BASE.map((route) =>
        scoreSchoolRoute(route, hazards, "morning_peak", false)
      ),
    [hazards]
  );

  const kpis = useMemo(() => {
    const totalVph = intersections.reduce(
      (sum, i) => sum + i.ns_flow_vph + i.ew_flow_vph,
      0
    );
    const avgWait = Number(
      (
        intersections.reduce((sum, i) => sum + i.avg_wait_seconds, 0) /
        Math.max(1, intersections.length)
      ).toFixed(1)
    );
    const openHazards = hazards.filter((h) => h.status !== "resolved").length;
    const avgSchoolSafety = Number(
      (
        schoolRoutes.reduce((sum, r) => sum + r.effective_safety_score, 0) /
        Math.max(1, schoolRoutes.length)
      ).toFixed(1)
    );
    return {
      monitoredJunctions: intersections.length,
      totalVph,
      avgWait,
      openHazards,
      avgSchoolSafety,
    };
  }, [hazards, intersections, schoolRoutes]);

  function handleSimulateSignal(
    intersectionId: string,
    nsFlow: number,
    ewFlow: number,
    pedSurge: number,
    emergencyPriority: boolean
  ): SimulationMetrics {
    const metrics = computeAdaptiveTiming(
      nsFlow,
      ewFlow,
      pedSurge,
      emergencyPriority
    );
    const now = new Date().toISOString();
    setIntersections((prev) =>
      prev.map((item) =>
        item.id === intersectionId
          ? {
              ...item,
              ns_flow_vph: nsFlow,
              ew_flow_vph: ewFlow,
              pedestrian_surge: pedSurge,
              emergency_priority: emergencyPriority,
              cycle_seconds: metrics.cycle_seconds,
              ns_green_seconds: metrics.ns_green_seconds,
              ew_green_seconds: metrics.ew_green_seconds,
              ped_phase_seconds: metrics.ped_phase_seconds,
              avg_wait_seconds: metrics.avg_wait_seconds,
              congestion_level: metrics.congestion_level,
              updated_at: now,
            }
          : item
      )
    );
    return metrics;
  }

  function handleAddHazard(
    payload: Omit<HazardReport, "id" | "status" | "created_at">
  ) {
    const newItem: HazardReport = {
      ...payload,
      id: `haz-${Date.now().toString(36)}`,
      status: "open",
      created_at: new Date().toISOString(),
    };
    setHazards((prev) => [newItem, ...prev]);
  }

  function handleUpdateHazardStatus(
    id: string,
    status: HazardReport["status"]
  ) {
    setHazards((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status } : h))
    );
  }

  function handleDeleteHazard(id: string) {
    setHazards((prev) => prev.filter((h) => h.id !== id));
  }

  function handleResetDemo() {
    setIntersections(INITIAL_INTERSECTIONS);
    setHazards(INITIAL_HAZARDS);
    setPickedLocation(null);
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      <header className="site-header">
        <div className="container header-inner">
          <div>
            <div className="brand-row">
              <span className="brand-pill">PROJECT FLOW</span>
              <h1>Smart Mobility &amp; Road Safety — Jabalpur</h1>
            </div>
            <p className="subtitle">
              React Command Centre &middot; Interactive Signal Simulation &middot;
              Browser Storage &middot; OpenStreetMap + Leaflet
            </p>
          </div>

          <div className="header-actions">
            <span className="status-badge">
              <CheckCircle2 size={14} />
              React App Live (Browser Storage)
            </span>
            <button
              type="button"
              onClick={handleResetDemo}
              className="btn-secondary"
            >
              <RotateCcw size={14} />
              Reset Demo Data
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content">
        <div className="notice-banner">
          <Info size={16} className="text-amber" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Prototype Simulation Notice:</strong> Traffic volumes,
            adaptive signal timings, map geometry, and school commute safety
            scores displayed here are{" "}
            <strong>clearly simulated illustrative values</strong>—not live
            Jabalpur municipal camera feeds or automated AI computer vision.
          </div>
        </div>

        <section className="kpi-grid">
          <article className="kpi-card">
            <div className="kpi-top">
              <span>Simulated Hourly Flow</span>
              <Car size={16} className="text-sky" />
            </div>
            <div className="kpi-value">
              {kpis.totalVph.toLocaleString()} vph
            </div>
            <div className="kpi-sub">
              Across {kpis.monitoredJunctions} Jabalpur junctions
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span>Avg Simulated Junction Wait</span>
              <Clock size={16} className="text-emerald" />
            </div>
            <div className="kpi-value text-emerald">{kpis.avgWait}s</div>
            <div className="kpi-sub">Adaptive split simulation active</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span>Open Citizen Hazards</span>
              <AlertTriangle size={16} className="text-rose" />
            </div>
            <div className="kpi-value text-rose">{kpis.openHazards}</div>
            <div className="kpi-sub">Saved in browser localStorage</div>
          </article>

          <article className="kpi-card">
            <div className="kpi-top">
              <span>Avg School Route Safety</span>
              <GraduationCap size={16} className="text-amber" />
            </div>
            <div className="kpi-value">
              {kpis.avgSchoolSafety}
              <span
                style={{ fontSize: 13, fontWeight: 400, color: "#94a3b8" }}
              >
                /100
              </span>
            </div>
            <div className="kpi-sub">Penalized by nearby active hazards</div>
          </article>
        </section>

        <section className="two-col-grid">
          <JabalpurMap
            intersections={intersections}
            hazards={hazards}
            schoolRoutes={schoolRoutes}
            selectedLocation={pickedLocation}
            pickMode={pickMode}
            onPickLocation={(lat, lng) => {
              setPickedLocation({ lat, lng });
              setPickMode(false);
            }}
            onSelectIntersection={(id) => setSelectedIntersectionId(id)}
          />

          <SignalSimulator
            intersections={intersections}
            selectedId={selectedIntersectionId}
            onSelectId={setSelectedIntersectionId}
            onSimulate={handleSimulateSignal}
          />
        </section>

        <SchoolRoutesPanel routes={schoolRoutes} hazards={hazards} />

        <HazardForm
          hazards={hazards}
          pickedLocation={pickedLocation}
          pickMode={pickMode}
          onTogglePickMode={() => setPickMode((v) => !v)}
          onAddHazard={handleAddHazard}
          onUpdateStatus={handleUpdateHazardStatus}
          onDeleteHazard={handleDeleteHazard}
        />

        <footer className="site-footer">
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Activity size={14} className="text-sky" />
            <span>
              Project Flow — Jabalpur Smart Mobility Prototype (Pure React)
            </span>
          </div>
          <span>Powered by React + Vite + Leaflet / OpenStreetMap</span>
        </footer>
      </main>
    </div>
  );
}
