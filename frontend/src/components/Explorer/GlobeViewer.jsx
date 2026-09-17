import React, { useRef, useEffect, useState } from "react";
import {
  OCEAN_LABELS,
  CONTINENT_LABELS,
  COUNTRY_LABELS,
  CAMERA_PRESETS,
} from "../../constants/oceanData";
import {
  renderSliceToCanvas,
  createVectorArrowCanvas,
  createVesselIconCanvas,
} from "../../utils/colormaps";

const CESIUM_ION_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6IkNHamxQZS1JZGF2TWoxTEMiLCJqdGkiOiJiOTgyYTdiMy05ODk2LTRiOTAtYjRjMi1mZTVkMjY1M2JjOWQiLCJpZCI6NDgwMDc4LCJpc3MiOiJodHRwczovL2FwaS5jZXNpdW0uY29tIiwiYXVkIjoidW5kZWZpbmVkX2RlZmF1bHQiLCJpYXQiOjE3ODg0NTE0NzN9.oRVqs_bx2Vuhbr5YyK1rL0_9mZLuPVJQx-j99kQYoAk";

// Scientific typography & styling for geographic labels
const getOceanLabelStyle = (Cesium) => ({
  font: "600 16px 'Outfit', 'Segoe UI', sans-serif",
  fillColor: Cesium.Color.fromCssColorString("#7dd3fc"),
  outlineColor: Cesium.Color.fromCssColorString("#032b43"),
  outlineWidth: 4,
  style: Cesium.LabelStyle.FILL_AND_OUTLINE,
  verticalOrigin: Cesium.VerticalOrigin.CENTER,
  horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
  disableDepthTestDistance: Number.POSITIVE_INFINITY,
  scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.2, 1.5e8, 0.35),
  translucencyByDistance: new Cesium.NearFarScalar(1.5e7, 1.0, 1.5e8, 0.0),
});

const getContinentLabelStyle = (Cesium) => ({
  font: "bold 13px 'Outfit', 'Segoe UI', sans-serif",
  fillColor: Cesium.Color.fromCssColorString("#d1fae5"),
  outlineColor: Cesium.Color.fromCssColorString("#064e3b"),
  outlineWidth: 3,
  style: Cesium.LabelStyle.FILL_AND_OUTLINE,
  verticalOrigin: Cesium.VerticalOrigin.CENTER,
  horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
  disableDepthTestDistance: Number.POSITIVE_INFINITY,
  scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e8, 0.25),
  translucencyByDistance: new Cesium.NearFarScalar(1.5e7, 1.0, 1.5e8, 0.0),
});

const getCountryLabelStyle = (Cesium) => ({
  font: "500 12px 'Segoe UI', sans-serif",
  fillColor: Cesium.Color.fromCssColorString("#f1f5f9"),
  outlineColor: Cesium.Color.fromCssColorString("#0f172a"),
  outlineWidth: 2,
  style: Cesium.LabelStyle.FILL_AND_OUTLINE,
  verticalOrigin: Cesium.VerticalOrigin.CENTER,
  horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
  disableDepthTestDistance: Number.POSITIVE_INFINITY,
  scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e8, 0.2),
  translucencyByDistance: new Cesium.NearFarScalar(1.5e7, 1.0, 1.5e8, 0.0),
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
  clickedPoint = null,
  probeMode = "point",
  selectionRadiusKm = 100,
}) {
  const containerRef = useRef(null);
  const viewerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [cesiumReady, setCesiumReady] = useState(false);

  // Primitive Layer References
  const sliceLayerRef = useRef(null);
  const vectorCollectionRef = useRef(null);
  const vectorAnimationRemoverRef = useRef(null);
  const argoCollectionRef = useRef(null);
  const gliderCollectionRef = useRef(null);
  const gliderTrackRef = useRef(null);
  const vesselCollectionRef = useRef(null);
  const probeMarkerRef = useRef(null);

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
      const canvas = renderSliceToCanvas(sliceData, sliceVariable, null, null, 215);
      if (!canvas) return;

      const lons = sliceData.longitudes;
      const lats = sliceData.latitudes;
      const west = lons[0];
      const east = lons[lons.length - 1];
      const south = lats[0];
      const north = lats[lats.length - 1];

      const provider = new Cesium.SingleTileImageryProvider({
        url: canvas.toDataURL("image/png"),
        rectangle: Cesium.Rectangle.fromDegrees(west, south, east, north),
      });

      const layer = viewer.imageryLayers.addImageryProvider(provider);
      layer.alpha = 0.85;
      sliceLayerRef.current = layer;
    } catch (e) {
      console.warn("Failed to render model slice texture:", e);
    }
  }, [sliceData, sliceVariable, showModelSlice, cesiumReady]);

  // 3. Current Velocity Vectors Layer (Animated Looping Streamflow)
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !window.Cesium) return;
    const Cesium = window.Cesium;

    // Clean up previous collection and animation loop
    if (vectorAnimationRemoverRef.current) {
      vectorAnimationRemoverRef.current();
      vectorAnimationRemoverRef.current = null;
    }
    if (vectorCollectionRef.current) {
      viewer.scene.primitives.remove(vectorCollectionRef.current);
      vectorCollectionRef.current = null;
    }

    if (!showCurrentVectors || !vectorData || !vectorData.length) return;

    try {
      const arrowCanvas = createVectorArrowCanvas("#38bdf8");
      const collection = viewer.scene.primitives.add(new Cesium.BillboardCollection());
      const animatedItems = [];
      const scratchPos = new Cesium.Cartesian3();

      vectorData.forEach((vec, idx) => {
        if (!vec || vec.speed < 0.04 || vec.lon == null || vec.lat == null) return;
        const scale = Math.min(1.2, Math.max(0.6, vec.speed * 0.85));
        const dirDeg = vec.direction_deg || 0;

        // Drift distance proportional to physical current velocity (fast currents travel further)
        const driftDistanceDeg = Math.min(1.6, Math.max(0.4, vec.speed * 1.0));
        const rad = Cesium.Math.toRadians(dirDeg);
        const cosLat = Math.max(0.15, Math.cos(Cesium.Math.toRadians(vec.lat)));
        const dLat = driftDistanceDeg * Math.cos(rad);
        const dLon = (driftDistanceDeg * Math.sin(rad)) / cosLat;

        const startPos = Cesium.Cartesian3.fromDegrees(
          vec.lon - dLon * 0.5,
          vec.lat - dLat * 0.5,
          3500
        );
        const endPos = Cesium.Cartesian3.fromDegrees(
          vec.lon + dLon * 0.5,
          vec.lat + dLat * 0.5,
          3500
        );

        // Staggered loop phase so all arrows don't cycle at the same time
        const phase = (idx * 0.173) % 1.0;
        // Speed rate: loops every ~2.0 to ~4.0 seconds
        const speedRate = Math.min(0.5, Math.max(0.25, vec.speed * 0.35));
        const baseColor = Cesium.Color.fromCssColorString("#38bdf8");

        const bb = collection.add({
          position: startPos,
          image: arrowCanvas,
          rotation: Cesium.Math.toRadians(360 - dirDeg),
          scale: scale,
          color: baseColor.withAlpha(0.9),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 25000000),
          scaleByDistance: new Cesium.NearFarScalar(5e5, 1.2, 2e7, 0.5),
        });

        animatedItems.push({
          billboard: bb,
          startPos,
          endPos,
          phase,
          speedRate,
          directionDeg: dirDeg,
          baseColor,
        });
      });

      vectorCollectionRef.current = collection;

      // Animate arrows smoothly along their flow trajectories on every frame
      const startTime = performance.now();
      let lastHeading = -999;
      let cachedHeadingRad = 0;

      const removeListener = viewer.scene.preRender.addEventListener(() => {
        if (!viewer || viewer.isDestroyed() || !animatedItems.length) return;
        const elapsed = (performance.now() - startTime) / 1000;
        const currentHeading = viewer.camera.heading;
        const headingChanged = Math.abs(currentHeading - lastHeading) > 0.005;
        if (headingChanged) {
          lastHeading = currentHeading;
          cachedHeadingRad = currentHeading;
        }

        const len = animatedItems.length;
        for (let i = 0; i < len; i++) {
          const item = animatedItems[i];
          const progress = (elapsed * item.speedRate + item.phase) % 1.0;

          // Compute interpolated position and explicitly assign to billboard.position setter
          Cesium.Cartesian3.lerp(item.startPos, item.endPos, progress, scratchPos);
          item.billboard.position = scratchPos;

          // Seamless fade-in at stride start and fade-out at stride end
          let alpha = 1.0;
          if (progress < 0.2) {
            alpha = progress / 0.2;
          } else if (progress > 0.8) {
            alpha = (1.0 - progress) / 0.2;
          }
          item.billboard.color = item.baseColor.withAlpha(alpha * 0.95);

          // Update rotation relative to camera heading if camera rotated
          if (headingChanged) {
            item.billboard.rotation = Cesium.Math.toRadians(360 - item.directionDeg) + cachedHeadingRad;
          }
        }
      });

      vectorAnimationRemoverRef.current = removeListener;
    } catch (e) {
      console.warn("Failed to render animated current vectors:", e);
    }

    return () => {
      if (vectorAnimationRemoverRef.current) {
        vectorAnimationRemoverRef.current();
        vectorAnimationRemoverRef.current = null;
      }
    };
  }, [vectorData, showCurrentVectors, cesiumReady]);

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
          position: Cesium.Cartesian3.fromDegrees(Number(lon), Number(lat), 5000),
          pixelSize: 10,
          color: Cesium.Color.fromCssColorString("#10b981"),
          outlineColor: Cesium.Color.fromCssColorString("#064e3b"),
          outlineWidth: 2,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          scaleByDistance: new Cesium.NearFarScalar(5e5, 1.4, 2e7, 0.6),
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 25000000),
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
          position: Cesium.Cartesian3.fromDegrees(Number(centerLon), Number(centerLat), 8000),
          pixelSize: 12,
          color: Cesium.Color.fromCssColorString("#f59e0b"),
          outlineColor: Cesium.Color.fromCssColorString("#78350f"),
          outlineWidth: 2,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          scaleByDistance: new Cesium.NearFarScalar(5e5, 1.5, 2e7, 0.6),
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 25000000),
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
          scale: 0.95,
          color: Cesium.Color.WHITE.withAlpha(0.96),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 25000000),
          scaleByDistance: new Cesium.NearFarScalar(5e5, 1.25, 2e7, 0.55),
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
            pixelSize: 14,
            color: Cesium.Color.fromCssColorString("#0d9488"),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 3,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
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
          orderIndependentTranslucency: true,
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

        // High-resolution World Terrain with water mask & bathymetry normals
        Cesium.createWorldTerrainAsync({
          requestWaterMask: true,
          requestVertexNormals: true,
        })
          .then((tp) => {
            if (!viewer.isDestroyed()) viewer.terrainProvider = tp;
          })
          .catch(() => console.info("Global terrain provider loaded"));

        // Atmosphere, Dynamic Sun Lighting & Scene styling
        viewer.scene.backgroundColor = Cesium.Color.fromCssColorString("#02070d");
        viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString("#030c14");
        viewer.scene.globe.showGroundAtmosphere = true;
        viewer.scene.globe.enableLighting = true; // Natural daylight illumination
        viewer.scene.globe.depthTestAgainstTerrain = false; // Allow sub-surface & ocean floats to render above terrain
        viewer.scene.highDynamicRange = true; // HDR tone mapping
        viewer.scene.skyAtmosphere.show = true;
        viewer.scene.fog.enabled = true;
        viewer.scene.fog.density = 0.0001;

        // Position Sun directly over India and the Indian Ocean Basin (Solar Zenith ~78°E, ~15°N)
        const indianOceanSolarNoon = new Date("2026-06-21T07:00:00Z");
        viewer.clock.currentTime = Cesium.JulianDate.fromDate(indianOceanSolarNoon);
        viewer.clock.shouldAnimate = false; // Keep the sun fixed over India and the Indian Ocean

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

        // Geographic Labels Collection
        const oceanStyle = getOceanLabelStyle(Cesium);
        OCEAN_LABELS.forEach((ocean) => {
          viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(ocean.lon, ocean.lat, 10000),
            label: { text: ocean.name, ...oceanStyle },
          });
        });

        const continentStyle = getContinentLabelStyle(Cesium);
        CONTINENT_LABELS.forEach((continent) => {
          viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(continent.lon, continent.lat, 10000),
            label: { text: continent.name, ...continentStyle },
          });
        });

        const countryStyle = getCountryLabelStyle(Cesium);
        COUNTRY_LABELS.forEach((country) => {
          viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(country.lon, country.lat, 10000),
            label: { text: country.name, ...countryStyle },
          });
        });

        const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

        const handleInteraction = (screenPosition, isClick = false) => {
          if (!viewer || viewer.isDestroyed()) return;

          if (isClick) {
            let picked = viewer.scene.pick(screenPosition);
            if (!picked || !picked.id || !picked.id.type) {
              const pickedList = viewer.scene.drillPick(screenPosition, 8, 12, 12);
              if (pickedList && pickedList.length > 0) {
                const found = pickedList.find((p) => p?.id && p.id.type);
                if (found) picked = found;
              }
            }
            if (picked && picked.id && picked.id.type) {
              onPlatformSelectRef.current?.(picked.id);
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
