import React from 'react';

const WeatherDisplay = ({ weatherData }) => {
  if (!weatherData) return null;

  const { location, current, forecast } = weatherData;

  const getWeatherIcon = (condition) => {
    const iconMap = {
      'clear': 'fas fa-sun',
      'sunny': 'fas fa-sun',
      'partly cloudy': 'fas fa-cloud-sun',
      'cloudy': 'fas fa-cloud',
      'overcast': 'fas fa-cloud',
      'rain': 'fas fa-cloud-rain',
      'showers': 'fas fa-cloud-rain',
      'thunderstorm': 'fas fa-bolt',
      'snow': 'fas fa-snowflake',
      'fog': 'fas fa-smog',
      'mist': 'fas fa-smog',
      'default': 'fas fa-cloud'
    };

    const conditionLower = condition?.toLowerCase() || '';
    for (const [key, icon] of Object.entries(iconMap)) {
      if (conditionLower.includes(key)) {
        return icon;
      }
    }
    return iconMap.default;
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="weather-display">
      <div className="current-weather">
        <div className="location-info">
          <h2 className="location-name">
            <i className="fas fa-map-marker-alt"></i>
            {location}
          </h2>
          <p className="update-time">
            Last updated: {formatTime(current.time)}
          </p>
        </div>

        <div className="current-conditions">
          <div className="temperature-section">
            <div className="main-temp">
              <i className={getWeatherIcon(current.condition)}></i>
              <span className="temperature">{current.temperature}°F</span>
            </div>
            <div className="condition-text">{current.condition}</div>
          </div>

          <div className="weather-details">
            <div className="detail-item">
              <i className="fas fa-eye"></i>
              <span className="detail-label">Visibility</span>
              <span className="detail-value">{current.visibility || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <i className="fas fa-tint"></i>
              <span className="detail-label">Humidity</span>
              <span className="detail-value">{current.humidity || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <i className="fas fa-wind"></i>
              <span className="detail-label">Wind</span>
              <span className="detail-value">{current.windSpeed || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <i className="fas fa-thermometer-half"></i>
              <span className="detail-label">Feels Like</span>
              <span className="detail-value">{current.feelsLike || current.temperature}°F</span>
            </div>
          </div>
        </div>
      </div>

      {forecast && forecast.length > 0 && (
        <div className="forecast-section">
          <h3 className="forecast-title">
            <i className="fas fa-calendar-alt"></i>
            7-Day Forecast
          </h3>
          <div className="forecast-grid">
            {forecast.slice(0, 7).map((day, index) => (
              <div key={index} className="forecast-item">
                <div className="forecast-date">{formatDate(day.date)}</div>
                <div className="forecast-icon">
                  <i className={getWeatherIcon(day.condition)}></i>
                </div>
                <div className="forecast-temps">
                  <span className="high-temp">{day.high}°</span>
                  <span className="low-temp">{day.low}°</span>
                </div>
                <div className="forecast-condition">{day.condition}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WeatherDisplay;