// Weather Service for National Weather Service API
// Documentation: https://www.weather.gov/documentation/services-web-api

const BASE_URL = 'https://api.weather.gov';

// Geocoding service for location search (using a fallback service)
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

// Search for locations using geocoding
export const searchLocation = async (query) => {
  try {
    const response = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=10&language=en&format=json`);
    
    if (!response.ok) {
      throw new Error('Failed to search location');
    }
    
    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
      return [];
    }
    
    return data.results.map(result => ({
      city: result.name,
      state: result.admin1 || result.country || '',
      coordinates: {
        lat: result.latitude,
        lon: result.longitude
      }
    }));
  } catch (error) {
    console.error('Location search error:', error);
    throw error;
  }
};

// Get weather data from National Weather Service
export const getWeatherData = async (lat, lon) => {
  try {
    // First, get the grid point information
    const pointResponse = await fetch(`${BASE_URL}/points/${lat},${lon}`);
    
    if (!pointResponse.ok) {
      throw new Error('Failed to get weather grid point');
    }
    
    const pointData = await pointResponse.json();
    const properties = pointData.properties;
    
    // Get current conditions from the nearest observation station
    let currentWeather = null;
    try {
      const stationsResponse = await fetch(properties.observationStations);
      if (stationsResponse.ok) {
        const stationsData = await stationsResponse.json();
        if (stationsData.features && stationsData.features.length > 0) {
          const firstStation = stationsData.features[0].id;
          const observationResponse = await fetch(`${firstStation}/observations/latest`);
          if (observationResponse.ok) {
            const observationData = await observationResponse.json();
            currentWeather = parseCurrentWeather(observationData.properties);
          }
        }
      }
    } catch (error) {
      console.warn('Could not fetch current observations:', error);
    }
    
    // Get forecast data
    const forecastResponse = await fetch(properties.forecast);
    if (!forecastResponse.ok) {
      throw new Error('Failed to get forecast data');
    }
    
    const forecastData = await forecastResponse.json();
    const forecast = parseForecast(forecastData.properties.periods);
    
    // If we couldn't get current weather from observations, use the first forecast period
    if (!currentWeather && forecast.length > 0) {
      currentWeather = {
        temperature: forecast[0].temperature,
        condition: forecast[0].condition,
        time: new Date().toISOString(),
        windSpeed: forecast[0].windSpeed || 'N/A',
        humidity: 'N/A',
        visibility: 'N/A',
        feelsLike: forecast[0].temperature
      };
    }
    
    return {
      location: `${properties.relativeLocation?.properties?.city || 'Unknown'}, ${properties.relativeLocation?.properties?.state || 'Unknown'}`,
      current: currentWeather,
      forecast: forecast
    };
    
  } catch (error) {
    console.error('Weather data error:', error);
    throw new Error('Unable to fetch weather data for this location');
  }
};

// Parse current weather from observation data
const parseCurrentWeather = (properties) => {
  const tempC = properties.temperature?.value;
  const tempF = tempC ? Math.round((tempC * 9/5) + 32) : null;
  
  const windSpeedMps = properties.windSpeed?.value;
  const windSpeedMph = windSpeedMps ? Math.round(windSpeedMps * 2.237) : null;
  
  const visibilityM = properties.visibility?.value;
  const visibilityMiles = visibilityM ? Math.round(visibilityM * 0.000621371 * 10) / 10 : null;
  
  const humidity = properties.relativeHumidity?.value;
  
  return {
    temperature: tempF,
    condition: properties.textDescription || 'Unknown',
    time: properties.timestamp,
    windSpeed: windSpeedMph ? `${windSpeedMph} mph` : 'N/A',
    humidity: humidity ? `${Math.round(humidity)}%` : 'N/A',
    visibility: visibilityMiles ? `${visibilityMiles} mi` : 'N/A',
    feelsLike: tempF // NWS doesn't provide heat index in this endpoint
  };
};

// Parse forecast data
const parseForecast = (periods) => {
  const dailyForecast = [];
  
  // Group periods by date to get daily highs and lows
  const groupedByDate = {};
  
  periods.forEach(period => {
    const date = period.startTime.split('T')[0];
    
    if (!groupedByDate[date]) {
      groupedByDate[date] = {
        date: period.startTime,
        periods: []
      };
    }
    
    groupedByDate[date].periods.push(period);
  });
  
  // Process each day
  Object.values(groupedByDate).forEach(day => {
    const dayPeriods = day.periods;
    const dayPeriod = dayPeriods.find(p => p.isDaytime) || dayPeriods[0];
    const nightPeriod = dayPeriods.find(p => !p.isDaytime);
    
    const high = Math.max(...dayPeriods.map(p => p.temperature));
    const low = Math.min(...dayPeriods.map(p => p.temperature));
    
    dailyForecast.push({
      date: day.date,
      high: high,
      low: low,
      condition: dayPeriod.shortForecast,
      windSpeed: dayPeriod.windSpeed,
      windDirection: dayPeriod.windDirection,
      detailedForecast: dayPeriod.detailedForecast
    });
  });
  
  return dailyForecast.slice(0, 7); // Return 7 days
};