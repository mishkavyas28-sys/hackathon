"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Camera, CheckCircle2, MapPin, Trash2 } from "lucide-react";
import { HazardReport } from "@/types/mobility";

interface HazardFormProps {
  apiBaseUrl: string;
  hazards: HazardReport[];
  pickedLocation: { lat: number; lng: number } | null;
  pickMode: boolean;
  onTogglePickMode: () => void;
  onHazardChanged: () => Promise<void>;
}

const LOCAL_STORAGE_KEY = "project_flow_jabalpur_hazards_v1";

export default function HazardForm({
  apiBaseUrl,
  hazards,
  pickedLocation,
  pickMode,
  onTogglePickMode,
  onHazardChanged,
}: HazardFormProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Pothole / Road Surface");
  const [severity, setSeverity] = useState("High");
  const [locationName, setLocationName] = useState("Wright Town, Jabalpur");
  const [lat, setLat] = useState("23.1615");
  const [lng, setLng] = useState("79.9275");
  const [reporterName, setReporterName] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pickedLocation) {
      setLat(String(pickedLocation.lat));
      setLng(String(pickedLocation.lng));
    }
  }, [pickedLocation]);

  useEffect(() => {
    if (hazards.length > 0 && typeof window !== "undefined") {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(hazards));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [hazards]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("category", category);
      formData.append("severity", severity);
      formData.append("location_name", locationName);
      formData.append("lat", lat);
      formData.append("lng", lng);
      formData.append("description", description);
      formData.append("reporter_name", reporterName || "Citizen Volunteer");
      if (photo) {
        formData.append("photo", photo);
      }

      const res = await fetch(`${apiBaseUrl}/api/hazards`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || `Upload failed (${res.status})`);
      }

      setTitle("");
      setDescription("");
      setPhoto(null);
      setFeedback("Hazard report saved to SQLite backend & synced to browser storage.");
      await onHazardChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit hazard report"
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      await fetch(`${apiBaseUrl}/api/hazards/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await onHazardChanged();
    } catch {
      // ignore transient error
    }
  }

  async function deleteHazard(id: string) {
    try {
      await fetch(`${apiBaseUrl}/api/hazards/${id}`, {
        method: "DELETE",
      });
      await onHazardChanged();
    } catch {
      // ignore transient error
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-400" />
              <h2 className="text-base font-semibold text-white">
                Citizen Hazard-Report Form
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Reports persist in SQLite + local photo storage and mirror to browser
              storage.
            </p>
          </div>
          <button
            type="button"
            onClick={onTogglePickMode}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              pickMode
                ? "border-sky-400 bg-sky-500/20 text-sky-200"
                : "border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600"
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            {pickMode ? "Picking on Map..." : "Pick Pin on Map"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Hazard Title *
            </label>
            <input
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Broken streetlight near Civic Centre crossing"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
              >
                <option>Pothole / Road Surface</option>
                <option>Streetlight Outage</option>
                <option>Missing Signage / Markings</option>
                <option>Footpath Obstruction</option>
                <option>Waterlogging / Drainage</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Severity
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Area / Landmark *
              </label>
              <input
                required
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Latitude
              </label>
              <input
                type="number"
                step="0.00001"
                required
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Longitude
              </label>
              <input
                type="number"
                step="0.00001"
                required
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Description *
            </label>
            <textarea
              required
              minLength={5}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe impact on commuters, pedestrians, or school buses..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Reporter Name
              </label>
              <input
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Photo Evidence (local storage)
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 hover:border-sky-500">
                <Camera className="h-4 w-4 text-sky-400" />
                <span className="truncate">
                  {photo ? photo.name : "Upload JPG / PNG (max 5 MB)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>

          {feedback && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:opacity-60"
          >
            {submitting ? "Submitting Report..." : "Submit Citizen Hazard Report"}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">
              Reported Jabalpur Road Hazards ({hazards.length})
            </h3>
            <p className="text-xs text-slate-400">
              Live triage queue synced with SQLite and browser localStorage
            </p>
          </div>
        </div>

        <div className="max-h-[470px] space-y-3 overflow-y-auto pr-1">
          {hazards.map((h) => (
            <div
              key={h.id}
              className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">
                      {h.title}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        h.severity === "High"
                          ? "bg-rose-500/20 text-rose-300"
                          : h.severity === "Medium"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-sky-500/20 text-sky-300"
                      }`}
                    >
                      {h.severity}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    {h.location_name} &middot; {h.category}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => deleteHazard(h.id)}
                  title="Delete hazard"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="mt-2 text-xs text-slate-300">{h.description}</p>

              {h.photo_url && (
                <img
                  src={`${apiBaseUrl}${h.photo_url}`}
                  alt={h.title}
                  className="mt-2.5 max-h-36 w-full rounded-lg border border-slate-800 object-cover"
                />
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
                <span>By {h.reporter_name}</span>
                <div className="flex items-center gap-1.5">
                  {(["open", "in_review", "resolved"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateStatus(h.id, st)}
                      className={`rounded-md px-2 py-0.5 font-medium capitalize transition ${
                        h.status === st
                          ? "bg-sky-500 text-slate-950"
                          : "bg-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {st.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
