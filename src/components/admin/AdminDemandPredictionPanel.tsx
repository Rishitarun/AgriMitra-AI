import React, { useState, useEffect, useCallback } from 'react';
import {
  MapPin,
  TrendingUp,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  Flame,
  Filter,
} from 'lucide-react';
import { APIProvider, Map as GoogleMap, AdvancedMarker, InfoWindow } from '@vis.gl/react-google-maps';
import { useApp } from '../../context/AppContext';
import { fetchAdminDemandPredictionApi } from '../../services/api';
import { KARNATAKA_DISTRICTS } from '../../data/mockData';
import { SimpleBarChart, SimplePieChart, SimpleLineChart } from '../AdminCharts';
import { getLocalizedDistrict } from '../../i18n/domainData';

export const AdminDemandPredictionPanel: React.FC = () => {
  const { language, t } = useApp();
  const [districtFilter, setDistrictFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [season, setSeason] = useState('Kharif');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [selectedPin, setSelectedPin] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const mapsApiKey = ((import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  const hasMapsKey = Boolean(mapsApiKey && !mapsApiKey.startsWith('MY_'));

  const loadDemand = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminDemandPredictionApi({
        district: districtFilter,
        category: categoryFilter,
        season,
        lang: language,
      });
      if (res.ok) {
        setData(res.data);
      } else {
        setError(res.data?.message || t.common.errorGeneric);
      }
    } finally {
      setLoading(false);
    }
  }, [districtFilter, categoryFilter, season, language, t.common.errorGeneric]);

  useEffect(() => {
    loadDemand();
  }, [loadDemand]);

  const pinColor = (level: string) => {
    if (level === 'High') return '#dc2626';
    if (level === 'Medium') return '#d97706';
    return '#059669';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-950">
            {t.admin.enterprise.demandTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.admin.enterprise.demandSub}
          </p>
        </div>
        <button
          onClick={loadDemand}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? t.loading : t.admin.analyzeBtn}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> {t.auth.district}
          </label>
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-emerald-600"
          >
            <option value="">{t.admin.allDistricts}</option>
            {KARNATAKA_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {getLocalizedDistrict(d, language)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            {t.admin.colCategory}
          </label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-emerald-600"
          >
            <option value="All">{t.admin.allCategories}</option>
            <option value="Pesticides">Pesticides & Crop Protection</option>
            <option value="Fertilizers">Fertilizers & Organic Inputs</option>
            <option value="Seeds">Certified Seeds</option>
            <option value="Equipment">Equipment & Irrigation</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            {t.cropRec.season}
          </label>
          <select
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-emerald-600"
          >
            <option value="Kharif">Kharif (Monsoon)</option>
            <option value="Rabi">Rabi (Post-Monsoon)</option>
            <option value="Summer">Summer (Dry / Irrigated)</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs">
          {error}
        </div>
      )}

      {data && (
        <>
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Top Demand District</p>
              <p className="text-2xl font-extrabold text-emerald-950 mt-1.5">
                {getLocalizedDistrict(data.summary.topDistrict, language)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                {data.season} seasonal priority hotspot
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Peak Input Category</p>
              <p className="text-lg font-extrabold text-emerald-950 mt-1.5 truncate">
                {data.summary.topCategory}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Historical orders + field reports
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Farmer Field Signals</p>
              <p className="text-3xl font-extrabold text-emerald-950 font-mono tabular-nums mt-1.5">
                {data.summary.totalFieldSignals}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Reports, disease & pest scans combined
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">High-Demand Products</p>
              <p className="text-3xl font-extrabold text-emerald-950 font-mono tabular-nums mt-1.5">
                {data.summary.highDemandCount}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                From {data.summary.totalUnitsOrdered} ordered units
              </p>
            </div>
          </div>

          {/* AI Regional Insight Banner */}
          <div className="bg-emerald-950 text-white rounded-2xl p-5 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Seasonal Demand Forecast Summary ({data.season})
              </h2>
              <p className="text-sm text-emerald-50 mt-1 leading-relaxed">
                {data.aiInsight}
              </p>
            </div>
          </div>

          {/* Interactive Google Map + District Demand Bars */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-700" />
                    <span>Karnataka Regional Demand Heatmap Pins</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Click a district marker to inspect historical orders, field signals & next-month demand
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-semibold">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" /> High</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" /> Med</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" /> Emerging</span>
                </div>
              </div>

              {hasMapsKey ? (
                <div className="w-full h-[380px] rounded-xl overflow-hidden border border-slate-200">
                  <APIProvider apiKey={mapsApiKey}>
                    <GoogleMap
                      defaultCenter={{ lat: 14.52, lng: 75.77 }}
                      defaultZoom={6.6}
                      mapId="DEMO_MAP_ID"
                      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                      gestureHandling="cooperative"
                      className="w-full h-full"
                    >
                      {(data.byDistrict || []).map((d: any) => (
                        <AdvancedMarker
                          key={d.district}
                          position={{ lat: d.lat, lng: d.lng }}
                          onClick={() => setSelectedPin(d)}
                        >
                          <div
                            className="px-2 py-1 rounded-lg text-[10px] font-bold text-white shadow-md border border-white cursor-pointer"
                            style={{ backgroundColor: pinColor(d.intensityLevel) }}
                          >
                            {d.district.slice(0, 8)} · {d.demandScore}
                          </div>
                        </AdvancedMarker>
                      ))}

                      {selectedPin && (
                        <InfoWindow
                          position={{ lat: selectedPin.lat, lng: selectedPin.lng }}
                          onCloseClick={() => setSelectedPin(null)}
                        >
                          <div className="p-1 text-xs text-slate-900 max-w-[220px] space-y-1">
                            <p className="font-extrabold text-emerald-950">
                              {getLocalizedDistrict(selectedPin.district, language)}
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Demand Index: <span className="font-mono font-bold">{selectedPin.demandScore}/100</span> ({selectedPin.intensityLevel})
                            </p>
                            <p className="text-[11px] text-slate-600">
                              Ordered Units: <span className="font-mono font-bold">{selectedPin.orderUnits}</span> · Signals: <span className="font-mono font-bold">{selectedPin.fieldSignals}</span>
                            </p>
                            <p className="text-[11px] text-emerald-800 font-semibold">
                              Next-Month Forecast: ~{selectedPin.predictedNextMonthUnits} units
                            </p>
                            <p className="text-[10px] text-slate-500">Top Product: {selectedPin.topProduct}</p>
                          </div>
                        </InfoWindow>
                      )}
                    </GoogleMap>
                  </APIProvider>
                </div>
              ) : (
                <div className="h-[380px] rounded-xl bg-slate-50 border border-slate-200 p-4 overflow-y-auto space-y-2.5">
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    Interactive district demand grid (add Google Maps browser key to render map tiles).
                  </p>
                  {(data.byDistrict || []).map((d: any) => (
                    <div key={d.district} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{getLocalizedDistrict(d.district, language)}</p>
                        <p className="text-[11px] text-slate-500">Top: {d.topProduct}</p>
                      </div>
                      <div className="text-right font-mono">
                        <span className="font-bold text-emerald-900">Score {d.demandScore}</span>
                        <p className="text-[11px] text-slate-500">Pred: {d.predictedNextMonthUnits} units</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-emerald-950 mb-4">
                  District-wise Demand Score (0–100 Index)
                </h3>
                <SimpleBarChart
                  color="#047857"
                  emptyText={t.admin.chartEmptyBar}
                  data={(data.byDistrict || []).map((d: any) => ({
                    label: getLocalizedDistrict(d.district, language),
                    value: d.demandScore,
                  }))}
                />
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-emerald-950 mb-4">
                  Predicted Monthly Units by Category ({data.season})
                </h3>
                <SimplePieChart
                  emptyText={t.admin.chartEmptyPie}
                  data={(data.byCategory || []).map((c: any) => ({
                    label: c.category,
                    value: c.predictedNextMonthUnits,
                  }))}
                />
              </div>
            </div>
          </div>

          {/* Historical + Predicted Monthly Trend */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <span>Historical Order Units & 3-Month Seasonal Demand Projection</span>
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">Units / Month</span>
            </div>
            <SimpleLineChart
              emptyText={t.admin.chartEmptyLine}
              data={(data.monthlyTrend || []).map((m: any) => ({
                label: m.label,
                value: m.value,
              }))}
            />
          </div>

          {/* High-Demand Products Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-600" />
                <span>High-Demand Pesticides, Fertilizers, Seeds & Inputs</span>
              </h3>
              <span className="text-[11px] text-slate-500">Ranked by orders + field disease/pest signals</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-emerald-950 text-white">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Product</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">Historical Units</th>
                    <th className="py-3 px-4 font-semibold">Field Signals</th>
                    <th className="py-3 px-4 font-semibold">Next-Quarter Forecast</th>
                    <th className="py-3 px-4 font-semibold">Current Stock</th>
                    <th className="py-3 px-4 font-semibold">Demand Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data.highDemandProducts || []).map((p: any, idx: number) => (
                    <tr key={p.productId} className="hover:bg-emerald-50/40">
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{p.name}</p>
                        <p className="text-[11px] text-slate-500">{p.brand}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{p.category}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-800">{p.historicalUnits}</td>
                      <td className="py-3 px-4 font-mono text-emerald-800 font-semibold">{p.fieldSignalBoost}</td>
                      <td className="py-3 px-4 font-mono font-extrabold text-emerald-950">
                        {p.predictedNextQuarterUnits} units
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-mono font-semibold ${p.stockWarning ? 'text-rose-700' : 'text-slate-700'}`}>
                          {p.currentStock}
                        </span>
                        {p.stockWarning && (
                          <span className="ml-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-semibold">
                            <AlertTriangle className="w-3 h-3" /> Check Stock
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded border font-semibold ${
                            idx < 3
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {idx < 3 ? 'Peak High Demand' : 'Elevated'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
