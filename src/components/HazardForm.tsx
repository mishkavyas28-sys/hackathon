import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  MapPin,
  Trash2,
} from "lucide-react";
import { HazardReport } from "../types/mobility";

interface HazardFormProps {
  hazards: HazardReport[];
  pickedLocation: { lat: number; lng: number } | null;
  pickMode: boolean;
  onTogglePickMode: () => void;
  onAddHazard: (hazard: Omit<HazardReport, "id" | "status" | "created_at">) => void;
  onUpdateStatus: (id: string, status: HazardReport["status"]) => void;
  onDeleteHazard: (id: string) => void;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.readAsDataURL(file);
  });
}

export default function HazardForm({
  hazards,
  pickedLocation,
  pickMode,
  onTogglePickMode,
  onAddHazard,
  onUpdateStatus,
  onDeleteHazard,
}: HazardFormProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Pothole / Road Surface");
  const [severity, setSeverity] = useState<"Low" | "Medium" | "High">("High");
  const [locationName, setLocationName] = useState("Wright Town, Jabalpur");
  const [lat, setLat] = useState("23.1615");
  const [lng, setLng] = useState("79.9275");
  const [reporterName, setReporterName] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pickedLocation) {
      setLat(String(pickedLocation.lat));
      setLng(String(pickedLocation.lng));
    }
  }, [pickedLocation]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setError(null);

    try {
      let photoDataUrl: string | null = null;
      if (photo) {
        if (photo.size > 2 * 1024 * 1024) {
          throw new Error(
            "Please choose an image under 2 MB for browser localStorage persistence."
          );
        }
        photoDataUrl = await readFileAsDataUrl(photo);
      }

      onAddHazard({
        title: title.trim(),
        category,
        severity,
        location_name: locationName.trim(),
        lat: Number(lat),
        lng: Number(lng),
        description: description.trim(),
        reporter_name: reporterName.trim() || "Citizen Volunteer",
        photo_url: photoDataUrl,
      });

      setTitle("");
      setDescription("");
      setPhoto(null);
      setFeedback("Hazard report saved in browser storage & added to the Jabalpur map.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save hazard report"
      );
    }
  }

  return (
    <div className="hazard-grid">
      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title-row">
              <AlertTriangle size={16} className="text-rose" />
              <h2>Citizen Hazard-Report Form</h2>
            </div>
            <p className="panel-sub">
              Reports and photo previews persist locally in browser storage
              (localStorage).
            </p>
          </div>

          <button
            type="button"
            onClick={onTogglePickMode}
            className={`btn-secondary ${pickMode ? "active" : ""}`}
          >
            <MapPin size={14} />
            {pickMode ? "Picking on Map..." : "Pick Pin on Map"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="stack-form">
          <div className="field">
            <label htmlFor="haz-title">Hazard Title *</label>
            <input
              id="haz-title"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Broken streetlight near Civic Centre crossing"
              className="input"
            />
          </div>

          <div className="two-mini-grid">
            <div className="field">
              <label htmlFor="haz-category">Category</label>
              <select
                id="haz-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input"
              >
                <option>Pothole / Road Surface</option>
                <option>Streetlight Outage</option>
                <option>Missing Signage / Markings</option>
                <option>Footpath Obstruction</option>
                <option>Waterlogging / Drainage</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="haz-severity">Severity</label>
              <select
                id="haz-severity"
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as "Low" | "Medium" | "High")
                }
                className="input"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="three-mini-grid">
            <div className="field">
              <label htmlFor="haz-location">Area / Landmark *</label>
              <input
                id="haz-location"
                required
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="input"
              />
            </div>
            <div className="field">
              <label htmlFor="haz-lat">Latitude</label>
              <input
                id="haz-lat"
                type="number"
                step="0.00001"
                required
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="input"
              />
            </div>
            <div className="field">
              <label htmlFor="haz-lng">Longitude</label>
              <input
                id="haz-lng"
                type="number"
                step="0.00001"
                required
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="haz-desc">Description *</label>
            <textarea
              id="haz-desc"
              required
              minLength={5}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe impact on commuters, pedestrians, or school buses..."
              className="input"
            />
          </div>

          <div className="two-mini-grid">
            <div className="field">
              <label htmlFor="haz-reporter">Reporter Name</label>
              <input
                id="haz-reporter"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="Optional"
                className="input"
              />
            </div>

            <div className="field">
              <label>Photo Evidence (browser storage)</label>
              <label className="file-label">
                <Camera size={15} className="text-sky" />
                <span
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {photo ? photo.name : "Upload JPG / PNG (max 2 MB)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>

          {feedback && (
            <div className="success-banner">
              <CheckCircle2 size={16} />
              <span>{feedback}</span>
            </div>
          )}

          {error && <div className="error-banner">{error}</div>}

          <button type="submit" className="btn-primary-rose">
            Submit Citizen Hazard Report
          </button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Reported Jabalpur Road Hazards ({hazards.length})</h2>
            <p className="panel-sub">
              Live triage queue persisted in browser localStorage
            </p>
          </div>
        </div>

        <div className="hazards-list">
          {hazards.map((h) => (
            <article key={h.id} className="hazard-card">
              <div className="hazard-card-top">
                <div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <strong style={{ fontSize: 13.5, color: "#fff" }}>
                      {h.title}
                    </strong>
                    <span
                      className={`route-score-pill ${
                        h.severity === "High"
                          ? "band-risk"
                          : h.severity === "Medium"
                          ? "band-caution"
                          : "pill-sky"
                      }`}
                    >
                      {h.severity}
                    </span>
                  </div>
                  <div className="panel-sub">
                    {h.location_name} &middot; {h.category}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteHazard(h.id)}
                  title="Delete hazard"
                  className="delete-btn"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <p style={{ margin: "8px 0 0", fontSize: 12, color: "#cbd5e1" }}>
                {h.description}
              </p>

              {h.photo_url && (
                <img
                  src={h.photo_url}
                  alt={h.title}
                  className="hazard-photo"
                />
              )}

              <div className="hazard-footer">
                <span>By {h.reporter_name}</span>
                <div className="status-pills">
                  {(["open", "in_review", "resolved"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateStatus(h.id, st)}
                      className={`status-btn ${
                        h.status === st ? "active" : ""
                      }`}
                    >
                      {st.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
