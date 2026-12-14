/**
 * Marine Geospatial & Geodynamic Constants for INCOIS 3D Ocean Visualizer
 * High-Precision UNCLOS Maritime Boundaries & Geodynamics
 */

// ==========================================
// 1. INDIA'S EXCLUSIVE ECONOMIC ZONE (EEZ)
// Total EEZ Area: ~2,305,143 km² (Mainland & Lakshadweep: ~1.74M km², A&N: ~0.60M km²)
// UNCLOS 1982 Part V Sovereign Rights (200 Nautical Miles Outer Maritime Limit)
// ==========================================

export const INDIA_EEZ_SECTORS = [
  {
    id: "eez_mainland",
    name: "India EEZ — Mainland & Arabian Sea / Bay of Bengal",
    shortName: "Mainland & Lakshadweep EEZ",
    area_sq_km: 1741514,
    area_str: "1.74 Million km²",
    maritime_limit: "200 Nautical Miles (UNCLOS Part V)",
    coastline_km: 5422,
    border_states: "Gujarat, Maharashtra, Goa, Karnataka, Kerala, Tamil Nadu, Andhra Pradesh, Odisha, West Bengal",
    adjoining_nations: "Pakistan, Maldives, Sri Lanka, Bangladesh",
    key_resources: "Polymetallic Nodules, KG Basin Gas Hydrates, Major Marine Fisheries, Offshore Wind Zones",
    monitoring_authority: "INCOIS, Indian Coast Guard, MoES Deep Ocean Mission",
    center: { lat: 14.5, lon: 77.0 },
    labelPos: { lat: 15.5, lon: 68.2 },
    color: "#0284c7",
    glowColor: "#00e5ff",
    // Smooth 200 NM outer limit curve strictly offshore (does NOT cut into mainland beaches)
    outerBoundary: [[68.16, 23.65], [67.995, 23.512], [67.83, 23.375], [67.665, 23.238], [67.5, 23.1], [67.225, 22.875], [66.95, 22.65], [66.675, 22.425], [66.4, 22.2], [66.1, 21.95], [65.8, 21.7], [65.5, 21.45], [65.2, 21.2], [64.95, 20.925], [64.7, 20.65], [64.45, 20.375], [64.2, 20.1], [64.0, 19.775], [63.8, 19.45], [63.6, 19.125], [63.4, 18.8], [63.35, 18.475], [63.3, 18.15], [63.25, 17.825], [63.2, 17.5], [63.3, 17.125], [63.4, 16.75], [63.5, 16.375], [63.6, 16.0], [63.8, 15.625], [64.0, 15.25], [64.2, 14.875], [64.4, 14.5], [64.675, 14.125], [64.95, 13.75], [65.225, 13.375], [65.5, 13.0], [65.825, 12.625], [66.15, 12.25], [66.475, 11.875], [66.8, 11.5], [67.05, 11.175], [67.3, 10.85], [67.55, 10.525], [67.8, 10.2], [68.05, 9.9], [68.3, 9.6], [68.55, 9.3], [68.8, 9.0], [69.1, 8.75], [69.4, 8.5], [69.7, 8.25], [70.0, 8.0], [70.3, 7.825], [70.6, 7.65], [70.9, 7.475], [71.2, 7.3], [71.4, 7.262], [71.6, 7.225], [71.8, 7.188], [72.0, 7.15], [72.375, 7.143], [72.75, 7.135], [73.125, 7.127], [73.5, 7.12], [73.875, 7.127], [74.25, 7.135], [74.625, 7.143], [75.0, 7.15], [75.3, 7.158], [75.6, 7.165], [75.9, 7.172], [76.2, 7.18], [76.5, 7.06], [76.8, 6.94], [77.1, 6.82], [77.4, 6.7], [77.675, 6.525], [77.95, 6.35], [78.225, 6.175], [78.5, 6.0], [78.825, 5.825], [79.15, 5.65], [79.475, 5.475], [79.8, 5.3], [80.1, 5.3], [80.4, 5.3], [80.7, 5.3], [81.0, 5.3], [81.3, 5.425], [81.6, 5.55], [81.9, 5.675], [82.2, 5.8], [82.45, 6.05], [82.7, 6.3], [82.95, 6.55], [83.2, 6.8], [83.45, 7.1], [83.7, 7.4], [83.95, 7.7], [84.2, 8.0], [84.45, 8.375], [84.7, 8.75], [84.95, 9.125], [85.2, 9.5], [85.45, 9.925], [85.7, 10.35], [85.95, 10.775], [86.2, 11.2], [86.45, 11.65], [86.7, 12.1], [86.95, 12.55], [87.2, 13.0], [87.4, 13.45], [87.6, 13.9], [87.8, 14.35], [88.0, 14.8], [88.2, 15.225], [88.4, 15.65], [88.6, 16.075], [88.8, 16.5], [88.975, 16.925], [89.15, 17.35], [89.325, 17.775], [89.5, 18.2], [89.65, 18.6], [89.8, 19.0], [89.95, 19.4], [90.1, 19.8], [90.112, 20.0], [90.125, 20.2], [90.138, 20.4], [90.15, 20.6], [90.063, 20.738], [89.975, 20.875], [89.887, 21.012], [89.8, 21.15], [89.688, 21.225], [89.575, 21.3], [89.462, 21.375], [89.35, 21.45], [89.3, 21.508], [89.25, 21.565], [89.2, 21.622], [89.15, 21.68]],
    // Polygon coordinates for soft ocean water fill
    polygonCoords: [[68.16, 23.65], [67.995, 23.512], [67.83, 23.375], [67.665, 23.238], [67.5, 23.1], [67.225, 22.875], [66.95, 22.65], [66.675, 22.425], [66.4, 22.2], [66.1, 21.95], [65.8, 21.7], [65.5, 21.45], [65.2, 21.2], [64.95, 20.925], [64.7, 20.65], [64.45, 20.375], [64.2, 20.1], [64.0, 19.775], [63.8, 19.45], [63.6, 19.125], [63.4, 18.8], [63.35, 18.475], [63.3, 18.15], [63.25, 17.825], [63.2, 17.5], [63.3, 17.125], [63.4, 16.75], [63.5, 16.375], [63.6, 16.0], [63.8, 15.625], [64.0, 15.25], [64.2, 14.875], [64.4, 14.5], [64.675, 14.125], [64.95, 13.75], [65.225, 13.375], [65.5, 13.0], [65.825, 12.625], [66.15, 12.25], [66.475, 11.875], [66.8, 11.5], [67.05, 11.175], [67.3, 10.85], [67.55, 10.525], [67.8, 10.2], [68.05, 9.9], [68.3, 9.6], [68.55, 9.3], [68.8, 9.0], [69.1, 8.75], [69.4, 8.5], [69.7, 8.25], [70.0, 8.0], [70.3, 7.825], [70.6, 7.65], [70.9, 7.475], [71.2, 7.3], [71.4, 7.262], [71.6, 7.225], [71.8, 7.188], [72.0, 7.15], [72.375, 7.143], [72.75, 7.135], [73.125, 7.127], [73.5, 7.12], [73.875, 7.127], [74.25, 7.135], [74.625, 7.143], [75.0, 7.15], [75.3, 7.158], [75.6, 7.165], [75.9, 7.172], [76.2, 7.18], [76.5, 7.06], [76.8, 6.94], [77.1, 6.82], [77.4, 6.7], [77.675, 6.525], [77.95, 6.35], [78.225, 6.175], [78.5, 6.0], [78.825, 5.825], [79.15, 5.65], [79.475, 5.475], [79.8, 5.3], [80.1, 5.3], [80.4, 5.3], [80.7, 5.3], [81.0, 5.3], [81.3, 5.425], [81.6, 5.55], [81.9, 5.675], [82.2, 5.8], [82.45, 6.05], [82.7, 6.3], [82.95, 6.55], [83.2, 6.8], [83.45, 7.1], [83.7, 7.4], [83.95, 7.7], [84.2, 8.0], [84.45, 8.375], [84.7, 8.75], [84.95, 9.125], [85.2, 9.5], [85.45, 9.925], [85.7, 10.35], [85.95, 10.775], [86.2, 11.2], [86.45, 11.65], [86.7, 12.1], [86.95, 12.55], [87.2, 13.0], [87.4, 13.45], [87.6, 13.9], [87.8, 14.35], [88.0, 14.8], [88.2, 15.225], [88.4, 15.65], [88.6, 16.075], [88.8, 16.5], [88.975, 16.925], [89.15, 17.35], [89.325, 17.775], [89.5, 18.2], [89.65, 18.6], [89.8, 19.0], [89.95, 19.4], [90.1, 19.8], [90.112, 20.0], [90.125, 20.2], [90.138, 20.4], [90.15, 20.6], [90.063, 20.738], [89.975, 20.875], [89.887, 21.012], [89.8, 21.15], [89.688, 21.225], [89.575, 21.3], [89.462, 21.375], [89.35, 21.45], [89.3, 21.508], [89.25, 21.565], [89.2, 21.622], [89.15, 21.68], [89.15, 21.68], [88.3, 21.6], [87.0, 20.8], [85.8, 19.8], [84.5, 18.8], [83.3, 17.7], [81.8, 16.2], [80.3, 15.8], [80.2, 13.1], [79.8, 10.8], [79.52, 9.25], [78.5, 8.8], [77.55, 8.08], [76.6, 8.8], [76.2, 9.8], [75.5, 11.5], [74.5, 13.0], [73.8, 15.5], [72.85, 18.95], [72.6, 21.1], [70.0, 20.8], [69.0, 22.3], [68.6, 23.1], [68.16, 23.65]],
  },
  {
    id: "eez_andaman_nicobar",
    name: "India EEZ — Andaman & Nicobar Sector",
    shortName: "Andaman & Nicobar EEZ",
    area_sq_km: 599978,
    area_str: "0.60 Million km²",
    maritime_limit: "200 Nautical Miles (UNCLOS Part V)",
    coastline_km: 1962,
    border_states: "Andaman & Nicobar Islands (Union Territory)",
    adjoining_nations: "Myanmar (Coco Channel), Thailand, Indonesia (Aceh / Six Degree Channel)",
    key_resources: "Submarine Hydrothermal Minerals, Coral Reefs, Malacca Strait Maritime Chokepoint, Deep-Sea Tuna",
    monitoring_authority: "INCOIS Coral Reef Watch, Indian Navy (ANC Command), ITEWC Tsunami Warning",
    center: { lat: 10.5, lon: 93.0 },
    labelPos: { lat: 10.5, lon: 94.2 },
    color: "#0ea5e9",
    glowColor: "#00e5ff",
    outerBoundary: [[93.1, 14.85], [93.325, 14.837], [93.55, 14.825], [93.775, 14.813], [94.0, 14.8], [94.2, 14.7], [94.4, 14.6], [94.6, 14.5], [94.8, 14.4], [94.975, 14.2], [95.15, 14.0], [95.325, 13.8], [95.5, 13.6], [95.65, 13.325], [95.8, 13.05], [95.95, 12.775], [96.1, 12.5], [96.187, 12.175], [96.275, 11.85], [96.363, 11.525], [96.45, 11.2], [96.463, 10.9], [96.475, 10.6], [96.487, 10.3], [96.5, 10.0], [96.425, 9.7], [96.35, 9.4], [96.275, 9.1], [96.2, 8.8], [96.075, 8.5], [95.95, 8.2], [95.825, 7.9], [95.7, 7.6], [95.575, 7.35], [95.45, 7.1], [95.325, 6.85], [95.2, 6.6], [95.0, 6.45], [94.8, 6.3], [94.6, 6.15], [94.4, 6.0], [94.25, 5.9], [94.1, 5.8], [93.95, 5.7], [93.8, 5.6], [93.625, 5.612], [93.45, 5.625], [93.275, 5.638], [93.1, 5.65], [92.875, 5.763], [92.65, 5.875], [92.425, 5.987], [92.2, 6.1], [92.025, 6.325], [91.85, 6.55], [91.675, 6.775], [91.5, 7.0], [91.375, 7.3], [91.25, 7.6], [91.125, 7.9], [91.0, 8.2], [90.9, 8.55], [90.8, 8.9], [90.7, 9.25], [90.6, 9.6], [90.537, 9.95], [90.475, 10.3], [90.412, 10.65], [90.35, 11.0], [90.35, 11.35], [90.35, 11.7], [90.35, 12.05], [90.35, 12.4], [90.412, 12.7], [90.475, 13.0], [90.537, 13.3], [90.6, 13.6], [90.75, 13.775], [90.9, 13.95], [91.05, 14.125], [91.2, 14.3], [91.425, 14.413], [91.65, 14.525], [91.875, 14.637], [92.1, 14.75], [92.35, 14.775], [92.6, 14.8], [92.85, 14.825], [93.1, 14.85]],
    polygonCoords: [[93.1, 14.85], [93.325, 14.837], [93.55, 14.825], [93.775, 14.813], [94.0, 14.8], [94.2, 14.7], [94.4, 14.6], [94.6, 14.5], [94.8, 14.4], [94.975, 14.2], [95.15, 14.0], [95.325, 13.8], [95.5, 13.6], [95.65, 13.325], [95.8, 13.05], [95.95, 12.775], [96.1, 12.5], [96.187, 12.175], [96.275, 11.85], [96.363, 11.525], [96.45, 11.2], [96.463, 10.9], [96.475, 10.6], [96.487, 10.3], [96.5, 10.0], [96.425, 9.7], [96.35, 9.4], [96.275, 9.1], [96.2, 8.8], [96.075, 8.5], [95.95, 8.2], [95.825, 7.9], [95.7, 7.6], [95.575, 7.35], [95.45, 7.1], [95.325, 6.85], [95.2, 6.6], [95.0, 6.45], [94.8, 6.3], [94.6, 6.15], [94.4, 6.0], [94.25, 5.9], [94.1, 5.8], [93.95, 5.7], [93.8, 5.6], [93.625, 5.612], [93.45, 5.625], [93.275, 5.638], [93.1, 5.65], [92.875, 5.763], [92.65, 5.875], [92.425, 5.987], [92.2, 6.1], [92.025, 6.325], [91.85, 6.55], [91.675, 6.775], [91.5, 7.0], [91.375, 7.3], [91.25, 7.6], [91.125, 7.9], [91.0, 8.2], [90.9, 8.55], [90.8, 8.9], [90.7, 9.25], [90.6, 9.6], [90.537, 9.95], [90.475, 10.3], [90.412, 10.65], [90.35, 11.0], [90.35, 11.35], [90.35, 11.7], [90.35, 12.05], [90.35, 12.4], [90.412, 12.7], [90.475, 13.0], [90.537, 13.3], [90.6, 13.6], [90.75, 13.775], [90.9, 13.95], [91.05, 14.125], [91.2, 14.3], [91.425, 14.413], [91.65, 14.525], [91.875, 14.637], [92.1, 14.75], [92.35, 14.775], [92.6, 14.8], [92.85, 14.825], [93.1, 14.85]],
  },
  {
    id: "eez_lakshadweep",
    name: "India EEZ — Lakshadweep Atoll Zone",
    shortName: "Lakshadweep Atoll Zone",
    area_sq_km: 400000,
    area_str: "0.40 Million km²",
    maritime_limit: "200 Nautical Miles (UNCLOS Part V)",
    coastline_km: 132,
    border_states: "Lakshadweep (Union Territory)",
    adjoining_nations: "Maldives (Eight Degree Channel)",
    key_resources: "Atoll Lagoon Ecology, OTEC (Kavaratti), Deep-Sea Yellowfin Tuna, Submerged Basalt Ridge",
    monitoring_authority: "INCOIS Lakshadweep Coral Early Warning, NIOT Desalination Facilities",
    center: { lat: 10.5, lon: 72.5 },
    labelPos: { lat: 10.8, lon: 72.8 },
    color: "#06b6d4",
    glowColor: "#38bdf8",
    outerBoundary: [[70.8, 12.8], [70.975, 12.9], [71.15, 13.0], [71.325, 13.1], [71.5, 13.2], [71.75, 13.2], [72.0, 13.2], [72.25, 13.2], [72.5, 13.2], [72.75, 13.1], [73.0, 13.0], [73.25, 12.9], [73.5, 12.8], [73.675, 12.6], [73.85, 12.4], [74.025, 12.2], [74.2, 12.0], [74.275, 11.7], [74.35, 11.4], [74.425, 11.1], [74.5, 10.8], [74.475, 10.475], [74.45, 10.15], [74.425, 9.825], [74.4, 9.5], [74.35, 9.25], [74.3, 9.0], [74.25, 8.75], [74.2, 8.5], [74.1, 8.25], [74.0, 8.0], [73.9, 7.75], [73.8, 7.5], [73.6, 7.412], [73.4, 7.325], [73.2, 7.238], [73.0, 7.15], [72.75, 7.15], [72.5, 7.15], [72.25, 7.15], [72.0, 7.15], [71.75, 7.263], [71.5, 7.375], [71.25, 7.487], [71.0, 7.6], [70.85, 7.85], [70.7, 8.1], [70.55, 8.35], [70.4, 8.6], [70.35, 8.9], [70.3, 9.2], [70.25, 9.5], [70.2, 9.8], [70.2, 10.1], [70.2, 10.4], [70.2, 10.7], [70.2, 11.0], [70.25, 11.25], [70.3, 11.5], [70.35, 11.75], [70.4, 12.0], [70.5, 12.2], [70.6, 12.4], [70.7, 12.6], [70.8, 12.8]],
    polygonCoords: [[70.8, 12.8], [70.975, 12.9], [71.15, 13.0], [71.325, 13.1], [71.5, 13.2], [71.75, 13.2], [72.0, 13.2], [72.25, 13.2], [72.5, 13.2], [72.75, 13.1], [73.0, 13.0], [73.25, 12.9], [73.5, 12.8], [73.675, 12.6], [73.85, 12.4], [74.025, 12.2], [74.2, 12.0], [74.275, 11.7], [74.35, 11.4], [74.425, 11.1], [74.5, 10.8], [74.475, 10.475], [74.45, 10.15], [74.425, 9.825], [74.4, 9.5], [74.35, 9.25], [74.3, 9.0], [74.25, 8.75], [74.2, 8.5], [74.1, 8.25], [74.0, 8.0], [73.9, 7.75], [73.8, 7.5], [73.6, 7.412], [73.4, 7.325], [73.2, 7.238], [73.0, 7.15], [72.75, 7.15], [72.5, 7.15], [72.25, 7.15], [72.0, 7.15], [71.75, 7.263], [71.5, 7.375], [71.25, 7.487], [71.0, 7.6], [70.85, 7.85], [70.7, 8.1], [70.55, 8.35], [70.4, 8.6], [70.35, 8.9], [70.3, 9.2], [70.25, 9.5], [70.2, 9.8], [70.2, 10.1], [70.2, 10.4], [70.2, 10.7], [70.2, 11.0], [70.25, 11.25], [70.3, 11.5], [70.35, 11.75], [70.4, 12.0], [70.5, 12.2], [70.6, 12.4], [70.7, 12.6], [70.8, 12.8]],
  },
];

// Bilateral treaty median lines (e.g. 1974 & 1976 Indo-Sri Lanka Historic Waters Agreement)
export const INDIA_EEZ_TREATY_LINES = [
  {
    id: "treaty_sri_lanka",
    name: "Indo-Sri Lanka Historic Waters Boundary (1974/1976 Accord)",
    shortName: "Indo-Sri Lanka Treaty Line",
    color: "#fbbf24",
    glowPower: 0.35,
    width: 2.5,
    coordinates: [
      [79.15, 8.90],
      [79.45, 9.20],
      [79.68, 9.55],
      [79.85, 9.90],
      [80.05, 10.12],
      [80.35, 10.35],
      [80.75, 10.60]
    ]
  }
];

// International maritime boundary waypoints and treaty beacons
export const INDIA_EEZ_WAYPOINTS = [
  {
    id: "wp_sir_creek",
    name: "Sir Creek Sector",
    subtitle: "Indo-Pakistan Maritime Delimitation",
    lat: 23.65,
    lon: 68.16,
    type: "Bilateral Border Terminal"
  },
  {
    id: "wp_arabian_outer",
    name: "Arabian Sea 200 NM Limit",
    subtitle: "UNCLOS Part V Sovereign Maritime Boundary",
    lat: 18.80,
    lon: 63.40,
    type: "200 NM Outer Limit"
  },
  {
    id: "wp_eight_deg",
    name: "Eight Degree Channel",
    subtitle: "1976 Indo-Maldives Maritime Agreement",
    lat: 7.15,
    lon: 73.50,
    type: "Treaty Median Line"
  },
  {
    id: "wp_palk_strait",
    name: "Palk Strait Median Line",
    subtitle: "1974 Indo-Sri Lanka Historic Waters Treaty",
    lat: 9.90,
    lon: 79.85,
    type: "Treaty Median Line"
  },
  {
    id: "wp_bengal_outer",
    name: "Bay of Bengal 200 NM Limit",
    subtitle: "UNCLOS Part V Sovereign Maritime Boundary",
    lat: 13.00,
    lon: 87.20,
    type: "200 NM Outer Limit"
  },
  {
    id: "wp_itlos_bangladesh",
    name: "ITLOS 2014 Bay of Bengal Line",
    subtitle: "Indo-Bangladesh Maritime Delimitation Verdict",
    lat: 21.15,
    lon: 89.80,
    type: "International Court Ruling"
  },
  {
    id: "wp_coco_channel",
    name: "Coco Channel Maritime Boundary",
    subtitle: "1986 Indo-Myanmar Maritime Delimitation Accord",
    lat: 14.85,
    lon: 93.10,
    type: "Treaty Median Line"
  },
  {
    id: "wp_six_deg",
    name: "Great Channel / Six Degree Channel",
    subtitle: "1974 & 1977 Indo-Indonesia Agreement (Indira Point)",
    lat: 5.60,
    lon: 93.80,
    type: "Treaty Median Line"
  }
];


// 2. VOLCANIC HOTSPOTS & SUBMARINE VOLCANOES
// Active & Dormant volcanoes, deep-sea hydrothermal vent fields, and oceanic mantle plumes
// ==========================================

export const VOLCANIC_HOTSPOTS = [
  {
    id: "volcano_barren",
    name: "Barren Island Volcano",
    lat: 12.278,
    lon: 93.858,
    type: "Active Submarine/Island Stratovolcano",
    status: "Active • Thermal Anomalies & Ash Plumes Detected",
    elevation_m: 354,
    seafloor_depth_m: 2250,
    vent_temperature_c: 840,
    tectonic_setting: "Burma-Andaman Subduction Arc (Indian Plate subducting under Sunda Microplate)",
    last_erupted: "Continuous degas & strombolian activity (2022–2026)",
    composition: "Basaltic to Basaltic-Andesite",
    monitored_by: "Geological Survey of India (GSI) & INCOIS In-Situ Buoy Network",
    pulseRate: 1.5, // Hz speed for Cesium animation
    color: "#ef4444", // Neon crimson red
    glowColor: "#ff4400",
    maxRadiusMeters: 65000,
    description:
      "South Asia's only confirmed active volcano. Rises 2,250 meters from the Andaman Sea basin floor with frequent explosive strombolian eruptions and thermal discharge affecting regional sea temperatures.",
  },
  {
    id: "volcano_narcondam",
    name: "Narcondam Island Volcano",
    lat: 13.433,
    lon: 94.283,
    type: "Dormant Submarine Stratovolcano",
    status: "Dormant • Low-temperature Solfataras & Fumaroles",
    elevation_m: 710,
    seafloor_depth_m: 1980,
    vent_temperature_c: 120,
    tectonic_setting: "Northern Andaman Volcanic Arc",
    last_erupted: "Holocene (~1684 AD); renewed fumarolic activity",
    composition: "Andesitic / Dacitic Dome",
    monitored_by: "MoES & Indian Coast Guard Radar Post",
    pulseRate: 0.9,
    color: "#f97316", // Amber Orange
    glowColor: "#fbbf24",
    maxRadiusMeters: 45000,
    description:
      "A steep-sloped volcanic island formed during the late Pleistocene. Deep underwater bathymetric flanks plunge nearly 2,000m into the Andaman Basin with active geothermal upwelling.",
  },
  {
    id: "volcano_reunion",
    name: "Réunion Hotspot (Piton de la Fournaise)",
    lat: -21.244,
    lon: 55.708,
    type: "Mantle Plume Hotspot / Shield Volcano",
    status: "Highly Active • Basaltic Effusive Lava Fountains",
    elevation_m: 2632,
    seafloor_depth_m: 4100,
    vent_temperature_c: 1150,
    tectonic_setting: "Intraplate Mantle Plume (Trace generated Deccan Traps ~66 Ma)",
    last_erupted: "Frequent annual eruptions (most active hotspot in Indian Ocean)",
    composition: "Oceanic Island Tholeiitic & Alkali Basalt",
    monitored_by: "OVPF-IPGP & Global Volcanism Program",
    pulseRate: 1.8,
    color: "#dc2626",
    glowColor: "#f87171",
    maxRadiusMeters: 80000,
    description:
      "One of Earth's most productive oceanic hotspots. The plume track created the Deccan Traps flood basalts in India 66 million years ago during India's northward continental drift.",
  },
  {
    id: "volcano_kairei",
    name: "Kairei Hydrothermal Vent Field",
    lat: -25.32,
    lon: 70.04,
    type: "Deep-Sea Hydrothermal Field ('Black Smokers')",
    status: "Active • High-Temperature Hydrothermal Venting",
    elevation_m: -2420,
    seafloor_depth_m: 2420,
    vent_temperature_c: 365,
    tectonic_setting: "Central Indian Ridge (CIR) Spreading Segment 1",
    last_erupted: "Continuous deep-sea mineral venting",
    composition: "Hydrogen-rich Sulfide Chimneys & Polymetallic Ore",
    monitored_by: "JAMSTEC, MoES Deep Ocean Mission, InterRidge",
    pulseRate: 2.1,
    color: "#f59e0b", // Gold / Sulfide yellow
    glowColor: "#fde047",
    maxRadiusMeters: 55000,
    description:
      "Discovered in 2000 along the Central Indian Ridge at 2,420m depth. High-temperature 'black smoker' chimneys emit mineral-rich fluids at 365°C, sustaining unique chemosynthetic vent fauna.",
  },
  {
    id: "volcano_edmond",
    name: "Edmond Hydrothermal Vent Field",
    lat: -23.88,
    lon: 69.96,
    type: "Ultra-Deep Hydrothermal Field",
    status: "Active • Extreme Hydrothermal Plume",
    elevation_m: -3300,
    seafloor_depth_m: 3300,
    vent_temperature_c: 382,
    tectonic_setting: "Central Indian Ridge (Intermediate Spreading Axis)",
    last_erupted: "Active continuous discharge",
    composition: "Copper-Iron-Zinc Rich Massive Sulfides",
    monitored_by: "MoES SAMUDRAYAAN Submersible & InterRidge",
    pulseRate: 1.6,
    color: "#ea580c",
    glowColor: "#fdba74",
    maxRadiusMeters: 50000,
    description:
      "Deepest known hydrothermal vent field in the Indian Ocean, situated at 3,300 meters depth. Houses massive sulfide mounds rich in gold, copper, and cobalt.",
  },
  {
    id: "volcano_krakatau",
    name: "Anak Krakatau (Sunda Strait Arc)",
    lat: -6.102,
    lon: 105.423,
    type: "Caldera Complex & Volcanic Island",
    status: "Extremely Active • Surtseyan / Strombolian Explosions",
    elevation_m: 157,
    seafloor_depth_m: 1200,
    vent_temperature_c: 980,
    tectonic_setting: "Indo-Australian & Sunda Plate Subduction Trench Zone",
    last_erupted: "Recent major collapse & recurring eruptions",
    composition: "Dacitic & Andesitic Caldera",
    monitored_by: "PVMBG Indonesia & Regional Tsunami Networks",
    pulseRate: 1.7,
    color: "#e11d48", // Rose Red
    glowColor: "#fda4af",
    maxRadiusMeters: 75000,
    description:
      "Notorious submarine caldera situated in the Sunda Strait connecting Indian Ocean and Java Sea. Submarine flank collapses here produce catastrophic tsunamis across the eastern Indian Ocean basin.",
  },
  {
    id: "volcano_kerguelen",
    name: "Kerguelen Hotspot & Large Igneous Province",
    lat: -49.35,
    lon: 69.35,
    type: "Sub-Antarctic Oceanic Plume & Plateau",
    status: "Active Plume • Fumarolic & Thermal Fields",
    elevation_m: 1850,
    seafloor_depth_m: 3800,
    vent_temperature_c: 240,
    tectonic_setting: "Southern Indian Ocean Intraplate Plume",
    last_erupted: "Historic sub-aerial volcanism & ongoing fumaroles",
    composition: "Alkaline Basalt & Trachyte",
    monitored_by: "French Polar Institute (IPEV)",
    pulseRate: 1.1,
    color: "#d97706",
    glowColor: "#fef08a",
    maxRadiusMeters: 70000,
    description:
      "The world's second-largest large igneous province (LIP). Formed over 130 million years of volcanic activity as the Indian, Australian, and Antarctic plates rifted apart.",
  },
  {
    id: "volcano_amsterdam",
    name: "Amsterdam-St. Paul Hotspot",
    lat: -37.83,
    lon: 77.57,
    type: "Ridge-Centered Oceanic Hotspot",
    status: "Active Geothermal & Volcanic System",
    elevation_m: 867,
    seafloor_depth_m: 3100,
    vent_temperature_c: 420,
    tectonic_setting: "Southeast Indian Ridge (SEIR) Interaction",
    last_erupted: "18th century sub-aerial / continuing submarine venting",
    composition: "Enriched Mid-Ocean Ridge Basalt (E-MORB)",
    monitored_by: "TAAF & Global Seismological Network",
    pulseRate: 1.3,
    color: "#f43f5e",
    glowColor: "#ffe4e6",
    maxRadiusMeters: 60000,
    description:
      "Located at the intersection of a mantle plume and the Southeast Indian Ridge (SEIR). Magma interaction accelerates spreading rates and fuels active submarine venting.",
  },
  {
    id: "volcano_heards",
    name: "Heard Island (Big Ben Volcano)",
    lat: -53.106,
    lon: 73.513,
    type: "Sub-Antarctic Glaciated Stratovolcano",
    status: "Active • Sub-Glacial Lava Flows & Summit Glow",
    elevation_m: 2745,
    seafloor_depth_m: 3600,
    vent_temperature_c: 910,
    tectonic_setting: "Kerguelen Oceanic Plateau",
    last_erupted: "Ongoing summit eruption into glacier ice",
    composition: "Basaltic & Trachybasaltic Cone",
    monitored_by: "Australian Antarctic Division (AAD)",
    pulseRate: 1.4,
    color: "#c026d3", // Magenta
    glowColor: "#f0abfc",
    maxRadiusMeters: 65000,
    description:
      "Australia's only active volcano. An enormous ice-covered stratovolcano rising 2,745 meters from the southern Indian Ocean, continually ejecting basaltic lava plumes through its glacial cap.",
  },
  {
    id: "volcano_comoros",
    name: "Comoros Hotspot (Mount Karthala)",
    lat: -11.75,
    lon: 43.38,
    type: "Active Shield Volcano & Caldera",
    status: "Active • Crater Lake Acid Plumes & Fissure Basalts",
    elevation_m: 2361,
    seafloor_depth_m: 3200,
    vent_temperature_c: 780,
    tectonic_setting: "Mozambique Channel Mantle Plume",
    last_erupted: "2007 (Ash eruptions and crater lake vapor outbursts)",
    composition: "Oceanic Alkali Basalt",
    monitored_by: "Karthala Volcano Observatory",
    pulseRate: 1.2,
    color: "#e11d48",
    glowColor: "#fda4af",
    maxRadiusMeters: 55000,
    description:
      "Massive oceanic shield volcano at the northern entrance to the Mozambique Channel in the western Indian Ocean. Features one of the largest active volcanic calderas in the world (3 x 4 km).",
  },
];

// ==========================================
// 3. GLOBAL TECTONIC PLATE BOUNDARIES & MID-OCEAN RIDGES (WORLDWIDE NETWORK)
// Complete global plate boundaries encircling all major tectonic plates
// ==========================================

export const OCEANIC_FAULT_LINES = [
  {
    "id": "plate_bnd_himalayas",
    "name": "Himalayan Frontal Thrust & Indus-Yarlung Suture",
    "shortName": "Main Himalayan Thrust",
    "type": "Continental Collision Megathrust",
    "plate_boundary": "Indian Plate \u2194 Eurasian Plate",
    "motion_type": "Continental collision (38 to 50 mm/year)",
    "average_depth_m": 0,
    "length_km": 2900,
    "color": "#38bdf8",
    "glowPower": 0.45,
    "width": 4.5,
    "description": "Earth's premier continental collision zone. The Indian subcontinent collides into Eurasia, uplifting the Himalayas and Tibetan Plateau. Major source of high-magnitude earthquakes.",
    "coordinates": [
      [
        72.5,
        36.0
      ],
      [
        74.5,
        34.8
      ],
      [
        76.5,
        33.2
      ],
      [
        78.8,
        31.2
      ],
      [
        81.2,
        29.8
      ],
      [
        83.5,
        28.5
      ],
      [
        86.0,
        27.8
      ],
      [
        88.5,
        27.4
      ],
      [
        91.5,
        27.5
      ],
      [
        94.0,
        28.2
      ],
      [
        96.8,
        29.5
      ]
    ]
  },
  {
    "id": "plate_bnd_indoburma",
    "name": "Indo-Burman Ranges & Sagaing Fault",
    "shortName": "Indo-Burman Arc",
    "type": "Oblique Subduction & Strike-Slip Margin",
    "plate_boundary": "Indian Plate \u2194 Burma / Eurasian Plate",
    "motion_type": "Dextral transpressional slip (35 mm/year)",
    "average_depth_m": 500,
    "length_km": 1800,
    "color": "#38bdf8",
    "glowPower": 0.4,
    "width": 3.8,
    "description": "Eastern boundary of the Indian Plate, connecting the eastern Himalayan syntaxis down through Myanmar and the Andaman Sea.",
    "coordinates": [
      [
        96.8,
        29.5
      ],
      [
        95.2,
        26.5
      ],
      [
        94.0,
        23.5
      ],
      [
        93.6,
        20.0
      ],
      [
        94.0,
        16.5
      ],
      [
        93.5,
        14.5
      ]
    ]
  },
  {
    "id": "plate_bnd_sunda_trench",
    "name": "Sunda (Java) Megathrust Trench",
    "shortName": "Sunda Megathrust",
    "type": "Convergent Megathrust Subduction Zone",
    "plate_boundary": "Indo-Australian Plate \u2194 Sunda / Eurasian Plate",
    "motion_type": "Subduction convergence (55 to 68 mm/year)",
    "average_depth_m": 6500,
    "length_km": 5400,
    "color": "#0ea5e9",
    "glowPower": 0.45,
    "width": 4.5,
    "description": "Continuous megathrust arc curving from the Andaman Islands past Sumatra, Java, Bali, Lombok, and Timor into the Banda Arc.",
    "coordinates": [
      [
        93.5,
        14.5
      ],
      [
        93.8,
        11.5
      ],
      [
        93.5,
        8.5
      ],
      [
        95.2,
        5.5
      ],
      [
        96.8,
        2.5
      ],
      [
        99.5,
        -0.5
      ],
      [
        102.5,
        -3.8
      ],
      [
        105.8,
        -6.8
      ],
      [
        109.0,
        -8.8
      ],
      [
        113.0,
        -10.0
      ],
      [
        117.5,
        -10.8
      ],
      [
        121.5,
        -11.2
      ],
      [
        126.0,
        -10.5
      ],
      [
        130.0,
        -8.5
      ],
      [
        132.8,
        -5.5
      ],
      [
        134.5,
        -3.5
      ]
    ]
  },
  {
    "id": "plate_bnd_chaman_makran",
    "name": "Chaman Fault & Makran Subduction Zone",
    "shortName": "Chaman-Makran Boundary",
    "type": "Transpressional Strike-Slip & Subduction",
    "plate_boundary": "Indian Plate \u2194 Eurasian Plate (Afghan / Iranian Block)",
    "motion_type": "Left-lateral strike-slip & subduction (20 to 30 mm/year)",
    "average_depth_m": 1200,
    "length_km": 2100,
    "color": "#38bdf8",
    "glowPower": 0.4,
    "width": 3.8,
    "description": "Western terrestrial boundary of the Indian Plate running from the Pamir syntaxis through Pakistan to the Arabian Sea.",
    "coordinates": [
      [
        72.5,
        36.0
      ],
      [
        70.5,
        34.0
      ],
      [
        68.8,
        32.0
      ],
      [
        66.8,
        30.0
      ],
      [
        66.2,
        27.5
      ],
      [
        65.5,
        25.5
      ],
      [
        63.5,
        24.8
      ],
      [
        62.8,
        23.5
      ]
    ]
  },
  {
    "id": "plate_bnd_owen_fracture",
    "name": "Owen Fracture Zone & Murray Ridge",
    "shortName": "Owen Fracture Zone",
    "type": "Right-Lateral Oceanic Transform Fault",
    "plate_boundary": "Arabian Plate \u2194 Indian Plate",
    "motion_type": "Dextral transform slip (3 mm/year)",
    "average_depth_m": 3800,
    "length_km": 1200,
    "color": "#0284c7",
    "glowPower": 0.35,
    "width": 3.5,
    "description": "Marine transform boundary separating the Arabian and Indian plates, linking the Makran margin to the Carlsberg Ridge.",
    "coordinates": [
      [
        62.8,
        23.5
      ],
      [
        61.2,
        21.5
      ],
      [
        59.8,
        19.0
      ],
      [
        58.2,
        16.5
      ],
      [
        57.0,
        14.2
      ],
      [
        57.2,
        12.5
      ]
    ]
  },
  {
    "id": "plate_bnd_carlsberg",
    "name": "Carlsberg Ridge & Sheba Ridge",
    "shortName": "Carlsberg Ridge",
    "type": "Divergent Mid-Ocean Spreading Center",
    "plate_boundary": "Indian Plate \u2194 African (Somali) Plate",
    "motion_type": "Seafloor spreading (24 mm/year)",
    "average_depth_m": 3200,
    "length_km": 2800,
    "color": "#0ea5e9",
    "glowPower": 0.4,
    "width": 4.0,
    "description": "Spreading ridge traversing the Arabian Sea from the Gulf of Aden to the Central Indian Ridge.",
    "coordinates": [
      [
        43.8,
        11.8
      ],
      [
        47.5,
        12.2
      ],
      [
        51.5,
        12.0
      ],
      [
        55.5,
        10.5
      ],
      [
        57.2,
        12.5
      ],
      [
        60.5,
        7.8
      ],
      [
        63.8,
        5.0
      ],
      [
        67.0,
        2.2
      ],
      [
        68.8,
        0.2
      ],
      [
        70.0,
        -2.0
      ]
    ]
  },
  {
    "id": "plate_bnd_cir",
    "name": "Central Indian Ridge (CIR)",
    "shortName": "Central Indian Ridge",
    "type": "Divergent Mid-Ocean Ridge",
    "plate_boundary": "Indo-Australian Plate \u2194 African (Somali) Plate",
    "motion_type": "Spreading (38 mm/year)",
    "average_depth_m": 3500,
    "length_km": 3600,
    "color": "#0ea5e9",
    "glowPower": 0.4,
    "width": 4.0,
    "description": "North-South mid-ocean ridge terminating at the Rodrigues Triple Junction where three tectonic plates meet.",
    "coordinates": [
      [
        70.0,
        -2.0
      ],
      [
        69.5,
        -5.5
      ],
      [
        68.8,
        -9.0
      ],
      [
        68.2,
        -13.0
      ],
      [
        67.9,
        -17.5
      ],
      [
        68.5,
        -21.0
      ],
      [
        69.8,
        -24.5
      ],
      [
        70.1,
        -25.6
      ]
    ]
  },
  {
    "id": "plate_bnd_capricorn_diffuse",
    "name": "Central Indian Diffuse Oceanic Plate Boundary",
    "shortName": "Indo-Australian Diffuse Boundary",
    "type": "Diffuse Oceanic Deformation Zone",
    "plate_boundary": "Indian Plate \u2194 Australian / Capricorn Plate",
    "motion_type": "Intraplate lithospheric buckling & transpressional shear (5 to 11 mm/year)",
    "average_depth_m": 4500,
    "length_km": 2800,
    "color": "#38bdf8",
    "glowPower": 0.35,
    "width": 3.2,
    "description": "Broad diffuse boundary where the Indian and Australian plates exhibit intraplate seismic deformation across the equatorial Indian Ocean.",
    "coordinates": [
      [
        70.0,
        -2.0
      ],
      [
        75.0,
        -2.8
      ],
      [
        80.5,
        -4.0
      ],
      [
        86.0,
        -5.5
      ],
      [
        90.0,
        -7.0
      ],
      [
        94.5,
        -8.5
      ],
      [
        99.5,
        -9.8
      ],
      [
        105.8,
        -6.8
      ]
    ]
  },
  {
    "id": "plate_bnd_red_sea",
    "name": "Red Sea Rift & Afar Triple Junction",
    "shortName": "Red Sea Rift",
    "type": "Divergent Continental / Oceanic Rift",
    "plate_boundary": "Arabian Plate \u2194 African (Nubian) Plate",
    "motion_type": "Continental rifting to seafloor spreading (16 mm/year)",
    "average_depth_m": 1200,
    "length_km": 2200,
    "color": "#0ea5e9",
    "glowPower": 0.4,
    "width": 3.8,
    "description": "Active rift splitting the Arabian Peninsula from Africa, originating at the Afar depression.",
    "coordinates": [
      [
        41.8,
        11.5
      ],
      [
        41.0,
        14.0
      ],
      [
        39.5,
        17.0
      ],
      [
        37.8,
        20.5
      ],
      [
        36.0,
        24.0
      ],
      [
        34.5,
        27.2
      ],
      [
        34.8,
        29.0
      ]
    ]
  },
  {
    "id": "plate_bnd_dead_sea",
    "name": "Dead Sea Transform System",
    "shortName": "Dead Sea Fault",
    "type": "Left-Lateral Continental Transform Fault",
    "plate_boundary": "Arabian Plate \u2194 African (Sinai) Plate",
    "motion_type": "Sinistral strike-slip (4 to 5 mm/year)",
    "average_depth_m": 0,
    "length_km": 1000,
    "color": "#0284c7",
    "glowPower": 0.35,
    "width": 3.5,
    "description": "Connecting the northern Red Sea to the East Anatolian fault through the Jordan Valley.",
    "coordinates": [
      [
        34.8,
        29.0
      ],
      [
        35.2,
        30.5
      ],
      [
        35.5,
        31.8
      ],
      [
        35.8,
        33.5
      ],
      [
        36.4,
        35.5
      ],
      [
        37.0,
        37.2
      ]
    ]
  },
  {
    "id": "plate_bnd_zagros",
    "name": "Zagros Fold-and-Thrust Belt & Bitlis Suture",
    "shortName": "Zagros Thrust Belt",
    "type": "Continental Collision & Oblique Thrust",
    "plate_boundary": "Arabian Plate \u2194 Eurasian Plate",
    "motion_type": "Continental collision (20 to 25 mm/year)",
    "average_depth_m": 0,
    "length_km": 2200,
    "color": "#0284c7",
    "glowPower": 0.4,
    "width": 4.0,
    "description": "Majestic collisional mountain belt created by the collision of the Arabian Plate into Eurasia, bordering Iran and Iraq.",
    "coordinates": [
      [
        37.0,
        37.2
      ],
      [
        41.5,
        36.5
      ],
      [
        45.5,
        34.5
      ],
      [
        49.5,
        31.5
      ],
      [
        53.0,
        28.5
      ],
      [
        56.2,
        26.5
      ],
      [
        58.8,
        25.8
      ],
      [
        62.8,
        23.5
      ]
    ]
  },
  {
    "id": "plate_bnd_swir",
    "name": "Southwest Indian Ridge (SWIR)",
    "shortName": "Southwest Indian Ridge",
    "type": "Ultra-Slow Mid-Ocean Spreading Ridge",
    "plate_boundary": "African Plate \u2194 Antarctic Plate",
    "motion_type": "Ultra-slow spreading (14 mm/year)",
    "average_depth_m": 4200,
    "length_km": 7700,
    "color": "#0ea5e9",
    "glowPower": 0.38,
    "width": 3.8,
    "description": "Continuous ridge system connecting the Rodrigues Triple Junction all the way to the Bouvet Triple Junction.",
    "coordinates": [
      [
        70.1,
        -25.6
      ],
      [
        66.5,
        -28.5
      ],
      [
        62.0,
        -32.0
      ],
      [
        57.5,
        -35.2
      ],
      [
        52.0,
        -38.5
      ],
      [
        45.5,
        -42.0
      ],
      [
        38.0,
        -45.5
      ],
      [
        30.0,
        -48.5
      ],
      [
        20.0,
        -52.0
      ],
      [
        10.0,
        -53.5
      ],
      [
        2.0,
        -54.2
      ],
      [
        -0.5,
        -54.3
      ]
    ]
  },
  {
    "id": "plate_bnd_seir",
    "name": "Southeast Indian Ridge (SEIR)",
    "shortName": "Southeast Indian Ridge",
    "type": "Intermediate-Fast Oceanic Spreading Ridge",
    "plate_boundary": "Australian Plate \u2194 Antarctic Plate",
    "motion_type": "Intermediate spreading (65 mm/year)",
    "average_depth_m": 3400,
    "length_km": 6800,
    "color": "#0ea5e9",
    "glowPower": 0.4,
    "width": 4.0,
    "description": "Major spreading axis between Australia and Antarctica, linking Rodrigues to the Macquarie Triple Junction.",
    "coordinates": [
      [
        70.1,
        -25.6
      ],
      [
        74.0,
        -29.0
      ],
      [
        78.5,
        -33.5
      ],
      [
        84.0,
        -38.0
      ],
      [
        90.5,
        -42.0
      ],
      [
        98.0,
        -45.5
      ],
      [
        106.0,
        -48.0
      ],
      [
        115.0,
        -50.5
      ],
      [
        125.0,
        -52.5
      ],
      [
        135.0,
        -54.5
      ],
      [
        145.0,
        -57.0
      ],
      [
        155.0,
        -59.5
      ],
      [
        161.0,
        -61.0
      ]
    ]
  },
  {
    "id": "plate_bnd_ears",
    "name": "East African Rift System (EARS)",
    "shortName": "East African Rift",
    "type": "Continental Divergent Rift System",
    "plate_boundary": "Nubian (African) Plate \u2194 Somali Plate",
    "motion_type": "Continental rifting (4 to 7 mm/year)",
    "average_depth_m": 800,
    "length_km": 3800,
    "color": "#0284c7",
    "glowPower": 0.35,
    "width": 3.2,
    "description": "Active continental rift system splitting Eastern Africa into the Nubian and Somali sub-plates.",
    "coordinates": [
      [
        41.8,
        11.5
      ],
      [
        39.5,
        8.5
      ],
      [
        37.2,
        5.0
      ],
      [
        36.2,
        1.5
      ],
      [
        35.8,
        -2.5
      ],
      [
        34.8,
        -6.5
      ],
      [
        33.8,
        -10.5
      ],
      [
        35.0,
        -15.5
      ],
      [
        35.5,
        -19.5
      ]
    ]
  },
  {
    "id": "plate_bnd_new_guinea_solomons",
    "name": "New Guinea Trench & Solomon Arc",
    "shortName": "Solomon-New Guinea Trench",
    "type": "Complex Subduction & Collision Zone",
    "plate_boundary": "Australian Plate \u2194 Pacific Plate",
    "motion_type": "Convergence & transpressional slip (90 mm/year)",
    "average_depth_m": 5000,
    "length_km": 3200,
    "color": "#0ea5e9",
    "glowPower": 0.4,
    "width": 3.8,
    "description": "High-velocity convergent boundary through New Guinea, New Britain, and the Solomon Islands.",
    "coordinates": [
      [
        134.5,
        -3.5
      ],
      [
        138.5,
        -2.5
      ],
      [
        144.0,
        -3.5
      ],
      [
        149.0,
        -5.5
      ],
      [
        153.5,
        -6.8
      ],
      [
        157.0,
        -8.2
      ],
      [
        161.5,
        -10.5
      ],
      [
        165.5,
        -12.5
      ]
    ]
  },
  {
    "id": "plate_bnd_vanuatu_tonga",
    "name": "New Hebrides (Vanuatu) & Tonga-Kermadec Trenches",
    "shortName": "Tonga-Kermadec Trench",
    "type": "Ultra-Deep Ocean Subduction Megathrust",
    "plate_boundary": "Pacific Plate \u2194 Australian Plate",
    "motion_type": "Rapid subduction (up to 240 mm/year)",
    "average_depth_m": 9000,
    "length_km": 4200,
    "color": "#0284c7",
    "glowPower": 0.45,
    "width": 4.2,
    "description": "One of Earth's fastest and deepest subduction trenches, reaching 10,882m depth in the Horizon Deep.",
    "coordinates": [
      [
        165.5,
        -12.5
      ],
      [
        168.0,
        -16.5
      ],
      [
        171.0,
        -20.5
      ],
      [
        174.5,
        -22.5
      ],
      [
        173.8,
        -16.0
      ],
      [
        174.5,
        -21.0
      ],
      [
        176.5,
        -27.0
      ],
      [
        178.5,
        -32.5
      ],
      [
        -179.8,
        -36.5
      ],
      [
        178.5,
        -39.0
      ]
    ]
  },
  {
    "id": "plate_bnd_new_zealand_macquarie",
    "name": "Alpine Fault & Macquarie Ridge Complex",
    "shortName": "Alpine Fault & Macquarie Ridge",
    "type": "Continental Strike-Slip & Subduction",
    "plate_boundary": "Pacific Plate \u2194 Australian Plate",
    "motion_type": "Dextral transpressional slip (37 mm/year)",
    "average_depth_m": 2500,
    "length_km": 2800,
    "color": "#0ea5e9",
    "glowPower": 0.4,
    "width": 3.8,
    "description": "Running across New Zealand's South Island and continuing south through the Macquarie Ridge to meet the SEIR.",
    "coordinates": [
      [
        178.5,
        -39.0
      ],
      [
        175.5,
        -41.5
      ],
      [
        171.5,
        -43.5
      ],
      [
        168.5,
        -45.5
      ],
      [
        166.0,
        -47.5
      ],
      [
        163.5,
        -51.5
      ],
      [
        161.5,
        -56.5
      ],
      [
        161.0,
        -61.0
      ]
    ]
  },
  {
    "id": "plate_bnd_mar_north",
    "name": "Mid-Atlantic Ridge (North Atlantic & Arctic Gakkel)",
    "shortName": "Mid-Atlantic Ridge North",
    "type": "Divergent Oceanic Spreading Ridge",
    "plate_boundary": "North American Plate \u2194 Eurasian Plate",
    "motion_type": "Slow seafloor spreading (20 to 25 mm/year)",
    "average_depth_m": 2800,
    "length_km": 6500,
    "color": "#0ea5e9",
    "glowPower": 0.45,
    "width": 4.5,
    "description": "Extending from the Arctic Ocean Gakkel Ridge, across Iceland, through the Azores to the central Atlantic.",
    "coordinates": [
      [
        8.0,
        84.0
      ],
      [
        2.0,
        80.0
      ],
      [
        6.5,
        74.0
      ],
      [
        0.5,
        71.0
      ],
      [
        -11.5,
        68.0
      ],
      [
        -18.5,
        64.5
      ],
      [
        -26.0,
        61.5
      ],
      [
        -31.5,
        57.5
      ],
      [
        -34.5,
        52.0
      ],
      [
        -32.0,
        45.0
      ],
      [
        -30.0,
        38.5
      ],
      [
        -35.0,
        32.0
      ],
      [
        -41.0,
        25.0
      ],
      [
        -45.0,
        18.0
      ],
      [
        -43.0,
        11.0
      ]
    ]
  },
  {
    "id": "plate_bnd_mar_south",
    "name": "Mid-Atlantic Ridge (Equatorial & South Atlantic)",
    "shortName": "Mid-Atlantic Ridge South",
    "type": "Divergent Oceanic Spreading Ridge",
    "plate_boundary": "South American Plate \u2194 African Plate",
    "motion_type": "Seafloor spreading (25 to 30 mm/year)",
    "average_depth_m": 3100,
    "length_km": 8200,
    "color": "#0ea5e9",
    "glowPower": 0.45,
    "width": 4.5,
    "description": "Bisecting the South Atlantic Ocean from the Romanche Trench past Ascension and Tristan da Cunha to the Bouvet Triple Junction.",
    "coordinates": [
      [
        -43.0,
        11.0
      ],
      [
        -34.0,
        5.0
      ],
      [
        -25.0,
        1.0
      ],
      [
        -18.0,
        -2.0
      ],
      [
        -14.0,
        -8.0
      ],
      [
        -13.0,
        -16.0
      ],
      [
        -14.5,
        -24.5
      ],
      [
        -15.5,
        -32.0
      ],
      [
        -16.5,
        -38.5
      ],
      [
        -14.0,
        -45.0
      ],
      [
        -9.5,
        -50.0
      ],
      [
        -4.0,
        -52.8
      ],
      [
        -0.5,
        -54.3
      ]
    ]
  },
  {
    "id": "plate_bnd_pacific_antarctic",
    "name": "Pacific-Antarctic Ridge",
    "shortName": "Pacific-Antarctic Ridge",
    "type": "Fast Oceanic Spreading Ridge",
    "plate_boundary": "Pacific Plate \u2194 Antarctic Plate",
    "motion_type": "Intermediate-to-fast spreading (55 to 70 mm/year)",
    "average_depth_m": 3000,
    "length_km": 5800,
    "color": "#0ea5e9",
    "glowPower": 0.4,
    "width": 4.0,
    "description": "Connecting the Macquarie Triple Junction southeast to the southern East Pacific Rise.",
    "coordinates": [
      [
        161.0,
        -61.0
      ],
      [
        172.0,
        -63.5
      ],
      [
        -178.0,
        -64.5
      ],
      [
        -165.0,
        -63.5
      ],
      [
        -152.0,
        -61.0
      ],
      [
        -140.0,
        -57.5
      ],
      [
        -130.0,
        -53.5
      ],
      [
        -122.0,
        -48.0
      ],
      [
        -116.0,
        -42.0
      ],
      [
        -112.0,
        -35.0
      ]
    ]
  },
  {
    "id": "plate_bnd_east_pacific_rise",
    "name": "East Pacific Rise (EPR)",
    "shortName": "East Pacific Rise",
    "type": "Ultra-Fast Oceanic Spreading Center",
    "plate_boundary": "Pacific Plate \u2194 Nazca & Cocos Plates",
    "motion_type": "World's fastest seafloor spreading (80 to 160 mm/year)",
    "average_depth_m": 2700,
    "length_km": 7200,
    "color": "#0284c7",
    "glowPower": 0.45,
    "width": 4.5,
    "description": "Fast-spreading mid-ocean ridge running from the Gulf of California down to Easter Island and the southern Pacific.",
    "coordinates": [
      [
        -113.0,
        29.5
      ],
      [
        -110.0,
        26.0
      ],
      [
        -108.0,
        23.0
      ],
      [
        -106.5,
        19.0
      ],
      [
        -104.5,
        13.0
      ],
      [
        -103.0,
        7.0
      ],
      [
        -102.5,
        2.0
      ],
      [
        -105.0,
        -5.0
      ],
      [
        -108.5,
        -13.0
      ],
      [
        -112.5,
        -20.0
      ],
      [
        -115.5,
        -27.0
      ],
      [
        -112.0,
        -35.0
      ]
    ]
  },
  {
    "id": "plate_bnd_peru_chile_trench",
    "name": "Peru-Chile (Atacama) Subduction Trench",
    "shortName": "Peru-Chile Trench",
    "type": "Megathrust Subduction Zone",
    "plate_boundary": "Nazca Plate \u2194 South American Plate",
    "motion_type": "Subduction convergence (65 to 78 mm/year)",
    "average_depth_m": 6000,
    "length_km": 6000,
    "color": "#0ea5e9",
    "glowPower": 0.45,
    "width": 4.5,
    "description": "Massive Pacific subduction zone flanking western South America, source of the largest recorded earthquake (1960 Valdivia Mw 9.5).",
    "coordinates": [
      [
        -79.5,
        2.5
      ],
      [
        -81.5,
        -3.5
      ],
      [
        -81.8,
        -8.5
      ],
      [
        -78.8,
        -14.0
      ],
      [
        -75.2,
        -17.5
      ],
      [
        -71.5,
        -22.0
      ],
      [
        -71.2,
        -28.0
      ],
      [
        -72.2,
        -34.5
      ],
      [
        -74.5,
        -40.5
      ],
      [
        -76.0,
        -46.5
      ],
      [
        -75.5,
        -51.5
      ],
      [
        -68.0,
        -56.5
      ]
    ]
  },
  {
    "id": "plate_bnd_chile_rise",
    "name": "Chile Rise Spreading Center",
    "shortName": "Chile Rise",
    "type": "Divergent Spreading Ridge",
    "plate_boundary": "Nazca Plate \u2194 Antarctic Plate",
    "motion_type": "Spreading (60 mm/year)",
    "average_depth_m": 3200,
    "length_km": 2800,
    "color": "#0284c7",
    "glowPower": 0.35,
    "width": 3.5,
    "description": "Connecting the Chile Triple Junction on the South American coast to the East Pacific Rise.",
    "coordinates": [
      [
        -76.0,
        -46.5
      ],
      [
        -82.5,
        -44.0
      ],
      [
        -90.0,
        -41.0
      ],
      [
        -98.0,
        -38.5
      ],
      [
        -106.0,
        -36.5
      ],
      [
        -112.0,
        -35.0
      ]
    ]
  },
  {
    "id": "plate_bnd_galapagos_rise",
    "name": "Galapagos Spreading Center",
    "shortName": "Galapagos Ridge",
    "type": "Divergent Spreading Ridge",
    "plate_boundary": "Cocos Plate \u2194 Nazca Plate",
    "motion_type": "Spreading (55 mm/year)",
    "average_depth_m": 2600,
    "length_km": 2200,
    "color": "#0284c7",
    "glowPower": 0.35,
    "width": 3.2,
    "description": "East-west spreading axis dividing the Cocos and Nazca plates in the equatorial eastern Pacific.",
    "coordinates": [
      [
        -102.5,
        2.0
      ],
      [
        -97.0,
        1.8
      ],
      [
        -91.5,
        1.2
      ],
      [
        -86.0,
        1.8
      ],
      [
        -83.5,
        3.5
      ]
    ]
  },
  {
    "id": "plate_bnd_middle_america_trench",
    "name": "Middle America Subduction Trench",
    "shortName": "Middle America Trench",
    "type": "Convergent Megathrust Subduction",
    "plate_boundary": "Cocos / Rivera Plate \u2194 North American / Caribbean Plates",
    "motion_type": "Subduction (60 to 85 mm/year)",
    "average_depth_m": 5500,
    "length_km": 3000,
    "color": "#0ea5e9",
    "glowPower": 0.4,
    "width": 4.0,
    "description": "Subduction trench along the Pacific coast of Mexico and Central America.",
    "coordinates": [
      [
        -106.5,
        19.5
      ],
      [
        -104.0,
        18.0
      ],
      [
        -100.5,
        16.0
      ],
      [
        -96.0,
        14.5
      ],
      [
        -91.5,
        13.0
      ],
      [
        -87.0,
        11.2
      ],
      [
        -83.5,
        8.5
      ],
      [
        -82.5,
        7.2
      ]
    ]
  },
  {
    "id": "plate_bnd_caribbean_north",
    "name": "Puerto Rico Trench & Cayman Trough",
    "shortName": "Puerto Rico Trench",
    "type": "Subduction & Strike-Slip Margin",
    "plate_boundary": "North American Plate \u2194 Caribbean Plate",
    "motion_type": "Oblique convergence & strike-slip (20 mm/year)",
    "average_depth_m": 8400,
    "length_km": 3200,
    "color": "#0284c7",
    "glowPower": 0.4,
    "width": 3.8,
    "description": "Northern boundary of the Caribbean plate plunging to 8,376m in the Milwaukee Deep.",
    "coordinates": [
      [
        -89.5,
        15.8
      ],
      [
        -84.5,
        17.5
      ],
      [
        -79.0,
        19.0
      ],
      [
        -72.5,
        19.8
      ],
      [
        -66.0,
        19.8
      ],
      [
        -62.5,
        18.2
      ],
      [
        -60.8,
        16.0
      ],
      [
        -60.5,
        13.5
      ],
      [
        -61.5,
        10.8
      ]
    ]
  },
  {
    "id": "plate_bnd_caribbean_south",
    "name": "South Caribbean Deformed Belt",
    "shortName": "South Caribbean Fault",
    "type": "Transpressional Collision Margin",
    "plate_boundary": "Caribbean Plate \u2194 South American Plate",
    "motion_type": "Dextral transpressional slip (15 mm/year)",
    "average_depth_m": 2200,
    "length_km": 2400,
    "color": "#0284c7",
    "glowPower": 0.35,
    "width": 3.2,
    "description": "Southern margin of the Caribbean plate running along the northern margin of Venezuela and Colombia.",
    "coordinates": [
      [
        -61.5,
        10.8
      ],
      [
        -66.0,
        10.5
      ],
      [
        -71.0,
        11.5
      ],
      [
        -75.0,
        10.5
      ],
      [
        -78.5,
        9.0
      ],
      [
        -82.5,
        7.2
      ]
    ]
  },
  {
    "id": "plate_bnd_scotia_arc",
    "name": "Scotia Arc & South Sandwich Trench",
    "shortName": "Scotia Arc & Sandwich Trench",
    "type": "Subduction Trench & Oceanic Transform Arc",
    "plate_boundary": "Scotia Plate \u2194 South American & Antarctic Plates",
    "motion_type": "Subduction and transcurrent motion (20 mm/year)",
    "average_depth_m": 7000,
    "length_km": 4200,
    "color": "#0ea5e9",
    "glowPower": 0.4,
    "width": 3.8,
    "description": "Horse-shoe shaped tectonic arc looping between South America and the Antarctic Peninsula, featuring the deep South Sandwich Trench.",
    "coordinates": [
      [
        -68.0,
        -56.5
      ],
      [
        -60.0,
        -54.5
      ],
      [
        -50.0,
        -54.0
      ],
      [
        -38.0,
        -54.5
      ],
      [
        -28.0,
        -56.0
      ],
      [
        -25.0,
        -58.5
      ],
      [
        -28.5,
        -61.5
      ],
      [
        -38.0,
        -61.0
      ],
      [
        -48.0,
        -61.5
      ],
      [
        -56.5,
        -63.0
      ]
    ]
  },
  {
    "id": "plate_bnd_san_andreas_cascadia",
    "name": "San Andreas Fault & Cascadia Subduction Zone",
    "shortName": "San Andreas & Cascadia",
    "type": "Continental Transform & Subduction Margin",
    "plate_boundary": "Pacific / Juan de Fuca Plates \u2194 North American Plate",
    "motion_type": "Strike-slip & subduction (35 to 45 mm/year)",
    "average_depth_m": 1500,
    "length_km": 3600,
    "color": "#0ea5e9",
    "glowPower": 0.45,
    "width": 4.2,
    "description": "Right-lateral transform fault passing through California, linking to Cascadia subduction and Queen Charlotte Fault.",
    "coordinates": [
      [
        -113.0,
        29.5
      ],
      [
        -116.0,
        32.5
      ],
      [
        -119.5,
        35.0
      ],
      [
        -122.5,
        37.5
      ],
      [
        -124.5,
        40.5
      ],
      [
        -125.0,
        44.5
      ],
      [
        -126.5,
        48.5
      ],
      [
        -128.5,
        51.5
      ],
      [
        -133.0,
        54.5
      ],
      [
        -137.0,
        58.0
      ],
      [
        -142.0,
        60.0
      ]
    ]
  },
  {
    "id": "plate_bnd_aleutian_trench",
    "name": "Aleutian Megathrust Subduction Trench",
    "shortName": "Aleutian Trench",
    "type": "Oceanic Subduction Megathrust",
    "plate_boundary": "Pacific Plate \u2194 North American Plate",
    "motion_type": "Convergence (60 to 75 mm/year)",
    "average_depth_m": 7200,
    "length_km": 3800,
    "color": "#0284c7",
    "glowPower": 0.45,
    "width": 4.2,
    "description": "Great volcanic subduction trench sweeping across the northern Pacific from the Gulf of Alaska to Kamchatka.",
    "coordinates": [
      [
        -142.0,
        60.0
      ],
      [
        -150.0,
        57.0
      ],
      [
        -160.0,
        54.0
      ],
      [
        -170.0,
        52.0
      ],
      [
        -180.0,
        51.5
      ],
      [
        172.0,
        52.5
      ],
      [
        163.0,
        55.0
      ]
    ]
  },
  {
    "id": "plate_bnd_kuril_japan_trench",
    "name": "Kuril-Kamchatka & Japan Trenches",
    "shortName": "Kuril & Japan Trench",
    "type": "Megathrust Oceanic Subduction Arc",
    "plate_boundary": "Pacific Plate \u2194 Okhotsk / Eurasian Plates",
    "motion_type": "Rapid subduction (80 mm/year)",
    "average_depth_m": 7800,
    "length_km": 3200,
    "color": "#0ea5e9",
    "glowPower": 0.45,
    "width": 4.5,
    "description": "Source of massive megathrust earthquakes including the 2011 Tohoku Mw 9.1 disaster.",
    "coordinates": [
      [
        163.0,
        55.0
      ],
      [
        157.0,
        50.0
      ],
      [
        150.0,
        45.0
      ],
      [
        144.5,
        40.5
      ],
      [
        143.5,
        36.5
      ],
      [
        141.5,
        34.0
      ]
    ]
  },
  {
    "id": "plate_bnd_mariana_yap_trench",
    "name": "Izu-Bonin, Mariana & Yap Trenches",
    "shortName": "Mariana Trench Arc",
    "type": "Ultra-Deep Oceanic Subduction Zone",
    "plate_boundary": "Pacific Plate \u2194 Philippine Sea Plate",
    "motion_type": "Subduction (40 to 60 mm/year)",
    "average_depth_m": 10500,
    "length_km": 3600,
    "color": "#0284c7",
    "glowPower": 0.45,
    "width": 4.2,
    "description": "Deepest trench system on Earth. Plunges to 10,994m at Challenger Deep.",
    "coordinates": [
      [
        141.5,
        34.0
      ],
      [
        141.0,
        30.0
      ],
      [
        142.5,
        24.5
      ],
      [
        146.0,
        18.0
      ],
      [
        143.5,
        12.5
      ],
      [
        140.5,
        10.5
      ],
      [
        137.5,
        8.5
      ],
      [
        134.5,
        -3.5
      ]
    ]
  },
  {
    "id": "plate_bnd_philippine_ryukyu",
    "name": "Ryukyu & Philippine Subduction Trenches",
    "shortName": "Philippine Sea Trench",
    "type": "Oceanic Subduction Trench",
    "plate_boundary": "Philippine Sea Plate \u2194 Eurasian Plate",
    "motion_type": "Subduction (65 to 80 mm/year)",
    "average_depth_m": 7500,
    "length_km": 3400,
    "color": "#0ea5e9",
    "glowPower": 0.4,
    "width": 3.8,
    "description": "Western boundary of the Philippine Sea Plate stretching from southern Japan through Taiwan to Mindanao.",
    "coordinates": [
      [
        132.5,
        32.5
      ],
      [
        128.5,
        27.5
      ],
      [
        124.0,
        24.0
      ],
      [
        122.0,
        21.0
      ],
      [
        124.0,
        16.0
      ],
      [
        126.0,
        11.0
      ],
      [
        127.0,
        5.5
      ],
      [
        128.5,
        1.5
      ],
      [
        134.5,
        -3.5
      ]
    ]
  },
  {
    "id": "plate_bnd_mediterranean_azores",
    "name": "Azores-Gibraltar & Mediterranean Collision Arc",
    "shortName": "Mediterranean Plate Boundary",
    "type": "Transform & Continental Collision",
    "plate_boundary": "African Plate \u2194 Eurasian Plate",
    "motion_type": "Convergence & transcurrent shear (5 mm/year)",
    "average_depth_m": 2500,
    "length_km": 4600,
    "color": "#0284c7",
    "glowPower": 0.4,
    "width": 3.8,
    "description": "Complex collision boundary closing the Mediterranean Sea, running from the Azores past Gibraltar, Calabria, and Crete into Anatolia.",
    "coordinates": [
      [
        -30.0,
        38.5
      ],
      [
        -20.0,
        37.0
      ],
      [
        -10.0,
        36.5
      ],
      [
        -5.5,
        36.0
      ],
      [
        1.5,
        36.5
      ],
      [
        9.5,
        37.5
      ],
      [
        15.5,
        38.0
      ],
      [
        21.5,
        36.0
      ],
      [
        26.5,
        34.5
      ],
      [
        32.0,
        34.5
      ],
      [
        37.0,
        37.2
      ]
    ]
  }
];


export const TECTONIC_PLATE_LABELS = [
  { id: "plate_indian", name: "Indian Plate", lat: 21.0, lon: 78.0, color: "#f59e0b", highlight: true },
  { id: "plate_arabian", name: "Arabian Plate", lat: 23.5, lon: 45.5, color: "#f59e0b", highlight: true },
  { id: "plate_eurasian", name: "Eurasian Plate", lat: 50.0, lon: 75.0, color: "#93c5fd" },
  { id: "plate_african", name: "African Plate", lat: 2.0, lon: 20.0, color: "#93c5fd" },
  { id: "plate_australian", name: "Australian Plate", lat: -25.0, lon: 135.0, color: "#93c5fd" },
  { id: "plate_antarctic", name: "Antarctic Plate", lat: -75.0, lon: 30.0, color: "#93c5fd" },
  { id: "plate_pacific", name: "Pacific Plate", lat: 10.0, lon: -160.0, color: "#93c5fd" },
  { id: "plate_north_american", name: "North American Plate", lat: 48.0, lon: -100.0, color: "#93c5fd" },
  { id: "plate_south_american", name: "South American Plate", lat: -15.0, lon: -55.0, color: "#93c5fd" },
  { id: "plate_nazca", name: "Nazca Plate", lat: -20.0, lon: -90.0, color: "#93c5fd" },
  { id: "plate_cocos", name: "Cocos Plate", lat: 10.0, lon: -92.0, color: "#93c5fd" },
  { id: "plate_caribbean", name: "Caribbean Plate", lat: 15.0, lon: -72.0, color: "#93c5fd" },
  { id: "plate_philippine", name: "Philippine Plate", lat: 18.0, lon: 135.0, color: "#93c5fd" },
  { id: "plate_scotia", name: "Scotia Plate", lat: -57.0, lon: -40.0, color: "#93c5fd" },
  { id: "plate_juan_de_fuca", name: "Juan de Fuca Plate", lat: 45.0, lon: -128.0, color: "#93c5fd" },
];

export const TECTONIC_PLATE_HIGHLIGHTS = [
  {
    id: "highlight_indian_plate",
    name: "Indian Plate",
    color: "#f59e0b",
    fillColor: "#fbbf24",
    fillAlpha: 0.12,
    coordinates: [
      [72.5, 36.0], [74.5, 34.8], [76.5, 33.2], [78.8, 31.2],
      [81.2, 29.8], [83.5, 28.5], [86.0, 27.8], [88.5, 27.4],
      [91.5, 27.5], [94.0, 28.2], [96.8, 29.5],
      [95.2, 26.5], [94.0, 23.5], [93.6, 20.0], [94.0, 16.5], [93.5, 14.5],
      [93.8, 11.5], [93.5, 8.5], [95.2, 5.5], [96.8, 2.5], [99.5, -0.5],
      [102.5, -3.8], [105.8, -6.8],
      [99.5, -9.8], [94.5, -8.5], [90.0, -7.0], [86.0, -5.5], [80.5, -4.0], [75.0, -2.8], [70.0, -2.0],
      [68.8, 0.2], [67.0, 2.2], [63.8, 5.0], [60.5, 7.8], [57.2, 12.5],
      [57.0, 14.2], [58.2, 16.5], [59.8, 19.0], [61.2, 21.5], [62.8, 23.5],
      [63.5, 24.8], [65.5, 25.5], [66.2, 27.5], [66.8, 30.0], [68.8, 32.0], [70.5, 34.0], [72.5, 36.0]
    ]
  },
  {
    id: "highlight_arabian_plate",
    name: "Arabian Plate",
    color: "#f59e0b",
    fillColor: "#fbbf24",
    fillAlpha: 0.12,
    coordinates: [
      [41.8, 11.5], [41.0, 14.0], [39.5, 17.0], [37.8, 20.5],
      [36.0, 24.0], [34.5, 27.2], [34.8, 29.0],
      [35.2, 30.5], [35.5, 31.8], [35.8, 33.5], [36.4, 35.5], [37.0, 37.2],
      [41.5, 36.5], [45.5, 34.5], [49.5, 31.5], [53.0, 28.5], [56.2, 26.5], [58.8, 25.8], [62.8, 23.5],
      [61.2, 21.5], [59.8, 19.0], [58.2, 16.5], [57.0, 14.2], [57.2, 12.5],
      [55.5, 10.5], [51.5, 12.0], [47.5, 12.2], [43.8, 11.8], [41.8, 11.5]
    ]
  }
];

// ==========================================
// 4. OCEANIC SEISMIC ACTIVITY (EARTHQUAKE EVENTS UNDER THE SEABED)
// High-magnitude submarine shocks, extensional swarms, and megathrust events
// ==========================================

export const OCEANIC_SEISMIC_EVENTS = [
  {
    id: "eq_andaman_swarm",
    name: "M 6.4 Andaman Sea Submarine Rupture",
    lat: 12.85,
    lon: 93.65,
    magnitude: 6.4,
    depth_km: 28,
    timestamp: "2026-06-22 14:18:04 UTC",
    fault_line: "Sunda (Java) Subduction Trench Arc",
    mechanism: "Oblique-slip / Back-arc extensional rupture",
    tsunami_potential: "Low Tsunami Advisory (No sea-level anomaly detected)",
    intensity: "Strong (MMI VI)",
    reported_by: "INCOIS Tsunami Early Warning Centre (ITEWC)",
    description:
      "Submarine tectonic rupture northwest of Barren Island in the active Andaman back-arc spreading center. Strong tremor triggered automated ITEWC bottom pressure recorder (BPR) alert.",
  },
  {
    id: "eq_carlsberg_spread",
    name: "M 5.8 Carlsberg Ridge Extensional Swarm",
    lat: 6.82,
    lon: 61.45,
    magnitude: 5.8,
    depth_km: 10,
    timestamp: "2026-06-21 07:44:19 UTC",
    fault_line: "Carlsberg Ridge (Arabian Sea)",
    mechanism: "Normal Faulting (Divergent Lithospheric Extension)",
    tsunami_potential: "None (Shallow oceanic spreading fault)",
    intensity: "Moderate (MMI V)",
    reported_by: "National Center for Seismology (NCS) & USGS",
    description:
      "Tectonic event on the slow-spreading Carlsberg Ridge in the central Arabian Sea. Characteristic normal faulting mechanism reflecting seafloor creation and magma ascent.",
  },
  {
    id: "eq_java_megathrust",
    name: "M 7.3 Sunda Trench Deep Megathrust",
    lat: -7.65,
    lon: 106.85,
    magnitude: 7.3,
    depth_km: 42,
    timestamp: "2026-06-19 22:05:51 UTC",
    fault_line: "Sunda (Java) Subduction Trench Arc",
    mechanism: "Thrust / Underthrusting of Indo-Australian Plate",
    tsunami_potential: "Regional Tsunami Watch Issued (0.4m sea-level fluctuation)",
    intensity: "Very Strong (MMI VII)",
    reported_by: "BMKG Indonesia & INCOIS ITEWC",
    description:
      "Major oceanic megathrust earthquake south of Java along the subduction trench. Activated deep-sea DART tsunameter buoys across the eastern Indian Ocean basin.",
  },
  {
    id: "eq_wharton_intraplate",
    name: "M 6.7 Wharton Basin Intraplate Strike-Slip",
    lat: -1.25,
    lon: 90.85,
    magnitude: 6.7,
    depth_km: 22,
    timestamp: "2026-06-18 11:32:10 UTC",
    fault_line: "Ninety East Ridge (NER) / Wharton Basin",
    mechanism: "Left-Lateral Strike-Slip (Diffuse Plate Boundary Deformation)",
    tsunami_potential: "None (Pure strike-slip mechanism)",
    intensity: "Strong (MMI VI)",
    reported_by: "INCOIS National Tsunami Early Warning Centre",
    description:
      "High-magnitude intraplate earthquake in the diffuse deformation zone between the Indian and Australian sub-plates east of the Ninety East Ridge.",
  },
  {
    id: "eq_cir_kairei",
    name: "M 5.3 Central Indian Ridge Magmatic Swarm",
    lat: -24.85,
    lon: 69.95,
    magnitude: 5.3,
    depth_km: 8,
    timestamp: "2026-06-17 18:50:33 UTC",
    fault_line: "Central Indian Ridge (CIR)",
    mechanism: "Hydrothermal / Volcanic micro-rupture swarm",
    tsunami_potential: "None",
    intensity: "Light (MMI IV)",
    reported_by: "Global Seismographic Network (GSN)",
    description:
      "Tectonic-magmatic swarm located adjacent to the Kairei deep-sea hydrothermal field. Correlates with elevated thermal plume emissions recorded by oceanographic sensors.",
  },
  {
    id: "eq_nicobar_north",
    name: "M 5.9 Nicobar Islands Outer-Rise Fault",
    lat: 7.95,
    lon: 92.45,
    magnitude: 5.9,
    depth_km: 18,
    timestamp: "2026-06-16 09:12:44 UTC",
    fault_line: "Sunda (Java) Subduction Trench Arc",
    mechanism: "Tensional Bending Fault (Outer-Rise Flexure)",
    tsunami_potential: "Low (No sea surface displacement)",
    intensity: "Moderate (MMI V)",
    reported_by: "INCOIS ITEWC Hyderabad",
    description:
      "Outer-rise flexural earthquake seaward of the Nicobar subduction zone as the Indo-Australian plate bends prior to plunging beneath the Sunda trench.",
  },
  {
    id: "eq_owen_transform",
    name: "M 5.1 Owen Fracture Zone Transform Slip",
    lat: 18.45,
    lon: 59.85,
    magnitude: 5.1,
    depth_km: 12,
    timestamp: "2026-06-14 03:22:18 UTC",
    fault_line: "Owen Fracture Zone & Transform Fault",
    mechanism: "Strike-Slip Dextral Shear",
    tsunami_potential: "None",
    intensity: "Light (MMI IV)",
    reported_by: "Oman Seismological Centre & NCS",
    description:
      "Conservative plate boundary motion between the Arabian plate and Indian plate along the submerged Owen Fracture scarp in the northwestern Arabian Sea.",
  },
  {
    id: "eq_swir_triple",
    name: "M 5.6 Rodrigues Triple Junction Extensional Tremor",
    lat: -26.15,
    lon: 69.85,
    magnitude: 5.6,
    depth_km: 11,
    timestamp: "2026-06-12 16:40:02 UTC",
    fault_line: "Southwest Indian Ridge (SWIR)",
    mechanism: "Extensional Rift Faulting",
    tsunami_potential: "None",
    intensity: "Moderate (MMI V)",
    reported_by: "Mauritius Meteorological Services & GSN",
    description:
      "Tectonic decompression event at the confluence of the Central, Southwest, and Southeast Indian Ridges where three distinct lithospheric plates diverge.",
  },
  {
    id: "eq_lakshadweep_minor",
    name: "M 4.2 Lakshadweep Sea Submarine Tremor",
    lat: 10.95,
    lon: 72.15,
    magnitude: 4.2,
    depth_km: 15,
    timestamp: "2026-06-10 13:04:55 UTC",
    fault_line: "Chagos-Laccadive Ridge",
    mechanism: "Intraplate Basalt Fracture",
    tsunami_potential: "None",
    intensity: "Minor (MMI III)",
    reported_by: "INCOIS MoES In-Situ Network",
    description:
      "Deep intraplate micro-tremor along the relict basaltic roots of the Chagos-Laccadive submarine ridge west of Kavaratti Island.",
  },
  {
    id: "eq_seir_transform",
    name: "M 5.7 Southeast Indian Ridge Transform Rupture",
    lat: -34.85,
    lon: 81.25,
    magnitude: 5.7,
    depth_km: 9,
    timestamp: "2026-06-08 05:17:30 UTC",
    fault_line: "Southeast Indian Ridge (SEIR)",
    mechanism: "Strike-Slip along Oceanic Transform Scarp",
    tsunami_potential: "None",
    intensity: "Moderate (MMI V)",
    reported_by: "Geoscience Australia & USGS",
    description:
      "Fast-slipping oceanic transform fault segment offsetting the Southeast Indian Ridge crest between Australia and Antarctica.",
  },
  {
    id: "eq_barren_volcanic",
    name: "M 4.9 Barren Island Volcanic Micro-Swarm",
    lat: 12.35,
    lon: 93.92,
    magnitude: 4.9,
    depth_km: 6,
    timestamp: "2026-06-06 20:45:11 UTC",
    fault_line: "Burma-Andaman Volcanic Arc",
    mechanism: "Magma Ascent / Volcano-Tectonic (VT) Hybrid",
    tsunami_potential: "None",
    intensity: "Light (MMI IV)",
    reported_by: "GSI & INCOIS Port Blair Station",
    description:
      "Shallow volcano-tectonic tremor cluster underneath the Barren Island submarine caldera associated with ascending basaltic magma surges.",
  },
  {
    id: "eq_sumatra_subduct",
    name: "M 6.8 North Sumatra Submarine Thrust",
    lat: 2.75,
    lon: 97.25,
    magnitude: 6.8,
    depth_km: 34,
    timestamp: "2026-06-03 15:10:02 UTC",
    fault_line: "Sunda (Java) Subduction Trench Arc",
    mechanism: "Megathrust Underthrusting",
    tsunami_potential: "Local Tsunami Advisory (Coast Guard Alert)",
    intensity: "Strong (MMI VI)",
    reported_by: "INCOIS ITEWC & BMKG",
    description:
      "Significant interplate thrust earthquake along the active Sumatra subduction segment. Observed by coastal tide gauges in the Andaman Sea.",
  },
];
