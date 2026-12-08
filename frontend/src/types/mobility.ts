export interface Intersection {
  id: string;
  name: string;
  corridor: string;
  lat: number;
  lng: number;
  ns_flow_vph: number;
  ew_flow_vph: number;
  pedestrian_surge: number;
  emergency_priority: number;
  cycle_seconds: number;
  ns_green_seconds: number;
  ew_green_seconds: number;
  ped_phase_seconds: number;
  avg_wait_seconds: number;
  congestion_level: "Low" | "Moderate" | "High" | "Severe" | string;
  updated_at: string;
}

export interface HazardReport {
  id: string;
  title: string;
  category: string;
  severity: "Low" | "Medium" | "High" | string;
  location_name: string;
  lat: number;
  lng: number;
  description: string;
  reporter_name: string;
  photo_url: string | null;
  status: "open" | "in_review" | "resolved" | string;
  created_at: string;
}

export interface NearbyHazardSummary {
  id: string;
  title: string;
  severity: string;
  distance_km: number;
}

export interface SchoolRoute {
  id: string;
  school_name: string;
  corridor_name: string;
  distance_km: number;
  base_safety_score: number;
  effective_safety_score: number;
  safety_band: "Safe" | "Caution" | "High Risk" | string;
  lighting_score: number;
  footpath_coverage_pct: number;
  crossing_guards: boolean;
  speed_limit_kmh: number;
  waypoints: [number, number][];
  nearby_hazards: NearbyHazardSummary[];
  notes: string;
}

export interface DashboardKPIs {
  monitored_junctions: number;
  simulated_hourly_volume: number;
  avg_junction_wait_seconds: number;
  active_citizen_hazards: number;
  avg_school_route_safety: number;
}

export interface DashboardPayload {
  city: string;
  disclaimer: string;
  kpis: DashboardKPIs;
  intersections: Intersection[];
  hazards: HazardReport[];
  school_routes: SchoolRoute[];
}
