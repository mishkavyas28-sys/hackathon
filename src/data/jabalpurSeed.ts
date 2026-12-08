import {
  HazardReport,
  Intersection,
  NearbyHazardSummary,
  SchoolRoute,
  SchoolRouteBase,
  SimulationMetrics,
} from "../types/mobility";

const NOW = new Date().toISOString();

export const INITIAL_INTERSECTIONS: Intersection[] = [
  {
    id: "teen-patti",
    name: "Teen Patti Chowk",
    corridor: "Civic Centre – Malviya Chowk",
    lat: 23.1686,
    lng: 79.9339,
    ns_flow_vph: 1420,
    ew_flow_vph: 980,
    pedestrian_surge: 38,
    emergency_priority: false,
    cycle_seconds: 90,
    ns_green_seconds: 48,
    ew_green_seconds: 30,
    ped_phase_seconds: 12,
    avg_wait_seconds: 29.4,
    congestion_level: "High",
    updated_at: NOW,
  },
  {
    id: "russel-chowk",
    name: "Russel Chowk",
    corridor: "Napier Town – Civic Centre",
    lat: 23.1631,
    lng: 79.9378,
    ns_flow_vph: 1180,
    ew_flow_vph: 1120,
    pedestrian_surge: 28,
    emergency_priority: false,
    cycle_seconds: 90,
    ns_green_seconds: 41,
    ew_green_seconds: 39,
    ped_phase_seconds: 10,
    avg_wait_seconds: 24.8,
    congestion_level: "Moderate",
    updated_at: NOW,
  },
  {
    id: "madan-mahal",
    name: "Madan Mahal Crossing",
    corridor: "Nagpur Road – Shastri Bridge",
    lat: 23.156,
    lng: 79.9145,
    ns_flow_vph: 1650,
    ew_flow_vph: 890,
    pedestrian_surge: 42,
    emergency_priority: false,
    cycle_seconds: 100,
    ns_green_seconds: 56,
    ew_green_seconds: 30,
    ped_phase_seconds: 14,
    avg_wait_seconds: 34.2,
    congestion_level: "Severe",
    updated_at: NOW,
  },
  {
    id: "shastri-bridge",
    name: "Shastri Bridge Junction",
    corridor: "Wright Town – Gorakhpur",
    lat: 23.161,
    lng: 79.9301,
    ns_flow_vph: 1260,
    ew_flow_vph: 1040,
    pedestrian_surge: 34,
    emergency_priority: false,
    cycle_seconds: 90,
    ns_green_seconds: 43,
    ew_green_seconds: 35,
    ped_phase_seconds: 12,
    avg_wait_seconds: 26.1,
    congestion_level: "Moderate",
    updated_at: NOW,
  },
  {
    id: "adhartal-tiraha",
    name: "Adhartal Tiraha",
    corridor: "Katni Road – Suhagi",
    lat: 23.2098,
    lng: 79.9512,
    ns_flow_vph: 950,
    ew_flow_vph: 720,
    pedestrian_surge: 20,
    emergency_priority: false,
    cycle_seconds: 80,
    ns_green_seconds: 40,
    ew_green_seconds: 30,
    ped_phase_seconds: 10,
    avg_wait_seconds: 19.5,
    congestion_level: "Low",
    updated_at: NOW,
  },
  {
    id: "ranjhi-crossing",
    name: "Ranjhi Main Market Crossing",
    corridor: "Ranjhi – Khamaria",
    lat: 23.2041,
    lng: 80.0124,
    ns_flow_vph: 1080,
    ew_flow_vph: 840,
    pedestrian_surge: 45,
    emergency_priority: false,
    cycle_seconds: 90,
    ns_green_seconds: 43,
    ew_green_seconds: 33,
    ped_phase_seconds: 14,
    avg_wait_seconds: 25.0,
    congestion_level: "Moderate",
    updated_at: NOW,
  },
];

export const INITIAL_HAZARDS: HazardReport[] = [
  {
    id: "haz-001",
    title: "Deep pothole near school bus stop",
    category: "Pothole / Road Surface",
    severity: "High",
    location_name: "Wright Town (Near St. Aloysius School)",
    lat: 23.1604,
    lng: 79.9234,
    description:
      "Water-filled pothole forcing two-wheelers into the bus lane during morning drop-off.",
    reporter_name: "Aarav Tiwari",
    photo_url: null,
    status: "open",
    created_at: NOW,
  },
  {
    id: "haz-002",
    title: "Faded zebra crossing & missing school zone sign",
    category: "Missing Signage / Markings",
    severity: "High",
    location_name: "Civil Lines (Christ Church School Gate)",
    lat: 23.1681,
    lng: 79.9482,
    description:
      "Crosswalk paint has worn off completely; vehicles approach at 50+ km/h.",
    reporter_name: "Meera Dubey",
    photo_url: null,
    status: "in_review",
    created_at: NOW,
  },
  {
    id: "haz-003",
    title: "Non-functional street lights on bridge approach",
    category: "Streetlight Outage",
    severity: "Medium",
    location_name: "Madan Mahal Flyover Approach",
    lat: 23.1568,
    lng: 79.9165,
    description:
      "Three consecutive LED poles out after 7 PM creating blind spots for cyclists.",
    reporter_name: "Rohan Verma",
    photo_url: null,
    status: "open",
    created_at: NOW,
  },
  {
    id: "haz-004",
    title: "Footpath encroachment near evening market",
    category: "Footpath Obstruction",
    severity: "Medium",
    location_name: "Teen Patti – Civic Centre Stretch",
    lat: 23.1675,
    lng: 79.9331,
    description:
      "Pedestrians forced onto carriageway due to parked delivery vans.",
    reporter_name: "Priya Patel",
    photo_url: null,
    status: "open",
    created_at: NOW,
  },
];

export const SCHOOL_ROUTES_BASE: SchoolRouteBase[] = [
  {
    id: "route-christ-church",
    school_name: "Christ Church Boys' & Girls' Senior Secondary",
    corridor_name: "Civil Lines – Russel Chowk Corridor",
    distance_km: 2.4,
    base_safety_score: 84,
    lighting_score: 88,
    footpath_coverage_pct: 78,
    crossing_guards: true,
    speed_limit_kmh: 30,
    waypoints: [
      [23.1631, 79.9378],
      [23.1655, 79.9425],
      [23.1681, 79.9482],
    ],
    notes:
      "Tree-lined avenue with partial footpath continuity; needs fresh zebra markings at gate.",
  },
  {
    id: "route-st-aloysius",
    school_name: "St. Aloysius Senior Secondary School",
    corridor_name: "Shastri Bridge – Wright Town – Stadium Road",
    distance_km: 2.9,
    base_safety_score: 74,
    lighting_score: 76,
    footpath_coverage_pct: 62,
    crossing_guards: true,
    speed_limit_kmh: 30,
    waypoints: [
      [23.161, 79.9301],
      [23.1606, 79.9265],
      [23.1604, 79.9234],
    ],
    notes:
      "Heavy 07:30–08:30 AM two-wheeler congestion; pothole repair prioritized.",
  },
  {
    id: "route-joy-school",
    school_name: "Joy Senior Secondary School",
    corridor_name: "Napier Town – Teen Patti – Russel Chowk",
    distance_km: 1.9,
    base_safety_score: 79,
    lighting_score: 82,
    footpath_coverage_pct: 71,
    crossing_guards: true,
    speed_limit_kmh: 30,
    waypoints: [
      [23.1686, 79.9339],
      [23.1645, 79.9348],
      [23.1608, 79.9351],
    ],
    notes:
      "High pedestrian volume; adaptive pedestrian phase reduces crossing conflicts.",
  },
  {
    id: "route-kv-ranjhi",
    school_name: "Kendriya Vidyalaya (Ranjhi / GCF)",
    corridor_name: "Ranjhi Market – Vehicle Factory Road",
    distance_km: 3.2,
    base_safety_score: 68,
    lighting_score: 69,
    footpath_coverage_pct: 54,
    crossing_guards: false,
    speed_limit_kmh: 40,
    waypoints: [
      [23.2041, 80.0124],
      [23.2065, 80.018],
      [23.2088, 80.0235],
    ],
    notes:
      "Mixed heavy-vehicle traffic corridor; recommended for speed-calming cushions.",
  },
];

export function computeAdaptiveTiming(
  nsFlowVph: number,
  ewFlowVph: number,
  pedestrianSurge: number,
  emergencyPriority: boolean
): SimulationMetrics {
  const totalFlow = nsFlowVph + ewFlowVph;
  const cycleSeconds = totalFlow > 2400 ? 110 : totalFlow > 1800 ? 95 : 80;
  const pedPhase = 8 + Math.round((pedestrianSurge / 100) * 12);
  const usableGreen = Math.max(40, cycleSeconds - pedPhase - 6);

  let nsShare = nsFlowVph / Math.max(1, totalFlow);
  if (emergencyPriority) {
    nsShare = Math.min(0.75, nsShare + 0.16);
  }

  const nsGreen = Math.max(18, Math.round(usableGreen * nsShare));
  const ewGreen = Math.max(18, usableGreen - nsGreen);

  const fixedWait = 18.0 + totalFlow / 120.0 + pedestrianSurge * 0.12;
  const imbalancePenalty = Math.abs(nsFlowVph - ewFlowVph) / 140.0;
  const adaptiveWait = Math.max(
    11.0,
    Number(
      (
        fixedWait -
        imbalancePenalty * 0.65 -
        (emergencyPriority ? 4.5 : 2.2)
      ).toFixed(1)
    )
  );
  const waitReductionPct = Math.max(
    4.0,
    Number((((fixedWait - adaptiveWait) / fixedWait) * 100).toFixed(1))
  );

  let congestionLevel: SimulationMetrics["congestion_level"] = "Low";
  if (totalFlow >= 2450) congestionLevel = "Severe";
  else if (totalFlow >= 2050) congestionLevel = "High";
  else if (totalFlow >= 1500) congestionLevel = "Moderate";

  return {
    cycle_seconds: cycleSeconds,
    ns_green_seconds: nsGreen,
    ew_green_seconds: ewGreen,
    ped_phase_seconds: pedPhase,
    avg_wait_seconds: adaptiveWait,
    baseline_fixed_wait_seconds: Number(fixedWait.toFixed(1)),
    estimated_wait_reduction_pct: waitReductionPct,
    congestion_level: congestionLevel,
  };
}

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function scoreSchoolRoute(
  route: SchoolRouteBase,
  hazards: HazardReport[],
  timeOfDay: "morning_peak" | "midday" | "evening_peak" | "night" = "morning_peak",
  rainMode = false,
  crossingGuardOverride?: boolean
): SchoolRoute {
  const nearbyHazards: NearbyHazardSummary[] = [];
  let hazardPenalty = 0;

  for (const h of hazards) {
    if (h.status === "resolved") continue;
    const minDist = Math.min(
      ...route.waypoints.map((wp) => haversineKm(h.lat, h.lng, wp[0], wp[1]))
    );
    if (minDist <= 0.85) {
      const penalty =
        h.severity === "High" ? 10 : h.severity === "Medium" ? 6 : 3;
      hazardPenalty += penalty;
      nearbyHazards.push({
        id: h.id,
        title: h.title,
        severity: h.severity,
        distance_km: Number(minDist.toFixed(2)),
      });
    }
  }

  let score = route.base_safety_score - Math.min(28, hazardPenalty);
  const guardActive =
    crossingGuardOverride === undefined
      ? route.crossing_guards
      : crossingGuardOverride;

  if (guardActive && !route.crossing_guards) score += 7;
  else if (!guardActive && route.crossing_guards) score -= 8;

  if (timeOfDay === "morning_peak") score -= 4;
  else if (timeOfDay === "evening_peak") score -= 5;
  else if (timeOfDay === "night") {
    const lightingDeficit = Math.max(0, 90 - route.lighting_score);
    score -= Math.round(lightingDeficit * 0.35);
  }

  if (rainMode) score -= 8;

  score = Math.max(20, Math.min(98, score));
  const safetyBand: SchoolRoute["safety_band"] =
    score >= 80 ? "Safe" : score >= 65 ? "Caution" : "High Risk";

  return {
    ...route,
    crossing_guards: guardActive,
    effective_safety_score: score,
    safety_band: safetyBand,
    nearby_hazards: nearbyHazards,
  };
}
