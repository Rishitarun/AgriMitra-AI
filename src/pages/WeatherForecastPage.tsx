import React, { useState, useEffect, useCallback } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { fetchLiveWeather } from '../services/api';
import { WeatherData } from '../types';
import { KARNATAKA_DISTRICTS } from '../data/mockData';
import {
  getLocalizedDistrict,
  localizeWeatherCondition,
  translateDbTerm,
} from '../i18n/domainData';
import {
  CloudSun,
  MapPin,
  Compass,
  Droplets,
  Wind,
  CloudRain,
  AlertTriangle,
  RefreshCw,
  Sun,
  Thermometer,
} from 'lucide-react';

export const WeatherForecastPage: React.FC = () => {
  const { language, farmer, t } = useApp();

  const [selectedDistrict, setSelectedDistrict] = useState(farmer.district || 'Mandya');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  const loadWeather = useCallback(async (district: string, lat?: number, lng?: number) => {
    setIsLoading(true);
    try {
      const data = await fetchLiveWeather(district, lat, lng);
      setWeather(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(selectedDistrict);
  }, [selectedDistrict, loadWeather]);

  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus(t.weather.gpsUnsupported);
      return;
    }
    setGeoStatus(t.weather.locatingGps);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setGeoStatus(`${t.weather.gpsFound} (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`);
        loadWeather(selectedDistrict, latitude, longitude);
      },
      (err) => {
        console.error(err);
        setGeoStatus(t.weather.gpsDenied);
      }
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-600 to-emerald-500 text-white flex items-center justify-center shrink-0 shadow-md">
                <CloudSun className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-bold text-sky-700 uppercase tracking-wider bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                  {t.weather.badge}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  {t.weather.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                  {t.weather.subtitle}
                </p>
              </div>
            </div>

            {/* Refresh */}
            <button
              onClick={() => loadWeather(selectedDistrict)}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition self-start sm:self-auto cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{t.retry}</span>
            </button>
          </div>
        </div>

        {/* Location selector bar */}
        <div className="bg-white rounded-2xl border border-emerald-100 p-4 mb-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <MapPin className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-xs font-bold text-slate-700 shrink-0">
              {t.weather.selectDistrict}
            </span>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="px-3 py-1.5 text-xs sm:text-sm font-semibold bg-emerald-50 text-emerald-950 border border-emerald-200 rounded-xl focus:outline-hidden cursor-pointer"
            >
              {KARNATAKA_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {getLocalizedDistrict(d, language)}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleUseGeolocation}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>{t.weatherWidget.useGps}</span>
          </button>
        </div>

        {geoStatus && (
          <p className="text-xs text-emerald-800 bg-emerald-50 px-4 py-2 rounded-xl mb-6 border border-emerald-200">
            {geoStatus}
          </p>
        )}

        {/* Weather Alerts */}
        {weather && weather.alerts && weather.alerts.length > 0 && (
          <div className="space-y-3 mb-6">
            {weather.alerts.map((alert, i) => (
              <div
                key={i}
                className={`p-4 rounded-2xl border flex items-start gap-3 shadow-xs ${
                  alert.type === 'critical'
                    ? 'bg-rose-50 border-rose-300 text-rose-950'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <h4 className="text-sm font-bold">
                    {alert.titleByLang?.[language] || (language === 'kn' ? alert.titleKn : alert.titleEn)}
                  </h4>
                  <p className="text-xs sm:text-sm mt-0.5">
                    {alert.descByLang?.[language] || (language === 'kn' ? alert.descKn : alert.descEn)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Current Weather Card */}
        {weather && (
          <div className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 rounded-3xl p-6 sm:p-8 text-white shadow-lg mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-emerald-600/60">
              <div>
                <span className="text-xs text-emerald-200 font-semibold uppercase tracking-wider">
                  {t.weather.currentConditions}
                </span>
                <h2 className="text-3xl sm:text-4xl font-black mt-1">
                  {getLocalizedDistrict(weather.district, language)}, {translateDbTerm('Karnataka', language)}
                </h2>
                <p className="text-sm text-emerald-100 font-medium mt-1">
                  {localizeWeatherCondition(weather, language)}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <Sun className="w-16 h-16 text-amber-300 animate-pulse" />
                <div>
                  <span className="text-5xl sm:text-6xl font-black tracking-tight">
                    {weather.temperature}°C
                  </span>
                  <p className="text-xs text-emerald-200 mt-1">
                    {t.weather.feelsLike} {weather.apparentTemperature}°C
                  </p>
                </div>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
              <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
                <div className="flex items-center gap-2 text-emerald-200 text-xs font-semibold mb-1">
                  <Droplets className="w-4 h-4" />
                  <span>{t.weatherWidget.humidity}</span>
                </div>
                <span className="text-xl sm:text-2xl font-bold">{weather.humidity}%</span>
              </div>

              <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
                <div className="flex items-center gap-2 text-emerald-200 text-xs font-semibold mb-1">
                  <CloudRain className="w-4 h-4" />
                  <span>{t.weatherWidget.rainProb}</span>
                </div>
                <span className="text-xl sm:text-2xl font-bold">{weather.precipitation} mm</span>
              </div>

              <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
                <div className="flex items-center gap-2 text-emerald-200 text-xs font-semibold mb-1">
                  <Wind className="w-4 h-4" />
                  <span>{t.weatherWidget.wind}</span>
                </div>
                <span className="text-xl sm:text-2xl font-bold">{weather.windSpeed} km/h</span>
              </div>

              <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
                <div className="flex items-center gap-2 text-emerald-200 text-xs font-semibold mb-1">
                  <Thermometer className="w-4 h-4" />
                  <span>{t.weather.statusLabel}</span>
                </div>
                <span className="text-xl sm:text-2xl font-bold">
                  {weather.temperature > 32 ? t.weather.warm : t.weather.mild}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 7-Day Forecast Grid */}
        {weather && (
          <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
            <h3 className="text-lg font-bold text-emerald-950 mb-4 pb-2 border-b border-emerald-50">
              {t.weatherWidget.sevenDay}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {weather.forecast.map((day, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl text-center border transition ${
                    idx === 0
                      ? 'bg-emerald-50/80 border-emerald-300'
                      : 'bg-slate-50/60 hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-800">
                    {day.dayByLang?.[language] || (language === 'kn' ? day.dayKn : day.dayEn)}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{day.date.slice(5)}</p>

                  <div className="my-2 flex justify-center text-emerald-600">
                    {day.rainProb > 40 ? (
                      <CloudRain className="w-6 h-6 text-sky-600" />
                    ) : (
                      <CloudSun className="w-6 h-6 text-amber-500" />
                    )}
                  </div>

                  <p className="text-xs font-bold text-slate-900">
                    {day.maxTemp}° / <span className="text-slate-400 font-normal">{day.minTemp}°</span>
                  </p>

                  <div className="mt-2 text-[10px] font-semibold text-sky-700 bg-sky-50 py-0.5 rounded-md">
                    🌧️ {day.rainProb}% {t.weather.rainSuffix}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
