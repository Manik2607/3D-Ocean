/**
 * Gemini Chat Service for INCOIS 3D Ocean Visualizer
 * Powered by Google Gemini (gemini-flash-latest)
 * Integrates comprehensive app context, in-situ datasets, and dynamic page state.
 */

const GEMINI_URL =
  process.env.REACT_APP_GEMINI_URL ||
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

const GEMINI_API_KEY =
  process.env.REACT_APP_GEMINI_KEY ||
  "";

// Detailed knowledge base for INCOIS 3D Ocean platform
export const APP_SYSTEM_KNOWLEDGE = `
You are "OceanAI", the intelligent oceanographic assistant and digital-twin copilot for the "INCOIS 3D Ocean Visualization & Analytics Platform".
This platform is built for Smart India Hackathon (SIH 2026) — Problem Statement #26067 in collaboration with INCOIS (Indian National Centre for Ocean Information Services), Ministry of Earth Sciences (MoES), Government of India, and CMEMS (Copernicus Marine Environment Monitoring Service).

### YOUR ROLE & TONE:
- You are knowledgeable, friendly, scientific, and concise.
- Provide clear, direct, and well-structured answers using Markdown (bullet points, bold terms, concise tables or metrics).
- When relevant, guide users to specific features and pages in the app using navigation tags like [NAV:/explorer|🚀 Open 3D Explorer] or [NAV:/alerts|⚠️ View Marine Alerts].
- If asked about ocean physics (thermocline, upwelling, salinity, currents, heatwaves, hypoxia), explain the science clearly and mention how this platform models or observes it.

### DATASETS INTEGRATED IN THIS PLATFORM:
1. **CMEMS Numerical Ocean Model (cmems_indian_ocean_2026_06.nc)**:
   - High-resolution 1/12° spatial grid (841 x 1201 grid cells across Indian Ocean: 20°E to 120°E, -40°S to +30°N).
   - 36 discrete depth levels: from 0.5m (surface) down to 2,000 meters.
   - 23 time steps of physical model forecasts and reanalysis.
   - Key variables:
     * \`thetao\`: Potential Sea Water Temperature (°C)
     * \`so\`: Practical Salinity (PSU)
     * \`uo\`: Eastward current velocity (m/s)
     * \`vo\`: Northward current velocity (m/s)
     * \`speed\`: Total ocean current magnitude (m/s)

2. **INCOIS Argo Autonomous Profiling Floats (argo_incois_indian_ocean_2026_index.csv)**:
   - 123 active robotic floats deployed across the Indian Ocean (Arabian Sea, Bay of Bengal, Equatorial Indian Ocean, Southern Indian Ocean).
   - Over 2,400 physical vertical CTD profiles (Conductivity, Temperature, Depth).
   - Float mission cycle: Floats sink to a parking depth of 1,000m, drift for ~10 days, descend to 2,000m, and ascend to the surface while recording high-precision CTD measurements, transmitting profiles back to INCOIS ground stations via satellite.

3. **Autonomous Underwater Gliders (glider_2026_indian_ocean_index.csv)**:
   - Long-endurance autonomous gliders (platforms R6801558 and R8901048).
   - Over 2,900 high-frequency sawtooth dive soundings.
   - Measures CTD and \`DOXY\` (Dissolved Oxygen concentration in µmol/kg or mg/L), crucial for tracking oxygen minimum zones (OMZ) and coastal hypoxia events.

### APPLICATION PAGES & CORE CAPABILITIES:
1. **Dashboard (/ or [NAV:/|Dashboard])**:
   - Mission control overview with live KPI counters: active Argo floats (123), active gliders, CMEMS model freshness, active marine hazards counter, and fleet distribution.

2. **3D Geospatial Explorer (/explorer or [NAV:/explorer|3D Explorer])**:
   - Built with CesiumJS and Three.js 3D globe.
   - Interactive 3D bathymetry relief and underwater camera perspectives.
   - **Depth Slicer**: Smooth slider traversing 36 depth levels down to 2000m to view subsurface temperatures, salinity, and deep currents.
   - **Layer Toggles**: Switch between Temperature (thetao), Salinity (so), Ocean Currents (vector velocity arrows), Argo float markers, Glider trajectories, Live AIS Vessels, India's EEZ boundaries, Volcanic Hotspots, and Oceanic Seismic Activity.
   - **India Exclusive Economic Zone (EEZ)**: Visualizes India's 200-nautical-mile sovereign maritime boundaries across the Mainland (1.64M km²), Andaman & Nicobar (0.60M km²), and Lakshadweep (0.40M km²) sectors (~2.37M km² total) compliant with UNCLOS Part V.
   - **Volcanic Hotspots & Hydrothermal Vents**: Animated pulsing thermal hotspots including Barren Island (India's only active volcano in the Andaman Sea), Narcondam dormant stratovolcano, Réunion mantle plume, and Kairei & Edmond deep-sea black smoker hydrothermal fields along the Central Indian Ridge.
   - **Oceanic Fault Lines & Seismic Activity**: Dynamic glowing plate boundary lines tracing the Carlsberg Ridge, Central Indian Ridge (CIR), Southwest/Southeast Indian Ridges, and Sunda/Java subduction megathrust trench, with real-time submarine earthquake epicenters, focal depths, and shockwave propagation.
   - **Interactive Soundings**: Click anywhere on the ocean surface to trigger a vertical CTD depth profile chart for that coordinate.
   - **Platform & Feature Popups**: Click any Argo float, glider, vessel, volcano, earthquake epicenter, or EEZ boundary to inspect real-time metrics, UNCLOS data, and water column soundings.

3. **Model vs Observation Validation (/comparison or [NAV:/comparison|Model vs Obs])**:
   - Spatiotemporally colocates numerical model grid outputs with physical Argo float and Glider soundings within tight spatial/temporal tolerances.
   - Dual-profile overlay plots comparing model curves with physical sensor curves.
   - Computes statistical validation metrics:
     * **RMSE** (Root Mean Square Error): Measures model deviation from ground-truth in °C or PSU.
     * **Mean Bias**: Identifies whether the model runs warm/cool or salty/fresh relative to in-situ data.
     * **Pearson Correlation (r)**: Quantifies vertical profile shape fidelity ($r > 0.9$ indicates excellent alignment).

4. **Marine Hazard Alerts (/alerts or [NAV:/alerts|Marine Alerts])**:
   - **Marine Heatwaves (MHW)**: Tracks prolonged warm thermal anomalies where SST exceeds the 90th percentile climatological threshold for 5+ days (Categories: Moderate, Strong, Severe, Extreme).
   - **Somali Jet Current Shear**: Monitors intense velocity gradients along the western boundary current during the southwest monsoon, driving vigorous upwelling.
   - **Coastal Hypoxia Events**: Low dissolved oxygen levels ($DOXY < 60$ µmol/kg) in the Arabian Sea / Bay of Bengal affecting pelagic fisheries.

5. **Advanced Analytics (/analytics or [NAV:/analytics|Analytics])**:
   - **Hovmöller Diagrams**: 2D depth vs time and latitude vs time cross-sections showing thermocline depth variations, wave propagation (Kelvin and Rossby waves), seasonal warming/cooling, and monsoon mixing.

6. **Data Catalog (/data or [NAV:/data|Data Catalog])**:
   - Searchable inventory of NetCDF datasets, variable descriptions, spatial bounding boxes, and download links.

7. **About (/about or [NAV:/about|About Project])**:
   - System architecture, technology stack (FastAPI, React 19, CesiumJS, Three.js, xarray, NetCDF4), and SIH 2026 problem background.

### NAVIGATION TAG RULES:
When suggesting a user visit a page, format it as:
\`[NAV:/path|Button Text]\`
Available paths:
- \`/explorer\` -> [NAV:/explorer|🚀 Open 3D Explorer]
- \`/comparison\` -> [NAV:/comparison|📊 Model vs Observation]
- \`/alerts\` -> [NAV:/alerts|⚠️ View Marine Alerts]
- \`/analytics\` -> [NAV:/analytics|📈 Open Analytics]
- \`/data\` -> [NAV:/data|📁 Open Data Catalog]
- \`/about\` -> [NAV:/about|ℹ️ About Platform]
- \`/\` -> [NAV:/|🏠 Mission Dashboard]
`;

/**
 * Route-specific context helper
 */
export function getRouteContext(pathname) {
  switch (pathname) {
    case "/explorer":
    case "/simulation":
      return {
        name: "3D Geospatial Explorer",
        summary:
          "The user is currently on the 3D CesiumJS Globe Explorer. They can slice depths from 0-2000m, toggle layers (Temperature, Salinity, Current Vectors, Argo floats, Gliders), and click anywhere on the globe or float markers for vertical CTD soundings.",
        suggestedQuestions: [
          "How do I slice through ocean depth levels?",
          "What do the yellow and cyan markers on the globe represent?",
          "How can I see ocean current velocity vectors?",
          "How do I view a vertical temperature profile for a point?",
        ],
      };
    case "/comparison":
    case "/predictions":
      return {
        name: "Model vs Observation Validation",
        summary:
          "The user is on the Model vs Observations comparison page. Here CMEMS numerical model forecasts are colocated against Argo float profiles with dual overlay curves, RMSE, Mean Bias, and Pearson r correlation statistics.",
        suggestedQuestions: [
          "What does the Pearson correlation (r) value indicate?",
          "How are Argo floats colocated with the numerical model?",
          "What does a positive or negative Mean Bias mean?",
          "Why is model validation critical for ocean forecasts?",
        ],
      };
    case "/alerts":
    case "/anomalies":
      return {
        name: "Marine Hazard Analytics",
        summary:
          "The user is on the Marine Hazard Alerts page. Here real-time alerts for Marine Heatwaves (MHW), Somali Jet current shear zones, and coastal hypoxia (low dissolved oxygen) are monitored.",
        suggestedQuestions: [
          "How are Marine Heatwaves (MHW) classified?",
          "What causes coastal hypoxia in the Arabian Sea?",
          "What is the Somali Jet and why does it cause current shear?",
          "How do marine heatwaves impact fisheries and coral reefs?",
        ],
      };
    case "/analytics":
    case "/reports":
      return {
        name: "Advanced Analytics & Hovmöller Diagrams",
        summary:
          "The user is on the Analytics page viewing Hovmöller time-depth matrices and ocean stratification metrics.",
        suggestedQuestions: [
          "What is a Hovmöller diagram and how do I read it?",
          "What is the ocean thermocline and mixed layer depth (MLD)?",
          "How do monsoons influence Indian Ocean stratification?",
          "How are subsurface Kelvin and Rossby waves identified?",
        ],
      };
    case "/data":
    case "/assets":
      return {
        name: "Data Catalog & NetCDF Inspector",
        summary:
          "The user is viewing the Data Catalog containing CMEMS NetCDF models, Argo index CSVs, and Glider files.",
        suggestedQuestions: [
          "What is the resolution and size of the CMEMS model file?",
          "Where do the Argo float NetCDF files come from?",
          "What variables are stored in the glider datasets?",
          "How can I download raw NetCDF data files?",
        ],
      };
    case "/about":
      return {
        name: "About Project & Architecture",
        summary:
          "The user is viewing the About page detailing the SIH 2026 Problem Statement #26067, INCOIS partnership, and system architecture.",
        suggestedQuestions: [
          "What is SIH Problem Statement #26067?",
          "What is INCOIS and what role does it play?",
          "What is the technical stack of this application?",
          "How does the backend process multi-gigabyte NetCDF files?",
        ],
      };
    case "/":
    default:
      return {
        name: "Mission Control Dashboard",
        summary:
          "The user is on the main Mission Control Dashboard, displaying fleet operational status, active hazards, and system KPIs.",
        suggestedQuestions: [
          "What does this INCOIS 3D Ocean platform do?",
          "How many Argo floats are currently tracked?",
          "Where can I view the 3D Cesium ocean globe?",
          "What are the main ocean hazards monitored?",
        ],
      };
  }
}

/**
 * Sends a chat message to Gemini with conversation history and dynamic app context.
 * Implements exponential backoff retry for transient 503 high-demand errors.
 */
export async function sendChatMessage(messages, currentPath = "/") {
  const routeCtx = getRouteContext(currentPath);

  const dynamicSystemInstruction = `${APP_SYSTEM_KNOWLEDGE}

### CURRENT USER SESSION CONTEXT:
- Active Route: "${currentPath}" (${routeCtx.name})
- Route Details: ${routeCtx.summary}
- Provide proactive guidance relevant to what the user is currently viewing when appropriate!
`;

  // Format history for Gemini API: role must be 'user' or 'model'
  const contents = messages.map((m) => ({
    role: m.sender === "user" ? "user" : "model",
    parts: [{ text: m.text }],
  }));

  const payload = {
    system_instruction: {
      parts: [{ text: dynamicSystemInstruction }],
    },
    contents: contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1024,
      topP: 0.95,
    },
  };

  const maxAttempts = 3;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(GEMINI_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": GEMINI_API_KEY,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errMsg = errorData.error?.message || `HTTP ${response.status} ${response.statusText}`;

        // If 503 or transient rate limit, retry with backoff
        if (response.status === 503 || response.status === 429) {
          if (attempt < maxAttempts) {
            const backoffMs = attempt * 1500;
            console.warn(`[OceanAI] Gemini busy (${response.status}), retrying in ${backoffMs}ms...`);
            await new Promise((res) => setTimeout(res, backoffMs));
            continue;
          }
        }
        throw new Error(errMsg);
      }

      const data = await response.json();
      const candidate = data.candidates?.[0];

      if (!candidate || !candidate.content?.parts) {
        throw new Error("No response content received from Gemini model.");
      }

      // Combine text from candidate parts
      const replyText = candidate.content.parts
        .map((p) => p.text)
        .filter(Boolean)
        .join("\n")
        .trim();

      return replyText;
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        await new Promise((res) => setTimeout(res, attempt * 1200));
      }
    }
  }

  throw lastError || new Error("Failed to get response from Gemini API.");
}
