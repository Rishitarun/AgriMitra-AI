import React, { useState, useEffect } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { MOCK_MARKET_PRICES } from '../data/mockData';
import { MarketPriceItem } from '../types';
import { getLocalizedMarketItem } from '../i18n/domainContent';
import { translateDbTerm } from '../i18n/domainData';
import {
  TrendingUp,
  MapPin,
  Sparkles,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, InfoWindow, useMap } from '@vis.gl/react-google-maps';

const MarketMapPanner: React.FC<{ target: { lat: number; lng: number } | null }> = ({ target }) => {
  const map = useMap();
  useEffect(() => {
    if (!map || !target) return;
    map.panTo(target);
  }, [map, target?.lat, target?.lng]);
  return null;
};

export const MarketPricesPage: React.FC = () => {
  const { language, t } = useApp();

  const [selectedCropId, setSelectedCropId] = useState<string>(MOCK_MARKET_PRICES[0].id);
  const [selectedMarketForMap, setSelectedMarketForMap] = useState<MarketPriceItem | null>(null);

  const selectedCrop = MOCK_MARKET_PRICES.find((m) => m.id === selectedCropId) || MOCK_MARKET_PRICES[0];
  const activeLoc = getLocalizedMarketItem(selectedCrop, language);
  const mapLoc = selectedMarketForMap ? getLocalizedMarketItem(selectedMarketForMap, language) : null;

  const mapsApiKey = ((import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  const hasMapsKey = Boolean(mapsApiKey && !mapsApiKey.startsWith('MY_'));
  const stateLabel = translateDbTerm('Karnataka', language);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-200">
              <TrendingUp className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.market.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.market.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.market.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Commodity Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mb-8">
          {MOCK_MARKET_PRICES.map((crop) => {
            const isSelected = crop.id === selectedCropId;
            const loc = getLocalizedMarketItem(crop, language);
            return (
              <button
                key={crop.id}
                onClick={() => {
                  setSelectedCropId(crop.id);
                  setSelectedMarketForMap(crop);
                }}
                className={`p-3.5 rounded-2xl text-left border transition cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-[1.02]'
                    : 'bg-white hover:bg-emerald-50/60 border-slate-200 text-slate-800'
                }`}
              >
                <div>
                  <span className={`text-[10px] uppercase font-bold block ${isSelected ? 'text-emerald-200' : 'text-slate-400'}`}>
                    {loc.districtName}
                  </span>
                  <h4 className="text-xs sm:text-sm font-extrabold truncate mt-0.5">
                    {loc.cropName}
                  </h4>
                </div>

                <div className="mt-2 pt-2 border-t border-current/15 flex items-baseline justify-between">
                  <span className="text-sm font-black">
                    ₹{crop.currentPrice}
                  </span>
                  <span
                    className={`text-[10px] font-bold flex items-center ${
                      crop.changePercent >= 0
                        ? isSelected ? 'text-emerald-200' : 'text-emerald-600'
                        : isSelected ? 'text-rose-200' : 'text-rose-600'
                    }`}
                  >
                    {crop.changePercent >= 0 ? '+' : ''}{crop.changePercent}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Crop Detail Hero */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-emerald-50">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {activeLoc.marketName}
                </span>
                <span className="text-xs text-slate-400">
                  {activeLoc.districtName}, {stateLabel}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-emerald-950 mt-1">
                {activeLoc.cropName}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-emerald-50 border border-emerald-200 px-5 py-3 rounded-2xl text-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase block">
                  {t.market.modalPrice}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-emerald-700">
                  ₹{selectedCrop.modalPrice}
                </span>
                <span className="text-[10px] text-slate-500 block">{t.common.perQuintal}</span>
              </div>

              <div className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">{t.market.minMax}</span>
                <span className="text-sm font-bold text-slate-800">
                  ₹{selectedCrop.minPrice} - ₹{selectedCrop.maxPrice}
                </span>
                <span className="text-[10px] text-slate-400 block">{t.common.perQuintal}</span>
              </div>
            </div>
          </div>

          {/* Historical Trend Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span>{t.market.trend30Title}</span>
                </h4>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {t.market.verifiedBadge}
                </span>
              </div>

              <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200">
                <div className="h-44 flex items-end justify-between gap-2 pt-6 px-2">
                  {selectedCrop.historicalTrend.map((point, i) => {
                    const minP = Math.min(...selectedCrop.historicalTrend.map((p) => p.price)) * 0.9;
                    const maxP = Math.max(...selectedCrop.historicalTrend.map((p) => p.price)) * 1.1;
                    const heightPercent = Math.max(15, Math.min(100, ((point.price - minP) / (maxP - minP)) * 100));

                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                        <span className="text-[10px] font-bold text-slate-600 group-hover:text-emerald-700 transition">
                          ₹{point.price}
                        </span>
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-full max-w-[36px] bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-lg group-hover:from-emerald-700 group-hover:to-emerald-500 transition-all shadow-xs"
                        />
                        <span className="text-[10px] text-slate-500 font-medium">
                          {point.date}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* AI 7-Day Price Forecast */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>{t.market.forecast7Title}</span>
                </h4>
                <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                  {t.market.estimatedBadge}
                </span>
              </div>

              <div className="bg-emerald-50/40 p-4 rounded-2xl border border-emerald-100">
                <div className="space-y-2">
                  {selectedCrop.aiForecast7Days.map((forecast, i) => (
                    <div
                      key={i}
                      className="bg-white p-2.5 rounded-xl border border-emerald-100/80 flex items-center justify-between text-xs shadow-2xs"
                    >
                      <span className="font-semibold text-slate-700">
                        {activeLoc.formatForecastDay(forecast.day)}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-black text-slate-900">
                          ₹{forecast.predictedPrice} / {t.profitPage.quintalUnit}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-0.5 ${
                            forecast.trend === 'up'
                              ? 'bg-emerald-100 text-emerald-800'
                              : forecast.trend === 'down'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {forecast.trend === 'up'
                            ? t.market.rising
                            : forecast.trend === 'down'
                            ? t.market.falling
                            : t.market.stable}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Google Maps APMC Market Locator */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-lg font-bold text-emerald-950 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                {t.market.mapTitle}
              </h3>
              <p className="text-xs text-slate-500">{t.market.mapSubtitle}</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200">
              {t.market.mapBadge}
            </span>
          </div>

          {hasMapsKey ? (
            <div className="rounded-2xl overflow-hidden border border-emerald-200 h-[380px] w-full relative">
              <APIProvider apiKey={mapsApiKey} libraries={['marker']} language={language} region="IN">
                <Map
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  mapId="DEMO_MAP_ID"
                  defaultCenter={{ lat: 14.5, lng: 75.8 }}
                  defaultZoom={7}
                  gestureHandling="greedy"
                  className="w-full h-full"
                >
                  <MarketMapPanner
                    target={
                      selectedMarketForMap
                        ? { lat: selectedMarketForMap.lat, lng: selectedMarketForMap.lng }
                        : null
                    }
                  />
                  {MOCK_MARKET_PRICES.map((m) => {
                    const mLoc = getLocalizedMarketItem(m, language);
                    return (
                      <AdvancedMarker
                        key={m.id}
                        position={{ lat: m.lat, lng: m.lng }}
                        onClick={() => setSelectedMarketForMap(m)}
                        title={mLoc.marketName}
                      />
                    );
                  })}

                  {selectedMarketForMap && mapLoc && (
                    <InfoWindow
                      position={{ lat: selectedMarketForMap.lat, lng: selectedMarketForMap.lng }}
                      onCloseClick={() => setSelectedMarketForMap(null)}
                    >
                      <div className="p-1 max-w-[200px] text-slate-800">
                        <h4 className="font-bold text-xs text-emerald-900">
                          {mapLoc.marketName}
                        </h4>
                        <p className="text-[11px] font-semibold mt-1">
                          {mapLoc.cropName}: ₹{selectedMarketForMap.currentPrice} / {t.profitPage.quintalUnit}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {mapLoc.districtName}, {stateLabel}
                        </p>
                      </div>
                    </InfoWindow>
                  )}
                </Map>
              </APIProvider>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{t.borewell.noMapsKeyWarn}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
