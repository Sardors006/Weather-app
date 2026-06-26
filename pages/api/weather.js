export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { city, country } = req.query;

  if (!city) {
    return res.status(400).json({ error: 'City is required' });
  }

  try {
    // Using Open-Meteo API (free, no API key required)
    // First, get coordinates from city name and country
    let geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`;
    
    let geoResponse, geoData;

    if (country) {
      // Try with country filter first
      geoUrl += `&country=${encodeURIComponent(country)}`;
      geoResponse = await fetch(geoUrl);
      geoData = await geoResponse.json();

      // If no results with country filter, try without it
      if (!geoData.results || geoData.results.length === 0) {
        geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`;
        geoResponse = await fetch(geoUrl);
        geoData = await geoResponse.json();
      }
    } else {
      geoResponse = await fetch(geoUrl);
      geoData = await geoResponse.json();
    }

    if (!geoData.results || geoData.results.length === 0) {
      return res.status(404).json({ error: 'City not found' });
    }

    const location = geoData.results[0];
    const { latitude, longitude, name, country_code, country: countryName } = location;

    // Get weather data
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
    
    const weatherResponse = await fetch(weatherUrl);
    const weatherData = await weatherResponse.json();

    // Map weather codes to descriptions
    const weatherCodes = {
      0: { description: 'Clear sky', icon: '☀️' },
      1: { description: 'Mainly clear', icon: '🌤️' },
      2: { description: 'Partly cloudy', icon: '⛅' },
      3: { description: 'Overcast', icon: '☁️' },
      45: { description: 'Foggy', icon: '🌫️' },
      48: { description: 'Depositing rime fog', icon: '🌫️' },
      51: { description: 'Light drizzle', icon: '🌦️' },
      53: { description: 'Moderate drizzle', icon: '🌦️' },
      55: { description: 'Dense drizzle', icon: '🌦️' },
      61: { description: 'Slight rain', icon: '🌧️' },
      63: { description: 'Moderate rain', icon: '🌧️' },
      65: { description: 'Heavy rain', icon: '🌧️' },
      71: { description: 'Slight snow', icon: '🌨️' },
      73: { description: 'Moderate snow', icon: '🌨️' },
      75: { description: 'Heavy snow', icon: '❄️' },
      77: { description: 'Snow grains', icon: '🌨️' },
      80: { description: 'Slight rain showers', icon: '🌦️' },
      81: { description: 'Moderate rain showers', icon: '🌧️' },
      82: { description: 'Violent rain showers', icon: '⛈️' },
      85: { description: 'Slight snow showers', icon: '🌨️' },
      86: { description: 'Heavy snow showers', icon: '❄️' },
      95: { description: 'Thunderstorm', icon: '⛈️' },
      96: { description: 'Thunderstorm with hail', icon: '⛈️' },
      99: { description: 'Thunderstorm with heavy hail', icon: '⛈️' },
    };

    const currentWeather = weatherCodes[weatherData.current.weather_code] || { description: 'Unknown', icon: '🌡️' };

    res.status(200).json({
      city: name,
      country: country_code,
      countryName: countryName || country_code,
      current: {
        temperature: Math.round(weatherData.current.temperature_2m),
        humidity: weatherData.current.relative_humidity_2m,
        windSpeed: Math.round(weatherData.current.wind_speed_10m),
        description: currentWeather.description,
        icon: currentWeather.icon,
      },
      daily: {
        maxTemp: Math.round(weatherData.daily.temperature_2m_max[0]),
        minTemp: Math.round(weatherData.daily.temperature_2m_min[0]),
      },
    });
  } catch (error) {
    console.error('Weather API error:', error);
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
}
