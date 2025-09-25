import React, { useState } from 'react';
import { searchLocation, getWeatherData } from '../services/weatherService';

const SearchBar = ({ onWeatherUpdate, onLoadingUpdate, onErrorUpdate }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleInputChange = async (e) => {
    const value = e.target.value;
    setQuery(value);
    
    if (value.length > 2) {
      try {
        const locations = await searchLocation(value);
        setSuggestions(locations.slice(0, 5)); // Limit to 5 suggestions
        setShowSuggestions(true);
      } catch (error) {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleLocationSelect = async (location) => {
    setQuery(`${location.city}, ${location.state}`);
    setShowSuggestions(false);
    setSuggestions([]);
    
    await fetchWeatherData(location.coordinates);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    // If we have suggestions, use the first one
    if (suggestions.length > 0) {
      await handleLocationSelect(suggestions[0]);
    } else {
      // Try to search for the location
      try {
        onLoadingUpdate(true);
        onErrorUpdate(null);
        
        const locations = await searchLocation(query);
        if (locations.length > 0) {
          await fetchWeatherData(locations[0].coordinates);
        } else {
          onErrorUpdate('Location not found. Please try a different search term.');
        }
      } catch (error) {
        onErrorUpdate('Error searching for location. Please try again.');
      } finally {
        onLoadingUpdate(false);
      }
    }
  };

  const fetchWeatherData = async (coordinates) => {
    try {
      onLoadingUpdate(true);
      onErrorUpdate(null);
      
      const weatherData = await getWeatherData(coordinates.lat, coordinates.lon);
      onWeatherUpdate(weatherData);
    } catch (error) {
      console.error('Weather fetch error:', error);
      onErrorUpdate('Unable to fetch weather data. Please try again.');
    } finally {
      onLoadingUpdate(false);
    }
  };

  return (
    <div className="search-container">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-container">
          <i className="fas fa-search search-icon"></i>
          <input
            type="text"
            value={query}
            onChange={handleInputChange}
            placeholder="Search for a city..."
            className="search-input"
          />
          <button type="submit" className="search-button">
            <i className="fas fa-arrow-right"></i>
          </button>
        </div>
        
        {showSuggestions && suggestions.length > 0 && (
          <div className="suggestions-container">
            {suggestions.map((location, index) => (
              <div
                key={index}
                className="suggestion-item"
                onClick={() => handleLocationSelect(location)}
              >
                <i className="fas fa-map-marker-alt"></i>
                <span>{location.city}, {location.state}</span>
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );
};

export default SearchBar;