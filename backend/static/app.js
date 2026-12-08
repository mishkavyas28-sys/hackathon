(() => {
  const LOCAL_STORAGE_KEY = "project_flow_jabalpur_hazards_v1";

  const state = {
    dashboard: null,
    selectedIntersectionId: "teen-patti",
    selectedRouteId: "",
    routeScenario: {
      time_of_day: "morning_peak",
      rain_mode: false,
      crossing_guard_active: true,
    },
    evaluatedRoute: null,
    showSignals: true,
    showHazards: true,
    showRoutes: true,
    pickMode: false,
    pickedLocation: null,
    lastSimMetrics: null,
  };

  let map = null;
  let layerGroup = null;

  function escapeHtml(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function congestionColor(level) {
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

  function severityColor(severity, status) {
    if (status === "resolved") return "#64748b";
    if (severity === "High") return "#f43f5e";
    if (severity === "Medium") return "#f59e0b";
    return "#38bdf8";
  }

  function routeColor(score) {
    if (score >= 80) return "#10b981";
    if (score >= 65) return "#f59e0b";
    return "#ef4444";
  }

  function initMap() {
    if (map || typeof L === "undefined") return;
    map = L.map("jabalpur-map", {
      center: [23.1686, 79.9339],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    layerGroup = L.layerGroup().addTo(map);

    map.on("click", (e) => {
      if (!state.pickMode) return;
      const lat = Number(e.latlng.lat.toFixed(5));
      const lng = Number(e.latlng.lng.toFixed(5));
      state.pickedLocation = { lat, lng };
      state.pickMode = false;
      document.getElementById("haz-lat").value = String(lat);
      document.getElementById("haz-lng").value = String(lng);
      updatePickUI();
      renderMapLayers();
    });
  }

  function updatePickUI() {
    const btn = document.getElementById("pick-pin-btn");
    const box = document.getElementById("jabalpur-map");
    const hint = document.getElementById("map-hint");
    if (state.pickMode) {
      btn.textContent = "Picking on Map...";
      btn.classList.add("active");
      box.classList.add("pick-active");
      hint.textContent = "Click anywhere on the Jabalpur map to set coordinates for your hazard report.";
    } else {
      btn.textContent = "Pick Pin on Map";
      btn.classList.remove("active");
      box.classList.remove("pick-active");
      hint.textContent = "Click signal circles (S), hazard pins (!), or school commute corridors for live details.";
    }
  }

  function renderMapLayers() {
    if (!layerGroup || !state.dashboard) return;
    layerGroup.clearLayers();

    const { intersections, hazards, school_routes: routes } = state.dashboard;

    if (state.showRoutes) {
      routes.forEach((route) => {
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
        line.addTo(layerGroup);
      });
    }

    if (state.showSignals) {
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
        marker.on("click", () => {
          state.selectedIntersectionId = sig.id;
          state.lastSimMetrics = null;
          syncSimulatorForm();
        });
        marker.addTo(layerGroup);
      });
    }

    if (state.showHazards) {
      hazards.forEach((haz) => {
        const color = severityColor(haz.severity, haz.status);
        const icon = L.divIcon({
          className: "custom-hazard-icon",
          html: `<div style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:6px;background:${color};border:2px solid #ffffff;color:#0f172a;font-size:12px;font-weight:800;box-shadow:0 2px 8px rgba(0,0,0,0.6);">!</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        const imgTag = haz.photo_url
          ? `<img src="${escapeHtml(haz.photo_url)}" alt="Hazard" style="width:100%;max-height:110px;object-fit:cover;border-radius:6px;margin-top:6px;" />`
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
        marker.addTo(layerGroup);
      });
    }

    if (state.pickedLocation) {
      const pinIcon = L.divIcon({
        className: "custom-pick-icon",
        html: `<div style="width:20px;height:20px;border-radius:9999px;background:#38bdf8;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(56,189,248,0.35);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      L.marker([state.pickedLocation.lat, state.pickedLocation.lng], { icon: pinIcon })
        .bindPopup("New hazard pin location")
        .addTo(layerGroup);
    }
  }

  function renderKPIs() {
    const { kpis, intersections, hazards, school_routes: routes } = state.dashboard;
    document.getElementById("kpi-flow").textContent = `${kpis.simulated_hourly_volume.toLocaleString()} vph`;
    document.getElementById("kpi-junctions").textContent = `Across ${kpis.monitored_junctions} Jabalpur junctions`;
    document.getElementById("kpi-wait").textContent = `${kpis.avg_junction_wait_seconds}s`;
    document.getElementById("kpi-hazards").textContent = String(kpis.active_citizen_hazards);
    document.getElementById("kpi-safety").innerHTML = `${kpis.avg_school_route_safety}<span style="font-size:13px;font-weight:400;color:#94a3b8">/100</span>`;

    document.getElementById("toggle-signals").textContent = `Signals (${intersections.length})`;
    document.getElementById("toggle-hazards").textContent = `Hazards (${hazards.length})`;
    document.getElementById("toggle-routes").textContent = `School Corridors (${routes.length})`;
  }

  function syncSimulatorForm() {
    const intersections = state.dashboard?.intersections || [];
    const select = document.getElementById("sim-junction");
    select.innerHTML = intersections
      .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} (${escapeHtml(s.corridor)})</option>`)
      .join("");

    const current = intersections.find((s) => s.id === state.selectedIntersectionId) || intersections[0];
    if (!current) return;
    state.selectedIntersectionId = current.id;
    select.value = current.id;

    document.getElementById("sim-ns").value = current.ns_flow_vph;
    document.getElementById("sim-ew").value = current.ew_flow_vph;
    document.getElementById("sim-ped").value = current.pedestrian_surge;
    document.getElementById("sim-emergency").checked = Boolean(current.emergency_priority);

    updateSliderLabels();
    renderSplitCard(current, state.lastSimMetrics);
  }

  function updateSliderLabels() {
    document.getElementById("ns-val").textContent = `${document.getElementById("sim-ns").value} vph`;
    document.getElementById("ew-val").textContent = `${document.getElementById("sim-ew").value} vph`;
    document.getElementById("ped-val").textContent = `${document.getElementById("sim-ped").value}%`;
  }

  function renderSplitCard(intersection, metrics) {
    const cycle = metrics?.cycle_seconds ?? intersection.cycle_seconds;
    const ns = metrics?.ns_green_seconds ?? intersection.ns_green_seconds;
    const ew = metrics?.ew_green_seconds ?? intersection.ew_green_seconds;
    const ped = metrics?.ped_phase_seconds ?? intersection.ped_phase_seconds;
    const wait = metrics?.avg_wait_seconds ?? intersection.avg_wait_seconds;
    const congestion = metrics?.congestion_level ?? intersection.congestion_level;

    document.getElementById("split-cycle").textContent = `Simulated Signal Split (${cycle}s cycle)`;
    document.getElementById("split-meta").innerHTML = `Congestion: <strong style="color:#fff">${escapeHtml(congestion)}</strong> &middot; Avg Wait: <strong class="text-emerald">${wait}s</strong>`;

    const barNs = document.getElementById("bar-ns");
    const barEw = document.getElementById("bar-ew");
    const barPed = document.getElementById("bar-ped");

    barNs.style.width = `${(ns / cycle) * 100}%`;
    barNs.textContent = `N-S ${ns}s`;
    barEw.style.width = `${(ew / cycle) * 100}%`;
    barEw.textContent = `E-W ${ew}s`;
    barPed.style.width = `${(ped / cycle) * 100}%`;
    barPed.textContent = `Ped ${ped}s`;

    const note = document.getElementById("split-reduction");
    if (metrics) {
      note.classList.remove("hidden");
      note.innerHTML = `Simulated wait reduced by <strong>${metrics.estimated_wait_reduction_pct}%</strong> compared to fixed-time baseline (${metrics.baseline_fixed_wait_seconds}s &rarr; ${metrics.avg_wait_seconds}s).`;
    } else {
      note.classList.add("hidden");
    }
  }

  function renderSchoolRoutes() {
    const routes = state.dashboard?.school_routes || [];
    if (!routes.length) return;

    if (!state.selectedRouteId) {
      state.selectedRouteId = routes[0].id;
      state.routeScenario.crossing_guard_active = Boolean(routes[0].crossing_guards);
    }

    const listEl = document.getElementById("routes-list");
    listEl.innerHTML = routes
      .map((r) => {
        const active = r.id === state.selectedRouteId ? "active" : "";
        const bandClass =
          r.effective_safety_score >= 80
            ? "band-safe"
            : r.effective_safety_score >= 65
            ? "band-caution"
            : "band-risk";
        return `
          <button type="button" class="route-item ${active}" data-route-id="${escapeHtml(r.id)}">
            <div class="route-item-top">
              <span>${escapeHtml(r.school_name)}</span>
              <span class="route-score-pill ${bandClass}">${r.effective_safety_score}/100</span>
            </div>
            <div class="panel-sub">${escapeHtml(r.corridor_name)} &middot; ${r.distance_km} km</div>
          </button>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-route-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-route-id");
        const picked = routes.find((r) => r.id === id);
        state.selectedRouteId = id;
        state.evaluatedRoute = null;
        if (picked) {
          state.routeScenario.crossing_guard_active = Boolean(picked.crossing_guards);
        }
        renderSchoolRoutes();
      });
    });

    const activeRoute =
      (state.evaluatedRoute && state.evaluatedRoute.id === state.selectedRouteId
        ? state.evaluatedRoute
        : routes.find((r) => r.id === state.selectedRouteId)) || routes[0];

    const bandColor =
      activeRoute.safety_band === "Safe"
        ? "text-emerald"
        : activeRoute.safety_band === "Caution"
        ? "text-amber"
        : "text-rose";

    const nearbyHtml =
      activeRoute.nearby_hazards.length === 0
        ? `<p class="panel-sub text-emerald" style="margin-top:6px;">No unresolved citizen hazard reports within 850m of this corridor.</p>`
        : activeRoute.nearby_hazards
            .map(
              (hz) => `
                <div class="nearby-item">
                  <span>${escapeHtml(hz.title)}</span>
                  <span class="text-amber">${escapeHtml(hz.severity)} &middot; ${hz.distance_km} km</span>
                </div>`
            )
            .join("");

    const detailEl = document.getElementById("route-detail");
    detailEl.innerHTML = `
      <div class="route-detail-head">
        <div>
          <h2>${escapeHtml(activeRoute.school_name)}</h2>
          <p class="panel-sub">${escapeHtml(activeRoute.corridor_name)}</p>
        </div>
        <div style="text-align:right">
          <div class="route-big-score">${activeRoute.effective_safety_score}<span style="font-size:13px;color:#94a3b8;font-weight:400">/100</span></div>
          <div class="${bandColor}" style="font-size:12px;font-weight:600;">${escapeHtml(activeRoute.safety_band)} Band</div>
        </div>
      </div>

      <div class="route-controls">
        <div class="field">
          <label for="route-tod">Commute Window</label>
          <select id="route-tod" class="input">
            <option value="morning_peak" ${state.routeScenario.time_of_day === "morning_peak" ? "selected" : ""}>Morning Drop-off (7–9 AM)</option>
            <option value="midday" ${state.routeScenario.time_of_day === "midday" ? "selected" : ""}>Midday (12–2 PM)</option>
            <option value="evening_peak" ${state.routeScenario.time_of_day === "evening_peak" ? "selected" : ""}>Evening Rush (5–8 PM)</option>
            <option value="night" ${state.routeScenario.time_of_day === "night" ? "selected" : ""}>Night / Low Light</option>
          </select>
        </div>
        <button id="route-rain-btn" type="button" class="btn-secondary ${state.routeScenario.rain_mode ? "active" : ""}" style="margin-top:21px;">
          Monsoon / Rain: ${state.routeScenario.rain_mode ? "ON" : "OFF"}
        </button>
        <button id="route-guard-btn" type="button" class="btn-secondary ${state.routeScenario.crossing_guard_active ? "active" : ""}" style="margin-top:21px;">
          Crossing Guard: ${state.routeScenario.crossing_guard_active ? "Active" : "None"}
        </button>
      </div>

      <div class="route-metrics">
        <div class="metric-box"><div class="label">Footpath Coverage</div><div class="val">${activeRoute.footpath_coverage_pct}%</div></div>
        <div class="metric-box"><div class="label">Lighting Score</div><div class="val">${activeRoute.lighting_score}/100</div></div>
        <div class="metric-box"><div class="label">Posted Limit</div><div class="val">${activeRoute.speed_limit_kmh} km/h</div></div>
      </div>

      <p style="margin-top:12px;font-size:12px;color:#cbd5e1;">${escapeHtml(activeRoute.notes)}</p>

      <div class="nearby-box">
        <div style="font-size:12px;font-weight:600;color:#e2e8f0;">
          Active Hazards Near This School Corridor (${activeRoute.nearby_hazards.length})
        </div>
        ${nearbyHtml}
      </div>
    `;

    document.getElementById("route-tod").addEventListener("change", (e) => {
      state.routeScenario.time_of_day = e.target.value;
      evaluateRouteScenario();
    });
    document.getElementById("route-rain-btn").addEventListener("click", () => {
      state.routeScenario.rain_mode = !state.routeScenario.rain_mode;
      evaluateRouteScenario();
    });
    document.getElementById("route-guard-btn").addEventListener("click", () => {
      state.routeScenario.crossing_guard_active = !state.routeScenario.crossing_guard_active;
      evaluateRouteScenario();
    });
  }

  async function evaluateRouteScenario() {
    try {
      const res = await fetch("/api/routes/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          route_id: state.selectedRouteId,
          time_of_day: state.routeScenario.time_of_day,
          rain_mode: state.routeScenario.rain_mode,
          crossing_guard_active: state.routeScenario.crossing_guard_active,
        }),
      });
      if (res.ok) {
        state.evaluatedRoute = await res.json();
        renderSchoolRoutes();
      }
    } catch {
      // Keep current rendered values on transient errors
    }
  }

  function renderHazards() {
    const hazards = state.dashboard?.hazards || [];
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(hazards));
    } catch {
      // ignore quota errors
    }

    document.getElementById("hazards-heading").textContent = `Reported Jabalpur Road Hazards (${hazards.length})`;
    const listEl = document.getElementById("hazards-list");

    listEl.innerHTML = hazards
      .map((h) => {
        const sevClass =
          h.severity === "High" ? "band-risk" : h.severity === "Medium" ? "band-caution" : "pill-sky";
        const img = h.photo_url
          ? `<img src="${escapeHtml(h.photo_url)}" alt="${escapeHtml(h.title)}" class="hazard-photo" />`
          : "";

        const statusBtns = ["open", "in_review", "resolved"]
          .map(
            (st) => `
              <button type="button" class="status-btn ${h.status === st ? "active" : ""}" data-haz-status="${escapeHtml(h.id)}:${st}">
                ${st.replace("_", " ")}
              </button>`
          )
          .join("");

        return `
          <article class="hazard-card">
            <div class="hazard-card-top">
              <div>
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
                  <strong style="font-size:13.5px;color:#fff">${escapeHtml(h.title)}</strong>
                  <span class="route-score-pill ${sevClass}">${escapeHtml(h.severity)}</span>
                </div>
                <div class="panel-sub">${escapeHtml(h.location_name)} &middot; ${escapeHtml(h.category)}</div>
              </div>
              <button type="button" class="delete-btn" data-haz-delete="${escapeHtml(h.id)}" title="Delete hazard">Delete</button>
            </div>
            <p style="margin:8px 0 0;font-size:12px;color:#cbd5e1;">${escapeHtml(h.description)}</p>
            ${img}
            <div class="hazard-footer">
              <span>By ${escapeHtml(h.reporter_name)}</span>
              <div class="status-pills">${statusBtns}</div>
            </div>
          </article>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-haz-status]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const [id, status] = btn.getAttribute("data-haz-status").split(":");
        await fetch(`/api/hazards/${encodeURIComponent(id)}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        await loadDashboard();
      });
    });

    listEl.querySelectorAll("[data-haz-delete]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-haz-delete");
        await fetch(`/api/hazards/${encodeURIComponent(id)}`, { method: "DELETE" });
        await loadDashboard();
      });
    });
  }

  async function loadDashboard() {
    const badge = document.getElementById("api-status-badge");
    const errBanner = document.getElementById("global-error");
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error(`Backend responded with ${res.status}`);
      state.dashboard = await res.json();
      badge.textContent = "FastAPI Connected (:8000)";
      badge.className = "status-badge status-online";
      errBanner.classList.add("hidden");

      renderKPIs();
      renderMapLayers();
      syncSimulatorForm();
      renderSchoolRoutes();
      renderHazards();
    } catch (err) {
      badge.textContent = "API Offline";
      badge.className = "status-badge status-offline";
      errBanner.textContent = err instanceof Error ? err.message : "Failed to connect to FastAPI backend.";
      errBanner.classList.remove("hidden");
    }
  }

  function bindEvents() {
    document.getElementById("refresh-btn").addEventListener("click", loadDashboard);

    document.getElementById("toggle-signals").addEventListener("click", (e) => {
      state.showSignals = !state.showSignals;
      e.target.classList.toggle("active", state.showSignals);
      renderMapLayers();
    });
    document.getElementById("toggle-hazards").addEventListener("click", (e) => {
      state.showHazards = !state.showHazards;
      e.target.classList.toggle("active", state.showHazards);
      renderMapLayers();
    });
    document.getElementById("toggle-routes").addEventListener("click", (e) => {
      state.showRoutes = !state.showRoutes;
      e.target.classList.toggle("active", state.showRoutes);
      renderMapLayers();
    });

    document.getElementById("sim-junction").addEventListener("change", (e) => {
      state.selectedIntersectionId = e.target.value;
      state.lastSimMetrics = null;
      syncSimulatorForm();
    });
    ["sim-ns", "sim-ew", "sim-ped"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateSliderLabels);
    });

    document.getElementById("signal-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const simErr = document.getElementById("sim-error");
      const btn = document.getElementById("sim-submit");
      simErr.classList.add("hidden");
      btn.disabled = true;
      btn.textContent = "Simulating Signal Timing...";
      try {
        const res = await fetch("/api/signals/simulate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            intersection_id: state.selectedIntersectionId,
            ns_flow_vph: Number(document.getElementById("sim-ns").value),
            ew_flow_vph: Number(document.getElementById("sim-ew").value),
            pedestrian_surge: Number(document.getElementById("sim-ped").value),
            emergency_priority: document.getElementById("sim-emergency").checked,
          }),
        });
        if (!res.ok) throw new Error(`Simulation failed (${res.status})`);
        const data = await res.json();
        state.lastSimMetrics = data.simulation_metrics;
        await loadDashboard();
      } catch (err) {
        simErr.textContent = err instanceof Error ? err.message : "Simulation error";
        simErr.classList.remove("hidden");
      } finally {
        btn.disabled = false;
        btn.textContent = "Run Adaptive Signal Simulation";
      }
    });

    document.getElementById("pick-pin-btn").addEventListener("click", () => {
      state.pickMode = !state.pickMode;
      updatePickUI();
    });

    document.getElementById("hazard-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fb = document.getElementById("haz-feedback");
      const errBox = document.getElementById("haz-error");
      const btn = document.getElementById("haz-submit");
      fb.classList.add("hidden");
      errBox.classList.add("hidden");
      btn.disabled = true;
      btn.textContent = "Submitting Report...";

      try {
        const fd = new FormData();
        fd.append("title", document.getElementById("haz-title").value);
        fd.append("category", document.getElementById("haz-category").value);
        fd.append("severity", document.getElementById("haz-severity").value);
        fd.append("location_name", document.getElementById("haz-location").value);
        fd.append("lat", document.getElementById("haz-lat").value);
        fd.append("lng", document.getElementById("haz-lng").value);
        fd.append("description", document.getElementById("haz-desc").value);
        fd.append("reporter_name", document.getElementById("haz-reporter").value || "Citizen Volunteer");
        const fileInput = document.getElementById("haz-photo");
        if (fileInput.files && fileInput.files[0]) {
          fd.append("photo", fileInput.files[0]);
        }

        const res = await fetch("/api/hazards", { method: "POST", body: fd });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.detail || `Submit failed (${res.status})`);
        }
        document.getElementById("haz-title").value = "";
        document.getElementById("haz-desc").value = "";
        fileInput.value = "";
        fb.textContent = "Hazard report saved to SQLite backend & synced to browser storage.";
        fb.classList.remove("hidden");
        await loadDashboard();
      } catch (err) {
        errBox.textContent = err instanceof Error ? err.message : "Unable to submit hazard report";
        errBox.classList.remove("hidden");
      } finally {
        btn.disabled = false;
        btn.textContent = "Submit Citizen Hazard Report";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMap();
    bindEvents();
    loadDashboard();
  });
})();
