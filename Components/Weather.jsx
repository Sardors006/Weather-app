import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Weather = () => {
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWeather = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;

    setLoading(true);
    setError('');
    setWeather(null);

    try {
      const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}${country ? `&country=${encodeURIComponent(country)}` : ''}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch weather');
      }

      setWeather(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getBackgroundGradient = (icon) => {
    const gradients = {
      '☀️': 'from-amber-100 to-orange-200',
      '🌤️': 'from-sky-100 to-amber-100',
      '⛅': 'from-slate-100 to-gray-200',
      '☁️': 'from-gray-100 to-gray-300',
      '🌫️': 'from-gray-200 to-gray-300',
      '🌦️': 'from-blue-100 to-slate-200',
      '🌧️': 'from-blue-200 to-slate-300',
      '⛈️': 'from-slate-300 to-gray-400',
      '🌨️': 'from-blue-50 to-blue-200',
      '❄️': 'from-white to-blue-100',
      '🌡️': 'from-orange-100 to-red-100',
    };
    return gradients[icon] || 'from-blue-50 to-blue-100';
  };

  return (
    <>
    <h1 className="text-[45px] font-extrabold text-center mt-20">Ob-havo (Weather app)</h1>
    
    <div className="min-h-screen bg-gray-50 flex justify-center mt-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Search Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-xl shadow-sm p-4 mb-4"
        >
          <form onSubmit={fetchWeather} className="space-y-3">
            <div>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Shahar va Davlat nomi (City and country)"
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent transition-all text-sm"
              />
            </div>
            <div>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer py-2 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? 'Yuklanmoqda...' : 'Ob-havo ma\'lumotlari'}
            </motion.button>
          </form>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4"
            >
              <p className="text-red-600 text-center text-sm">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Weather Card */}
        <AnimatePresence>
          {weather && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.5 }}
              className={`bg-gradient-to-br ${getBackgroundGradient(weather.current.icon)} rounded-2xl p-6 shadow-lg`}
            >
              {/* Location */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center mb-4"
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-1">
                  {weather.city}
                </h2>
                <p className="text-sm text-gray-600">
                  {weather.countryName}
                </p>
              </motion.div>

              {/* Main Weather */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                className="text-center mb-6"
              >
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                  className="text-6xl mb-3"
                >
                  {weather.current.icon}
                </motion.div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-5xl font-bold text-gray-800 mb-2"
                >
                  {weather.current.temperature}°C
                </motion.div>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-lg text-gray-600 capitalize"
                >
                  {weather.current.description}
                </motion.p>
              </motion.div>

              {/* Weather Details */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="grid grid-cols-3 gap-3"
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-white/50 backdrop-blur-sm rounded-lg p-3 text-center"
                >
                  <p className="text-gray-500 text-xs mb-1">Namlik</p>
                  <p className="text-gray-800 text-xl font-bold">{weather.current.humidity}%</p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-white/50 backdrop-blur-sm rounded-lg p-3 text-center"
                >
                  <p className="text-gray-500 text-xs mb-1">Shamol</p>
                  <p className="text-gray-800 text-xl font-bold">{weather.current.windSpeed} km/h</p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-white/50 backdrop-blur-sm rounded-lg p-3 text-center"
                >
                  <p className="text-gray-500 text-xs mb-1">Max/Min</p>
                  <p className="text-gray-800 text-xl font-bold">
                    {weather.daily.maxTemp}°/{weather.daily.minTemp}°
                  </p>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading Animation */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex justify-center">
                <motion.div
                  animate={{
                    rotate: 360,
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="text-5xl"
                >
                  🌤️
                </motion.div>
              </div>
              <p className="text-gray-600 text-center mt-3 text-sm">Ob-havo ma'lumotlari yuklanmoqda...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
    </>
  );
};

export default Weather;
