import React, { useEffect, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { analyzeBorewellApi } from '../services/api';
import { BorewellAnalysisResponse, BorewellCandidateZone } from '../types';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Database,
  Droplets,
  Layers,
  Loader2,
  MapPin,
  Mountain,
  Pentagon,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';

interface PolygonOverlayProps {
  paths: Array<{ lat: number; lng: number }>;
}

const FarmPolygonOverlay: React.FC<PolygonOverlayProps> = ({ paths }) => {
  const map = useMap();

  useEffect(() => {
    const gMaps = (window as any).google?.maps;
    if (!map || !gMaps?.Polygon || paths.length < 2) return;
    const polygon = new gMaps.Polygon({
      paths,
      strokeColor: '#059669',
      strokeOpacity: 0.9,
      strokeWeight: 2.5,
      fillColor: '#10b981',
      fillOpacity: 0.2,
    });
    polygon.setMap(map);
    return () => {
      polygon.setMap(null);
    };
  }, [map, paths]);

  return null;
};

const MapViewportSync: React.FC<{ center: { lat: number; lng: number } }> = ({ center }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    map.panTo(center);
  }, [map, center.lat, center.lng]);

  return null;
};

interface ZoneMarkerProps {
  zone: BorewellCandidateZone;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
  elevationUnit: string;
}

const ZoneMarker: React.FC<ZoneMarkerProps> = ({
  zone,
  isSelected,
  onSelect,
  onClose,
  elevationUnit,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const colors =
    zone.potentialLevel === 'High'
      ? { background: '#16a34a', borderColor: '#14532d', glyphColor: '#ffffff' }
      : zone.potentialLevel === 'Moderate'
        ? { background: '#f59e0b', borderColor: '#92400e', glyphColor: '#ffffff' }
        : { background: '#ef4444', borderColor: '#991b1b', glyphColor: '#ffffff' };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: zone.lat, lng: zone.lng }}
        onClick={onSelect}
        title={zone.label}
      >
        <Pin
          background={colors.background}
          borderColor={colors.borderColor}
          glyphColor={colors.glyphColor}
          scale={1.15}
        />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose}>
          <div className="p-1 max-w-[230px] text-slate-800 space-y-1">
            <p className="font-bold text-xs text-emerald-950">{zone.label}</p>
            <p className="text-[11px] font-semibold">
              {zone.potentialLevel} ({zone.score}/100)
            </p>
            <p className="text-[11px] text-slate-600">
              {zone.elevationMeters} {elevationUnit}
              {zone.distanceToWaterKm !== null ? ` • ${zone.distanceToWaterKm} km` : ''}
            </p>
            <p className="text-[10px] text-slate-600 leading-snug">{zone.rationale}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface WaterFeatureMarkerProps {
  feature: { name: string; type: string; lat: number; lng: number; distanceKm: number };
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}

const WaterFeatureMarker: React.FC<WaterFeatureMarkerProps> = ({
  feature,
  isSelected,
  onSelect,
  onClose,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: feature.lat, lng: feature.lng }}
        onClick={onSelect}
        title={`${feature.name} (${feature.type})`}
      >
        <Pin background="#0284c7" borderColor="#0369a1" glyphColor="#ffffff" scale={0.85} />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose}>
          <div className="p-1 max-w-[220px] text-slate-800 space-y-1">
            <p className="font-bold text-xs text-sky-950">{feature.name}</p>
            <p className="text-[11px] capitalize text-sky-700 font-semibold">
              {feature.type} • {feature.distanceKm} km
            </p>
            <p className="text-[10px] text-slate-500">
              {feature.lat.toFixed(5)}, {feature.lng.toFixed(5)}
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const BorewellDetectionPage: React.FC = () => {
  const { language, t, farmer } = useApp();

  const mapsApiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  const hasMapsKey = Boolean(mapsApiKey && !mapsApiKey.startsWith('MY_'));

  const [locationQuery, setLocationQuery] = useState(
    farmer.village && farmer.district
      ? `${farmer.village}, ${farmer.district}, Karnataka`
      : 'Tumakuru, Karnataka'
  );
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({
    lat: 13.3379,
    lng: 77.101,
  });
  const [interactionMode, setInteractionMode] = useState<'pin' | 'polygon'>('pin');
  const [pinPosition, setPinPosition] = useState<{ lat: number; lng: number } | null>({
    lat: 13.3379,
    lng: 77.101,
  });
  const [boundaryPolygon, setBoundaryPolygon] = useState<Array<{ lat: number; lng: number }>>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [selectedWaterIdx, setSelectedWaterIdx] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<BorewellAnalysisResponse | null>(null);

  const runAnalysis = async (useSearchQuery: boolean) => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    setSelectedZoneId(null);
    setSelectedWaterIdx(null);

    try {
      const payload =
        useSearchQuery
          ? { locationQuery }
          : interactionMode === 'polygon' && boundaryPolygon.length >= 3
            ? { locationQuery, boundaryPolygon }
            : {
                locationQuery,
                lat: pinPosition?.lat ?? mapCenter.lat,
                lng: pinPosition?.lng ?? mapCenter.lng,
              };

      const res = await analyzeBorewellApi(payload, language);
      if (!res.ok || res.data?.error) {
        setErrorMsg(res.data?.message || t.common.errorGeneric);
      } else {
        const data = res.data as BorewellAnalysisResponse;
        if (data.mapsQuotaExceeded) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setResult(data);
        if (data.center) {
          setMapCenter(data.center);
          if (useSearchQuery) {
            setPinPosition(data.center);
          }
        }
      }
    } catch (err: any) {
      setErrorMsg(err?.message || t.common.errorGeneric);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleMapClick = (ev: any) => {
    const latLng = ev?.detail?.latLng;
    if (!latLng) return;
    const pt = { lat: Number(latLng.lat), lng: Number(latLng.lng) };
    if (interactionMode === 'polygon') {
      setBoundaryPolygon((prev) => [...prev, pt]);
    } else {
      setPinPosition(pt);
    }
  };

  const potentialBadgeClass = (level: BorewellCandidateZone['potentialLevel']) => {
    if (level === 'High') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (level === 'Moderate') return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-rose-100 text-rose-800 border-rose-200';
  };

  const potentialLabel = (level: BorewellCandidateZone['potentialLevel']) => {
    if (level === 'High') return t.borewell.highPotential;
    if (level === 'Moderate') return t.borewell.moderatePotential;
    return t.borewell.lowPotential;
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.borewell.title} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
            <Compass className="w-3.5 h-3.5" />
            {t.borewell.badge}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950">
            {t.borewell.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            {t.borewell.subtitle}
          </p>
        </div>

        {/* Mandatory ISRO / Bhuvan Non-Affiliation Disclaimer */}
        <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-sm">{t.borewell.disclaimerTitle}</p>
            <p className="mt-1">{t.borewell.disclaimerBody}</p>
          </div>
        </div>

        {/* Search & Map Controls */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-5 sm:p-6 shadow-xs mb-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.borewell.searchLabel}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder={t.borewell.searchPlaceholder}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                />
                <button
                  type="button"
                  onClick={() => runAnalysis(true)}
                  disabled={isAnalyzing}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60"
                >
                  <Search className="w-4 h-4" />
                  <span>{t.borewell.searchBtn}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setInteractionMode('pin')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                  interactionMode === 'pin'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t.borewell.pinModeBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => setInteractionMode('polygon')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                  interactionMode === 'polygon'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Pentagon className="w-3.5 h-3.5" />
                <span>{t.borewell.drawModeBtn} ({boundaryPolygon.length})</span>
              </button>

              {boundaryPolygon.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBoundaryPolygon([])}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.borewell.clearPolygonBtn}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => runAnalysis(false)}
              disabled={isAnalyzing}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition shadow-sm disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.borewell.analyzingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{t.borewell.analyzeBtn}</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-slate-500">
            {interactionMode === 'polygon' ? t.borewell.polygonHint : t.borewell.pinHint}
          </p>

          {/* Interactive Google Map */}
          {hasMapsKey ? (
            <div className="w-full h-[380px] sm:h-[440px] rounded-2xl overflow-hidden border border-emerald-100 shadow-inner">
              <APIProvider apiKey={mapsApiKey} libraries={['marker']} language={language} region="IN">
                <GoogleMap
                  defaultCenter={mapCenter}
                  defaultZoom={15}
                  mapId="DEMO_MAP_ID"
                  mapTypeId="hybrid"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  onClick={handleMapClick}
                  gestureHandling="greedy"
                  className="w-full h-full"
                >
                  <MapViewportSync center={mapCenter} />
                  {pinPosition && interactionMode === 'pin' && (
                    <AdvancedMarker position={pinPosition}>
                      <Pin background="#047857" borderColor="#022c22" glyphColor="#ffffff" />
                    </AdvancedMarker>
                  )}

                  {boundaryPolygon.map((pt, i) => (
                    <AdvancedMarker key={`corner-${i}`} position={pt}>
                      <Pin
                        background="#059669"
                        borderColor="#064e3b"
                        glyphColor="#ffffff"
                        scale={0.75}
                      />
                    </AdvancedMarker>
                  ))}

                  <FarmPolygonOverlay paths={boundaryPolygon} />

                  {result?.candidateZones.map((zone) => (
                    <ZoneMarker
                      key={zone.id}
                      zone={zone}
                      isSelected={selectedZoneId === zone.id}
                      onSelect={() => {
                        setSelectedWaterIdx(null);
                        setSelectedZoneId(zone.id);
                      }}
                      onClose={() => setSelectedZoneId(null)}
                      elevationUnit={t.borewell.elevationUnit}
                    />
                  ))}

                  {result?.nearbyWaterFeatures.map((wf, idx) => (
                    <WaterFeatureMarker
                      key={`water-${idx}`}
                      feature={wf}
                      isSelected={selectedWaterIdx === idx}
                      onSelect={() => {
                        setSelectedZoneId(null);
                        setSelectedWaterIdx(idx);
                      }}
                      onClose={() => setSelectedWaterIdx(null)}
                    />
                  ))}
                </GoogleMap>
              </APIProvider>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{t.borewell.noMapsKeyWarn}</span>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Analysis Output */}
        {result && (
          <div className="space-y-6 animate-in fade-in">
            {/* Terrain Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-3xl border border-emerald-100 p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-2">
                  <Mountain className="w-4 h-4 text-emerald-600" />
                  <span>{t.borewell.elevationRange}</span>
                </div>
                <div className="text-2xl font-black text-emerald-950">
                  {result.elevationStats.minMeters} – {result.elevationStats.maxMeters}{' '}
                  <span className="text-xs font-bold text-slate-500">
                    {t.borewell.elevationUnit}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{result.elevationStats.source}</p>
              </div>

              <div className="bg-white rounded-3xl border border-emerald-100 p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-2">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  <span>{t.borewell.slopeLabel}</span>
                </div>
                <div className="text-2xl font-black text-emerald-950">
                  {result.elevationStats.estimatedSlopePercent}%
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Δ {result.elevationStats.reliefMeters} m ({result.locationName})
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-emerald-100 p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-2">
                  <Droplets className="w-4 h-4 text-sky-600" />
                  <span>{t.borewell.waterSourcesTitle}</span>
                </div>
                {result.nearbyWaterFeatures.length === 0 ? (
                  <p className="text-xs text-slate-500">{t.borewell.noWaterMapped}</p>
                ) : (
                  <ul className="space-y-1 text-xs text-slate-700">
                    {result.nearbyWaterFeatures.slice(0, 3).map((w, i) => (
                      <li key={i} className="flex items-center justify-between gap-2">
                        <span className="font-semibold truncate">{w.name}</span>
                        <span className="text-[11px] text-sky-700 font-bold shrink-0">
                          {w.distanceKm} km
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Candidate Zones */}
            <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-lg font-black text-emerald-950 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                  {t.borewell.candidateZonesTitle}
                </h2>
                {result.dataConfidence && (
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full border ${
                      result.dataConfidence === 'High'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : result.dataConfidence === 'Moderate'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {t.borewell.dataConfidenceLabel}: {result.dataConfidence}
                  </span>
                )}
              </div>

              {result.candidateZones.length === 0 ? (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs sm:text-sm flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p>{t.borewell.insufficientTerrainWarn}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {result.candidateZones.map((zone) => (
                    <div
                      key={zone.id}
                      onClick={() => {
                        setSelectedWaterIdx(null);
                        setSelectedZoneId(zone.id);
                        setMapCenter({ lat: zone.lat, lng: zone.lng });
                      }}
                      className={`p-4 rounded-2xl border transition cursor-pointer ${
                        selectedZoneId === zone.id
                          ? 'border-emerald-500 bg-emerald-50/50 shadow-sm'
                          : 'border-slate-200 bg-slate-50/70 hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${potentialBadgeClass(
                            zone.potentialLevel
                          )}`}
                        >
                          {potentialLabel(zone.potentialLevel)}
                        </span>
                        <span className="text-xs font-black text-slate-800">{zone.score}/100</span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900">{zone.label}</h3>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {zone.lat.toFixed(5)}, {zone.lng.toFixed(5)} • {zone.elevationMeters}{' '}
                        {t.borewell.elevationUnit}
                      </p>
                      <p className="text-xs text-slate-700 mt-2 leading-relaxed">{zone.rationale}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Hydrogeology Summary & Recommendations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs">
                <h3 className="text-base font-black text-emerald-950 mb-3 flex items-center gap-2">
                  <Compass className="w-5 h-5 text-emerald-600" />
                  {t.borewell.hydrogeologyTitle}
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {result.hydrogeologySummary}
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs">
                <h3 className="text-base font-black text-emerald-950 mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  {t.borewell.recommendationsTitle}
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {result.fieldRecommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Regional Hydrogeology & Geospatial Data Sources */}
            {(result.regionalHydrogeology || (result.dataSources && result.dataSources.length > 0)) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {result.regionalHydrogeology && (
                  <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs space-y-2">
                    <h3 className="text-base font-black text-emerald-950 flex items-center gap-2">
                      <Mountain className="w-5 h-5 text-emerald-600" />
                      {t.borewell.hydrogeologyRegionTitle}
                    </h3>
                    <p className="text-xs font-bold text-emerald-800">{result.regionalHydrogeology.region}</p>
                    <p className="text-xs text-slate-700">
                      <strong className="text-slate-900">Lithology:</strong> {result.regionalHydrogeology.rockType}
                    </p>
                    <p className="text-xs text-slate-700">
                      <strong className="text-slate-900">Aquifer Horizon:</strong> {result.regionalHydrogeology.aquiferZone}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">
                      {result.regionalHydrogeology.notes}
                    </p>
                  </div>
                )}

                {result.dataSources && result.dataSources.length > 0 && (
                  <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs space-y-2.5">
                    <h3 className="text-base font-black text-emerald-950 flex items-center gap-2">
                      <Database className="w-5 h-5 text-emerald-600" />
                      {t.borewell.dataSourcesTitle}
                    </h3>
                    <ul className="space-y-2">
                      {result.dataSources.map((ds, idx) => (
                        <li
                          key={idx}
                          className="flex items-start justify-between gap-2 text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
                        >
                          <div>
                            <p className="font-bold text-slate-800">{ds.name}</p>
                            {ds.note && <p className="text-[11px] text-slate-500 mt-0.5">{ds.note}</p>}
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              ds.status === 'Available'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {ds.status === 'Available' && <CheckCircle2 className="w-3 h-3" />}
                            {ds.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
