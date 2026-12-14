import React, { useState, useCallback, useEffect, useMemo } from "react";
import Header from "../Header/Header";
import GlobeViewer from "./GlobeViewer";
import {
  CAMERA_PRESETS,
  CMEMS_DEPTH_LEVELS,
  CMEMS_TIME_STEPS,
  OCEAN_VARIABLES,
} from "../../constants/oceanData";
import {
  getModelSlice,
  getVectorCurrents,
  getArgoFloats,
  getGliders,
  getGliderTrack,
  getLiveVessels,
  getPointProfile,
} from "../../services/oceanApi";
import {
  INDIA_EEZ_SECTORS,
  VOLCANIC_HOTSPOTS,
  OCEANIC_FAULT_LINES,
  OCEANIC_SEISMIC_EVENTS,
} from "../../constants/marineGeoData";
import { sampleSliceValue } from "../../utils/colormaps";
import VolumetricCoreViewer from "./VolumetricCoreViewer";
import ObservationInspector from "./ObservationInspector";
import {
  FaPlay,
  FaPause,
  FaStepForward,
  FaStepBackward,
  FaEye,
  FaEyeSlash,
  FaCompass,
  FaLayerGroup,
  FaTimes,
  FaWater,
  FaThermometerHalf,
  FaWind,
  FaMapMarkerAlt,
  FaSpinner,
  FaChartLine,
  FaExclamationTriangle,
} from "react-icons/fa";
import { LuCylinder, LuBox, LuMapPin } from "react-icons/lu";
import "./Explorer.css";

export default function Explorer() {
  // Navigation & Viewport State
  const [activePresetId, setActivePresetId] = useState(CAMERA_PRESETS[0].id);
  const [presetTrigger, setPresetTrigger] = useState({
    preset: CAMERA_PRESETS[0],
    timestamp: Date.now(),
  });
  const [isUiHidden, setIsUiHidden] = useState(false);
  const [cursorCoords, setCursorCoords] = useState({ lat: 10.5, lon: 78.2, elevation: -2450 });
  const [clickedPoint, setClickedPoint] = useState({ lat: 13.41, lon: 85.23, elevation: -3120 });
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [probeMode, setProbeMode] = useState("cylinder"); // "point" | "cylinder" | "cuboid"
  const [selectionRadiusKm, setSelectionRadiusKm] = useState(100); // 50, 100, 200, 350

  // Ocean Simulation Parameters
  const [activeVarKey, setActiveVarKey] = useState("thetao");
  const [depthIndex, setDepthIndex] = useState(0); // Surface 0.49m
  const [timeIndex, setTimeIndex] = useState(22); // 23 Jun 2026 (Monsoon Peak)
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1); // 1x, 2x, 5x

  // Live Backend Data States
  const [sliceData, setSliceData] = useState(null);
  const [vectorData, setVectorData] = useState(null);
  const [argoFloats, setArgoFloats] = useState([]);
  const [gliders, setGliders] = useState([]);
  const [gliderTrack, setGliderTrack] = useState([]);
  const [pointProfileData, setPointProfileData] = useState(null);
  const [isSliceLoading, setIsSliceLoading] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  // Layer Visibility Toggles
  const [layers, setLayers] = useState({
    modelSlice: true,
    currentVectors: true,
    argoFleet: true,
    gliders: true,
    liveVessels: true,
    geographicLabels: true,
    indiaEEZ: true,
    volcanoes: true,
    seismic: true,
  });

  // Earth.nullschool Streamline Controls State
  const [particleSpeed, setParticleSpeed] = useState(1.4);
  const [particleDensity, setParticleDensity] = useState(6500);
  const [particleColorMode, setParticleColorMode] = useState("nullschool");

  const [vesselsData, setVesselsData] = useState([]);

  const activeVariable = useMemo(() => OCEAN_VARIABLES[activeVarKey], [activeVarKey]);
  const currentDepth = useMemo(() => CMEMS_DEPTH_LEVELS[depthIndex], [depthIndex]);
  const currentTime = useMemo(() => CMEMS_TIME_STEPS[timeIndex], [timeIndex]);

  // Live sampled value at current cursor / touch coordinates from active 2D slice
  const liveSampleValue = useMemo(() => {
    if (!cursorCoords) return null;
    return sampleSliceValue(sliceData, cursorCoords.lat, cursorCoords.lon, activeVarKey, currentDepth?.depth_m ?? 0);
  }, [sliceData, cursorCoords, activeVarKey, currentDepth]);

  // Thermocline core depth dynamically calculated from physical vertical gradient
  const thermoclineInfo = useMemo(() => {
    if (!pointProfileData?.profile || pointProfileData.profile.length < 2) {
      return { depth: 155.9, gradient: 0.12 };
    }
    let maxGrad = -1;
    let bestDepth = 155.9;
    for (let i = 0; i < pointProfileData.profile.length - 1; i++) {
      const p1 = pointProfileData.profile[i];
      const p2 = pointProfileData.profile[i + 1];
      if (p1.thetao != null && p2.thetao != null && p2.depth_m > p1.depth_m) {
        const grad = Math.abs(p1.thetao - p2.thetao) / (p2.depth_m - p1.depth_m);
        if (grad > maxGrad) {
          maxGrad = grad;
          bestDepth = p2.depth_m;
        }
      }
    }
    return { depth: bestDepth, gradient: maxGrad };
  }, [pointProfileData]);

  // Extracted levels for the current point profile
  const surfaceLevel = pointProfileData?.profile?.[0];
  const selectedLevel = pointProfileData?.profile?.[depthIndex] || surfaceLevel;

  // Data Availability Detection (Land vs Marine Water vs Out-of-Domain)
  const hasValidOceanData = useMemo(() => {
    if (!pointProfileData?.profile || !pointProfileData.profile.length) return false;
    return pointProfileData.profile.some(
      (p) => p.thetao !== null && p.thetao !== undefined && !isNaN(p.thetao)
    );
  }, [pointProfileData]);

  // Handle Preset Basin Navigation
  const handlePresetClick = (preset) => {
    setActivePresetId(preset.id);
    setPresetTrigger({
      preset,
      timestamp: Date.now(),
    });
  };

  // 1. Initial Load: Fetch Argo Floats and Glider Fleet Inventory
  useEffect(() => {
    let isMounted = true;

    async function loadInSituFleet() {
      try {
        const [floatsResp, glidersResp] = await Promise.allSettled([
          getArgoFloats(true),
          getGliders(),
        ]);

        if (isMounted) {
          if (floatsResp.status === "fulfilled" && floatsResp.value?.floats) {
            setArgoFloats(floatsResp.value.floats);
          }
          if (glidersResp.status === "fulfilled" && glidersResp.value?.gliders) {
            setGliders(glidersResp.value.gliders);
            // Pre-fetch track for the primary glider
            try {
              const primaryId = glidersResp.value.gliders[0]?.glider_id || "8901048";
              const trackResp = await getGliderTrack(primaryId, 3);
              if (isMounted && trackResp?.track) {
                setGliderTrack(trackResp.track);
              }
            } catch (e) {
              console.warn("Glider track fetch notice:", e.message);
            }
          }
        }
      } catch (err) {
        console.warn("Initial in-situ load notice:", err);
      }
    }

    loadInSituFleet();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch 2D Model Slice (Debounced to maintain 60 FPS when dragging sliders)
  useEffect(() => {
    let isCurrent = true;
    if (!layers.modelSlice) return;

    const timer = setTimeout(async () => {
      setIsSliceLoading(true);
      try {
        const data = await getModelSlice(activeVarKey, timeIndex, depthIndex, 2);
        if (isCurrent && data) {
          setSliceData(data);
        }
      } catch (err) {
        console.warn("Model slice fetch notice:", err.message);
      } finally {
        if (isCurrent) setIsSliceLoading(false);
      }
    }, 120);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [activeVarKey, timeIndex, depthIndex, layers.modelSlice]);

  // 3. Fetch Ocean Current Vectors when enabled
  useEffect(() => {
    let isCurrent = true;
    if (!layers.currentVectors) {
      setVectorData(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const data = await getVectorCurrents(timeIndex, depthIndex, 8);
        if (isCurrent && data?.vectors) {
          setVectorData(data.vectors);
        }
      } catch (err) {
        console.warn("Vector currents fetch notice:", err.message);
      }
    }, 180);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [timeIndex, depthIndex, layers.currentVectors]);

  // 3b. Fetch Live Maritime AIS Vessels (Boats & Ships)
  useEffect(() => {
    let isMounted = true;
    if (!layers.liveVessels) {
      setVesselsData([]);
      return;
    }

    const fetchVessels = async () => {
      try {
        const res = await getLiveVessels(null, null, 300);
        if (isMounted && res?.vessels) {
          setVesselsData(res.vessels);
        }
      } catch (err) {
        console.warn("Live vessels fetch notice:", err.message);
      }
    };

    fetchVessels();
    const interval = setInterval(fetchVessels, 6000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [layers.liveVessels]);

  // 4. Click Handler on Globe: Probe 3D Water Column Sounding
  const handleGlobeClick = useCallback(
    async (point) => {
      setClickedPoint(point);
      setSelectedPlatform(null);
      setIsInspectorOpen(true);
      setIsProfileLoading(true);

      try {
        const profile = await getPointProfile(point.lat, point.lon, timeIndex);
        setPointProfileData(profile);
      } catch (err) {
        console.warn("Point profile error:", err.message);
      } finally {
        setIsProfileLoading(false);
      }
    },
    [timeIndex]
  );

  // Helper: Quick jump and probe preset regions
  const handleQuickRegionPick = useCallback(
    (lat, lon, presetId = "bay_bengal") => {
      handleGlobeClick({ lat, lon, elevation: 0 });
      const targetPreset = CAMERA_PRESETS.find((p) => p.id === presetId);
      if (targetPreset) {
        handlePresetClick(targetPreset);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [handleGlobeClick]
  );

  // 5. Select In-Situ Platform (Argo Float or Glider)
  const handlePlatformSelect = useCallback((item) => {
    setSelectedPlatform(item);
    setIsInspectorOpen(true);

    const lat = item.data?.latest_position?.lat ?? item.lat ?? item.data?.lat;
    const lon = item.data?.latest_position?.lon ?? item.lon ?? item.data?.lon;
    if (lat != null && lon != null) {
      setClickedPoint({
        lat: Number(lat),
        lon: Number(lon),
        elevation: 0,
      });
    } else if (item.type === "glider" && item.data?.bbox) {
      setClickedPoint({
        lat: Number(((item.data.bbox.min_lat + item.data.bbox.max_lat) / 2).toFixed(3)),
        lon: Number(((item.data.bbox.min_lon + item.data.bbox.max_lon) / 2).toFixed(3)),
        elevation: 0,
      });
    }
  }, []);

  // Live mouse movement telemetry
  const handleCursorMove = useCallback((coords) => {
    setCursorCoords(coords);
  }, []);

  // Time Playback loop
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = 1500 / playbackSpeed;
    const timer = setInterval(() => {
      setTimeIndex((prev) => (prev >= CMEMS_TIME_STEPS.length - 1 ? 0 : prev + 1));
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed]);

  const toggleLayer = (layerKey) => {
    setLayers((prev) => ({ ...prev, [layerKey]: !prev[layerKey] }));
  };

  return (
    <div className="explorer-page">
      {/* ── Top Application Header (Preserved 100% consistent with all pages) ── */}
      <Header />

      {/* ── Page Header Bar (Consistent with Dashboard & Observations) ── */}
      <header className="explorer-header-bar">
        {/* Basin Views Preset Chips */}
        <div className="presets-group">
          <span className="presets-label flex items-center gap-1">
            <FaCompass className="text-xs inline" style={{color: 'var(--accent)'}} />
            Basin:
          </span>
          {CAMERA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-btn ${activePresetId === preset.id ? "preset-btn-active" : ""}`}
              onClick={() => handlePresetClick(preset)}
            >
              {preset.name}
            </button>
          ))}
        </div>

        {/* 3D Core / Volumetric Shape Selector & Size */}
        <div className="flex-shrink-0 flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg text-xs" style={{background: 'var(--bg-card)', border: '1px solid var(--border-subtle)'}}>
            <button
              type="button"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold transition-all text-xs"
              style={probeMode === "cylinder" ? {background: 'var(--accent)', color: '#fff'} : {color: 'var(--text-secondary)'}}
              onClick={() => {
                setProbeMode("cylinder");
                setIsInspectorOpen(true);
              }}
              title="Cylinder"
            >
              <LuCylinder className="text-sm" />
              <span>Cylinder</span>
            </button>
            <button
              type="button"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold transition-all text-xs"
              style={probeMode === "cuboid" ? {background: 'var(--accent)', color: '#fff'} : {color: 'var(--text-secondary)'}}
              onClick={() => {
                setProbeMode("cuboid");
                setIsInspectorOpen(true);
              }}
              title="Cuboid"
            >
              <LuBox className="text-sm" />
              <span>Cuboid</span>
            </button>
            <button
              type="button"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold transition-all text-xs"
              style={probeMode === "point" ? {background: 'var(--accent)', color: '#fff'} : {color: 'var(--text-secondary)'}}
              onClick={() => setProbeMode("point")}
              title="Point"
            >
              <LuMapPin className="text-sm" />
              <span>Point</span>
            </button>
          </div>

          {probeMode !== "point" && (
            <div className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg" style={{background: 'var(--bg-card)', border: '1px solid var(--border-subtle)'}}>
              <span className="font-semibold text-[11px]" style={{color: 'var(--text-muted)'}}>R:</span>
              {[50, 100, 200, 350].map((r) => (
                <button
                  key={r}
                  type="button"
                  className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold transition-all"
                  style={selectionRadiusKm === r ? {background: 'var(--accent)', color: '#fff'} : {background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)'}}
                  onClick={() => setSelectionRadiusKm(r)}
                >
                  {r}km
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Cinema Mode Toggle */}
        <div className="flex-shrink-0 flex items-center gap-2">
          <button
            type="button"
            className="preset-btn flex items-center gap-1.5"
            onClick={() => setIsUiHidden(!isUiHidden)}
            title={isUiHidden ? "Show Panels" : "Expand View"}
          >
            {isUiHidden ? <FaEye style={{color: 'var(--accent)'}} /> : <FaEyeSlash style={{color: 'var(--text-muted)'}} />}
            <span>{isUiHidden ? "Show Panels" : "Expand View"}</span>
          </button>
        </div>
      </header>

      {/* ── 3-Column GIS Workstation ── */}
      <main className="explorer-workspace">
        {/* ── Left Sidebar (Control Deck) ── */}
        {!isUiHidden && (
          <aside className="explorer-sidebar">
            {/* Section 1: Variable Selector */}
            <div>
              <div className="control-section-header">
                <span className="control-section-title">Variable</span>
                {isSliceLoading && (
                  <span className="flex items-center gap-1 text-[10px] text-teal-600 font-mono font-medium">
                    <FaSpinner className="animate-spin text-xs" />
                  </span>
                )}
              </div>
              <div className="variables-grid">
                {Object.entries(OCEAN_VARIABLES).map(([key, item]) => {
                  const Icon =
                    key === "thetao"
                      ? FaThermometerHalf
                      : key === "so"
                      ? FaWater
                      : key === "speed"
                      ? FaWind
                      : FaWater;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`var-button ${activeVarKey === key ? "var-button-active" : ""}`}
                      onClick={() => setActiveVarKey(key)}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <Icon className={activeVarKey === key ? "text-teal-600" : "text-gray-400"} />
                        <span className="var-name">{item.name}</span>
                      </div>
                      <span className="var-unit">{item.unit}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 2: Vertical Depth Slicer */}
            <div className="depth-control-card">
              <div className="control-section-header">
                <span className="control-section-title">Depth</span>
                <span className="text-[10px] font-mono" style={{color: 'var(--text-muted)'}}>
                  {depthIndex + 1}/{CMEMS_DEPTH_LEVELS.length}
                </span>
              </div>

              {/* Quick Depth Shortcuts */}
              <div className="depth-shortcuts">
                {[
                  { label: "Surface (0.5m)", idx: 0 },
                  { label: "Mixed Layer (34m)", idx: 8 },
                  { label: "Thermocline (156m)", idx: 15 },
                  { label: "Deep (1062m)", idx: 24 },
                ].map((chip) => (
                  <button
                    key={chip.idx}
                    type="button"
                    className={`depth-chip ${depthIndex === chip.idx ? "depth-chip-active" : ""}`}
                    onClick={() => setDepthIndex(chip.idx)}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Depth Slider */}
              <div className="depth-slider-track">
                <input
                  type="range"
                  min={0}
                  max={CMEMS_DEPTH_LEVELS.length - 1}
                  step={1}
                  value={depthIndex}
                  onChange={(e) => setDepthIndex(Number(e.target.value))}
                  className="depth-slider"
                />
              </div>

              <div className="depth-value-banner">
                <span>Selected Depth:</span>
                <strong className="font-mono text-xs" style={{ color: "var(--accent)" }}>
                  {currentDepth.depth_m.toFixed(2)} m {currentDepth.zone ? `(${currentDepth.zone})` : ""}
                </strong>
              </div>
            </div>

            {/* Section 3: Observation Layers */}
            <div>
              <div className="control-section-header">
                <span className="control-section-title">Layers</span>
                <FaLayerGroup className="text-xs" style={{color: 'var(--text-muted)'}} />
              </div>
              <div className="layers-list">
                <label className="layer-toggle-row">
                  <span className="font-medium">Heatmap Grid</span>
                  <input
                    type="checkbox"
                    checked={layers.modelSlice}
                    onChange={() => toggleLayer("modelSlice")}
                  />
                </label>

                <div className="space-y-1">
                  <label className="layer-toggle-row">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold">Currents Flow</span>
                      <span className="px-1 py-0.5 text-[9px] font-bold rounded" style={{background: 'var(--accent-glow)', color: 'var(--accent)'}}>
                        60fps
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={layers.currentVectors}
                      onChange={() => toggleLayer("currentVectors")}
                    />
                  </label>

                  {layers.currentVectors && (
                    <div className="ml-2 pl-3 py-2 rounded-r text-[11px] space-y-2" style={{borderLeft: '2px solid var(--accent)', background: 'var(--accent-glow)'}}>
                      <div>
                        <span className="font-medium block mb-1" style={{color: 'var(--text-muted)', fontSize: '10px'}}>Palette</span>
                        <div className="grid grid-cols-3 gap-1">
                          {[
                            { key: "nullschool", label: "Nullschool" },
                            { key: "velocity", label: "Velocity" },
                            { key: "biolum", label: "Biolum" },
                          ].map((item) => (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => setParticleColorMode(item.key)}
                              className={`py-1 px-1.5 text-[10px] rounded font-medium transition-all ${
                                particleColorMode === item.key
                                  ? "text-white shadow-sm"
                                  : "border hover:opacity-80"
                              }`}
                              style={particleColorMode === item.key ? {background: 'var(--accent)'} : {background: 'var(--bg-card)', color: 'var(--text-secondary)', borderColor: 'var(--border-subtle)'}}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Speed & Density Controls */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="font-medium block mb-0.5" style={{color: 'var(--text-muted)', fontSize: '10px'}}>Speed</span>
                          <div className="flex gap-1">
                            {[
                              { val: 0.8, lbl: "0.8x" },
                              { val: 1.4, lbl: "1.4x" },
                              { val: 2.2, lbl: "2.2x" },
                            ].map((s) => (
                              <button
                                key={s.lbl}
                                type="button"
                                onClick={() => setParticleSpeed(s.val)}
                                className={`flex-1 py-0.5 text-[9px] rounded font-mono`}
                                style={particleSpeed === s.val ? {background: 'var(--accent)', color: '#fff'} : {background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)'}}
                              >
                                {s.lbl}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="font-medium block mb-0.5" style={{color: 'var(--text-muted)', fontSize: '10px'}}>Density</span>
                          <div className="flex gap-1">
                            {[
                              { val: 4000, lbl: "4K" },
                              { val: 6500, lbl: "6.5K" },
                              { val: 10000, lbl: "10K" },
                            ].map((d) => (
                              <button
                                key={d.lbl}
                                type="button"
                                onClick={() => setParticleDensity(d.val)}
                                className={`flex-1 py-0.5 text-[9px] rounded font-mono`}
                                style={particleDensity === d.val ? {background: 'var(--accent)', color: '#fff'} : {background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)'}}
                              >
                                {d.lbl}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <label className="layer-toggle-row">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium">Argo Floats</span>
                    <span className="px-1 py-0.5 text-[9px] rounded font-mono" style={{background: 'var(--accent-glow)', color: 'var(--accent)'}}>
                      {argoFloats.length || "—"}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={layers.argoFleet}
                    onChange={() => toggleLayer("argoFleet")}
                  />
                </label>

                <label className="layer-toggle-row">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium">Gliders</span>
                    <span className="px-1 py-0.5 text-[9px] rounded font-mono" style={{background: 'rgba(245,158,11,0.15)', color: '#f59e0b'}}>
                      {gliders.length || "—"}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={layers.gliders}
                    onChange={() => toggleLayer("gliders")}
                  />
                </label>

                <label className="layer-toggle-row">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium">Vessels (AIS)</span>
                    <span className="px-1 py-0.5 text-[9px] rounded font-mono" style={{background: 'rgba(6,182,212,0.15)', color: '#06b6d4'}}>
                      {vesselsData.length || "—"}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={layers.liveVessels}
                    onChange={() => toggleLayer("liveVessels")}
                  />
                </label>

                <label className="layer-toggle-row">
                  <span className="font-medium">Geo Labels</span>
                  <input
                    type="checkbox"
                    checked={layers.geographicLabels}
                    onChange={() => toggleLayer("geographicLabels")}
                  />
                </label>

                <div className="pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400 border-t border-gray-100 dark:border-gray-800">
                  Geodynamics & Maritime
                </div>

                <label className="layer-toggle-row">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium flex items-center gap-1">
                      <span>🇮🇳</span> India EEZ
                    </span>
                    <span className="px-1 py-0.5 text-[9px] rounded font-mono font-semibold" style={{background: 'rgba(2,132,199,0.18)', color: '#0284c7'}}>
                      {INDIA_EEZ_SECTORS.length} zones
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={layers.indiaEEZ}
                    onChange={() => toggleLayer("indiaEEZ")}
                  />
                </label>

                <label className="layer-toggle-row">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium flex items-center gap-1">
                      <span>🌋</span> Volcanoes
                    </span>
                    <span className="px-1 py-0.5 text-[9px] rounded font-mono font-semibold" style={{background: 'rgba(239,68,68,0.18)', color: '#ef4444'}}>
                      {VOLCANIC_HOTSPOTS.length} spots
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={layers.volcanoes}
                    onChange={() => toggleLayer("volcanoes")}
                  />
                </label>

                <label className="layer-toggle-row">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium flex items-center gap-1">
                      <span>⚡</span> Tectonic Plates & Seismic
                    </span>
                    <span className="px-1 py-0.5 text-[9px] rounded font-mono font-semibold" style={{background: 'rgba(14,165,233,0.18)', color: '#38bdf8'}}>
                      {OCEANIC_SEISMIC_EVENTS.length} eq · {OCEANIC_FAULT_LINES.length} boundaries
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={layers.seismic}
                    onChange={() => toggleLayer("seismic")}
                  />
                </label>
              </div>
            </div>
          </aside>
        )}

        {/* ── Center Viewport Card (3D Cesium Ocean Canvas) ── */}
        <section className="explorer-viewport-card">
          <GlobeViewer
            onGlobeClick={handleGlobeClick}
            onCursorMove={handleCursorMove}
            onPlatformSelect={handlePlatformSelect}
            depthMeters={currentDepth.depth_m}
            isUnderwater={currentDepth.depth_m > 150}
            showLabels={layers.geographicLabels}
            presetTrigger={presetTrigger}
            sliceData={sliceData}
            sliceVariable={activeVarKey}
            showModelSlice={layers.modelSlice}
            vectorData={vectorData}
            showCurrentVectors={layers.currentVectors}
            particleSpeed={particleSpeed}
            particleDensity={particleDensity}
            particleColorMode={particleColorMode}
            argoFloats={argoFloats}
            showArgoFleet={layers.argoFleet}
            gliders={gliders}
            gliderTrack={gliderTrack}
            showGliders={layers.gliders}
            vessels={vesselsData}
            showLiveVessels={layers.liveVessels}
            showIndiaEEZ={layers.indiaEEZ}
            showVolcanoes={layers.volcanoes}
            showSeismic={layers.seismic}
            clickedPoint={clickedPoint}
            probeMode={probeMode}
            selectionRadiusKm={selectionRadiusKm}
          />

          {/* Floating Hover Telemetry Pill */}
          <div className="viewport-telemetry-pill">
            <span className={liveSampleValue !== null ? "pulse-teal-dot" : "pulse-red-dot"} />
            <span className="font-mono font-semibold" style={{color: 'var(--text-primary)', fontSize: '11px'}}>
              {cursorCoords.lat >= 0 ? `${cursorCoords.lat.toFixed(2)}°N` : `${Math.abs(cursorCoords.lat).toFixed(2)}°S`},{" "}
              {cursorCoords.lon >= 0 ? `${cursorCoords.lon.toFixed(2)}°E` : `${Math.abs(cursorCoords.lon).toFixed(2)}°W`}
            </span>
            <span style={{color: 'var(--border-medium)'}}>·</span>
            <span style={{fontSize: '11px'}}>
              <strong style={{color: 'var(--accent)'}}>{currentDepth.depth_m}m</strong>
            </span>
            <span style={{color: 'var(--border-medium)'}}>·</span>
            <span style={{fontSize: '11px'}}>
              <strong
                className="font-mono"
                style={{color: liveSampleValue !== null ? 'var(--accent)' : 'var(--danger)'}}
              >
                {liveSampleValue !== null
                  ? `${liveSampleValue.toFixed(2)} ${activeVariable.unit}`
                  : "No Data"}
              </strong>
            </span>
          </div>

          {/* Floating 4D Time Player */}
          <div className="viewport-time-player">
            <button
              type="button"
              className="time-step-btn"
              onClick={() => setTimeIndex((t) => Math.max(0, t - 1))}
              title="Previous Day"
            >
              <FaStepBackward className="text-xs" />
            </button>

            <button
              type="button"
              className="time-play-btn"
              onClick={() => setIsPlaying(!isPlaying)}
              title={isPlaying ? "Pause 4D Simulation" : "Play 4D Time Evolution"}
            >
              {isPlaying ? <FaPause className="text-xs" /> : <FaPlay className="text-xs ml-0.5" />}
            </button>

            <button
              type="button"
              className="time-step-btn"
              onClick={() => setTimeIndex((t) => Math.min(CMEMS_TIME_STEPS.length - 1, t + 1))}
              title="Next Day"
            >
              <FaStepForward className="text-xs" />
            </button>

            {/* Scrubber Timeline */}
            <div className="time-scrubber-box">
              <div className="time-labels">
                <span>01 Jun 2026</span>
                <span className="font-semibold" style={{color: 'var(--accent)'}}>Daily</span>
                <span>23 Jun 2026</span>
              </div>
              <input
                type="range"
                min={0}
                max={CMEMS_TIME_STEPS.length - 1}
                step={1}
                value={timeIndex}
                onChange={(e) => setTimeIndex(Number(e.target.value))}
                className="time-slider"
              />
            </div>

            <div className="date-tag">
              {currentTime.label}
            </div>

            <div className="speed-chips">
              {[1, 2, 5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  className={`speed-chip-btn ${playbackSpeed === speed ? "speed-chip-btn-active" : ""}`}
                  onClick={() => setPlaybackSpeed(speed)}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Floating Colorbar Widget */}
          <div className="viewport-colorbar">
            <div className="flex justify-between items-center text-[10px] font-semibold" style={{color: 'var(--text-secondary)'}}>
              <span>{activeVariable.name}</span>
              <span style={{color: 'var(--accent)'}}>{activeVariable.unit}</span>
            </div>
            <div className={`colorbar-track-bar bg-gradient-to-r ${activeVariable.gradient}`} />
            <div className="flex justify-between text-[10px] font-mono" style={{color: 'var(--text-muted)'}}>
              <span>{activeVariable.min}</span>
              <span className="text-[9px] uppercase">{activeVariable.palette}</span>
              <span>{activeVariable.max}</span>
            </div>
          </div>
        </section>

        {/* ── Right Inspector Panel (In-Situ Observation Dossier or Water Column Core) ── */}
        {isInspectorOpen && selectedPlatform && (
          <ObservationInspector
            platform={selectedPlatform}
            onClose={() => {
              setSelectedPlatform(null);
              setIsInspectorOpen(false);
            }}
            timeIndex={timeIndex}
          />
        )}

        {isInspectorOpen && !selectedPlatform && (
          <aside className="explorer-inspector">
              <div className="inspector-top">
                <div className="flex items-center gap-2">
                  <FaMapMarkerAlt style={{color: 'var(--accent)'}} className="text-sm" />
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wide" style={{color: 'var(--text-primary)'}}>
                      Water Column
                    </h2>
                    <span className="text-[11px] font-mono font-medium" style={{color: 'var(--accent)'}}>
                      {clickedPoint?.lat}°N, {clickedPoint?.lon}°E
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="inspector-close-btn"
                  onClick={() => setIsInspectorOpen(false)}
                  title="Close Inspector"
                >
                  <FaTimes className="text-xs" />
                </button>
              </div>

              {isProfileLoading ? (
                <div className="flex flex-col items-center justify-center py-10 text-xs" style={{color: 'var(--text-muted)'}}>
                  <FaSpinner className="animate-spin text-xl mb-2" style={{color: 'var(--accent)'}} />
                  <span>Loading profile...</span>
                </div>
              ) : (
                /* Water Column Sounding & 3D Volumetric Core */
                <div className="flex flex-col gap-3">
                {/* Red Warning Banner when clicked coordinate is on land or outside model bounds */}
                {!hasValidOceanData && !isProfileLoading && (
                  <div className="p-2.5 rounded-lg flex items-center gap-2 animate-fadeIn" style={{background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)'}}>
                    <FaExclamationTriangle className="text-sm flex-shrink-0" style={{color: '#ef4444'}} />
                    <div>
                      <strong className="text-xs font-bold" style={{color: '#fca5a5'}}>No ocean data</strong>
                      <p className="text-[10px] leading-tight mt-0.5" style={{color: '#f87171'}}>Land or outside model domain</p>
                    </div>
                  </div>
                )}

                {/* Mode Switcher & Radius inside Inspector */}
                <div className="flex flex-col gap-1.5 p-2 rounded-lg" style={{background: 'var(--bg-card)', border: '1px solid var(--border-subtle)'}}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wide" style={{color: 'var(--text-muted)'}}>
                      Geometry
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold transition-all"
                      style={probeMode === "cylinder" ? {background: 'var(--accent)', color: '#fff'} : {background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)'
                        }}
                        onClick={() => setProbeMode("cylinder")}
                      >
                        <LuCylinder className="text-xs" />
                        <span>Cylinder</span>
                      </button>
                      <button
                        type="button"
                        className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold transition-all"
                      style={probeMode === "cuboid" ? {background: 'var(--accent)', color: '#fff'} : {background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)'}}
                        onClick={() => setProbeMode("cuboid")}
                      >
                        <LuBox className="text-xs" />
                        <span>Cuboid</span>
                      </button>
                      <button
                        type="button"
                        className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold transition-all"
                      style={probeMode === "point" ? {background: 'var(--accent)', color: '#fff'} : {background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)'}}
                        onClick={() => setProbeMode("point")}
                      >
                        <LuMapPin className="text-xs" />
                        <span>Point</span>
                      </button>
                    </div>
                  </div>

                  {probeMode !== "point" && (
                    <div className="flex items-center justify-between pt-1 text-xs" style={{borderTop: '1px solid var(--border-subtle)'}}>
                      <span className="text-[10px] font-medium" style={{color: 'var(--text-muted)'}}>Radius</span>
                      <div className="flex gap-1">
                        {[50, 100, 200, 350].map((r) => (
                          <button
                            key={r}
                            type="button"
                            className="px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all"
                            style={selectionRadiusKm === r ? {background: 'var(--accent)', color: '#fff'} : {background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)'
                            }}
                            onClick={() => setSelectionRadiusKm(r)}
                          >
                            {r}km
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Region Presets in Inspector */}
                  <div className="flex items-center justify-between pt-1 text-[10px]" style={{borderTop: '1px solid var(--border-subtle)', color: 'var(--text-muted)'}}>
                    <span>Quick Sites</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleQuickRegionPick(13.4, 85.2, "bay_bengal")}
                        className="px-1.5 py-0.5 rounded font-medium transition-colors"
                        style={{background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)'}}
                      >
                        Bay of Bengal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickRegionPick(10.0, 71.5, "arabian_sea")}
                        className="px-1.5 py-0.5 rounded font-medium transition-colors"
                        style={{background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)'}}
                      >
                        Arabian Sea
                      </button>
                    </div>
                  </div>
                </div>

                {/* Interactive 3D WebGL Volumetric Core Visualizer */}
                {probeMode !== "point" && (
                  <VolumetricCoreViewer
                    shape={probeMode}
                    sliceData={sliceData}
                    centerLat={clickedPoint.lat}
                    centerLon={clickedPoint.lon}
                    radiusKm={selectionRadiusKm}
                    variable={activeVarKey}
                    depthIndex={depthIndex}
                    depthMeters={currentDepth.depth_m}
                    thermoclineDepth={thermoclineInfo.depth}
                    pointProfileData={pointProfileData}
                    hasValidOceanData={hasValidOceanData}
                  />
                )}

                <div className="sounding-metrics-grid">
                  <div className="sounding-stat-card">
                    <div className="sounding-stat-label">Srf Temp</div>
                    <div
                      className={`sounding-stat-value ${
                        hasValidOceanData ? "text-teal-700" : "text-red-600 font-bold"
                      }`}
                    >
                      {hasValidOceanData && surfaceLevel?.thetao != null
                        ? surfaceLevel.thetao.toFixed(2)
                        : "-1.00"}{" "}
                      <small>°C</small>
                    </div>
                  </div>

                  <div className="sounding-stat-card">
                    <div className="sounding-stat-label">Temp @{currentDepth.depth_m}m</div>
                    <div
                      className={`sounding-stat-value ${
                        hasValidOceanData ? "text-slate-900" : "text-red-600 font-bold"
                      }`}
                    >
                      {hasValidOceanData && selectedLevel?.thetao != null
                        ? selectedLevel.thetao.toFixed(2)
                        : "-1.00"}{" "}
                      <small>°C</small>
                    </div>
                  </div>

                  <div className="sounding-stat-card">
                    <div className="sounding-stat-label">Sal @{currentDepth.depth_m}m</div>
                    <div
                      className={`sounding-stat-value ${
                        hasValidOceanData ? "text-blue-700" : "text-red-600 font-bold"
                      }`}
                    >
                      {hasValidOceanData && selectedLevel?.so != null
                        ? selectedLevel.so.toFixed(2)
                        : "-1.00"}{" "}
                      <small>PSU</small>
                    </div>
                  </div>

                  <div className="sounding-stat-card">
                    <div className="sounding-stat-label">Velocity</div>
                    <div
                      className={`sounding-stat-value ${
                        hasValidOceanData ? "text-emerald-700" : "text-red-600 font-bold"
                      }`}
                    >
                      {hasValidOceanData && selectedLevel?.speed != null
                        ? selectedLevel.speed.toFixed(3)
                        : "-1.000"}{" "}
                      <small>m/s</small>
                    </div>
                  </div>
                </div>

                {/* Thermocline Core Depth Banner */}
                {hasValidOceanData ? (
                  <div className="p-2 rounded-lg" style={{background: 'var(--bg-card)', border: '1px solid var(--border-subtle)'}}>
                    <div className="flex justify-between items-center text-xs mb-1.5" style={{color: 'var(--text-secondary)'}}>
                      <span className="flex items-center gap-1 font-medium">
                        <FaChartLine style={{color: 'var(--accent)'}} />
                        Thermocline
                      </span>
                      <strong className="font-mono" style={{color: 'var(--accent)'}}>
                        {thermoclineInfo.depth.toFixed(1)}m
                      </strong>
                    </div>
                    <div className="w-full h-1 rounded-full overflow-hidden" style={{background: 'var(--bg-elevated)'}}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, Math.max(10, (thermoclineInfo.depth / 300) * 100))}%`,
                          background: 'var(--accent)',
                          boxShadow: '0 0 8px var(--accent-glow-strong)',
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="p-2 rounded-lg text-center text-xs font-mono" style={{background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171'}}>
                    No thermocline data
                  </div>
                )}

                {/* 36-Level Profile Table */}
                {pointProfileData?.profile && pointProfileData.profile.length > 0 && (
                  <div className="sounding-table-box">
                    <table className="profile-table">
                      <thead>
                        <tr>
                          <th>Depth</th>
                          <th>Temp</th>
                          <th>Salinity</th>
                          <th>Speed</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pointProfileData.profile.map((lvl, idx) => (
                          <tr
                            key={lvl.depth_m}
                            className={idx === depthIndex ? "row-active" : ""}
                            onClick={() => setDepthIndex(idx)}
                            title={`Click to set depth to ${lvl.depth_m}m`}
                          >
                            <td>{lvl.depth_m.toFixed(1)}m</td>
                            <td className={hasValidOceanData && lvl.thetao != null ? "" : "text-red-600 font-semibold"}>
                              {hasValidOceanData && lvl.thetao != null ? `${lvl.thetao.toFixed(2)}°C` : "-1.00"}
                            </td>
                            <td className={hasValidOceanData && lvl.so != null ? "" : "text-red-600 font-semibold"}>
                              {hasValidOceanData && lvl.so != null ? `${lvl.so.toFixed(2)}` : "-1.00"}
                            </td>
                            <td className={hasValidOceanData && lvl.speed != null ? "" : "text-red-600 font-semibold"}>
                              {hasValidOceanData && lvl.speed != null ? `${lvl.speed.toFixed(2)}` : "-1.00"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}



                <button
                  type="button"
                  className="action-primary-btn"
                  onClick={() => {
                    window.location.href = `/comparison?lat=${clickedPoint.lat}&lon=${clickedPoint.lon}`;
                  }}
                >
                  Compare with Nearby Argo Floats
                </button>
              </div>
            )}
          </aside>
        )}
      </main>
    </div>
  );
}
