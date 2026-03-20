import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Thermometer, Wind, Droplets, AlertTriangle } from 'lucide-react';
import './WeatherCard.css';

export default function WeatherCard() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/weather/')
      .then(r => setWeather(r.data))
      .catch(() => setError('Unable to load weather data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="weather-card card"><div className="spinner" /></div>;
  if (error) return null;

  const iconUrl = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;

  return (
    <div className="weather-card card">
      <div className="weather-header">
        <div className="weather-location">
          <span className="weather-city">📍 {weather.city}</span>
          <span className="weather-label">Hospital Location</span>
        </div>
        <img src={iconUrl} alt={weather.condition} className="weather-icon" />
      </div>

      <div className="weather-main">
        <span className="weather-temp">{weather.temperature}°C</span>
        <span className="weather-condition">{weather.description}</span>
      </div>

      <div className="weather-stats">
        <div className="weather-stat">
          <Thermometer size={14} />
          <span>Feels {weather.feels_like}°C</span>
        </div>
        <div className="weather-stat">
          <Droplets size={14} />
          <span>{weather.humidity}% humidity</span>
        </div>
        <div className="weather-stat">
          <Wind size={14} />
          <span>{weather.wind_speed} m/s</span>
        </div>
      </div>

      <div className="weather-advisory">
        <AlertTriangle size={14} />
        <span>{weather.travel_advisory}</span>
      </div>
    </div>
  );
}
