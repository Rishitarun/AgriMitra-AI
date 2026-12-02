import React, { useMemo, useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { translateDbTerm } from '../i18n/domainData';
import {
  Calculator,
  Grid3X3,
  RotateCcw,
  Rows3,
  Sprout,
  CheckCircle2,
  Ruler,
} from 'lucide-react';

type LandUnit = 'acre' | 'hectare' | 'sqft';

interface CropSpacingPreset {
  id: string;
  labelKey: string;
  rowSpacingFt: number;
  plantSpacingFt: number;
  bufferPct: number;
}

const CROP_PRESETS: CropSpacingPreset[] = [
  { id: 'tomato', labelKey: 'Tomato', rowSpacingFt: 3.0, plantSpacingFt: 1.5, bufferPct: 10 },
  { id: 'chilli', labelKey: 'Chilli', rowSpacingFt: 2.5, plantSpacingFt: 1.5, bufferPct: 10 },
  { id: 'brinjal', labelKey: 'Brinjal', rowSpacingFt: 2.5, plantSpacingFt: 2.0, bufferPct: 10 },
  { id: 'maize', labelKey: 'Maize', rowSpacingFt: 2.0, plantSpacingFt: 0.8, bufferPct: 8 },
  { id: 'ragi', labelKey: 'Ragi', rowSpacingFt: 1.0, plantSpacingFt: 0.35, bufferPct: 10 },
  { id: 'paddy', labelKey: 'Paddy', rowSpacingFt: 0.65, plantSpacingFt: 0.5, bufferPct: 10 },
  { id: 'cotton', labelKey: 'Cotton', rowSpacingFt: 3.0, plantSpacingFt: 2.0, bufferPct: 8 },
  { id: 'sugarcane', labelKey: 'Sugarcane', rowSpacingFt: 4.0, plantSpacingFt: 1.5, bufferPct: 10 },
  { id: 'banana', labelKey: 'Banana', rowSpacingFt: 6.0, plantSpacingFt: 6.0, bufferPct: 5 },
  { id: 'arecanut', labelKey: 'Arecanut', rowSpacingFt: 9.0, plantSpacingFt: 9.0, bufferPct: 5 },
  { id: 'coconut', labelKey: 'Coconut', rowSpacingFt: 25.0, plantSpacingFt: 25.0, bufferPct: 5 },
  { id: 'mango', labelKey: 'Mango', rowSpacingFt: 30.0, plantSpacingFt: 30.0, bufferPct: 5 },
  { id: 'custom', labelKey: 'Custom', rowSpacingFt: 3.0, plantSpacingFt: 2.0, bufferPct: 10 },
];

const SQFT_PER_UNIT: Record<LandUnit, number> = {
  acre: 43560,
  hectare: 107639.104,
  sqft: 1,
};

export const PlantCalculatorPage: React.FC = () => {
  const { language, t } = useApp();

  const [landArea, setLandArea] = useState<string>('1');
  const [landUnit, setLandUnit] = useState<LandUnit>('acre');
  const [cropId, setCropId] = useState<string>('tomato');
  const [rowSpacingFt, setRowSpacingFt] = useState<string>('3');
  const [plantSpacingFt, setPlantSpacingFt] = useState<string>('1.5');
  const [bufferPercent, setBufferPercent] = useState<string>('10');
  const [hasCalculated, setHasCalculated] = useState<boolean>(true);

  const handleCropChange = (newId: string) => {
    setCropId(newId);
    const preset = CROP_PRESETS.find((c) => c.id === newId);
    if (preset && newId !== 'custom') {
      setRowSpacingFt(String(preset.rowSpacingFt));
      setPlantSpacingFt(String(preset.plantSpacingFt));
      setBufferPercent(String(preset.bufferPct));
    }
  };

  const handleReset = () => {
    setLandArea('1');
    setLandUnit('acre');
    setCropId('tomato');
    setRowSpacingFt('3');
    setPlantSpacingFt('1.5');
    setBufferPercent('10');
    setHasCalculated(false);
  };

  const calculation = useMemo(() => {
    const areaNum = Math.max(0, Number(landArea) || 0);
    const rowFt = Math.max(0.1, Number(rowSpacingFt) || 0);
    const plantFt = Math.max(0.1, Number(plantSpacingFt) || 0);
    const bufPct = Math.max(0, Math.min(50, Number(bufferPercent) || 0));

    const totalSqft = areaNum * SQFT_PER_UNIT[landUnit];
    if (totalSqft <= 0 || rowFt <= 0 || plantFt <= 0) {
      return null;
    }

    const sideLengthFt = Math.sqrt(totalSqft);
    const rows = Math.max(1, Math.floor(sideLengthFt / rowFt));
    const plantsPerRow = Math.max(1, Math.floor(sideLengthFt / plantFt));
    const totalPlantsByGrid = rows * plantsPerRow;
    const exactAreaDensity = Math.round(totalSqft / (rowFt * plantFt));
    const totalPlants = Math.max(totalPlantsByGrid, exactAreaDensity);
    const saplingsWithBuffer = Math.ceil(totalPlants * (1 + bufPct / 100));

    return {
      totalSqft: Math.round(totalSqft),
      sideLengthFt: Math.round(sideLengthFt * 10) / 10,
      rows,
      plantsPerRow,
      totalPlants,
      saplingsWithBuffer,
      bufPct,
    };
  }, [landArea, landUnit, rowSpacingFt, plantSpacingFt, bufferPercent]);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setHasCalculated(true);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.plantCalc.title} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
            <Calculator className="w-3.5 h-3.5" />
            {t.plantCalc.badge}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950">
            {t.plantCalc.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {t.plantCalc.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Input Form */}
          <form
            onSubmit={handleCalculate}
            className="lg:col-span-6 bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t.plantCalc.landArea}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={landArea}
                  onChange={(e) => setLandArea(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t.plantCalc.landUnit}
                </label>
                <select
                  value={landUnit}
                  onChange={(e) => setLandUnit(e.target.value as LandUnit)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                >
                  <option value="acre">{t.plantCalc.unitAcre}</option>
                  <option value="hectare">{t.plantCalc.unitHectare}</option>
                  <option value="sqft">{t.plantCalc.unitSqft}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.plantCalc.cropType}
              </label>
              <select
                value={cropId}
                onChange={(e) => handleCropChange(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
              >
                {CROP_PRESETS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {translateDbTerm(c.labelKey, language)}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 mt-1">{t.plantCalc.presetHint}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t.plantCalc.rowSpacingFt}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.2"
                  value={rowSpacingFt}
                  onChange={(e) => {
                    setRowSpacingFt(e.target.value);
                    setCropId('custom');
                  }}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t.plantCalc.plantSpacingFt}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.2"
                  value={plantSpacingFt}
                  onChange={(e) => {
                    setPlantSpacingFt(e.target.value);
                    setCropId('custom');
                  }}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.plantCalc.bufferPercent}
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={bufferPercent}
                onChange={(e) => setBufferPercent(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                <Calculator className="w-4 h-4" />
                <span>{t.plantCalc.calculateBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.plantCalc.resetBtn}</span>
              </button>
            </div>
          </form>

          {/* Results Output */}
          <div className="lg:col-span-6 space-y-5">
            {hasCalculated && calculation && (
              <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between pb-4 border-b border-emerald-50 mb-5">
                  <h2 className="text-lg font-black text-emerald-950 flex items-center gap-2">
                    <Grid3X3 className="w-5 h-5 text-emerald-600" />
                    {t.plantCalc.resultsTitle}
                  </h2>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                    {translateDbTerm(
                      CROP_PRESETS.find((c) => c.id === cropId)?.labelKey || 'Custom',
                      language
                    )}
                  </span>
                </div>

                {/* Primary Total */}
                <div className="bg-gradient-to-br from-emerald-700 to-green-800 rounded-2xl p-6 text-white mb-5 shadow-sm">
                  <span className="text-xs uppercase font-bold tracking-wider text-emerald-200 block">
                    {t.plantCalc.totalPlants}
                  </span>
                  <div className="text-4xl font-black mt-1">
                    {calculation.totalPlants.toLocaleString()}
                  </div>
                  <p className="text-xs text-emerald-100 mt-2 flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5" />
                    {t.plantCalc.fieldDimsNote}{' '}
                    {calculation.totalSqft.toLocaleString()} sq.ft (~{calculation.sideLengthFt} ft ×{' '}
                    {calculation.sideLengthFt} ft)
                  </p>
                </div>

                {/* Rows & Plants per Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-1">
                      <Rows3 className="w-4 h-4 text-emerald-600" />
                      <span>{t.plantCalc.rowsCount}</span>
                    </div>
                    <div className="text-2xl font-black text-slate-900">
                      {calculation.rows.toLocaleString()}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-1">
                      <Sprout className="w-4 h-4 text-emerald-600" />
                      <span>{t.plantCalc.plantsPerRow}</span>
                    </div>
                    <div className="text-2xl font-black text-slate-900">
                      {calculation.plantsPerRow.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Estimated Seeds / Saplings with Buffer */}
                <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold uppercase text-amber-900 block">
                      {t.plantCalc.saplingEstimate} (+{calculation.bufPct}%)
                    </span>
                    <div className="text-2xl font-black text-amber-950 mt-0.5">
                      {calculation.saplingsWithBuffer.toLocaleString()}
                    </div>
                    <p className="text-xs text-amber-800 mt-1">
                      {t.plantCalc.gapBufferNote}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
