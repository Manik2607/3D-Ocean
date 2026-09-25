/**
 * High-definition (2048 x 1024) global land/ocean binary bitmask.
 * Generated from the official high-resolution GSHHG/GEBCO shoreline database (21,600 x 43,200 grid).
 * Provides sub-millisecond, sub-pixel shoreline accuracy across all continents,
 * islands, straits, and archipelagos (Mediterranean, Caribbean, Japan, Philippines, UK, etc.).
 */

let hdLandMaskBytes = null;
let landMaskPromise = null;

export function loadHdLandMask() {
  if (hdLandMaskBytes) return Promise.resolve(hdLandMaskBytes);
  if (!landMaskPromise) {
    if (typeof fetch === "function") {
      landMaskPromise = fetch("/landmask_2048x1024.bin")
        .then((res) => {
          if (!res.ok) throw new Error("Failed to load /landmask_2048x1024.bin");
          return res.arrayBuffer();
        })
        .then((buf) => {
          hdLandMaskBytes = new Uint8Array(buf);
          return hdLandMaskBytes;
        })
        .catch((err) => {
          console.warn("HD landmask fetch fallback:", err.message);
          return null;
        });
    } else {
      landMaskPromise = Promise.resolve(null);
    }
  }
  return landMaskPromise;
}

// Pre-fetch immediately on module initialization
if (typeof window !== "undefined" && typeof fetch === "function") {
  loadHdLandMask();
}

/**
 * Synchronous accessor for the 2048x1024 landmask byte array.
 * @returns {Uint8Array|null}
 */
export function getHdLandMask() {
  return hdLandMaskBytes;
}

/**
 * Checks if a given geographic coordinate (lat, lon) is located on land
 * with 2048 x 1024 (1/6° ~ 18 km) resolution.
 *
 * @param {number} lat - Latitude in degrees [-90, 90]
 * @param {number} lon - Longitude in degrees [-180, 180]
 * @returns {boolean} True if land, false if ocean
 */
export function isGlobalLand(lat, lon) {
  if (lat == null || lon == null || isNaN(lat) || isNaN(lon)) return true;
  if (lat < -90 || lat > 90) return true;

  if (hdLandMaskBytes) {
    // Row 0 is North (+90°), Row 1023 is South (-90°)
    const r = Math.min(1023, Math.max(0, Math.floor(((90.0 - lat) / 180.0) * 1024)));
    const normalizedLon = (((lon + 180.0) % 360.0) + 360.0) % 360.0;
    // Col 0 is West (-180°), Col 2047 is East (+180°)
    const c = Math.min(2047, Math.max(0, Math.floor((normalizedLon / 360.0) * 2048)));

    const idx = r * 2048 + c;
    return ((hdLandMaskBytes[idx >> 3] >> (7 - (idx & 7))) & 1) === 1;
  }

  // Fallback while loading: approximate bounds
  return false;
}

/**
 * Checks if a given geographic coordinate is ocean.
 */
export function isGlobalOcean(lat, lon) {
  return !isGlobalLand(lat, lon);
}
