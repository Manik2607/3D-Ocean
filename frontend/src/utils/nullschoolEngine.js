/**
 * Earth.nullschool-Style Ocean Current Particle Streamline Engine
 * High-performance 60 FPS particle advection across the 3D Cesium globe.
 * Implements bilinear vector interpolation, Runge-Kutta advection,
 * spherical 3D horizon occlusion culling, and signature luminous trail fading.
 */

import { isGlobalLand } from "./landMask";

export class NullschoolParticleEngine {
  constructor(viewer, container, options = {}) {
    this.viewer = viewer;
    this.container = container;
    this.Cesium = window.Cesium;

    // Configuration options
    this.options = {
      maxParticles: options.maxParticles || 6000,
      fadeFactor: options.fadeFactor || 0.94, // Trail persistence (0.90 to 0.98)
      speedScale: options.speedScale || 1.4,   // Advection velocity multiplier
      lineWidth: options.lineWidth || 1.6,     // Streamline stroke width
      colorMode: options.colorMode || "nullschool", // 'nullschool', 'velocity', 'biolum'
      maxAge: options.maxAge || 120,          // Lifespan of particles in frames
      ...options,
    };

    // Vector field grid
    this.grid = null;
    this.particles = [];
    this.isRunning = false;
    this.animationFrameId = null;

    // Scratch Cesium objects for zero garbage collection during 60 FPS loop
    this.scratchCartesian = new this.Cesium.Cartesian3();
    this.scratchWindowPos = new this.Cesium.Cartesian2();
    this.scratchCameraDir = new this.Cesium.Cartesian3();
    this.scratchPtToCam = new this.Cesium.Cartesian3();

    // Create transparent overlay canvas
    this.canvas = document.createElement("canvas");
    this.canvas.className = "nullschool-flow-canvas";
    this.canvas.style.position = "absolute";
    this.canvas.style.top = "0";
    this.canvas.style.left = "0";
    this.canvas.style.width = "100%";
    this.canvas.style.height = "100%";
    this.canvas.style.pointerEvents = "none";
    this.canvas.style.zIndex = "10";
    this.canvas.style.transition = "opacity 0.2s ease-out";
    this.canvas.style.opacity = "1";
    this.ctx = this.canvas.getContext("2d", { alpha: true });

    // Append to viewer container
    this.container.appendChild(this.canvas);
    this.resize();

    // Bind listeners
    this.handleResize = this.resize.bind(this);
    window.addEventListener("resize", this.handleResize);

    // Disable streamline rendering during globe movement to prevent visual glitching
    this.isMoving = false;
    this.resumeTimeout = null;
    this.lastCamPos = null;

    this.onMotionStart = () => {
      if (this.resumeTimeout) {
        clearTimeout(this.resumeTimeout);
        this.resumeTimeout = null;
      }
      if (!this.isMoving) {
        this.isMoving = true;
        this.clearCanvas(1.0);
        this.canvas.style.transition = "none";
        this.canvas.style.opacity = "0";
      }
    };

    this.onMotionEnd = () => {
      if (this.resumeTimeout) {
        clearTimeout(this.resumeTimeout);
      }
      this.resumeTimeout = setTimeout(() => {
        if (!this.isRunning || !this.viewer || this.viewer.isDestroyed()) return;
        this.isMoving = false;
        this.initParticles();
        this.clearCanvas(1.0);
        this.canvas.style.transition = "opacity 0.25s ease-out";
        this.canvas.style.opacity = "1";
      }, 200);
    };

    // Camera movement listeners
    this.viewer.camera.moveStart.addEventListener(this.onMotionStart);
    this.viewer.camera.moveEnd.addEventListener(this.onMotionEnd);

    // User interaction listeners on canvas container
    const eventTarget = this.viewer.scene?.canvas || this.container;
    this.handlePointerDown = () => this.onMotionStart();
    this.handleWheel = () => {
      this.onMotionStart();
      this.onMotionEnd();
    };

    eventTarget.addEventListener("pointerdown", this.handlePointerDown);
    eventTarget.addEventListener("wheel", this.handleWheel, { passive: true });
    eventTarget.addEventListener("touchstart", this.handlePointerDown, { passive: true });
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.floor(rect.width * dpr);
    this.height = Math.floor(rect.height * dpr);
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.dpr = dpr;
  }

  /**
   * Loads and builds the interpolated 2D regular vector field from current vectors
   */
  setVectorData(vectorData) {
    if (!vectorData || !vectorData.length) {
      this.grid = null;
      this.particles = [];
      this.clearCanvas();
      return;
    }

    let minLat = 90, maxLat = -90, minLon = 180, maxLon = -180;
    const latSet = new Set();
    const lonSet = new Set();

    for (let i = 0; i < vectorData.length; i++) {
      const v = vectorData[i];
      if (v.lat != null && v.lon != null) {
        if (v.lat < minLat) minLat = v.lat;
        if (v.lat > maxLat) maxLat = v.lat;
        if (v.lon < minLon) minLon = v.lon;
        if (v.lon > maxLon) maxLon = v.lon;
        latSet.add(v.lat);
        lonSet.add(v.lon);
      }
    }

    const sortedLats = Array.from(latSet).sort((a, b) => a - b);
    const sortedLons = Array.from(lonSet).sort((a, b) => a - b);
    if (sortedLats.length < 2 || sortedLons.length < 2) return;

    // Detect true uniform grid step (minimum step between adjacent sampled coordinates)
    let dLat = Infinity;
    for (let i = 1; i < sortedLats.length; i++) {
      const diff = Math.round((sortedLats[i] - sortedLats[i - 1]) * 1000) / 1000;
      if (diff > 0.001 && diff < dLat) dLat = diff;
    }
    let dLon = Infinity;
    for (let i = 1; i < sortedLons.length; i++) {
      const diff = Math.round((sortedLons[i] - sortedLons[i - 1]) * 1000) / 1000;
      if (diff > 0.001 && diff < dLon) dLon = diff;
    }

    if (!isFinite(dLat) || dLat <= 0) dLat = 4.0;
    if (!isFinite(dLon) || dLon <= 0) dLon = 4.0;

    // Construct true regular geographic coordinate matrix spanning the full domain
    const width = Math.round((maxLon - minLon) / dLon) + 1;
    const height = Math.round((maxLat - minLat) / dLat) + 1;

    const uGrid = new Float32Array(width * height);
    const vGrid = new Float32Array(width * height);
    const speedGrid = new Float32Array(width * height);

    let maxSpeed = 0.05;

    for (let i = 0; i < vectorData.length; i++) {
      const item = vectorData[i];
      const col = Math.round((item.lon - minLon) / dLon);
      const row = Math.round((item.lat - minLat) / dLat);
      if (col >= 0 && col < width && row >= 0 && row < height) {
        const idx = row * width + col;
        const u = item.uo ?? 0;
        const v = item.vo ?? 0;
        const spd = item.speed ?? Math.sqrt(u * u + v * v);
        uGrid[idx] = u;
        vGrid[idx] = v;
        speedGrid[idx] = spd;
        if (spd > maxSpeed) maxSpeed = spd;
      }
    }

    this.grid = {
      width,
      height,
      uGrid,
      vGrid,
      speedGrid,
      west: minLon,
      east: maxLon,
      south: minLat,
      north: maxLat,
      dLon,
      dLat,
      maxSpeed,
    };

    this.initParticles();
  }

  /**
   * Bilinear vector interpolation for continuous, organic fluid advection
   */
  sample(lon, lat) {
    if (!this.grid) return null;
    if (isGlobalLand(lat, lon)) return null;

    const { west, east, south, north, width, height, dLon, dLat, uGrid, vGrid, speedGrid } = this.grid;

    if (lon < west || lon > east || lat < south || lat > north) {
      return null;
    }

    const colF = (lon - west) / dLon;
    const rowF = (lat - south) / dLat;

    const c0 = Math.floor(colF);
    const r0 = Math.floor(rowF);
    const c1 = Math.min(c0 + 1, width - 1);
    const r1 = Math.min(r0 + 1, height - 1);

    const s = colF - c0;
    const t = rowF - r0;

    const idx00 = r0 * width + c0;
    const idx10 = r0 * width + c1;
    const idx01 = r1 * width + c0;
    const idx11 = r1 * width + c1;

    const spd00 = speedGrid[idx00];
    const spd10 = speedGrid[idx10];
    const spd01 = speedGrid[idx01];
    const spd11 = speedGrid[idx11];

    // If any neighboring corner is land (speed == 0), strictly do not bleed onto land
    if (spd00 < 0.015 || spd10 < 0.015 || spd01 < 0.015 || spd11 < 0.015) {
      return null;
    }

    const u00 = uGrid[idx00], u10 = uGrid[idx10];
    const u01 = uGrid[idx01], u11 = uGrid[idx11];
    const v00 = vGrid[idx00], v10 = vGrid[idx10];
    const v01 = vGrid[idx01], v11 = vGrid[idx11];

    // Bilinear formula
    const u = (1 - s) * (1 - t) * u00 + s * (1 - t) * u10 + (1 - s) * t * u01 + s * t * u11;
    const v = (1 - s) * (1 - t) * v00 + s * (1 - t) * v10 + (1 - s) * t * v01 + s * t * v11;
    const spd = (1 - s) * (1 - t) * spd00 + s * (1 - t) * spd10 + (1 - s) * t * spd01 + s * t * spd11;

    return { u, v, speed: spd };
  }

  /**
   * Initializes random particle seeds across the ocean domain
   */
  initParticles() {
    if (!this.grid) return;
    const count = this.options.maxParticles;
    this.particles = new Array(count);

    for (let i = 0; i < count; i++) {
      this.particles[i] = this.createParticle(true);
    }
  }

  createParticle(randomAge = false) {
    if (!this.grid) return null;
    const { west, east, south, north } = this.grid;

    // Re-seed randomly over ocean domain (strictly avoid continents and land)
    let lon = 0, lat = 0, sample = null;
    for (let attempts = 0; attempts < 16; attempts++) {
      lon = west + Math.random() * (east - west);
      lat = south + Math.random() * (north - south);
      if (isGlobalLand(lat, lon)) continue;
      sample = this.sample(lon, lat);
      if (sample && sample.speed >= 0.02) break;
    }
    if (!sample || sample.speed < 0.02) {
      return null;
    }

    const maxAge = Math.floor(40 + Math.random() * (this.options.maxAge - 40));
    const age = randomAge ? Math.floor(Math.random() * maxAge) : 0;

    return {
      lon,
      lat,
      prevLon: lon,
      prevLat: lat,
      age,
      maxAge,
      speed: sample.speed,
      active: true,
    };
  }

  /**
   * Horizon / Ellipsoid Occlusion test:
   * Uses Cesium's EllipsoidalOccluder to mathematically determine if a 3D coordinate
   * on the WGS84 ellipsoid is on the camera-facing side of the Earth's horizon.
   */
  isPointVisible(cartesian, camera) {
    const Cesium = this.Cesium;
    if (!this.occluder || !this.lastOccluderPos || !Cesium.Cartesian3.equals(this.lastOccluderPos, camera.positionWC)) {
      this.occluder = new Cesium.EllipsoidalOccluder(this.viewer.scene.globe.ellipsoid, camera.positionWC);
      if (!this.lastOccluderPos) this.lastOccluderPos = new Cesium.Cartesian3();
      Cesium.Cartesian3.clone(camera.positionWC, this.lastOccluderPos);
    }
    // Strict WGS84 ellipsoidal horizon occlusion test
    if (!this.occluder.isPointVisible(cartesian)) {
      return false;
    }
    // In front of camera near plane
    Cesium.Cartesian3.subtract(cartesian, camera.positionWC, this.scratchPtToCam);
    return Cesium.Cartesian3.dot(camera.directionWC, this.scratchPtToCam) > 0;
  }

  /**
   * Gets earth.nullschool glowing color based on velocity magnitude
   */
  getColor(speed, alpha) {
    const mode = this.options.colorMode;
    const maxSpd = Math.max(1.5, this.grid?.maxSpeed || 1.8);
    const t = Math.min(1.0, Math.max(0.0, speed / maxSpd));

    if (mode === "nullschool") {
      // Signature earth.nullschool white to electric cyan to vivid emerald
      if (t < 0.25) {
        return `rgba(200, 235, 255, ${alpha * 0.75})`;
      } else if (t < 0.6) {
        return `rgba(235, 250, 255, ${alpha * 0.9})`;
      } else if (t < 0.85) {
        return `rgba(180, 255, 235, ${alpha * 0.95})`;
      } else {
        return `rgba(255, 255, 255, ${alpha})`;
      }
    } else if (mode === "velocity") {
      // Dynamic spectrum: Ice Blue -> Cyan -> Emerald -> Solar Gold
      if (t < 0.2) {
        return `rgba(56, 189, 248, ${alpha * 0.8})`;
      } else if (t < 0.5) {
        return `rgba(45, 212, 191, ${alpha * 0.9})`;
      } else if (t < 0.8) {
        return `rgba(74, 222, 128, ${alpha * 0.95})`;
      } else {
        return `rgba(250, 204, 21, ${alpha})`;
      }
    } else {
      // Bioluminescent ocean neon
      return `rgba(34, 211, 238, ${alpha * 0.9})`;
    }
  }

  clearCanvas(alpha = 1.0) {
    if (!this.ctx) return;
    if (alpha >= 1.0) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    } else {
      // Trail fade effect: smoothly dissolve existing paths
      this.ctx.save();
      this.ctx.globalCompositeOperation = "destination-out";
      this.ctx.fillStyle = `rgba(0, 0, 0, ${1.0 - this.options.fadeFactor})`;
      this.ctx.fillRect(0, 0, this.width, this.height);
      this.ctx.restore();
    }
  }

  /**
   * Single frame step: Runge-Kutta advection + projected streamline rendering
   */
  step() {
    if (!this.isRunning || !this.grid || !this.viewer || this.viewer.isDestroyed()) return;

    // Completely disable rendering while the user moves the globe to prevent any glitching
    if (this.isMoving) {
      this.animationFrameId = requestAnimationFrame(() => this.step());
      return;
    }

    const ctx = this.ctx;
    const Cesium = this.Cesium;
    const scene = this.viewer.scene;
    const camera = scene.camera;

    // Check if camera position moved in 3D world space
    const currentCamPos = camera.positionWC;
    if (!this.lastCamPos) {
      this.lastCamPos = new Cesium.Cartesian3();
      Cesium.Cartesian3.clone(currentCamPos, this.lastCamPos);
    } else {
      const dist = Cesium.Cartesian3.distance(currentCamPos, this.lastCamPos);
      if (dist > 15) {
        Cesium.Cartesian3.clone(currentCamPos, this.lastCamPos);
        this.onMotionStart();
        this.onMotionEnd();
        this.animationFrameId = requestAnimationFrame(() => this.step());
        return;
      }
    }

    // 1. Trail decay: fades existing particle trails creating smooth ribbons
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = `rgba(0, 0, 0, ${1.0 - this.options.fadeFactor})`;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();

    // 2. Prepare canvas drawing state
    ctx.lineWidth = this.options.lineWidth * this.dpr;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const dt = 0.07 * this.options.speedScale;
    const numParticles = this.particles.length;
    const maxSpd = Math.max(1.4, this.grid.maxSpeed || 1.6);
    const baseLineWidth = this.options.lineWidth * this.dpr;

    // Scratch structures for projection
    const cartesian0 = new Cesium.Cartesian3();
    const cartesian1 = new Cesium.Cartesian3();
    const winPos0 = new Cesium.Cartesian2();
    const winPos1 = new Cesium.Cartesian2();

    for (let i = 0; i < numParticles; i++) {
      const p = this.particles[i];
      if (!p) continue;

      p.age++;
      if (p.age >= p.maxAge) {
        this.particles[i] = this.createParticle(false);
        continue;
      }

      // Sample vector field at current particle position
      const sample = this.sample(p.lon, p.lat);
      if (!sample || sample.speed < 0.015) {
        // Drop stagnant particle or landed particle
        this.particles[i] = this.createParticle(false);
        continue;
      }

      p.speed = sample.speed;
      p.prevLon = p.lon;
      p.prevLat = p.lat;

      // Runge-Kutta 2nd order (RK2 / Midpoint) integration
      // Latitude factor corrects for spherical meridian convergence
      const cosLat = Math.max(0.1, Math.cos((p.lat * Math.PI) / 180));
      const midLon = p.lon + (0.5 * sample.u * dt) / cosLat;
      const midLat = p.lat + 0.5 * sample.v * dt;

      const midSample = this.sample(midLon, midLat) || sample;
      p.lon += (midSample.u * dt) / cosLat;
      p.lat += midSample.v * dt;

      // Boundary check
      if (
        p.lon < this.grid.west ||
        p.lon > this.grid.east ||
        p.lat < this.grid.south ||
        p.lat > this.grid.north ||
        isGlobalLand(p.lat, p.lon)
      ) {
        this.particles[i] = this.createParticle(false);
        continue;
      }

      // Project positions from 3D Globe to Window Coordinates
      Cesium.Cartesian3.fromDegrees(p.prevLon, p.prevLat, 1500, scene.globe.ellipsoid, cartesian0);
      Cesium.Cartesian3.fromDegrees(p.lon, p.lat, 1500, scene.globe.ellipsoid, cartesian1);

      // Occlusion test: discard if EITHER endpoint is behind the 3D globe horizon
      if (!this.isPointVisible(cartesian0, camera) || !this.isPointVisible(cartesian1, camera)) {
        continue;
      }

      const projectFn =
        Cesium.SceneTransforms.worldToWindowCoordinates ||
        Cesium.SceneTransforms.wgs84ToWindowCoordinates;

      if (!projectFn) continue;

      const pos0 = projectFn.call(Cesium.SceneTransforms, scene, cartesian0, winPos0);
      const pos1 = projectFn.call(Cesium.SceneTransforms, scene, cartesian1, winPos1);

      if (!pos0 || !pos1) continue;

      const x0 = pos0.x * this.dpr;
      const y0 = pos0.y * this.dpr;
      const x1 = pos1.x * this.dpr;
      const y1 = pos1.y * this.dpr;

      // Discard invalid/off-screen jumps (e.g. crossing screen boundaries)
      const dx = x1 - x0;
      const dy = y1 - y0;
      const distSq = dx * dx + dy * dy;
      if (distSq > 3000 || distSq < 0.1) continue;

      // Calculate organic fade: fade-in at birth, fade-out near maxAge
      let alpha = 1.0;
      const lifeRatio = p.age / p.maxAge;
      if (lifeRatio < 0.2) {
        alpha = lifeRatio / 0.2;
      } else if (lifeRatio > 0.75) {
        alpha = (1.0 - lifeRatio) / 0.25;
      }
      alpha = Math.max(0.05, Math.min(1.0, alpha));

      // Dynamic line width: faster currents have bolder streamline ribbons
      const spdNorm = Math.min(1.0, p.speed / maxSpd);
      ctx.lineWidth = baseLineWidth * (0.85 + 0.65 * spdNorm);

      ctx.strokeStyle = this.getColor(p.speed, alpha);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // Continue loop
    this.animationFrameId = requestAnimationFrame(() => this.step());
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.step();
  }

  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.clearCanvas();
  }

  setOptions(newOpts = {}) {
    this.options = { ...this.options, ...newOpts };
    if (newOpts.maxParticles && (!this.particles.length || this.particles.length !== newOpts.maxParticles)) {
      this.initParticles();
    }
  }

  destroy() {
    this.stop();
    if (this.resumeTimeout) {
      clearTimeout(this.resumeTimeout);
      this.resumeTimeout = null;
    }
    window.removeEventListener("resize", this.handleResize);
    if (this.viewer && !this.viewer.isDestroyed()) {
      this.viewer.camera.moveStart.removeEventListener(this.onMotionStart);
      this.viewer.camera.moveEnd.removeEventListener(this.onMotionEnd);
      const eventTarget = this.viewer.scene?.canvas || this.container;
      if (eventTarget) {
        eventTarget.removeEventListener("pointerdown", this.handlePointerDown);
        eventTarget.removeEventListener("wheel", this.handleWheel);
        eventTarget.removeEventListener("touchstart", this.handlePointerDown);
      }
    }
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    this.grid = null;
    this.particles = [];
  }
}
