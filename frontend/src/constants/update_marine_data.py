import json
import re
from build_plates import GLOBAL_PLATE_BOUNDARIES

labels_code = """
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
"""

with open("c:/data/SIH/3D-Ocean/frontend/src/constants/marineGeoData.js", "r", encoding="utf-8") as f:
    content = f.read()

# Replace OCEANIC_FAULT_LINES with full GLOBAL_PLATE_BOUNDARIES
start_marker = "// ==========================================\n// 3. TECTONIC FAULT LINES & MID-OCEAN RIDGES UNDER THE OCEAN"
end_marker = "// ==========================================\n// 4. OCEANIC SEISMIC ACTIVITY"

start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

if start_idx == -1 or end_idx == -1:
    print(f"Error: markers not found ({start_idx}, {end_idx})")
    exit(1)

js_boundaries_json = json.dumps(GLOBAL_PLATE_BOUNDARIES, indent=2)
new_section = f"""// ==========================================
// 3. GLOBAL TECTONIC PLATE BOUNDARIES & MID-OCEAN RIDGES (WORLDWIDE NETWORK)
// Complete global plate boundaries encircling all major tectonic plates
// ==========================================

export const OCEANIC_FAULT_LINES = {js_boundaries_json};

{labels_code}
"""

new_content = content[:start_idx] + new_section + content[end_idx:]

with open("c:/data/SIH/3D-Ocean/frontend/src/constants/marineGeoData.js", "w", encoding="utf-8") as f:
    f.write(new_content)

print("marineGeoData.js successfully updated!")
