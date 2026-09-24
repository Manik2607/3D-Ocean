"""
vessel_service.py - Real-Time Maritime AIS Vessel Ingestion & Telemetry Service.

Integrates with the free AISStream.io WebSocket (https://aisstream.io) for live
vessel tracking across the Indian Ocean basin (Arabian Sea, Bay of Bengal, EEZ).
Provides automatic fallback simulation with real-time navigational physics when
no API key is configured.
"""

import asyncio
import json
import logging
import math
import time
from typing import Dict, List, Optional
from app.config import Settings

logger = logging.getLogger(__name__)

# Canonical Vessel Category Mapping
def map_vessel_type(type_code: int) -> str:
    if 70 <= type_code <= 79:
        return "Cargo"
    elif 80 <= type_code <= 89:
        return "Tanker"
    elif 60 <= type_code <= 69:
        return "Passenger"
    elif type_code == 30 or type_code == 31 or type_code == 32:
        return "Fishing"
    elif type_code == 35 or type_code == 55:
        return "Military / Patrol"
    elif type_code == 52:
        return "Tug / Towing"
    elif type_code == 51:
        return "Search and Rescue"
    elif 50 <= type_code <= 59:
        return "Special Craft"
    else:
        return "Commercial / Other"


# Default Indian Ocean Maritime Fleet (Used if AISSTREAM_API_KEY is not configured or offline)
DEFAULT_FLEET = [
    {
        "mmsi": "419000123",
        "name": "ORV SAGAR KANYA",
        "callsign": "VWCY",
        "type": "Research / Survey",
        "flag": "IN",
        "lat": 12.85,
        "lon": 74.52,
        "sog": 10.4,
        "cog": 245.0,
        "heading": 245,
        "destination": "INCOIS HYDROGRAPHIC SURVEY",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "419000456",
        "name": "FORV SAGAR SAMPADA",
        "callsign": "VWCS",
        "type": "Research / Survey",
        "flag": "IN",
        "lat": 15.22,
        "lon": 83.91,
        "sog": 11.2,
        "cog": 110.0,
        "heading": 110,
        "destination": "BAY OF BENGAL CTD SOUNDING",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "419000789",
        "name": "RV SINDHU SADHANA",
        "callsign": "VWSM",
        "type": "Research / Survey",
        "flag": "IN",
        "lat": 8.45,
        "lon": 76.10,
        "sog": 9.8,
        "cog": 320.0,
        "heading": 320,
        "destination": "ARABIAN SEA MONITORING",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "419123456",
        "name": "MT DESH SHANTI",
        "callsign": "AVBY",
        "type": "Tanker",
        "flag": "IN",
        "lat": 18.92,
        "lon": 69.45,
        "sog": 13.6,
        "cog": 165.0,
        "heading": 165,
        "destination": "MANGALORE REFINERY",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "419789123",
        "name": "MV VISHVA PRERNA",
        "callsign": "AVDX",
        "type": "Cargo",
        "flag": "IN",
        "lat": 6.12,
        "lon": 88.75,
        "sog": 15.1,
        "cog": 88.0,
        "heading": 88,
        "destination": "SINGAPORE PORT",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "352001234",
        "name": "EVER GIVEN",
        "callsign": "H3RC",
        "type": "Cargo",
        "flag": "PA",
        "lat": 5.80,
        "lon": 82.20,
        "sog": 18.4,
        "cog": 272.0,
        "heading": 272,
        "destination": "COLOMBO PORT",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "538004567",
        "name": "FRONT ALTAIR",
        "callsign": "V7UB8",
        "type": "Tanker",
        "flag": "MH",
        "lat": 14.10,
        "lon": 65.80,
        "sog": 12.8,
        "cog": 145.0,
        "heading": 145,
        "destination": "SIKKA CRUDE TERMINAL",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "419001889",
        "name": "MV CORAL QUEEN",
        "callsign": "AVCC",
        "type": "Passenger",
        "flag": "IN",
        "lat": 11.65,
        "lon": 92.70,
        "sog": 14.0,
        "cog": 340.0,
        "heading": 340,
        "destination": "PORT BLAIR",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "419002334",
        "name": "MV LAKSHADWEEP PRIDE",
        "callsign": "AVLL",
        "type": "Passenger",
        "flag": "IN",
        "lat": 10.56,
        "lon": 72.64,
        "sog": 13.2,
        "cog": 210.0,
        "heading": 210,
        "destination": "KAVARATTI ISLAND",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "419556789",
        "name": "MATSYA JEEVAN II",
        "callsign": "VTMM",
        "type": "Fishing",
        "flag": "IN",
        "lat": 9.95,
        "lon": 75.80,
        "sog": 6.5,
        "cog": 45.0,
        "heading": 45,
        "destination": "KOCHI COASTAL FISHING",
        "nav_status": "Engaged in fishing",
    },
    {
        "mmsi": "419887766",
        "name": "SAGAR RATNA VII",
        "callsign": "VSSR",
        "type": "Fishing",
        "flag": "IN",
        "lat": 16.80,
        "lon": 82.80,
        "sog": 5.8,
        "cog": 180.0,
        "heading": 180,
        "destination": "KAKINADA DEEP-SEA FISHING",
        "nav_status": "Engaged in fishing",
    },
    {
        "mmsi": "636018900",
        "name": "MSC LAUREN",
        "callsign": "3ERO9",
        "type": "Cargo",
        "flag": "LR",
        "lat": 4.50,
        "lon": 90.30,
        "sog": 19.2,
        "cog": 95.0,
        "heading": 95,
        "destination": "STRAIT OF MALACCA",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "219018400",
        "name": "MAERSK MC-KINNEY MOLLER",
        "callsign": "OWEN2",
        "type": "Cargo",
        "flag": "DK",
        "lat": 5.30,
        "lon": 85.60,
        "sog": 17.8,
        "cog": 275.0,
        "heading": 275,
        "destination": "SUEZ CANAL",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "419003456",
        "name": "ICGS SAMARTH",
        "callsign": "AWSC",
        "type": "Military / Patrol",
        "flag": "IN",
        "lat": 17.50,
        "lon": 71.80,
        "sog": 16.5,
        "cog": 310.0,
        "heading": 310,
        "destination": "INDIA EEZ PATROL",
        "nav_status": "Underway using engine",
    },
    {
        "mmsi": "419004567",
        "name": "ICGS RAJVEER",
        "callsign": "AWSR",
        "type": "Military / Patrol",
        "flag": "IN",
        "lat": 12.10,
        "lon": 81.40,
        "sog": 15.0,
        "cog": 15.0,
        "heading": 15,
        "destination": "BAY OF BENGAL EEZ PATROL",
        "nav_status": "Underway using engine",
    },
]


class VesselService:
    """Manages real-time and simulated AIS vessel telemetry."""

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or Settings.AISSTREAM_API_KEY
        self.vessels: Dict[str, dict] = {}
        self._running = False
        self._task: Optional[asyncio.Task] = None
        self._start_time = time.time()
        self._seed_fleet()

    def _seed_fleet(self):
        """Initializes in-memory fleet from realistic default fleet."""
        now = time.time()
        for v in DEFAULT_FLEET:
            self.vessels[v["mmsi"]] = {
                **v,
                "timestamp": now,
                "source": "simulated",
            }

    async def start(self):
        """Starts the background AISStream WebSocket or physics simulation."""
        if self._running:
            return
        self._running = True

        if self.api_key:
            logger.info("AISStream API key provided — starting real-time AIS WebSocket listener.")
            self._task = asyncio.create_task(self._listen_aisstream())
        else:
            logger.info("No AISSTREAM_API_KEY set — starting Indian Ocean realistic maritime physics simulation.")
            self._task = asyncio.create_task(self._simulate_drift())

    async def stop(self):
        """Stops background tasks."""
        self._running = False
        if self._task and not self._task.done():
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass

    async def _simulate_drift(self):
        """Advances simulated vessels along their course vectors in real time."""
        while self._running:
            try:
                now = time.time()
                dt = 2.0  # seconds
                for mmsi, vessel in self.vessels.items():
                    sog_knots = vessel.get("sog", 10.0)
                    cog_deg = vessel.get("cog", 0.0)
                    # 1 knot = 1 nautical mile/hr = 1.852 km/hr ~ 0.000514 km/s
                    speed_deg_per_sec = (sog_knots * 0.000514 / 111.0) * 1.5
                    rad = math.radians(cog_deg)
                    cos_lat = max(0.2, math.cos(math.radians(vessel["lat"])))

                    d_lat = speed_deg_per_sec * dt * math.cos(rad)
                    d_lon = (speed_deg_per_sec * dt * math.sin(rad)) / cos_lat

                    vessel["lat"] = round(vessel["lat"] + d_lat, 4)
                    vessel["lon"] = round(vessel["lon"] + d_lon, 4)
                    vessel["timestamp"] = now

                    # Wrap around boundaries for infinite realistic circulation
                    if vessel["lat"] > 24.0:
                        vessel["cog"] = (vessel["cog"] + 180) % 360
                    elif vessel["lat"] < -10.0:
                        vessel["cog"] = (vessel["cog"] + 180) % 360
                    if vessel["lon"] > 98.0:
                        vessel["cog"] = (vessel["cog"] + 180) % 360
                    elif vessel["lon"] < 60.0:
                        vessel["cog"] = (vessel["cog"] + 180) % 360

                await asyncio.sleep(dt)
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Error in vessel simulation loop: {e}")
                await asyncio.sleep(5.0)

    async def _listen_aisstream(self):
        """Connects to AISStream.io and parses real-time vessel updates."""
        try:
            import websockets
        except ImportError:
            logger.error("websockets library not found. Falling back to simulation.")
            await self._simulate_drift()
            return

        uri = "wss://stream.aisstream.io/v0/stream"
        subscription_msg = {
            "APIKey": self.api_key,
            # Bounding box covering the wider Indian Ocean basin (Arabian Sea, Bay of Bengal, EEZ)
            "BoundingBoxes": [
                [[-25.0, 50.0], [25.0, 105.0]]
            ],
            "FilterMessageTypes": ["PositionReport", "ShipStaticData"],
        }

        while self._running:
            try:
                logger.info(f"Connecting to AISStream at {uri}...")
                async with websockets.connect(uri, ping_interval=20, ping_timeout=20) as ws:
                    await ws.send(json.dumps(subscription_msg))
                    logger.info("AISStream subscription active. Listening for live vessels...")

                    async for message in ws:
                        if not self._running:
                            break
                        try:
                            data = json.loads(message)
                            msg_type = data.get("MessageType")
                            meta = data.get("MetaData", {})
                            mmsi = str(meta.get("MMSI") or meta.get("ShipName"))
                            if not mmsi:
                                continue

                            now = time.time()
                            existing = self.vessels.get(mmsi, {})

                            if msg_type == "PositionReport":
                                pos = data.get("Message", {}).get("PositionReport", {})
                                lat = meta.get("latitude", pos.get("Latitude"))
                                lon = meta.get("longitude", pos.get("Longitude"))
                                if lat is not None and lon is not None:
                                    sog = pos.get("Sog", 0.0)
                                    cog = pos.get("Cog", 0.0)
                                    heading = pos.get("TrueHeading", cog)
                                    if heading == 511:  # 511 = unavailable in AIS
                                        heading = cog

                                    self.vessels[mmsi] = {
                                        **existing,
                                        "mmsi": mmsi,
                                        "name": meta.get("ShipName") or existing.get("name") or f"VESSEL {mmsi}",
                                        "lat": round(lat, 4),
                                        "lon": round(lon, 4),
                                        "sog": round(sog, 1),
                                        "cog": round(cog, 1),
                                        "heading": round(heading, 1),
                                        "type": existing.get("type", "Commercial / Other"),
                                        "callsign": existing.get("callsign", "N/A"),
                                        "flag": existing.get("flag", "INT"),
                                        "destination": existing.get("destination", "Underway"),
                                        "timestamp": now,
                                        "source": "live_ais",
                                    }

                            elif msg_type == "ShipStaticData":
                                static_data = data.get("Message", {}).get("ShipStaticData", {})
                                raw_type = static_data.get("Type", 0)
                                vessel_type = map_vessel_type(raw_type)

                                self.vessels[mmsi] = {
                                    **existing,
                                    "mmsi": mmsi,
                                    "name": meta.get("ShipName") or static_data.get("Name", "").strip() or existing.get("name") or f"VESSEL {mmsi}",
                                    "callsign": static_data.get("CallSign", "").strip() or existing.get("callsign", "N/A"),
                                    "type": vessel_type,
                                    "destination": static_data.get("Destination", "").strip() or existing.get("destination", "Underway"),
                                    "timestamp": now,
                                    "source": "live_ais",
                                }

                            # Purge stale entries (> 30 mins) if list grows large
                            if len(self.vessels) > 1500:
                                cutoff = now - 1800
                                self.vessels = {
                                    k: v for k, v in self.vessels.items()
                                    if v.get("timestamp", 0) > cutoff
                                }

                        except Exception as parse_err:
                            logger.debug(f"AIS message parse error: {parse_err}")

            except asyncio.CancelledError:
                break
            except Exception as conn_err:
                logger.warning(f"AISStream connection dropped: {conn_err}. Reconnecting in 10s...")
                await asyncio.sleep(10.0)

    def get_live_vessels(
        self,
        bbox: Optional[str] = None,
        vessel_type: Optional[str] = None,
        limit: int = 250
    ) -> List[dict]:
        """Returns filtered list of active vessels."""
        results = list(self.vessels.values())

        # Filter by bounding box: min_lon,min_lat,max_lon,max_lat
        if bbox:
            try:
                parts = [float(x.strip()) for x in bbox.split(",")]
                if len(parts) == 4:
                    min_lon, min_lat, max_lon, max_lat = parts
                    results = [
                        v for v in results
                        if min_lat <= v["lat"] <= max_lat and min_lon <= v["lon"] <= max_lon
                    ]
            except Exception:
                pass

        if vessel_type and vessel_type.lower() != "all":
            vt_lower = vessel_type.lower()
            results = [v for v in results if vt_lower in v.get("type", "").lower()]

        # Strictly ensure vessels are only returned in ocean areas (no ships on land)
        try:
            from global_land_mask import globe
            results = [v for v in results if globe.is_ocean(v["lat"], v["lon"])]
        except Exception:
            pass

        return results[:limit]

    def get_vessel_by_mmsi(self, mmsi: str) -> Optional[dict]:
        """Returns vessel telemetry for a specific MMSI."""
        return self.vessels.get(str(mmsi))


# Singleton instance
_vessel_service_instance: Optional[VesselService] = None

def get_vessel_service() -> VesselService:
    global _vessel_service_instance
    if _vessel_service_instance is None:
        _vessel_service_instance = VesselService()
    return _vessel_service_instance
