import React, { useState } from 'react';
import SearchBar from './components/SearchBar';
import WeatherDisplay from './components/WeatherDisplay';
import LoadingSpinner from './components/LoadingSpinner';

const App = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleWeatherUpdate = (data) => {
    setWeatherData(data);
  };

  const handleLoadingUpdate = (isLoading) => {
    setLoading(isLoading);
  };

  const handleErrorUpdate = (errorMessage) => {
    setError(errorMessage);
  };

  return (
    <div className="app">
      <div className="app-container">
        <header className="app-header">
          <h1 className="app-title">
            <i className="fas fa-cloud-sun"></i>
            Weather Station
          </h1>
          <p className="app-subtitle">Discover weather conditions anywhere</p>
        </header>

        <SearchBar 
          onWeatherUpdate={handleWeatherUpdate}
          onLoadingUpdate={handleLoadingUpdate}
          onErrorUpdate={handleErrorUpdate}
        />

        {loading && <LoadingSpinner />}
        
        {error && (
          <div className="error-message">
            <i className="fas fa-exclamation-triangle"></i>
            {error}
          </div>
        )}

        {weatherData && !loading && !error && (
          <WeatherDisplay weatherData={weatherData} />
        )}

        {!weatherData && !loading && !error && (
          <div className="welcome-message">
            <i className="fas fa-search-location"></i>
            <p>Search for a city to see current weather conditions</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;