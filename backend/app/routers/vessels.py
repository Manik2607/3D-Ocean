"""
vessels.py - FastAPI Router for Real-Time AIS Maritime Vessel Telemetry.
"""

import logging
from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from app.services.vessel_service import get_vessel_service

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/vessels",
    tags=["Maritime Vessels (AIS)"],
)


@router.get(
    "/live",
    summary="Get real-time maritime vessel positions",
    description="Returns live maritime vessels across the Indian Ocean (Arabian Sea, Bay of Bengal, EEZ) via AISStream.",
)
async def get_live_vessels(
    bbox: Optional[str] = Query(
        None,
        description="Bounding box filter in format 'min_lon,min_lat,max_lon,max_lat'",
        example="60.0,-10.0,100.0,25.0",
    ),
    vessel_type: Optional[str] = Query(
        None,
        description="Filter by vessel type (e.g., 'Cargo', 'Tanker', 'Research', 'Passenger', 'Fishing')",
    ),
    limit: int = Query(
        250,
        ge=1,
        le=1000,
        description="Maximum number of vessels to return",
    ),
):
    service = get_vessel_service()
    vessels = service.get_live_vessels(bbox=bbox, vessel_type=vessel_type, limit=limit)
    is_live = any(v.get("source") == "live_ais" for v in vessels)
    return {
        "status": "success",
        "count": len(vessels),
        "source": "live_ais" if is_live else "simulated_physics",
        "has_api_key": bool(service.api_key),
        "vessels": vessels,
    }


@router.get(
    "/{mmsi}",
    summary="Get specific vessel telemetry by MMSI",
)
async def get_vessel_by_mmsi(mmsi: str):
    service = get_vessel_service()
    vessel = service.get_vessel_by_mmsi(mmsi)
    if not vessel:
        raise HTTPException(
            status_code=404,
            detail=f"Vessel with MMSI '{mmsi}' not found in active tracking registry.",
        )
    return {
        "status": "success",
        "vessel": vessel,
    }
