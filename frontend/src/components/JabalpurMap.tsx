"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Intersection, HazardReport, SchoolRoute } from "@/types/mobility";

interface JabalpurMapProps {
  apiBaseUrl: string;
  intersections: Intersection[];
  hazards: HazardReport[];
  schoolRoutes: SchoolRoute[];
  selectedLocation: { lat: number; lng: number } | null;
  pickMode: boolean;
  onPickLocation: (lat: number, lng: number) => void;
  onSelectIntersection: (id: string) => void;
}

function congestionColor(level: string): string {
  switch (level) {
    case "Severe":
      return "#ef4444";
    case "High":
      return "#f97316";
    case "Moderate":
      return "#eab308";
    default:
      return "#22c55e";
  }
}

function severityColor(severity: string, status: string): string {
  if (status === "resolved") return "#64748b";
  if (severity === "High") return "#f43f5e";
  if (severity === "Medium") return "#f59e0b";
  return "#38bdf8";
}

function routeColor(score: number): string {
  if (score >= 80) return "#10b981";
  if (score >= 65) return "#f59e0b";
  return "#ef4444";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function JabalpurMap({
  apiBaseUrl,
  intersections,
  hazards,
  schoolRoutes,
  selectedLocation,
  pickMode,
  onPickLocation,
  onSelectIntersection,
}: JabalpurMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.LayerGroup | null>(null);
  const onPickRef = useRef(onPickLocation);
  const pickModeRef = useRef(pickMode);

  const [showSignals, setShowSignals] = useState(true);
  const [showHazards, setShowHazards] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);

  useEffect(() => {
    onPickRef.current = onPickLocation;
  }, [onPickLocation]);

  useEffect(() => {
    pickModeRef.current = pickMode;
  }, [pickMode]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [23.1686, 79.9339],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      if (pickModeRef.current) {
        onPickRef.current(
          Number(e.latlng.lat.toFixed(5)),
          Number(e.latlng.lng.toFixed(5))
        );
      }
    });

    mapRef.current = map;
    layersRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layersRef.current;
    if (!group) return;
    group.clearLayers();

    if (showRoutes) {
      schoolRoutes.forEach((route) => {
        const color = routeColor(route.effective_safety_score);
        const line = L.polyline(route.waypoints, {
          color,
          weight: 5,
          opacity: 0.85,
          dashArray: route.effective_safety_score < 70 ? "8, 6" : undefined,
        });
        line.bindPopup(
          `<div style="min-width:210px">
            <div style="font-weight:700;font-size:13px;margin-bottom:4px;">${escapeHtml(route.school_name)}</div>
            <div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">${escapeHtml(route.corridor_name)}</div>
            <div style="font-size:12px;">Safety Score: <strong style="color:${color}">${route.effective_safety_score}/100 (${escapeHtml(route.safety_band)})</strong></div>
            <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">Speed limit: ${route.speed_limit_kmh} km/h &middot; Footpath: ${route.footpath_coverage_pct}%</div>
          </div>`
        );
        line.addTo(group);
      });
    }

    if (showSignals) {
      intersections.forEach((sig) => {
        const color = congestionColor(sig.congestion_level);
        const icon = L.divIcon({
          className: "custom-signal-icon",
          html: `<div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;background:#0f172a;border:3px solid ${color};color:#f8fafc;font-size:10px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,0.6);">S</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = L.marker([sig.lat, sig.lng], { icon });
        marker.bindPopup(
          `<div style="min-width:220px">
            <div style="font-weight:700;font-size:13px;">${escapeHtml(sig.name)}</div>
            <div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">${escapeHtml(sig.corridor)}</div>
            <div style="font-size:12px;">Congestion: <strong style="color:${color}">${escapeHtml(sig.congestion_level)}</strong></div>
            <div style="font-size:11px;margin-top:4px;">Cycle: ${sig.cycle_seconds}s (N-S ${sig.ns_green_seconds}s / E-W ${sig.ew_green_seconds}s / Ped ${sig.ped_phase_seconds}s)</div>
            <div style="font-size:11px;color:#94a3b8;margin-top:2px;">Simulated avg wait: ${sig.avg_wait_seconds}s</div>
          </div>`
        );
        marker.on("click", () => onSelectIntersection(sig.id));
        marker.addTo(group);
      });
    }

    if (showHazards) {
      hazards.forEach((haz) => {
        const color = severityColor(haz.severity, haz.status);
        const icon = L.divIcon({
          className: "custom-hazard-icon",
          html: `<div style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:6px;background:${color};border:2px solid #ffffff;color:#0f172a;font-size:12px;font-weight:800;box-shadow:0 2px 8px rgba(0,0,0,0.6);">!</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        const imgTag = haz.photo_url
          ? `<img src="${apiBaseUrl}${escapeHtml(haz.photo_url)}" alt="Hazard" style="width:100%;max-height:110px;object-fit:cover;border-radius:6px;margin-top:6px;" />`
          : "";
        const marker = L.marker([haz.lat, haz.lng], { icon });
        marker.bindPopup(
          `<div style="min-width:210px">
            <div style="font-weight:700;font-size:13px;">${escapeHtml(haz.title)}</div>
            <div style="font-size:11px;color:#94a3b8;">${escapeHtml(haz.location_name)} &middot; ${escapeHtml(haz.severity)}</div>
            <div style="font-size:11px;margin-top:4px;color:#e2e8f0;">${escapeHtml(haz.description)}</div>
            ${imgTag}
          </div>`
        );
        marker.addTo(group);
      });
    }

    if (selectedLocation) {
      const pinIcon = L.divIcon({
        className: "custom-pick-icon",
        html: `<div style="width:20px;height:20px;border-radius:9999px;background:#38bdf8;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(56,189,248,0.35);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      L.marker([selectedLocation.lat, selectedLocation.lng], { icon: pinIcon })
        .bindPopup("New hazard pin location")
        .addTo(group);
    }
  }, [
    apiBaseUrl,
    hazards,
    intersections,
    schoolRoutes,
    selectedLocation,
    showHazards,
    showRoutes,
    showSignals,
    onSelectIntersection,
  ]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">
            Jabalpur Illustrative Mobility Map (OpenStreetMap + Leaflet)
          </h2>
          <p className="text-xs text-slate-400">
            {pickMode
              ? "Click anywhere on the Jabalpur map to set coordinates for your hazard report."
              : "Click signal circles (S), hazard pins (!), or school commute corridors for live details."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowSignals((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 font-medium transition ${
              showSignals
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-slate-700 bg-slate-800 text-slate-400"
            }`}
          >
            Signals ({intersections.length})
          </button>
          <button
            type="button"
            onClick={() => setShowHazards((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 font-medium transition ${
              showHazards
                ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                : "border-slate-700 bg-slate-800 text-slate-400"
            }`}
          >
            Hazards ({hazards.length})
          </button>
          <button
            type="button"
            onClick={() => setShowRoutes((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 font-medium transition ${
              showRoutes
                ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                : "border-slate-700 bg-slate-800 text-slate-400"
            }`}
          >
            School Corridors ({schoolRoutes.length})
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className={`h-[420px] w-full overflow-hidden rounded-xl border ${
          pickMode ? "cursor-crosshair border-sky-400" : "border-slate-800"
        }`}
      />

      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
          Low Congestion / Safe Route
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400" />
          Moderate / Caution
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-rose-500" />
          High / Severe / High-Severity Hazard
        </span>
      </div>
    </div>
  );
}
