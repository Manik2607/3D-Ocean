import React, { useState, useMemo } from "react";
import Header from "../Header/Header";
import {
  FaChartLine,
  FaWater,
  FaDownload,
  FaCheckCircle,
  FaPrint,
  FaTimes,
  FaInfoCircle,
  FaCogs,
  FaSearch,
} from "react-icons/fa";

// =============================================================================
// HISTORICAL CLIMATOLOGY & ANOMALY DATASETS (1995 - 2026 INCOIS / CMEMS)
// =============================================================================
const CLIMATOLOGY_DATA = {
  decadal: [
    { year: "1995", sstAnomaly: 0.00, ohc: 12.4, mld: 38.0, label: "Climatological Baseline" },
    { year: "1998", sstAnomaly: 0.35, ohc: 13.8, mld: 41.2, label: "Super El Niño / Strong IOD" },
    { year: "2001", sstAnomaly: 0.12, ohc: 13.1, mld: 39.5, label: "Neutral Phase" },
    { year: "2006", sstAnomaly: 0.28, ohc: 14.5, mld: 40.8, label: "Positive IOD Event" },
    { year: "2010", sstAnomaly: 0.38, ohc: 15.2, mld: 42.1, label: "Equatorial Warming Spike" },
    { year: "2015", sstAnomaly: 0.52, ohc: 16.7, mld: 43.5, label: "Widespread Marine Heatwave" },
    { year: "2019", sstAnomaly: 0.59, ohc: 17.4, mld: 44.2, label: "Historic Extreme Positive IOD" },
    { year: "2023", sstAnomaly: 0.61, ohc: 18.0, mld: 43.0, label: "Record Basin Thermal Energy" },
    { year: "2026", sstAnomaly: 0.64, ohc: 18.7, mld: 42.6, label: "Operational Analysis Peak" },
  ],
  fiveYears: [
    { year: "2022 Q1", sstAnomaly: 0.45, ohc: 17.2, mld: 44.5, label: "Pre-Monsoon" },
    { year: "2022 Q3", sstAnomaly: 0.38, ohc: 17.5, mld: 36.2, label: "SW Monsoon Upwelling" },
    { year: "2023 Q1", sstAnomaly: 0.55, ohc: 17.8, mld: 45.0, label: "Thermal Build-up" },
    { year: "2023 Q3", sstAnomaly: 0.49, ohc: 18.1, mld: 37.5, label: "Monsoon Deepening" },
    { year: "2024 Q1", sstAnomaly: 0.62, ohc: 18.3, mld: 46.2, label: "Heatwave Phase" },
    { year: "2024 Q3", sstAnomaly: 0.54, ohc: 18.5, mld: 38.0, label: "Findlater Jet Forcing" },
    { year: "2025 Q2", sstAnomaly: 0.59, ohc: 18.6, mld: 44.8, label: "Arabian Sea Warm Pool" },
    { year: "2026 Q3", sstAnomaly: 0.64, ohc: 18.7, mld: 42.6, label: "Current In-Situ Benchmark" },
  ],
  oneYear: [
    { year: "Oct 25", sstAnomaly: 0.51, ohc: 18.3, mld: 41.0, label: "Post-Monsoon Retreat" },
    { year: "Nov 25", sstAnomaly: 0.48, ohc: 18.2, mld: 40.5, label: "NE Monsoon Inception" },
    { year: "Jan 26", sstAnomaly: 0.42, ohc: 18.0, mld: 45.8, label: "Winter Convective Mixing" },
    { year: "Mar 26", sstAnomaly: 0.56, ohc: 18.4, mld: 38.2, label: "Spring Pre-Monsoon Heating" },
    { year: "May 26", sstAnomaly: 0.68, ohc: 18.9, mld: 32.4, label: "Pre-Monsoon Peak Warm Pool" },
    { year: "Jul 26", sstAnomaly: 0.58, ohc: 18.5, mld: 48.0, label: "Southwest Monsoon Onset" },
    { year: "Aug 26", sstAnomaly: 0.60, ohc: 18.6, mld: 45.2, label: "Strong Coastal Upwelling" },
    { year: "Sep 26", sstAnomaly: 0.64, ohc: 18.7, mld: 42.6, label: "Current Operational State" },
  ],
};

// =============================================================================
// ARCHIVED BULLETINS & TECHNICAL ADVISORIES
// =============================================================================
const INITIAL_REPORTS = [
  {
    id: "REP-2026-0928",
    title: "Daily Operational Ocean State Forecast Bulletin (OOSF)",
    date: "2026-09-28",
    category: "Forecast Bulletins",
    format: "PDF (3.4 MB) • NetCDF Summary",
    coverage: "Northern Indian Ocean, Arabian Sea & BoB",
    status: "Published",
    author: "INCOIS Operational Oceanography Division",
    severity: "Normal",
    summary: "High-resolution forecast indicates moderate swell heights (1.8m - 2.4m) along the Konkan-Goa coast with active coastal upwelling off Kerala.",
  },
  {
    id: "MHW-2026-WK39",
    title: "Weekly Marine Heatwave & Ecological Vulnerability Advisory",
    date: "2026-09-25",
    category: "Marine Heatwaves",
    format: "PDF (5.1 MB) • GeoTIFF Rasters",
    coverage: "Lakshadweep Archipelago & Gulf of Mannar",
    status: "Published",
    author: "MoES Coral Reef Health Monitoring Cell",
    severity: "Warning",
    summary: "Category-2 Moderate Heatwave persisting across Lakshadweep Sea. Degree Heating Weeks (DHW) reached 4.2 °C-weeks; early bleaching watch initiated.",
  },
  {
    id: "PFZ-2026-SEP-B",
    title: "Potential Fishing Zone (PFZ) & Thermal Front Advisory",
    date: "2026-09-22",
    category: "Fishery Advisories",
    format: "PDF (8.2 MB) • CSV Data Tables",
    coverage: "Gujarat, Maharashtra, Kerala & Tamil Nadu",
    status: "Published",
    author: "Commercial Fishery Advisory Services Group",
    severity: "Advisory",
    summary: "Delineated 24 high-probability pelagic aggregation zones at the confluence of cold upwelled water and offshore warm eddies off Veraval and Mangalore.",
  },
  {
    id: "MOD-VAL-2026Q3",
    title: "Quarterly CMEMS 1/12° Model vs Argo In-Situ Validation",
    date: "2026-09-18",
    category: "Model Validation",
    format: "PDF (6.7 MB) • NetCDF Matchups",
    coverage: "Full Indian Ocean Basin (0°N - 25°N, 50°E - 100°E)",
    status: "Published",
    author: "Numerical Ocean Modelling & Assimilation Group",
    severity: "Normal",
    summary: "Evaluated 142 colocated Argo & Glider CTD soundings against CMEMS model. Baseline Temperature RMSE = 0.38°C; Pearson r = 0.964.",
  },
  {
    id: "HYP-2026-OMZ",
    title: "Northern Arabian Sea Oxygen Minimum Zone (OMZ) Sounding",
    date: "2026-09-12",
    category: "Marine Heatwaves",
    format: "PDF (4.3 MB) • Glider DOXY Profiles",
    coverage: "North-Central Arabian Sea Basin",
    status: "Archived",
    author: "Autonomous Glider Operations Unit",
    severity: "Advisory",
    summary: "Glider WMO 8901048 detected sub-surface hypoxia (DOXY < 15 μmol/kg) shallowing to 135m depth due to monsoon thermocline shoaling.",
  },
  {
    id: "IOD-2026-SEP",
    title: "Indian Ocean Dipole (IOD) & Climatological Trend Brief",
    date: "2026-09-08",
    category: "Forecast Bulletins",
    format: "PDF (4.8 MB) • Interactive 3D Slides",
    coverage: "Tropical Indian Ocean Basin (DMI Box: WIO vs EIO)",
    status: "Published",
    author: "INCOIS Climate Modelling & Prediction Unit",
    severity: "Normal",
    summary: "Dipole Mode Index stands at +0.42°C (neutral-positive). Coupled dynamical models project neutral conditions through post-monsoon months.",
  },
];

const Analytics = () => {
  // Navigation & Filter States
  const [selectedPeriod, setSelectedPeriod] = useState("decadal");
  const [selectedMetric, setSelectedMetric] = useState("sstAnomaly");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Operational Bulletin Generator State
  const [generatorBasin, setGeneratorBasin] = useState("Arabian Sea");
  const [generatorTemplate, setGeneratorTemplate] = useState("State of the Ocean Bulletin (SOB)");
  const [generatorHorizon, setGeneratorHorizon] = useState("Current 24h Operational Analysis");
  const [generatorFormat, setGeneratorFormat] = useState("Executive PDF Bulletin");
  const [activeModalBulletin, setActiveModalBulletin] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Filtered Archive List
  const filteredReports = useMemo(() => {
    return INITIAL_REPORTS.filter((report) => {
      const matchesSearch =
        report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.coverage.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" || report.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  // Active Climatology Chart Series
  const activeSeries = CLIMATOLOGY_DATA[selectedPeriod] || CLIMATOLOGY_DATA.decadal;

  // Metric Labels & Formats
  const metricConfig = {
    sstAnomaly: {
      name: "Sea Surface Temp Anomaly",
      unit: "°C",
      color: "#0d9488",
      min: -0.1,
      max: 0.8,
      formatter: (v) => `+${v.toFixed(2)} °C`,
      baseline: 0.0,
      description: "Sea surface temperature divergence from 1990-2020 climatological baseline.",
    },
    ohc: {
      name: "Ocean Heat Content (0-700m)",
      unit: "kJ/cm²",
      color: "#0284c7",
      min: 10,
      max: 20,
      formatter: (v) => `${v.toFixed(1)} kJ/cm²`,
      baseline: 12.0,
      description: "Integrated upper 700m thermal energy reservoir driving cyclone intensification.",
    },
    mld: {
      name: "Mixed Layer Depth (MLD)",
      unit: "m",
      color: "#8b5cf6",
      min: 25,
      max: 55,
      formatter: (v) => `${v.toFixed(1)} m`,
      baseline: 35.0,
      description: "Isothermal surface layer depth governed by wind mixing and solar radiation.",
    },
  };

  const currentMetric = metricConfig[selectedMetric];

  // CSV Generator Helper
  const downloadCSV = (filename, csvContent) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Time Series Data
  const handleExportClimatology = () => {
    let csv = `Year/Period,SST_Anomaly_degC,OHC_700m_kJcm2,MLD_meters,Annotation\n`;
    activeSeries.forEach((pt) => {
      csv += `"${pt.year}",${pt.sstAnomaly},${pt.ohc},${pt.mld},"${pt.label}"\n`;
    });
    downloadCSV(`INCOIS_Ocean_Climatology_${selectedPeriod}.csv`, csv);
  };

  // Generate Custom Bulletin Action
  const handleGenerateBulletin = (e) => {
    e.preventDefault();
    setIsGenerating(true);

    setTimeout(() => {
      const newBulletin = {
        id: `BUL-OP-${Date.now().toString().slice(-6)}`,
        title: `${generatorTemplate} - ${generatorBasin}`,
        basin: generatorBasin,
        template: generatorTemplate,
        horizon: generatorHorizon,
        format: generatorFormat,
        timestamp: new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC",
        generatedBy: "INCOIS Operational Hydrographic Decision Engine",
        metrics: {
          sst: generatorBasin === "Arabian Sea" ? "28.4 °C (+0.58 °C)" : generatorBasin === "Bay of Bengal" ? "29.2 °C (+0.74 °C)" : "28.8 °C (+0.62 °C)",
          salinity: generatorBasin === "Arabian Sea" ? "36.65 PSU" : generatorBasin === "Bay of Bengal" ? "31.80 PSU" : "34.85 PSU",
          mld: generatorBasin === "Arabian Sea" ? "48.2 m" : generatorBasin === "Bay of Bengal" ? "32.5 m" : "42.0 m",
          swell: generatorBasin === "Arabian Sea" ? "2.2 m (SW, 11s)" : generatorBasin === "Bay of Bengal" ? "1.6 m (SE, 8s)" : "1.9 m (S, 10s)",
          hypoxiaDepth: generatorBasin === "Arabian Sea" ? "140 m (< 20 μmol/kg)" : "185 m (< 45 μmol/kg)",
          mhwState: generatorBasin === "Lakshadweep Basin" ? "Category 2 (Moderate Alert)" : "Baseline / Normal",
        },
        keyFindings: [
          `Active Southwest Monsoon wind stress driving intense coastal upwelling along the western boundary.`,
          `Sub-surface barrier layer thickness measured at ${generatorBasin === "Bay of Bengal" ? "28.4m due to heavy freshwater river runoff" : "4.8m due to high evaporative salinity"}.`,
          `Observational in-situ validation against 142 colocated Argo floats confirms numerical model variance within ±0.38 °C RMSE.`,
          `No tropical cyclogenesis advisory currently in effect; sea conditions remain within operational thresholds for commercial navigation.`,
        ],
      };
      setIsGenerating(false);
      setActiveModalBulletin(newBulletin);
    }, 600);
  };

  // Download Single Report Summary
  const handleDownloadReport = (rep) => {
    const csvContent =
      `Report_ID,Title,Publish_Date,Coverage,Status,Author\n` +
      `"${rep.id}","${rep.title}","${rep.date}","${rep.coverage}","${rep.status}","${rep.author}"\n\n` +
      `Executive Summary:\n"${rep.summary}"\n\n` +
      `Dataset Specifications:\nSpatial Domain: 0°N - 25°N, 50°E - 100°E\nCF Standard: CF-1.6 NetCDF Compliant\nINCOIS Ocean Data Service Provider\n`;
    downloadCSV(`${rep.id}_Summary.csv`, csvContent);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Header />

      <main className="pt-20 px-4 sm:px-6 lg:px-8 pb-16 max-w-7xl mx-auto space-y-8">

        {/* =================================================================== */}
        {/* 2. OPERATIONAL CLIMATE INDICES RIBBON                              */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* IOD Card */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:border-teal-400 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">
                Dipole Mode Index (IOD)
              </span>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[10px] font-bold">
                Neutral-Positive
              </span>
            </div>
            <p className="text-2xl font-black text-slate-900 font-mono mt-2">+0.42 °C</p>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>Threshold: +0.40 °C</span>
              <span className="text-teal-600 font-bold">3-Mo: Steady</span>
            </p>
          </div>

          {/* Basin SST Anomaly */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:border-blue-400 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
                Basin SST Anomaly
              </span>
              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-[10px] font-bold">
                Elevated
              </span>
            </div>
            <p className="text-2xl font-black text-blue-700 font-mono mt-2">+0.64 °C</p>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>vs 1990-2020 Base</span>
              <span className="text-slate-600 font-mono">Max: +1.12°C</span>
            </p>
          </div>

          {/* Upper 700m Heat Content */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:border-cyan-400 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-cyan-700 uppercase tracking-wider">
                Ocean Heat Content
              </span>
              <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded text-[10px] font-bold">
                Active Pool
              </span>
            </div>
            <p className="text-2xl font-black text-slate-900 font-mono mt-2">78.4 kJ/cm²</p>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>Top 700m Layer</span>
              <span className="text-cyan-700 font-semibold">BoB Basin</span>
            </p>
          </div>

          {/* Low-Level Monsoon Jet */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:border-teal-400 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-teal-800 uppercase tracking-wider">
                Findlater Jet Stress
              </span>
              <span className="px-2 py-0.5 bg-teal-50 text-teal-800 border border-teal-200 rounded text-[10px] font-bold">
                Upwelling
              </span>
            </div>
            <p className="text-2xl font-black text-teal-900 font-mono mt-2">12.4 m/s</p>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>Somali/Oman Coast</span>
              <span className="text-teal-700 font-semibold">SW Monsoon</span>
            </p>
          </div>

          {/* Mixed Layer Depth */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:border-purple-400 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">
                Mixed Layer Depth
              </span>
              <span className="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[10px] font-bold">
                Wind Mixed
              </span>
            </div>
            <p className="text-2xl font-black text-purple-700 font-mono mt-2">42.6 m</p>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>Basin Average</span>
              <span className="text-purple-600 font-semibold">Entrainment</span>
            </p>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 3. INTERACTIVE CLIMATOLOGY & WARMING ENGINE                        */}
        {/* =================================================================== */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <FaChartLine className="text-teal-600 text-sm" />
                <h2 className="text-lg font-bold text-slate-900">
                  Northern Indian Ocean Climatological Trajectory (1995 - 2026)
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {currentMetric.description} Reconstructed from INCOIS OISST and CMEMS global numerical reanalysis.
              </p>
            </div>

            {/* Metric Switchers & Range Toggles */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
                <button
                  onClick={() => setSelectedMetric("sstAnomaly")}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                    selectedMetric === "sstAnomaly"
                      ? "bg-white text-teal-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  SST Anomaly
                </button>
                <button
                  onClick={() => setSelectedMetric("ohc")}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                    selectedMetric === "ohc"
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Heat Content
                </button>
                <button
                  onClick={() => setSelectedMetric("mld")}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                    selectedMetric === "mld"
                      ? "bg-white text-purple-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Mixed Layer
                </button>
              </div>

              <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
                {["oneYear", "fiveYears", "decadal"].map((period) => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-2.5 py-1.5 rounded-md font-semibold capitalize transition-all ${
                      selectedPeriod === period
                        ? "bg-teal-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {period === "oneYear" ? "1 Year" : period === "fiveYears" ? "5 Years" : "Decadal"}
                  </button>
                ))}
              </div>

              <button
                onClick={handleExportClimatology}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold transition-colors"
                title="Download time-series data as CSV"
              >
                <FaDownload className="text-[10px]" />
                Export CSV
              </button>
            </div>
          </div>

          {/* Interactive SVG Area Chart */}
          <div className="bg-slate-950 rounded-xl p-6 border border-slate-800 text-white relative">
            <div className="flex justify-between items-center mb-4 text-xs font-mono border-b border-slate-800 pb-3">
              <span className="text-teal-400 font-semibold flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400 inline-block animate-pulse"></span>
                Parameter: {currentMetric.name} ({currentMetric.unit})
              </span>
              <span className="text-slate-400">
                Spatial Domain: 0°N - 25°N, 50°E - 100°E (Indian Ocean Basin)
              </span>
            </div>

            {/* SVG Visualizer */}
            <div className="w-full h-64 relative">
              <svg className="w-full h-full" viewBox="0 0 800 240" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={currentMetric.color} stopOpacity="0.45" />
                    <stop offset="100%" stopColor={currentMetric.color} stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines */}
                {[40, 90, 140, 190].map((y, idx) => (
                  <line
                    key={idx}
                    x1="0"
                    y1={y}
                    x2="800"
                    y2={y}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                ))}

                {/* Baseline Line */}
                <line
                  x1="0"
                  y1="190"
                  x2="800"
                  y2="190"
                  stroke="#475569"
                  strokeWidth="1.5"
                />

                {/* Area Fill */}
                {(() => {
                  const pts = activeSeries.map((d, i) => {
                    const x = (i / (activeSeries.length - 1)) * 800;
                    const val = d[selectedMetric];
                    const norm = (val - currentMetric.min) / (currentMetric.max - currentMetric.min);
                    const y = 210 - norm * 180;
                    return `${x},${y}`;
                  });
                  const pathD = `M 0,210 L ${pts.join(" L ")} L 800,210 Z`;
                  const lineD = `M ${pts.join(" L ")}`;

                  return (
                    <>
                      <path d={pathD} fill="url(#chartGradient)" />
                      <path d={lineD} fill="none" stroke={currentMetric.color} strokeWidth="3" />
                      {/* Interactive Circles */}
                      {activeSeries.map((d, i) => {
                        const x = (i / (activeSeries.length - 1)) * 800;
                        const val = d[selectedMetric];
                        const norm = (val - currentMetric.min) / (currentMetric.max - currentMetric.min);
                        const y = 210 - norm * 180;
                        return (
                          <g key={i} className="group cursor-pointer">
                            <circle
                              cx={x}
                              cy={y}
                              r="5"
                              fill="#0f172a"
                              stroke={currentMetric.color}
                              strokeWidth="2.5"
                              className="transition-transform group-hover:scale-150"
                            />
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>

              {/* Bottom Year Labels */}
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-2 px-1">
                {activeSeries.map((d, idx) => (
                  <span key={idx} className="truncate max-w-[80px] text-center">
                    {d.year}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom Key Insights Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 mt-6 border-t border-slate-800 text-xs">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 block font-mono text-[10px]">WARMING TREND RATE</span>
                <p className="text-teal-400 font-bold text-sm mt-0.5">+0.14 °C / Decade</p>
                <span className="text-slate-400 text-[11px]">Consistent linear trajectory across 30 years</span>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 block font-mono text-[10px]">HISTORICAL BASELINE</span>
                <p className="text-blue-400 font-bold text-sm mt-0.5">1990 - 2020 Base Climatology</p>
                <span className="text-slate-400 text-[11px]">Normalized using CF-1.6 standard metadata</span>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 block font-mono text-[10px]">PEAK EXCURSION EVENT</span>
                <p className="text-purple-400 font-bold text-sm mt-0.5">+0.64 °C (Present Analysis)</p>
                <span className="text-slate-400 text-[11px]">Coupled positive IOD and El Niño resonance</span>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 4. BASIN HYDROGRAPHIC COMPARISON MATRIX                             */}
        {/* =================================================================== */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FaWater className="text-teal-600" />
              Marginal Sea Comparative Hydrography: Arabian Sea vs Bay of Bengal
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Fundamental contrast in ocean dynamics: high-evaporation saline basin vs high-runoff freshwater stratified basin.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Arabian Sea */}
            <div className="p-5 rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Arabian Sea Basin</h3>
                  <span className="text-xs text-teal-700 font-semibold">Evaporative High-Salinity Regime</span>
                </div>
                <span className="px-2.5 py-1 bg-amber-100 text-amber-800 text-xs font-mono font-bold rounded">
                  Saline &amp; Upwelling
                </span>
              </div>

              <div className="space-y-3 mt-4 text-xs">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">Mean Sea Surface Salinity (SSS)</span>
                  <span className="font-mono font-bold text-slate-900">36.65 PSU (Excess Evaporation)</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">Thermocline Depth (20°C Isotherm)</span>
                  <span className="font-mono font-bold text-slate-900">110 meters</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">Freshwater Barrier Layer</span>
                  <span className="font-mono font-bold text-slate-900">4.8 meters (Near Absent)</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">Sub-surface Hypoxia Core (OMZ)</span>
                  <span className="font-mono font-bold text-rose-700">140m - 850m (&lt; 20 μmol/kg)</span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-slate-600">Primary Driving Mechanism</span>
                  <span className="font-semibold text-teal-700">Somali Jet Coastal Upwelling</span>
                </div>
              </div>
            </div>

            {/* Bay of Bengal */}
            <div className="p-5 rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Bay of Bengal Basin</h3>
                  <span className="text-xs text-blue-700 font-semibold">Precipitative Freshwater-Capped Regime</span>
                </div>
                <span className="px-2.5 py-1 bg-blue-100 text-blue-800 text-xs font-mono font-bold rounded">
                  Freshwater Lensing
                </span>
              </div>

              <div className="space-y-3 mt-4 text-xs">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">Mean Sea Surface Salinity (SSS)</span>
                  <span className="font-mono font-bold text-slate-900">31.80 PSU (River Influx: 1.6×10¹² m³/yr)</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">Thermocline Depth (20°C Isotherm)</span>
                  <span className="font-mono font-bold text-slate-900">72 meters</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">Freshwater Barrier Layer</span>
                  <span className="font-mono font-bold text-blue-700">28.4 meters (Thick Heat Trap)</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">Sub-surface Hypoxia Core (OMZ)</span>
                  <span className="font-mono font-bold text-amber-700">180m - 700m (&lt; 45 μmol/kg)</span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-slate-600">Primary Driving Mechanism</span>
                  <span className="font-semibold text-blue-700">Cyclonic Gyres &amp; River Influx</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 5. ON-DEMAND OPERATIONAL BULLETIN GENERATOR (INTERACTIVE TOOL)       */}
        {/* =================================================================== */}
        <div id="report-generator" className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-slate-200">
            <div>
              <span className="px-2.5 py-0.5 bg-teal-100 text-teal-800 text-[10px] font-bold rounded uppercase">
                Automated Publishing Engine
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-1">
                Operational Ocean State Bulletin Generator
              </h2>
              <p className="text-xs text-slate-500">
                Configure parameters to generate an official institutional advisory with real-time in-situ Argo/Glider assimilation.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
              <FaCogs className="text-teal-600" />
              <span>Engine Status: Online (Latency 12ms)</span>
            </div>
          </div>

          <form onSubmit={handleGenerateBulletin} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Sector Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Maritime Sector
              </label>
              <select
                value={generatorBasin}
                onChange={(e) => setGeneratorBasin(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded-lg bg-slate-50 focus:outline-none focus:border-teal-500"
              >
                <option>Arabian Sea</option>
                <option>Bay of Bengal</option>
                <option>Equatorial Indian Ocean</option>
                <option>Lakshadweep Basin</option>
                <option>Full Indian Ocean Basin</option>
              </select>
            </div>

            {/* Template Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Bulletin Template
              </label>
              <select
                value={generatorTemplate}
                onChange={(e) => setGeneratorTemplate(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded-lg bg-slate-50 focus:outline-none focus:border-teal-500"
              >
                <option>State of the Ocean Bulletin (SOB)</option>
                <option>Model vs In-Situ Skill Assessment</option>
                <option>Marine Heatwave &amp; Thermal Stress Advisory</option>
                <option>Sub-surface Hypoxia &amp; OMZ Sounding Brief</option>
              </select>
            </div>

            {/* Time Horizon */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Forecast Horizon
              </label>
              <select
                value={generatorHorizon}
                onChange={(e) => setGeneratorHorizon(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded-lg bg-slate-50 focus:outline-none focus:border-teal-500"
              >
                <option>Current 24h Operational Analysis</option>
                <option>7-Day Synoptic Outlook</option>
                <option>Monthly Climatology Synthesis</option>
              </select>
            </div>

            {/* Format Selection & Submit */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Output Format
              </label>
              <div className="flex gap-2">
                <select
                  value={generatorFormat}
                  onChange={(e) => setGeneratorFormat(e.target.value)}
                  className="flex-1 text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded-lg bg-slate-50 focus:outline-none focus:border-teal-500"
                >
                  <option>Executive PDF Bulletin</option>
                  <option>CF-1.6 Tabular CSV</option>
                  <option>JSON Schema Payload</option>
                </select>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-50"
                >
                  {isGenerating ? "Compiling..." : "Generate"}
                </button>
              </div>
            </div>
          </form>

          {/* Quick Info Strip */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <span className="flex items-center gap-2">
              <FaInfoCircle className="text-teal-600" />
              Generated bulletins comply with WMO Resolution 40 (Cg-XII) open oceanographic data sharing guidelines.
            </span>
            <span className="font-mono text-slate-500 text-[11px]">
              Assimilates: 123 Argo Floats + 2 Gliders (5,456 In-situ Profiles)
            </span>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 7. SEARCHABLE & FILTERABLE BULLETINS ARCHIVE                         */}
        {/* =================================================================== */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Operational Reports &amp; Technical Bulletins Archive
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Downloadable technical summaries and daily forecast bulletins generated by INCOIS
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search bulletin or region..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-4 pb-3 border-b border-slate-100">
            {["All", "Forecast Bulletins", "Marine Heatwaves", "Fishery Advisories", "Model Validation"].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedCategory === cat
                      ? "bg-teal-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Bulletin ID</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Coverage</th>
                  <th className="py-3 px-4">Formats</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredReports.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-slate-400">
                      No matching operational bulletins found for the current search/category filter.
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-teal-700 whitespace-nowrap">
                        {r.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-900 block">{r.title}</span>
                        <span className="text-[11px] text-slate-500 line-clamp-1">{r.summary}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap font-mono">{r.date}</td>
                      <td className="py-3.5 px-4 text-slate-600">{r.coverage}</td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {r.format}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            r.severity === "Warning"
                              ? "bg-rose-100 text-rose-800"
                              : r.severity === "Advisory"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {r.severity}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleDownloadReport(r)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 font-semibold rounded-lg border border-teal-200 transition-colors"
                        >
                          <FaDownload className="text-[10px]" />
                          Download
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      
      {/* =================================================================== */}
      {/* 9. MODAL: LIVE GENERATED OPERATIONAL BULLETIN PREVIEW               */}
      {/* =================================================================== */}
      {activeModalBulletin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex items-start justify-between rounded-t-2xl">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded text-[10px] font-bold uppercase tracking-wider">
                    Official Hydrographic Advisory
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Ref: {activeModalBulletin.id}
                  </span>
                </div>
                <h3 className="text-xl font-bold tracking-tight text-white">
                  {activeModalBulletin.title}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Issued: {activeModalBulletin.timestamp} • {activeModalBulletin.generatedBy}
                </p>
              </div>
              <button
                onClick={() => setActiveModalBulletin(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
              >
                <FaTimes className="text-base" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 text-xs text-slate-700">
              {/* Hydrographic Status Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 uppercase font-mono text-[10px] block">Sea Surface Temp</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">{activeModalBulletin.metrics.sst}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-mono text-[10px] block">Salinity (SSS)</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">{activeModalBulletin.metrics.salinity}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-mono text-[10px] block">Mixed Layer Depth</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">{activeModalBulletin.metrics.mld}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-mono text-[10px] block">Significant Swell</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">{activeModalBulletin.metrics.swell}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-mono text-[10px] block">Oxycline Depth</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">{activeModalBulletin.metrics.hypoxiaDepth}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-mono text-[10px] block">Heatwave Status</span>
                  <span className="font-bold text-teal-700 text-sm font-mono">{activeModalBulletin.metrics.mhwState}</span>
                </div>
              </div>

              {/* Key Analytical Findings */}
              <div>
                <h4 className="font-bold text-slate-900 text-sm mb-2 uppercase tracking-wider text-[11px]">
                  Executive Operational Synthesis
                </h4>
                <ul className="space-y-2">
                  {activeModalBulletin.keyFindings.map((finding, idx) => (
                    <li key={idx} className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                      <FaCheckCircle className="text-teal-600 mt-0.5 flex-shrink-0" />
                      <span>{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Compliance & Certification Footer */}
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg text-[11px] text-teal-900 flex items-center justify-between">
                <span>
                  Validated with 142 colocated Argo floats &amp; Slocum gliders. CF-1.6 standard compliant.
                </span>
                <span className="font-bold">INCOIS-MoES Authorization: VALID</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 rounded-b-2xl">
              <span className="text-xs text-slate-500 font-mono">
                Format: {activeModalBulletin.format}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-lg transition-colors"
                >
                  <FaPrint className="text-xs" />
                  Print Bulletin
                </button>
                <button
                  onClick={() => {
                    const csv =
                      `Bulletin_Ref,Title,Sector,Timestamp,Author\n` +
                      `"${activeModalBulletin.id}","${activeModalBulletin.title}","${activeModalBulletin.basin}","${activeModalBulletin.timestamp}","${activeModalBulletin.generatedBy}"\n\n` +
                      `Parameter,Value\n` +
                      `SST,"${activeModalBulletin.metrics.sst}"\n` +
                      `Salinity,"${activeModalBulletin.metrics.salinity}"\n` +
                      `Mixed_Layer_Depth,"${activeModalBulletin.metrics.mld}"\n` +
                      `Swell,"${activeModalBulletin.metrics.swell}"\n` +
                      `Hypoxia_Core,"${activeModalBulletin.metrics.hypoxiaDepth}"\n` +
                      `Heatwave_Status,"${activeModalBulletin.metrics.mhwState}"\n`;
                    downloadCSV(`${activeModalBulletin.id}_Data.csv`, csv);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                >
                  <FaDownload className="text-xs" />
                  Download CSV Dataset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
