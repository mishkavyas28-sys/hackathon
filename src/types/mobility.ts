export interface Intersection {
  id: string;
  name: string;
  corridor: string;
  lat: number;
  lng: number;
  ns_flow_vph: number;
  ew_flow_vph: number;
  pedestrian_surge: number;
  emergency_priority: boolean;
  cycle_seconds: number;
  ns_green_seconds: number;
  ew_green_seconds: number;
  ped_phase_seconds: number;
  avg_wait_seconds: number;
  congestion_level: "Low" | "Moderate" | "High" | "Severe";
  updated_at: string;
}

export interface SimulationMetrics {
  cycle_seconds: number;
  ns_green_seconds: number;
  ew_green_seconds: number;
  ped_phase_seconds: number;
  avg_wait_seconds: number;
  baseline_fixed_wait_seconds: number;
  estimated_wait_reduction_pct: number;
  congestion_level: "Low" | "Moderate" | "High" | "Severe";
}

export interface HazardReport {
  id: string;
  title: string;
  category: string;
  severity: "Low" | "Medium" | "High";
  location_name: string;
  lat: number;
  lng: number;
  description: string;
  reporter_name: string;
  photo_url: string | null;
  status: "open" | "in_review" | "resolved";
  created_at: string;
}

export interface SchoolRouteBase {
  id: string;
  school_name: string;
  corridor_name: string;
  distance_km: number;
  base_safety_score: number;
  lighting_score: number;
  footpath_coverage_pct: number;
  crossing_guards: boolean;
  speed_limit_kmh: number;
  waypoints: [number, number][];
  notes: string;
}

export interface NearbyHazardSummary {
  id: string;
  title: string;
  severity: string;
  distance_km: number;
}

export interface SchoolRoute extends SchoolRouteBase {
  effective_safety_score: number;
  safety_band: "Safe" | "Caution" | "High Risk";
  nearby_hazards: NearbyHazardSummary[];
}
