import requests
import os
from datetime import datetime, timedelta
from app.database import weather_cache_col


API_KEY = os.getenv("OPENWEATHER_API_KEY")
CITY = os.getenv("HOSPITAL_CITY", "Hyderabad")
LAT = os.getenv("HOSPITAL_LAT", "17.3850")
LON = os.getenv("HOSPITAL_LON", "78.4867")


def get_travel_advisory(condition: str, wind_speed: float) -> str:
    condition_lower = condition.lower()
    if "thunderstorm" in condition_lower:
        return "⚡ Thunderstorm alert – avoid travel if possible"
    elif "rain" in condition_lower or "drizzle" in condition_lower:
        return "🌧️ Rainy conditions – carry an umbrella, drive carefully"
    elif "snow" in condition_lower:
        return "❄️ Snowy roads – travel with extreme caution"
    elif "fog" in condition_lower or "mist" in condition_lower:
        return "🌫️ Low visibility – drive slowly and use headlights"
    elif wind_speed > 10:
        return "💨 Strong winds – be cautious while travelling"
    elif "clear" in condition_lower or "sun" in condition_lower:
        return "☀️ Clear weather – good time to travel"
    elif "cloud" in condition_lower:
        return "⛅ Cloudy but safe – good conditions for travel"
    else:
        return "🏥 Check local conditions before travelling"


def fetch_weather():
    # Check cache (valid for 30 minutes)
    cached = weather_cache_col.find_one({"city": CITY})
    if cached:
        cached_time = cached.get("cached_at")
        if cached_time and datetime.utcnow() - cached_time < timedelta(minutes=30):
            return cached["data"]

    url = f"https://api.openweathermap.org/data/2.5/weather?lat={LAT}&lon={LON}&appid={API_KEY}&units=metric"
    response = requests.get(url, timeout=10)
    response.raise_for_status()
    data = response.json()

    condition = data["weather"][0]["main"]
    wind_speed = data["wind"]["speed"]

    weather = {
        "city": data["name"],
        "temperature": round(data["main"]["temp"], 1),
        "feels_like": round(data["main"]["feels_like"], 1),
        "condition": condition,
        "description": data["weather"][0]["description"].title(),
        "humidity": data["main"]["humidity"],
        "wind_speed": wind_speed,
        "icon": data["weather"][0]["icon"],
        "travel_advisory": get_travel_advisory(condition, wind_speed),
    }

    # Update cache
    weather_cache_col.update_one(
        {"city": CITY},
        {"$set": {"data": weather, "cached_at": datetime.utcnow()}},
        upsert=True,
    )
    return weather
