import React, { useRef, useEffect, useState } from "react";
import {
  OCEAN_LABELS,
  CONTINENT_LABELS,
  COUNTRY_LABELS,
  CAMERA_PRESETS,
} from "../../constants/oceanData";
import {
  renderSliceToCanvas,
  createVesselIconCanvas,
} from "../../utils/colormaps";
import { NullschoolParticleEngine } from "../../utils/nullschoolEngine";
import {
  INDIA_EEZ_SECTORS,
  INDIA_EEZ_TREATY_LINES,
  INDIA_EEZ_WAYPOINTS,
  VOLCANIC_HOTSPOTS,
  OCEANIC_FAULT_LINES,
  OCEANIC_SEISMIC_EVENTS,
  TECTONIC_PLATE_LABELS,
  TECTONIC_PLATE_HIGHLIGHTS,
} from "../../constants/marineGeoData";

const CESIUM_ION_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6IkNHamxQZS1JZGF2TWoxTEMiLCJqdGkiOiJiOTgyYTdiMy05ODk2LTRiOTAtYjRjMi1mZTVkMjY1M2JjOWQiLCJpZCI6NDgwMDc4LCJpc3MiOiJodHRwczovL2FwaS5jZXNpdW0uY29tIiwiYXVkIjoidW5kZWZpbmVkX2RlZmF1bHQiLCJpYXQiOjE3ODg0NTE0NzN9.oRVqs_bx2Vuhbr5YyK1rL0_9mZLuPVJQx-j99kQYoAk";

// Scientific typography & styling for geographic labels
const getOceanLabelStyle = (Cesium) => ({
  font: "600 15px 'Outfit', 'Segoe UI', sans-serif",
  fillColor: Cesium.Color.fromCssColorString("#7dd3fc"),
  outlineColor: Cesium.Color.fromCssColorString("#032b43"),
  outlineWidth: 4,
  style: Cesium.LabelStyle.FILL_AND_OUTLINE,
  verticalOrigin: Cesium.VerticalOrigin.CENTER,
  horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
  scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.1, 2.5e7, 0.45),
  translucencyByDistance: new Cesium.NearFarScalar(1.5e7, 1.0, 3.5e7, 0.0),
  distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 32000000),
});

const getContinentLabelStyle = (Cesium) => ({
  font: "bold 13px 'Outfit', 'Segoe UI', sans-serif",
  fillColor: Cesium.Color.fromCssColorString("#d1fae5"),
  outlineColor: Cesium.Color.fromCssColorString("#064e3b"),
  outlineWidth: 3,
  style: Cesium.LabelStyle.FILL_AND_OUTLINE,
  verticalOrigin: Cesium.VerticalOrigin.CENTER,
  horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
  scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 2.5e7, 0.35),
  translucencyByDistance: new Cesium.NearFarScalar(1.5e7, 1.0, 3.5e7, 0.0),
  distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 30000000),
});

const getCountryLabelStyle = (Cesium) => ({
  font: "500 12px 'Segoe UI', sans-serif",
  fillColor: Cesium.Color.fromCssColorString("#f1f5f9"),
  outlineColor: Cesium.Color.fromCssColorString("#0f172a"),
  outlineWidth: 2,
  style: Cesium.LabelStyle.FILL_AND_OUTLINE,
  verticalOrigin: Cesium.VerticalOrigin.CENTER,
  horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
  scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 2.0e7, 0.3),
  translucencyByDistance: new Cesium.NearFarScalar(1.0e7, 1.0, 2.5e7, 0.0),
  distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 25000000),
});

export default function GlobeViewer({
  onCameraChange,
  onGlobeClick,
  onCursorMove,
  onPlatformSelect,
  depthMeters = 0,
  isUnderwater = false,
  showLabels = true,
  presetTrigger = null,
  sliceData = null,
  sliceVariable = "thetao",
  showModelSlice = true,
  vectorData = null,
  showCurrentVectors = true,
  argoFloats = null,
  showArgoFleet = true,
  gliders = null,
  gliderTrack = null,
  showGliders = true,
  vessels = [],
  showLiveVessels = true,
  showIndiaEEZ = true,
  showVolcanoes = true,
  showSeismic = true,
  clickedPoint = null,
  probeMode = "point",
  selectionRadiusKm = 100,
  particleSpeed = 1.4,
  particleDensity = 6500,
  particleColorMode = "nullschool",
}) {
  const containerRef = useRef(null);
  const viewerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [cesiumReady, setCesiumReady] = useState(false);

  // Primitive Layer References
  const sliceLayerRef = useRef(null);
  const nullschoolEngineRef = useRef(null);
  const argoCollectionRef = useRef(null);
  const gliderCollectionRef = useRef(null);
  const gliderTrackRef = useRef(null);
  const vesselCollectionRef = useRef(null);
  const probeMarkerRef = useRef(null);
  const labelsCollectionRef = useRef(null);
  const eezEntitiesRef = useRef([]);
  const volcanoEntitiesRef = useRef([]);
  const faultLineEntitiesRef = useRef([]);
  const seismicEntitiesRef = useRef([]);

  // Callbacks in refs
  const onCameraChangeRef = useRef(onCameraChange);
  const onGlobeClickRef = useRef(onGlobeClick);
  const onCursorMoveRef = useRef(onCursorMove);
  const onPlatformSelectRef = useRef(onPlatformSelect);

  useEffect(() => {
    onCameraChangeRef.current = onCameraChange;
  }, [onCameraChange]);

  useEffect(() => {
    onGlobeClickRef.current = onGlobeClick;
  }, [onGlobeClick]);

  useEffect(() => {
    onCursorMoveRef.current = onCursorMove;
  }, [onCursorMove]);

  useEffect(() => {
    onPlatformSelectRef.current = onPlatformSelect;
  }, [onPlatformSelect]);

  // 1. Camera Preset Navigation
  useEffect(() => {
    if (!presetTrigger?.preset || !viewerRef.current || viewerRef.current.isDestroyed()) return;
    const Cesium = window.Cesium;
    if (!Cesium) return;

    const { preset } = presetTrigger;
    const viewer = viewerRef.current;

    if (preset.bbox) {
      const [west, south, east, north] = preset.bbox;
      viewer.camera.flyTo({
        destination: Cesium.Rectangle.fromDegrees(west, south, east, north),
        duration: 2.0,
        easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
      });
    } else if (preset.center) {
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(
          preset.center.lon,
          preset.center.lat,
          preset.height || 3500000
        ),
        duration: 2.0,
        easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
      });
    }
  }, [presetTrigger]);

  // 2. 2D Numerical Model Heatmap Layer (GPU Canvas Texture)
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !window.Cesium) return;
    const Cesium = window.Cesium;

    // Remove previous slice layer
    if (sliceLayerRef.current) {
      viewer.imageryLayers.remove(sliceLayerRef.current, true);
      sliceLayerRef.current = null;
    }

    if (!showModelSlice || !sliceData || !sliceData.values || !sliceData.grid_shape) return;

    try {
      const canvas = renderSliceToCanvas(sliceData, sliceVariable, null, null, 215, depthMeters);
      if (!canvas) return;

      const rect = canvas._rectangle || {
        west: -180.0,
        south: -90.0,
        east: 180.0,
        north: 90.0,
      };

      const provider = new Cesium.SingleTileImageryProvider({
        url: canvas.toDataURL("image/png"),
        rectangle: Cesium.Rectangle.fromDegrees(rect.west, rect.south, rect.east, rect.north),
      });

      const layer = viewer.imageryLayers.addImageryProvider(provider);
      layer.alpha = 0.85;
      sliceLayerRef.current = layer;
    } catch (e) {
      console.warn("Failed to render model slice texture:", e);
    }
  }, [sliceData, sliceVariable, showModelSlice, cesiumReady, depthMeters]);

  // 3a. Earth.nullschool-Style Ocean Current Particle Streamline Engine
  useEffect(() => {
    const viewer = viewerRef.current;
    const container = containerRef.current;
    if (!viewer || !container || viewer.isDestroyed() || !window.Cesium || !cesiumReady) return;

    try {
      const engine = new NullschoolParticleEngine(viewer, container, {
        maxParticles: particleDensity || 6500,
        speedScale: particleSpeed || 1.4,
        colorMode: particleColorMode || "nullschool",
        lineWidth: 1.6,
        fadeFactor: 0.94,
      });
      nullschoolEngineRef.current = engine;

      if (showCurrentVectors && vectorData && vectorData.length) {
        engine.setVectorData(vectorData);
        engine.start();
      }

      return () => {
        engine.destroy();
        nullschoolEngineRef.current = null;
      };
    } catch (e) {
      console.warn("Nullschool particle streamline engine error:", e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cesiumReady]);

  // Update nullschool engine on data or parameter updates
  useEffect(() => {
    const engine = nullschoolEngineRef.current;
    if (!engine) return;

    engine.setOptions({
      maxParticles: particleDensity || 6500,
      speedScale: particleSpeed || 1.4,
      colorMode: particleColorMode || "nullschool",
    });

    if (showCurrentVectors && vectorData && vectorData.length) {
      engine.setVectorData(vectorData);
      engine.start();
    } else {
      engine.stop();
    }
  }, [vectorData, showCurrentVectors, particleSpeed, particleDensity, particleColorMode]);

  // 4. Argo Floats Collection (Emerald Pulsing Points)
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !window.Cesium) return;
    const Cesium = window.Cesium;

    if (argoCollectionRef.current) {
      viewer.scene.primitives.remove(argoCollectionRef.current);
      argoCollectionRef.current = null;
    }

    if (!showArgoFleet || !argoFloats || !argoFloats.length) return;

    try {
      const collection = viewer.scene.primitives.add(new Cesium.PointPrimitiveCollection());

      argoFloats.forEach((item) => {
        const lat = item.lat ?? item.latest_position?.lat;
        const lon = item.lon ?? item.latest_position?.lon;
        if (lat == null || lon == null) return;

        const point = collection.add({
          position: Cesium.Cartesian3.fromDegrees(Number(lon), Number(lat), 3000),
          pixelSize: 7,
          color: Cesium.Color.fromCssColorString("#10b981"),
          outlineColor: Cesium.Color.fromCssColorString("#064e3b"),
          outlineWidth: 1.5,
          scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.3, 2.5e7, 0.45),
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 35000000),
        });

        point.id = {
          type: "argo",
          platform_id: item.wmo_id || item.platform_id,
          name: `Argo Float ${item.wmo_id || item.platform_id}`,
          cycle_number: item.cycle_number || item.total_profiles,
          lat: Number(lat),
          lon: Number(lon),
          timestamp: item.timestamp || item.latest_position?.timestamp,
          data: {
            ...item,
            wmo_id: item.wmo_id || item.platform_id,
            latest_position: item.latest_position || {
              lat: Number(lat),
              lon: Number(lon),
              timestamp: item.timestamp,
            },
          },
        };
      });

      argoCollectionRef.current = collection;
    } catch (e) {
      console.warn("Failed to render Argo fleet points:", e);
    }
  }, [argoFloats, showArgoFleet, cesiumReady]);

  // 5. Autonomous Gliders & Trajectory Path (Amber Points & Glow Line)
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !window.Cesium) return;
    const Cesium = window.Cesium;

    if (gliderCollectionRef.current) {
      viewer.scene.primitives.remove(gliderCollectionRef.current);
      gliderCollectionRef.current = null;
    }
    if (gliderTrackRef.current) {
      viewer.entities.remove(gliderTrackRef.current);
      gliderTrackRef.current = null;
    }

    if (!showGliders || !gliders || !gliders.length) return;

    try {
      const collection = viewer.scene.primitives.add(new Cesium.PointPrimitiveCollection());

      gliders.forEach((pos) => {
        const centerLat =
          pos.center_lat ??
          (pos.bbox ? (pos.bbox.min_lat + pos.bbox.max_lat) / 2 : pos.lat);
        const centerLon =
          pos.center_lon ??
          (pos.bbox ? (pos.bbox.min_lon + pos.bbox.max_lon) / 2 : pos.lon);
        if (centerLat == null || centerLon == null) return;

        const point = collection.add({
          position: Cesium.Cartesian3.fromDegrees(Number(centerLon), Number(centerLat), 4000),
          pixelSize: 9,
          color: Cesium.Color.fromCssColorString("#f59e0b"),
          outlineColor: Cesium.Color.fromCssColorString("#78350f"),
          outlineWidth: 1.5,
          scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.4, 2.5e7, 0.5),
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 35000000),
        });

        point.id = {
          type: "glider",
          platform_id: pos.glider_id || pos.platform_id || pos.wmo,
          name: `Glider ${pos.glider_id || pos.platform_id || pos.wmo}`,
          mission: pos.mission_name || pos.mission,
          deployment_date: pos.date_range?.start || pos.deployment_date,
          lat: Number(centerLat),
          lon: Number(centerLon),
          data: {
            ...pos,
            glider_id: pos.glider_id || pos.platform_id || pos.wmo,
            wmo: pos.wmo || pos.glider_id,
          },
        };
      });

      gliderCollectionRef.current = collection;

      if (gliderTrack && gliderTrack.length > 1) {
        const positions = [];
        gliderTrack.forEach((pt) => {
          if (pt.lon != null && pt.lat != null) {
            const depthAltitude = Math.max(1000, 10000 - (pt.depth_m || 0) * 10);
            positions.push(Cesium.Cartesian3.fromDegrees(pt.lon, pt.lat, depthAltitude));
          }
        });

        if (positions.length > 1) {
          gliderTrackRef.current = viewer.entities.add({
            polyline: {
              positions: positions,
              width: 3,
              material: new Cesium.PolylineGlowMaterialProperty({
                glowPower: 0.25,
                color: Cesium.Color.fromCssColorString("#fbbf24"),
              }),
            },
          });
        }
      }
    } catch (e) {
      console.warn("Failed to render gliders layer:", e);
    }
  }, [gliders, gliderTrack, showGliders, cesiumReady]);

  // 5b. Live Maritime AIS Vessels Layer (Boats & Ships with Heading Orientation)
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !window.Cesium) return;
    const Cesium = window.Cesium;

    if (vesselCollectionRef.current) {
      viewer.scene.primitives.remove(vesselCollectionRef.current);
      vesselCollectionRef.current = null;
    }

    if (!showLiveVessels || !vessels || !vessels.length) return;

    try {
      const collection = viewer.scene.primitives.add(new Cesium.BillboardCollection());
      const canvasCache = {};

      vessels.forEach((vessel) => {
        if (vessel.lat == null || vessel.lon == null) return;
        const vType = vessel.type || "Cargo";
        if (!canvasCache[vType]) {
          canvasCache[vType] = createVesselIconCanvas(vType);
        }

        const headingDeg = vessel.heading ?? vessel.cog ?? 0;
        const rotationRad = Cesium.Math.toRadians(360 - headingDeg);

        const bb = collection.add({
          position: Cesium.Cartesian3.fromDegrees(Number(vessel.lon), Number(vessel.lat), 1200),
          image: canvasCache[vType],
          rotation: rotationRad,
          scale: 0.9,
          color: Cesium.Color.WHITE.withAlpha(0.96),
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 25000000),
          scaleByDistance: new Cesium.NearFarScalar(5e5, 1.2, 2e7, 0.5),
        });

        bb.id = {
          type: "vessel",
          platform_id: vessel.mmsi,
          name: vessel.name,
          data: vessel,
          lat: Number(vessel.lat),
          lon: Number(vessel.lon),
        };
      });

      vesselCollectionRef.current = collection;
    } catch (e) {
      console.warn("Failed to render maritime vessels layer:", e);
    }
  }, [vessels, showLiveVessels, cesiumReady]);

  // 6. Spatial Probe Marker (Point, Cylinder, Cuboid)
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !window.Cesium) return;
    const Cesium = window.Cesium;

    if (probeMarkerRef.current) {
      viewer.entities.remove(probeMarkerRef.current);
      probeMarkerRef.current = null;
    }

    if (!clickedPoint || clickedPoint.lat == null || clickedPoint.lon == null) return;

    try {
      const lonNum = Number(clickedPoint.lon);
      const latNum = Number(clickedPoint.lat);
      const radiusMeters = (selectionRadiusKm || 100) * 1000;
      const heightMeters = 3000;

      if (probeMode === "cylinder") {
        probeMarkerRef.current = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(lonNum, latNum, 1000),
          cylinder: {
            length: heightMeters,
            topRadius: radiusMeters,
            bottomRadius: radiusMeters,
            material: Cesium.Color.fromCssColorString("#0d9488").withAlpha(0.35),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString("#14b8a6"),
            outlineWidth: 2,
          },
          label: {
            text: `R=${selectionRadiusKm}km Core Probe`,
            font: "bold 12px monospace",
            fillColor: Cesium.Color.fromCssColorString("#0d9488"),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            showBackground: true,
            backgroundColor: Cesium.Color.WHITE.withAlpha(0.85),
            backgroundPadding: new Cesium.Cartesian2(6, 4),
            pixelOffset: new Cesium.Cartesian2(0, -30),
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 10000000),
          },
        });
      } else if (probeMode === "cuboid") {
        const deltaDeg = (selectionRadiusKm || 100) / 111;
        probeMarkerRef.current = viewer.entities.add({
          rectangle: {
            coordinates: Cesium.Rectangle.fromDegrees(
              lonNum - deltaDeg,
              latNum - deltaDeg,
              lonNum + deltaDeg,
              latNum + deltaDeg
            ),
            material: Cesium.Color.fromCssColorString("#3b82f6").withAlpha(0.3),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString("#60a5fa"),
            outlineWidth: 2,
            height: 0,
            extrudedHeight: heightMeters,
          },
          position: Cesium.Cartesian3.fromDegrees(lonNum, latNum, 2000),
          label: {
            text: `Volumetric Box [${selectionRadiusKm * 2}x${selectionRadiusKm * 2}km]`,
            font: "bold 12px monospace",
            fillColor: Cesium.Color.fromCssColorString("#1d4ed8"),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            showBackground: true,
            backgroundColor: Cesium.Color.WHITE.withAlpha(0.85),
            backgroundPadding: new Cesium.Cartesian2(6, 4),
            pixelOffset: new Cesium.Cartesian2(0, -26),
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 10000000),
          },
        });
      } else {
        // Point Probe Marker
        probeMarkerRef.current = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(lonNum, latNum, 500),
          point: {
            pixelSize: 13,
            color: Cesium.Color.fromCssColorString("#0d9488"),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2.5,
          },
          label: {
            text: `Selected Point\n${latNum >= 0 ? latNum.toFixed(2) + "°N" : Math.abs(latNum).toFixed(2) + "°S"}, ${
              lonNum >= 0 ? lonNum.toFixed(2) + "°E" : Math.abs(lonNum).toFixed(2) + "°W"
            }`,
            font: "600 11px monospace",
            fillColor: Cesium.Color.fromCssColorString("#0f172a"),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            showBackground: true,
            backgroundColor: Cesium.Color.WHITE.withAlpha(0.88),
            backgroundPadding: new Cesium.Cartesian2(6, 4),
            pixelOffset: new Cesium.Cartesian2(0, -22),
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 10000000),
          },
        });
      }
    } catch (e) {
      console.warn("Failed to render probe marker:", e);
    }
  }, [clickedPoint, probeMode, selectionRadiusKm, cesiumReady]);

  // Set Cesium canvas cursor style based on probeMode
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;
    const canvas = viewer.scene.canvas;
    if (canvas) {
      canvas.style.cursor = probeMode === "point" ? "default" : "crosshair";
    }
  }, [probeMode]);

  // 6b. Geographic Labels Collection (Reactive to showLabels toggle, depth-tested against globe)
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !window.Cesium || !cesiumReady) return;
    const Cesium = window.Cesium;

    if (labelsCollectionRef.current) {
      viewer.scene.primitives.remove(labelsCollectionRef.current);
      labelsCollectionRef.current = null;
    }

    if (!showLabels) return;

    try {
      const collection = viewer.scene.primitives.add(new Cesium.LabelCollection());

      const oceanStyle = getOceanLabelStyle(Cesium);
      OCEAN_LABELS.forEach((ocean) => {
        collection.add({
          position: Cesium.Cartesian3.fromDegrees(ocean.lon, ocean.lat, 5000),
          text: ocean.name,
          ...oceanStyle,
        });
      });

      const continentStyle = getContinentLabelStyle(Cesium);
      CONTINENT_LABELS.forEach((continent) => {
        collection.add({
          position: Cesium.Cartesian3.fromDegrees(continent.lon, continent.lat, 5000),
          text: continent.name,
          ...continentStyle,
        });
      });

      const countryStyle = getCountryLabelStyle(Cesium);
      COUNTRY_LABELS.forEach((country) => {
        collection.add({
          position: Cesium.Cartesian3.fromDegrees(country.lon, country.lat, 5000),
          text: country.name,
          ...countryStyle,
        });
      });

      labelsCollectionRef.current = collection;
    } catch (e) {
      console.warn("Failed to render geographic labels:", e);
    }
  }, [showLabels, cesiumReady]);

  // 6c. India's Exclusive Economic Zone (EEZ) — High-Precision 200 NM Outer Boundaries & UNCLOS Shading
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !window.Cesium || !cesiumReady) return;
    const Cesium = window.Cesium;

    // Clean up previous EEZ entities
    eezEntitiesRef.current.forEach((e) => {
      try {
        if (!viewer.isDestroyed()) viewer.entities.remove(e);
      } catch (err) {}
    });
    eezEntitiesRef.current = [];

    if (!showIndiaEEZ) return;

    try {
      // 1. Render EEZ Sectors (Soft Translucent Ocean Fill + Glowing 200 NM Outer Boundary)
      INDIA_EEZ_SECTORS.forEach((sector) => {
        const sectorPayload = {
          type: "eez",
          platform_id: sector.id,
          name: sector.name,
          data: sector,
          lat: sector.center.lat,
          lon: sector.center.lon,
        };

        // 1a. Draped Ocean Water Shading (Ultra-subtle, non-occluding maritime tint)
        if (sector.polygonCoords && sector.polygonCoords.length > 2) {
          const polyFlatCoords = sector.polygonCoords.flat();
          const poly = viewer.entities.add({
            polygon: {
              hierarchy: Cesium.Cartesian3.fromDegreesArray(polyFlatCoords),
              material: Cesium.Color.fromCssColorString(sector.color).withAlpha(0.08),
              outline: false,
            },
          });
          poly._customData = sectorPayload;
          eezEntitiesRef.current.push(poly);
        }

        // 1b. Glowing 200 NM Outer Maritime Limit (Strictly offshore — NEVER cuts into mainland beaches)
        if (sector.outerBoundary && sector.outerBoundary.length > 1) {
          const outerFlatCoords = sector.outerBoundary.flat();
          const border = viewer.entities.add({
            polyline: {
              positions: Cesium.Cartesian3.fromDegreesArray(outerFlatCoords),
              width: 3.2,
              material: new Cesium.PolylineGlowMaterialProperty({
                glowPower: 0.35,
                taperPower: 0.9,
                color: Cesium.Color.fromCssColorString(sector.glowColor || "#00f0ff"),
              }),
            },
          });
          border._customData = sectorPayload;
          eezEntitiesRef.current.push(border);
        }

        // 1c. Open-Water Centroid Badge & Status Pin
        const label = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(sector.labelPos.lon, sector.labelPos.lat, 6000),
          label: {
            text: `🇮🇳 ${sector.shortName}\n${sector.area_str} • 200 NM Outer Limit`,
            font: "bold 12px 'Outfit', 'Segoe UI', -apple-system, sans-serif",
            fillColor: Cesium.Color.fromCssColorString("#f0fdf4"),
            outlineColor: Cesium.Color.fromCssColorString("#023e8a"),
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            showBackground: true,
            backgroundColor: Cesium.Color.fromCssColorString("#022c44").withAlpha(0.88),
            backgroundPadding: new Cesium.Cartesian2(12, 6),
            pixelOffset: new Cesium.Cartesian2(0, -30),
            scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 2.5e7, 0.4),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 28000000),
          },
          point: {
            pixelSize: 8,
            color: Cesium.Color.fromCssColorString("#00f0ff"),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2,
          },
        });
        label._customData = sectorPayload;
        eezEntitiesRef.current.push(label);
      });

      // 2. Render Bilateral Treaty Lines (e.g. Indo-Sri Lanka Historic Waters Line)
      if (INDIA_EEZ_TREATY_LINES && INDIA_EEZ_TREATY_LINES.length) {
        INDIA_EEZ_TREATY_LINES.forEach((treaty) => {
          const flatCoords = treaty.coordinates.flat();
          const treatyPayload = {
            type: "eez",
            platform_id: treaty.id,
            name: treaty.name,
            data: treaty,
            lat: treaty.coordinates[Math.floor(treaty.coordinates.length / 2)][1],
            lon: treaty.coordinates[Math.floor(treaty.coordinates.length / 2)][0],
          };

          const treatyLine = viewer.entities.add({
            polyline: {
              positions: Cesium.Cartesian3.fromDegreesArray(flatCoords),
              width: treaty.width || 2.5,
              material: new Cesium.PolylineGlowMaterialProperty({
                glowPower: treaty.glowPower || 0.35,
                color: Cesium.Color.fromCssColorString(treaty.color || "#fbbf24"),
              }),
            },
          });
          treatyLine._customData = treatyPayload;
          eezEntitiesRef.current.push(treatyLine);

          // Treaty Midpoint Label
          const midPt = treaty.coordinates[Math.floor(treaty.coordinates.length / 2)];
          const treatyLabel = viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(midPt[0], midPt[1], 4000),
            label: {
              text: `⚓ ${treaty.shortName}`,
              font: "bold 10px monospace",
              fillColor: Cesium.Color.fromCssColorString("#fef08a"),
              outlineColor: Cesium.Color.fromCssColorString("#78350f"),
              outlineWidth: 2,
              style: Cesium.LabelStyle.FILL_AND_OUTLINE,
              showBackground: true,
              backgroundColor: Cesium.Color.fromCssColorString("#451a03").withAlpha(0.82),
              backgroundPadding: new Cesium.Cartesian2(6, 3),
              scaleByDistance: new Cesium.NearFarScalar(1.0e6, 1.0, 1.2e7, 0.4),
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 15000000),
            },
          });
          treatyLabel._customData = treatyPayload;
          eezEntitiesRef.current.push(treatyLabel);
        });
      }

      // 3. Render International Maritime Boundary Waypoints & Beacons
      if (INDIA_EEZ_WAYPOINTS && INDIA_EEZ_WAYPOINTS.length) {
        INDIA_EEZ_WAYPOINTS.forEach((wp) => {
          const wpPayload = {
            type: "eez",
            platform_id: wp.id,
            name: `${wp.name} (${wp.type})`,
            data: {
              name: wp.name,
              maritime_limit: wp.subtitle,
              area_str: wp.type,
              border_states: "International Maritime Treaty Sector",
              monitoring_authority: "UNCLOS & Ministry of External Affairs (MEA)",
              key_resources: "International Navigation Chokepoint & Sovereign Delimitation Accord",
            },
            lat: wp.lat,
            lon: wp.lon,
          };

          const beacon = viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(wp.lon, wp.lat, 3500),
            point: {
              pixelSize: 6,
              color: Cesium.Color.fromCssColorString("#38bdf8"),
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 1.5,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              scaleByDistance: new Cesium.NearFarScalar(1.0e6, 1.2, 1.5e7, 0.4),
            },
            label: {
              text: `⚓ ${wp.name}`,
              font: "600 10px -apple-system, BlinkMacSystemFont, sans-serif",
              fillColor: Cesium.Color.fromCssColorString("#e0f2fe"),
              outlineColor: Cesium.Color.fromCssColorString("#0c4a6e"),
              outlineWidth: 2,
              style: Cesium.LabelStyle.FILL_AND_OUTLINE,
              showBackground: true,
              backgroundColor: Cesium.Color.fromCssColorString("#082f49").withAlpha(0.85),
              backgroundPadding: new Cesium.Cartesian2(5, 2.5),
              pixelOffset: new Cesium.Cartesian2(0, -18),
              eyeOffset: new Cesium.Cartesian3(0, 0, -1000),
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              scaleByDistance: new Cesium.NearFarScalar(1.0e6, 1.0, 1.2e7, 0.35),
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 12000000),
            },
          });
          beacon._customData = wpPayload;
          eezEntitiesRef.current.push(beacon);
        });
      }
    } catch (e) {
      console.warn("Failed to render India EEZ layer:", e);
    }

    return () => {
      eezEntitiesRef.current.forEach((e) => {
        try {
          if (viewer && !viewer.isDestroyed()) viewer.entities.remove(e);
        } catch (err) {}
      });
      eezEntitiesRef.current = [];
    };
  }, [showIndiaEEZ, cesiumReady]);

  // 6d. Volcanic Hotspots & Submarine Calderas with Dynamic Animated Pulsating Spots
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !window.Cesium || !cesiumReady) return;
    const Cesium = window.Cesium;

    // Clean up previous volcano entities
    volcanoEntitiesRef.current.forEach((e) => {
      try {
        if (!viewer.isDestroyed()) viewer.entities.remove(e);
      } catch (err) {}
    });
    volcanoEntitiesRef.current = [];

    if (!showVolcanoes) return;

    try {
      const startTime = Date.now();

      VOLCANIC_HOTSPOTS.forEach((volcano) => {
        const phaseOffset = (Math.abs(volcano.lat * 5.7) + Math.abs(volcano.lon * 3.3)) % 1.0;
        const speed = volcano.pulseRate || 1.2;
        const maxR = volcano.maxRadiusMeters || 350000; // Expanded to 350km for regional ocean floor propagation

        const volcanoPayload = {
          type: "volcano",
          platform_id: volcano.id,
          name: volcano.name,
          data: volcano,
          lat: volcano.lat,
          lon: volcano.lon,
        };

        // 1. Primary Animated Screen-Space Pulsing Halo Point (Visible from orbit/basin scale AND close up!)
        const halo1 = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(volcano.lon, volcano.lat, 4000),
          point: {
            pixelSize: new Cesium.CallbackProperty(() => {
              const elapsed = (Date.now() - startTime) / 1000;
              const progress = (elapsed * speed * 0.5 + phaseOffset) % 1.0;
              return 14 + progress * 50; // Dynamic 14px -> 64px screen-space aura
            }, false),
            color: new Cesium.CallbackProperty(() => {
              const elapsed = (Date.now() - startTime) / 1000;
              const progress = (elapsed * speed * 0.5 + phaseOffset) % 1.0;
              const alpha = Math.max(0, 0.82 * (1.0 - progress));
              return Cesium.Color.fromCssColorString(volcano.glowColor || volcano.color).withAlpha(alpha);
            }, false),
            outlineColor: new Cesium.CallbackProperty(() => {
              const elapsed = (Date.now() - startTime) / 1000;
              const progress = (elapsed * speed * 0.5 + phaseOffset) % 1.0;
              const alpha = Math.max(0, 0.9 * (1.0 - progress));
              return Cesium.Color.WHITE.withAlpha(alpha);
            }, false),
            outlineWidth: 2,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
        });
        halo1._customData = volcanoPayload;
        volcanoEntitiesRef.current.push(halo1);

        // 2. Secondary Screen-Space Echo Halo (Phase shifted by 0.5 for continuous fluid pulses)
        const halo2 = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(volcano.lon, volcano.lat, 4000),
          point: {
            pixelSize: new Cesium.CallbackProperty(() => {
              const elapsed = (Date.now() - startTime) / 1000;
              const progress = (elapsed * speed * 0.5 + phaseOffset + 0.5) % 1.0;
              return 14 + progress * 50;
            }, false),
            color: new Cesium.CallbackProperty(() => {
              const elapsed = (Date.now() - startTime) / 1000;
              const progress = (elapsed * speed * 0.5 + phaseOffset + 0.5) % 1.0;
              const alpha = Math.max(0, 0.7 * (1.0 - progress));
              return Cesium.Color.fromCssColorString(volcano.color).withAlpha(alpha);
            }, false),
            outlineColor: new Cesium.CallbackProperty(() => {
              const elapsed = (Date.now() - startTime) / 1000;
              const progress = (elapsed * speed * 0.5 + phaseOffset + 0.5) % 1.0;
              const alpha = Math.max(0, 0.75 * (1.0 - progress));
              return Cesium.Color.fromCssColorString("#fef08a").withAlpha(alpha);
            }, false),
            outlineWidth: 1.5,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
        });
        halo2._customData = volcanoPayload;
        volcanoEntitiesRef.current.push(halo2);

        // 3. Geographic Shockwave Ellipse on Ocean Surface (Visible when zoomed into regional basin)
        const ring1 = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(volcano.lon, volcano.lat, 1500),
          ellipse: {
            semiMajorAxis: new Cesium.CallbackProperty(() => {
              const elapsed = (Date.now() - startTime) / 1000;
              const progress = (elapsed * speed * 0.35 + phaseOffset) % 1.0;
              return 15000 + progress * (maxR - 15000);
            }, false),
            semiMinorAxis: new Cesium.CallbackProperty(() => {
              const elapsed = (Date.now() - startTime) / 1000;
              const progress = (elapsed * speed * 0.35 + phaseOffset) % 1.0;
              return 15000 + progress * (maxR - 15000);
            }, false),
            material: new Cesium.ColorMaterialProperty(
              new Cesium.CallbackProperty(() => {
                const elapsed = (Date.now() - startTime) / 1000;
                const progress = (elapsed * speed * 0.35 + phaseOffset) % 1.0;
                const alpha = Math.max(0, 0.65 * (1.0 - progress));
                return Cesium.Color.fromCssColorString(volcano.color).withAlpha(alpha);
              }, false)
            ),
            height: 1500,
          },
        });
        ring1._customData = volcanoPayload;
        volcanoEntitiesRef.current.push(ring1);

        // 4. Central Glowing Volcanic Core & High-Impact Label (Never clips through water)
        const core = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(volcano.lon, volcano.lat, 4000),
          point: {
            pixelSize: 15,
            color: Cesium.Color.fromCssColorString(volcano.color),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 3,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.25, 2.5e7, 0.75),
          },
          label: {
            text: `🌋 ${volcano.name}\n${volcano.type.includes("Hydrothermal") ? "⚡ Hydrothermal Vent" : "🔥 Active Hotspot"}`,
            font: "bold 11px 'Outfit', 'Segoe UI', sans-serif",
            fillColor: Cesium.Color.fromCssColorString("#fef08a"),
            outlineColor: Cesium.Color.fromCssColorString("#7f1d1d"),
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            showBackground: true,
            backgroundColor: Cesium.Color.fromCssColorString("#450a0a").withAlpha(0.88),
            backgroundPadding: new Cesium.Cartesian2(8, 4),
            pixelOffset: new Cesium.Cartesian2(0, -32),
            eyeOffset: new Cesium.Cartesian3(0, 0, -2000),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 2.0e7, 0.55),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 26000000),
          },
        });
        core._customData = volcanoPayload;
        volcanoEntitiesRef.current.push(core);

        // 5. Vertical Geothermal Plume Polyline Column
        const plume = viewer.entities.add({
          polyline: {
            positions: [
              Cesium.Cartesian3.fromDegrees(volcano.lon, volcano.lat, -Math.abs(volcano.seafloor_depth_m || 2000)),
              Cesium.Cartesian3.fromDegrees(volcano.lon, volcano.lat, Math.max(2500, (volcano.elevation_m || 500) + 1500)),
            ],
            width: 3.5,
            material: new Cesium.PolylineGlowMaterialProperty({
              glowPower: 0.35,
              taperPower: 0.6,
              color: Cesium.Color.fromCssColorString(volcano.color),
            }),
          },
        });
        plume._customData = volcanoPayload;
        volcanoEntitiesRef.current.push(plume);
      });
    } catch (e) {
      console.warn("Failed to render volcanic hotspots:", e);
    }

    return () => {
      volcanoEntitiesRef.current.forEach((e) => {
        try {
          if (viewer && !viewer.isDestroyed()) viewer.entities.remove(e);
        } catch (err) {}
      });
      volcanoEntitiesRef.current = [];
    };
  }, [showVolcanoes, cesiumReady]);

  // 6e. Tectonic Fault Lines & Oceanic Seismic Activity Under the Ocean
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !window.Cesium || !cesiumReady) return;
    const Cesium = window.Cesium;

    // Clean up previous lines & earthquakes
    faultLineEntitiesRef.current.forEach((e) => {
      try {
        if (!viewer.isDestroyed()) viewer.entities.remove(e);
      } catch (err) {}
    });
    faultLineEntitiesRef.current = [];

    seismicEntitiesRef.current.forEach((e) => {
      try {
        if (!viewer.isDestroyed()) viewer.entities.remove(e);
      } catch (err) {}
    });
    seismicEntitiesRef.current = [];

    if (!showSeismic) return;

    try {
      // 1. Render Tectonic Plate Highlights (Soft glowing amber highlight for Indian & Arabian plates)
      if (TECTONIC_PLATE_HIGHLIGHTS && TECTONIC_PLATE_HIGHLIGHTS.length) {
        TECTONIC_PLATE_HIGHLIGHTS.forEach((hl) => {
          const flatCoords = hl.coordinates.flat();
          // Translucent regional polygon fill
          const poly = viewer.entities.add({
            polygon: {
              hierarchy: Cesium.Cartesian3.fromDegreesArray(flatCoords),
              material: Cesium.Color.fromCssColorString(hl.fillColor).withAlpha(hl.fillAlpha || 0.12),
              classificationType: Cesium.ClassificationType.BOTH,
            },
          });
          faultLineEntitiesRef.current.push(poly);

          // Glowing plate boundary accent line
          const outline = viewer.entities.add({
            polyline: {
              positions: Cesium.Cartesian3.fromDegreesArray(flatCoords),
              width: 4.5,
              material: new Cesium.PolylineGlowMaterialProperty({
                glowPower: 0.42,
                color: Cesium.Color.fromCssColorString(hl.color),
              }),
            },
          });
          faultLineEntitiesRef.current.push(outline);
        });
      }

      // 2. Render Global Tectonic Plate Boundaries (Continuous planetary circuits)
      OCEANIC_FAULT_LINES.forEach((ridge) => {
        const flatCoords = ridge.coordinates.flat();
        const ridgePayload = {
          type: "fault_line",
          platform_id: ridge.id,
          name: ridge.name,
          data: ridge,
          lat: ridge.coordinates[Math.floor(ridge.coordinates.length / 2)][1],
          lon: ridge.coordinates[Math.floor(ridge.coordinates.length / 2)][0],
        };

        const line = viewer.entities.add({
          polyline: {
            positions: Cesium.Cartesian3.fromDegreesArray(flatCoords),
            width: ridge.width || 3.8,
            material: new Cesium.PolylineGlowMaterialProperty({
              glowPower: ridge.glowPower || 0.38,
              color: Cesium.Color.fromCssColorString(ridge.color || "#0ea5e9"),
            }),
          },
        });
        line._customData = ridgePayload;
        faultLineEntitiesRef.current.push(line);

        // Submarine ridge / trench segment label visible on closer zoom
        const midIdx = Math.floor(ridge.coordinates.length / 2);
        const midCoord = ridge.coordinates[midIdx];
        const ridgeLabel = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(midCoord[0], midCoord[1], 4000),
          label: {
            text: `⚡ ${ridge.shortName}`,
            font: "bold 10px 'Segoe UI', monospace",
            fillColor: Cesium.Color.fromCssColorString("#e0f2fe"),
            outlineColor: Cesium.Color.fromCssColorString("#032b43"),
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            showBackground: true,
            backgroundColor: Cesium.Color.fromCssColorString("#020617").withAlpha(0.75),
            backgroundPadding: new Cesium.Cartesian2(6, 2.5),
            eyeOffset: new Cesium.Cartesian3(0, 0, -1000),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.8e7, 0.4),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 9500000),
          },
        });
        ridgeLabel._customData = ridgePayload;
        faultLineEntitiesRef.current.push(ridgeLabel);
      });

      // 3. Render Major Tectonic Plate Name Labels (Matching infographic world view)
      if (TECTONIC_PLATE_LABELS && TECTONIC_PLATE_LABELS.length) {
        TECTONIC_PLATE_LABELS.forEach((plate) => {
          const isHighlight = plate.highlight;
          const pLabel = viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(plate.lon, plate.lat, 8000),
            label: {
              text: plate.name,
              font: isHighlight
                ? "bold 14px 'Outfit', 'Segoe UI', sans-serif"
                : "italic 600 12px 'Outfit', 'Segoe UI', sans-serif",
              fillColor: isHighlight
                ? Cesium.Color.fromCssColorString("#fed7aa")
                : Cesium.Color.fromCssColorString("#bae6fd"),
              outlineColor: isHighlight
                ? Cesium.Color.fromCssColorString("#7c2d12")
                : Cesium.Color.fromCssColorString("#082f49"),
              outlineWidth: 3.5,
              style: Cesium.LabelStyle.FILL_AND_OUTLINE,
              showBackground: true,
              backgroundColor: isHighlight
                ? Cesium.Color.fromCssColorString("#451a03").withAlpha(0.68)
                : Cesium.Color.fromCssColorString("#020617").withAlpha(0.55),
              backgroundPadding: new Cesium.Cartesian2(8, 4),
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              eyeOffset: new Cesium.Cartesian3(0, 0, -2500),
              scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.2, 3.0e7, 0.75),
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 42000000),
            },
          });
          pLabel._customData = {
            type: "plate",
            name: plate.name,
            platform_id: plate.id,
            lat: plate.lat,
            lon: plate.lon,
          };
          faultLineEntitiesRef.current.push(pLabel);
        });
      }

      // 2. Render Oceanic Seismic Events (Earthquake Epicenters & Submarine Shockwaves)
      const seismicStartTime = Date.now();

      OCEANIC_SEISMIC_EVENTS.forEach((eq) => {
        const magColor =
          eq.magnitude >= 7.0
            ? "#ef4444"
            : eq.magnitude >= 6.0
            ? "#f97316"
            : eq.magnitude >= 5.0
            ? "#eab308"
            : "#84cc16";
        const magSize = Math.max(9, Math.round(eq.magnitude * 2.2));

        const eqPayload = {
          type: "seismic",
          platform_id: eq.id,
          name: eq.name,
          data: eq,
          lat: eq.lat,
          lon: eq.lon,
        };

        // Epicenter Point Marker (Never clips through water)
        const epicenter = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(eq.lon, eq.lat, 3500),
          point: {
            pixelSize: magSize,
            color: Cesium.Color.fromCssColorString(magColor),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2.5,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.3, 2.5e7, 0.7),
          },
          label: {
            text: `M ${eq.magnitude.toFixed(1)} • ${eq.depth_km}km`,
            font: "bold 10px monospace",
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            showBackground: true,
            backgroundColor: Cesium.Color.fromCssColorString(magColor).withAlpha(0.88),
            backgroundPadding: new Cesium.Cartesian2(5, 2.5),
            pixelOffset: new Cesium.Cartesian2(0, -22),
            eyeOffset: new Cesium.Cartesian3(0, 0, -1500),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 2.0e7, 0.45),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 25000000),
          },
        });
        epicenter._customData = eqPayload;
        seismicEntitiesRef.current.push(epicenter);

        // Animated Screen-Space Pulsing Ring for major earthquakes (M >= 5.5) - visible from orbit/far away
        if (eq.magnitude >= 5.5) {
          const eqHalo = viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(eq.lon, eq.lat, 3500),
            point: {
              pixelSize: new Cesium.CallbackProperty(() => {
                const t = (Date.now() - seismicStartTime) / 1000;
                const progress = (t * 0.45 + eq.magnitude * 0.25) % 1.0;
                return magSize + progress * 42; // Dynamic pulsing ring in screen space
              }, false),
              color: new Cesium.CallbackProperty(() => {
                const t = (Date.now() - seismicStartTime) / 1000;
                const progress = (t * 0.45 + eq.magnitude * 0.25) % 1.0;
                const alpha = Math.max(0, 0.8 * (1.0 - progress));
                return Cesium.Color.fromCssColorString(magColor).withAlpha(alpha);
              }, false),
              outlineColor: new Cesium.CallbackProperty(() => {
                const t = (Date.now() - seismicStartTime) / 1000;
                const progress = (t * 0.45 + eq.magnitude * 0.25) % 1.0;
                const alpha = Math.max(0, 0.85 * (1.0 - progress));
                return Cesium.Color.WHITE.withAlpha(alpha);
              }, false),
              outlineWidth: 1.5,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
            },
          });
          eqHalo._customData = eqPayload;
          seismicEntitiesRef.current.push(eqHalo);

          // Regional Ground Shockwave Ellipse
          const shockwave = viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(eq.lon, eq.lat, 1000),
            ellipse: {
              semiMajorAxis: new Cesium.CallbackProperty(() => {
                const t = (Date.now() - seismicStartTime) / 1000;
                const progress = (t * 0.35 + eq.magnitude * 0.3) % 1.0;
                return 15000 + progress * (eq.magnitude * 35000);
              }, false),
              semiMinorAxis: new Cesium.CallbackProperty(() => {
                const t = (Date.now() - seismicStartTime) / 1000;
                const progress = (t * 0.35 + eq.magnitude * 0.3) % 1.0;
                return 15000 + progress * (eq.magnitude * 35000);
              }, false),
              material: new Cesium.ColorMaterialProperty(
                new Cesium.CallbackProperty(() => {
                  const t = (Date.now() - seismicStartTime) / 1000;
                  const progress = (t * 0.35 + eq.magnitude * 0.3) % 1.0;
                  const alpha = Math.max(0, 0.65 * (1.0 - progress));
                  return Cesium.Color.fromCssColorString(magColor).withAlpha(alpha);
                }, false)
              ),
              height: 1200,
            },
          });
          shockwave._customData = eqPayload;
          seismicEntitiesRef.current.push(shockwave);
        }

        // Subsurface Focal Depth Line into Ocean Lithosphere
        const depthLine = viewer.entities.add({
          polyline: {
            positions: [
              Cesium.Cartesian3.fromDegrees(eq.lon, eq.lat, 1000),
              Cesium.Cartesian3.fromDegrees(eq.lon, eq.lat, -eq.depth_km * 1000),
            ],
            width: 2,
            material: new Cesium.PolylineDashMaterialProperty({
              color: Cesium.Color.fromCssColorString(magColor).withAlpha(0.85),
              dashLength: 12,
            }),
          },
        });
        depthLine._customData = eqPayload;
        seismicEntitiesRef.current.push(depthLine);
      });
    } catch (e) {
      console.warn("Failed to render seismic layer:", e);
    }

    return () => {
      faultLineEntitiesRef.current.forEach((e) => {
        try {
          if (viewer && !viewer.isDestroyed()) viewer.entities.remove(e);
        } catch (err) {}
      });
      faultLineEntitiesRef.current = [];

      seismicEntitiesRef.current.forEach((e) => {
        try {
          if (viewer && !viewer.isDestroyed()) viewer.entities.remove(e);
        } catch (err) {}
      });
      seismicEntitiesRef.current = [];
    };
  }, [showSeismic, cesiumReady]);

  // 7. Cesium Script Loader & High-Resolution Scientific Globe Initialization
  useEffect(() => {
    let isMounted = true;

    const loadCesiumScript = () => {
      return new Promise((resolve, reject) => {
        if (window.Cesium) {
          resolve(window.Cesium);
          return;
        }

        const existingScript = document.querySelector('script[src*="Cesium.js"]');
        if (existingScript) {
          existingScript.addEventListener("load", () => resolve(window.Cesium));
          existingScript.addEventListener("error", reject);
          return;
        }

        window.CESIUM_BASE_URL =
          window.CESIUM_BASE_URL ||
          "https://cesium.com/downloads/cesiumjs/releases/1.114/Build/Cesium/";

        if (!document.querySelector('link[href*="widgets.css"]')) {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href =
            "https://cesium.com/downloads/cesiumjs/releases/1.114/Build/Cesium/Widgets/widgets.css";
          document.head.appendChild(link);
        }

        const script = document.createElement("script");
        script.src =
          "https://cesium.com/downloads/cesiumjs/releases/1.114/Build/Cesium/Cesium.js";
        script.async = true;
        script.onload = () => resolve(window.Cesium);
        script.onerror = (e) => reject(e);
        document.head.appendChild(script);
      });
    };

    loadCesiumScript()
      .then((Cesium) => {
        if (!isMounted || !containerRef.current) return;
        if (viewerRef.current && !viewerRef.current.isDestroyed()) return;

        Cesium.Ion.defaultAccessToken = CESIUM_ION_TOKEN;

        const viewer = new Cesium.Viewer(containerRef.current, {
          animation: false,
          baseLayerPicker: false,
          fullscreenButton: false,
          geocoder: false,
          homeButton: false,
          infoBox: false,
          navigationHelpButton: false,
          sceneModePicker: false,
          selectionIndicator: false,
          timeline: false,
          requestRenderMode: false,
          orderIndependentTranslucency: false, // Ensure solid opaque rendering of globe
          contextOptions: {
            webgl: {
              alpha: false,
              antialias: true,
              preserveDrawingBuffer: false,
              powerPreference: "high-performance",
            },
          },
        });

        viewerRef.current = viewer;

        // Ultra-sharp rendering for Retina & 4K HiDPI monitors
        viewer.resolutionScale = Math.min(window.devicePixelRatio || 1.0, 2.0);

        // Crisp tile level of detail
        viewer.scene.globe.maximumScreenSpaceError = 1.33;

        // Photorealistic High-Resolution Satellite Aerial Photography (Google Earth / World Imagery style)
        const satelliteBase = new Cesium.UrlTemplateImageryProvider({
          url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          credit: "Source: Esri, Maxar, Earthstar Geographics, USDA FSA, USGS, Aerogrid, IGN, IGP, and the GIS User Community",
          maximumLevel: 19,
        });

        // Place & Coastal Boundary Reference Overlay
        const referenceOverlay = new Cesium.UrlTemplateImageryProvider({
          url: "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          maximumLevel: 19,
        });

        viewer.imageryLayers.removeAll();
        viewer.imageryLayers.addImageryProvider(satelliteBase);
        viewer.imageryLayers.addImageryProvider(referenceOverlay);

        // 3D Worldwide Buildings (like God's Eye View / Google 3D)
        Cesium.createOsmBuildingsAsync()
          .then((buildings) => {
            if (!viewer.isDestroyed()) viewer.scene.primitives.add(buildings);
          })
          .catch(() => console.info("3D OSM buildings layer"));

        // High-resolution World Terrain with bathymetry normals (no water mask specular glare)
        Cesium.createWorldTerrainAsync({
          requestWaterMask: false,
          requestVertexNormals: true,
        })
          .then((tp) => {
            if (!viewer.isDestroyed()) {
              viewer.terrainProvider = tp;
              viewer.scene.globe.showWaterEffect = false;
            }
          })
          .catch(() => console.info("Global terrain provider loaded"));

        // Uniform Unlit Earth Lighting & Atmosphere Styling
        viewer.scene.backgroundColor = Cesium.Color.fromCssColorString("#02070d");
        viewer.scene.globe.baseColor = Cesium.Color.BLACK; // Solid opaque base
        viewer.scene.globe.showGroundAtmosphere = false; // Pure unlit clarity without atmospheric shadows
        viewer.scene.globe.enableLighting = false; // Strictly UNLIT: 100% uniform illumination from all angles everywhere on Earth
        viewer.scene.globe.showWaterEffect = false; // Disable ocean specular reflection / blinding sun glare on water
        viewer.scene.globe.depthTestAgainstTerrain = true; // Cleanly occlude back-side platforms and geometry
        if (viewer.scene.globe.translucency) {
          viewer.scene.globe.translucency.enabled = false; // Strictly solid opaque Earth
        }
        viewer.scene.highDynamicRange = false; // Clean, high-contrast daylight colors
        if (viewer.scene.sun) {
          viewer.scene.sun.show = false; // Completely remove the Sun from the scene
        }
        if (viewer.scene.moon) {
          viewer.scene.moon.show = false; // Remove the Moon from the scene
        }
        viewer.scene.skyAtmosphere.show = true;
        viewer.scene.fog.enabled = false; // Uniform clarity across all oceans and continents

        if (viewer.scene.postProcessStages?.fxaa) {
          viewer.scene.postProcessStages.fxaa.enabled = true;
        }

        // Camera Controller: Unlocked close zoom down to 50m
        const cameraController = viewer.scene.screenSpaceCameraController;
        cameraController.enableInputs = true;
        cameraController.enableZoom = true;
        cameraController.enableRotate = true;
        cameraController.enableTranslate = true;
        cameraController.enableTilt = true;
        cameraController.enableLook = true;
        cameraController.enableCollisionDetection = true;
        cameraController.minimumZoomDistance = 50; // Unlocked close-up zoom (down from 50,000m to 50m)
        cameraController.maximumZoomDistance = 35000000;
        cameraController.inertiaSpin = 0.85;
        cameraController.inertiaTranslate = 0.85;
        cameraController.inertiaZoom = 0.8;

        if (viewer.cesiumWidget?.creditContainer) {
          viewer.cesiumWidget.creditContainer.style.display = "none";
        }

        // Initial camera view: Indian Ocean Basin
        const initialPreset = CAMERA_PRESETS[0];
        if (initialPreset?.bbox) {
          const [west, south, east, north] = initialPreset.bbox;
          viewer.camera.setView({
            destination: Cesium.Rectangle.fromDegrees(west, south, east, north),
          });
        }

        const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

        const handleInteraction = (screenPosition, isClick = false) => {
          if (!viewer || viewer.isDestroyed()) return;

          if (isClick) {
            let picked = viewer.scene.pick(screenPosition);
            if (!picked || (!picked.id?.type && !picked.id?._customData)) {
              const pickedList = viewer.scene.drillPick(screenPosition, 8, 12, 12);
              if (pickedList && pickedList.length > 0) {
                const found = pickedList.find((p) => p?.id && (p.id.type || p.id._customData));
                if (found) picked = found;
              }
            }
            const platformPayload = picked?.id?._customData || (picked?.id?.type ? picked.id : null);
            if (platformPayload) {
              onPlatformSelectRef.current?.(platformPayload);
              return;
            }
          }

          let cartesian = null;
          if (viewer.scene.pickPositionSupported) {
            cartesian = viewer.scene.pickPosition(screenPosition);
          }
          if (!cartesian) {
            const ray = viewer.camera.getPickRay(screenPosition);
            if (ray && viewer.scene.globe?.show) {
              cartesian = viewer.scene.globe.pick(ray, viewer.scene);
            }
          }
          if (!cartesian) {
            cartesian = viewer.camera.pickEllipsoid(screenPosition, viewer.scene.globe.ellipsoid);
          }

          if (cartesian) {
            const carto = Cesium.Cartographic.fromCartesian(cartesian);
            const lat = Number(Cesium.Math.toDegrees(carto.latitude).toFixed(4));
            const lon = Number(Cesium.Math.toDegrees(carto.longitude).toFixed(4));
            const elevation = Math.round(carto.height);

            if (isClick) {
              onGlobeClickRef.current?.({ lat, lon, elevation });
            } else {
              onCursorMoveRef.current?.({ lat, lon, elevation });
            }
          }
        };

        // Click / Touch Tap Handler
        handler.setInputAction((click) => {
          handleInteraction(click.position, true);
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

        // Mouse Move / Hover Handler
        handler.setInputAction((movement) => {
          handleInteraction(movement.endPosition, false);
        }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

        viewer.camera.changed.addEventListener(() => {
          onCameraChangeRef.current?.(viewer);
        });

        setLoading(false);
        setCesiumReady(true);
      })
      .catch((err) => {
        console.error("Cesium initialization error:", err);
        setLoading(false);
      });

    return () => {
      isMounted = false;
      if (viewerRef.current && !viewerRef.current.isDestroyed()) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {loading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm">
          <div className="w-10 h-10 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mb-3" />
          <span className="text-gray-700 font-semibold text-xs tracking-wide">
            Loading 3D Ocean Simulation Canvas...
          </span>
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
