from fastapi import APIRouter, HTTPException
from app.services.weather_service import fetch_weather

router = APIRouter(prefix="/weather", tags=["Weather"])


@router.get("/")
def get_weather():
    try:
        return fetch_weather()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Weather service unavailable: {str(e)}")
