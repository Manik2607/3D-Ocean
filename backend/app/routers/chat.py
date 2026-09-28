"""
Chat Router: OceanAI Gemini Copilot API Endpoint
SIH 2026 Problem Statement #26067
"""

import logging
from typing import List, Optional
import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from ..config import settings
from ..services.model_service import get_model_service
from ..services.argo_service import get_argo_service
from ..services.glider_service import get_glider_service

logger = logging.getLogger("OceanBackend.Chat")

router = APIRouter(prefix="/chat", tags=["Chat"])

SYSTEM_KNOWLEDGE_BASE = """
You are "OceanAI", the intelligent oceanographic assistant and digital-twin copilot for the "INCOIS 3D Ocean Visualization & Analytics Platform".
Developed for Smart India Hackathon (SIH 2026) — Problem Statement #26067 in collaboration with INCOIS (Indian National Centre for Ocean Information Services), Ministry of Earth Sciences (MoES), Government of India, and CMEMS (Copernicus Marine Environment Monitoring Service).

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
   - Variables: thetao (Temperature °C), so (Salinity PSU), uo (Eastward current m/s), vo (Northward current m/s), speed (m/s).

2. **INCOIS Argo Profiling Floats (argo_incois_indian_ocean_2026_index.csv)**:
   - 123 active autonomous robotic profiling floats across the Indian Ocean basin.
   - Over 2,400 physical vertical CTD profiles (Conductivity, Temperature, Depth).
   - Cycle: Drift at 1,000m parking depth for ~10 days, descend to 2,000m, ascend to surface while sampling, transmit data via satellite.

3. **Autonomous Underwater Gliders (glider_2026_indian_ocean_index.csv)**:
   - Mission platforms R6801558 and R8901048.
   - Over 2,900 high-frequency sawtooth dive soundings.
   - Measures CTD and DOXY (Dissolved Oxygen in µmol/kg), tracking hypoxia and oxygen minimum zones (OMZ).

### PLATFORM ROUTES:
- `/` -> Mission Control Dashboard ([NAV:/|Dashboard])
- `/explorer` -> 3D CesiumJS Globe & Depth Slicer down to 2,000m ([NAV:/explorer|3D Explorer])
- `/comparison` -> Model vs In-situ Observation Colocation & RMSE/Bias Scorecard ([NAV:/comparison|Model vs Obs])
- `/alerts` -> Marine Heatwaves (MHW), Somali Jet shear, and Coastal Hypoxia alerts ([NAV:/alerts|Marine Alerts])
- `/analytics` -> Hovmöller diagrams & ocean stratification ([NAV:/analytics|Analytics])
- `/data` -> Data Catalog & NetCDF downloads ([NAV:/data|Data Catalog])
- `/about` -> Project info & architecture ([NAV:/about|About Project])
"""


class ChatMessage(BaseModel):
    role: str = Field(..., description="Role: 'user' or 'model'")
    text: str = Field(..., description="Message text")


class ChatRequest(BaseModel):
    message: str = Field(..., description="The user's input query")
    history: Optional[List[ChatMessage]] = Field(default=[], description="Previous conversation messages")
    page_context: Optional[str] = Field(default="/", description="Current frontend pathname")


class ChatResponse(BaseModel):
    reply: str
    model: str
    status: str = "success"


@router.post("", response_model=ChatResponse)
async def chat_with_gemini(req: ChatRequest):
    """
    Direct proxy to Google Gemini Flash API with rich application context.
    """
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    # Collect live backend stats if services are ready
    argo_count = 123
    glider_count = 2
    try:
        argo_svc = get_argo_service()
        if hasattr(argo_svc, "floats") and argo_svc.floats:
            argo_count = len(argo_svc.floats)
    except Exception:
        pass

    try:
        glider_svc = get_glider_service()
        if hasattr(glider_svc, "gliders") and glider_svc.gliders:
            glider_count = len(glider_svc.gliders)
    except Exception:
        pass

    live_context = f"""
### LIVE RUNTIME CONTEXT:
- Active User Page: {req.page_context}
- Active Argo Profiling Floats: {argo_count}
- Active Underwater Gliders: {glider_count}
- CMEMS Model Depth Levels: 36 levels (0.5m to 2000m)
- Status: Live operational feed
"""

    system_instruction = f"{SYSTEM_KNOWLEDGE_BASE}\n{live_context}"

    # Build contents array
    contents = []
    if req.history:
        for m in req.history[-8:]:
            r = "user" if m.role in ["user", "human"] else "model"
            contents.append({"role": r, "parts": [{"text": m.text}]})

    # Add current user message
    contents.append({"role": "user", "parts": [{"text": req.message}]})

    payload = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": contents,
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 1024,
            "topP": 0.95,
        },
    }

    headers = {
        "Content-Type": "application/json",
        "X-goog-api-key": settings.GEMINI_API_KEY,
    }

    max_retries = 3
    last_err_msg = ""

    async with httpx.AsyncClient(timeout=30.0) as client:
        for attempt in range(1, max_retries + 1):
            try:
                res = await client.post(settings.GEMINI_API_URL, headers=headers, json=payload)
                if res.status_code == 200:
                    data = res.json()
                    candidate = data.get("candidates", [{}])[0]
                    parts = candidate.get("content", {}).get("parts", [])
                    reply_text = "\n".join([p.get("text", "") for p in parts if p.get("text")]).strip()
                    if not reply_text:
                        reply_text = "I received your question, but no response was returned by the model."
                    return ChatResponse(reply=reply_text, model=settings.GEMINI_MODEL)

                # If 503 or transient rate limit
                if res.status_code in [503, 429]:
                    logger.warning(f"Gemini API returned {res.status_code} (attempt {attempt}/{max_retries})")
                    if attempt < max_retries:
                        import asyncio
                        await asyncio.sleep(attempt * 1.5)
                        continue

                err_json = res.json() if res.headers.get("content-type", "").startswith("application/json") else {}
                last_err_msg = err_json.get("error", {}).get("message", f"Gemini error {res.status_code}")
                break
            except Exception as e:
                logger.error(f"Error calling Gemini: {e}")
                last_err_msg = str(e)
                if attempt < max_retries:
                    import asyncio
                    await asyncio.sleep(attempt * 1.2)

    raise HTTPException(status_code=502, detail=f"Failed to communicate with Gemini API: {last_err_msg}")
