import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import { Calculator } from 'lucide-react';

export const CropProfitCalculatorPage: React.FC = () => {
  const { t, farmer } = useApp();

  const [acres, setAcres] = useState<number>(farmer.landAreaAcre || 2.5);
  const [seedCost, setSeedCost] = useState<number>(3500);
  const [fertilizerCost, setFertilizerCost] = useState<number>(8500);
  const [laborCost, setLaborCost] = useState<number>(14000);
  const [irrigationCost, setIrrigationCost] = useState<number>(3000);
  const [pesticideCost, setPesticideCost] = useState<number>(4500);
  const [transportCost, setTransportCost] = useState<number>(3500);
  const [expectedYieldQ, setExpectedYieldQ] = useState<number>(30); // quintals
  const [pricePerQ, setPricePerQ] = useState<number>(2400); // INR per quintal

  const totalCost =
    (seedCost + fertilizerCost + laborCost + irrigationCost + pesticideCost + transportCost) *
    (acres / (farmer.landAreaAcre || 2.5));

  const totalYield = expectedYieldQ * acres;
  const grossRevenue = totalYield * pricePerQ;
  const netProfit = grossRevenue - totalCost;
  const roi = totalCost > 0 ? ((netProfit / totalCost) * 100).toFixed(1) : '0';
  const profitPerAcre = acres > 0 ? (netProfit / acres).toFixed(0) : '0';

  const triggerCelebration = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.profitPage.title} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Calculator className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.profitPage.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.profitPage.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {t.profitPage.subtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Inputs (2 Columns) */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-emerald-950 mb-4 pb-2 border-b border-emerald-50">
              {t.profitPage.expensesTitle}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profitPage.area}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={acres}
                  onChange={(e) => setAcres(parseFloat(e.target.value) || 1)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profitPage.seed}
                </label>
                <input
                  type="number"
                  value={seedCost}
                  onChange={(e) => setSeedCost(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profitPage.fertilizer}
                </label>
                <input
                  type="number"
                  value={fertilizerCost}
                  onChange={(e) => setFertilizerCost(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profitPage.labor}
                </label>
                <input
                  type="number"
                  value={laborCost}
                  onChange={(e) => setLaborCost(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profitPage.pesticide}
                </label>
                <input
                  type="number"
                  value={pesticideCost}
                  onChange={(e) => setPesticideCost(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profitPage.irrigationDiesel}
                </label>
                <input
                  type="number"
                  value={irrigationCost}
                  onChange={(e) => setIrrigationCost(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profitPage.machinery}
                </label>
                <input
                  type="number"
                  value={transportCost}
                  onChange={(e) => setTransportCost(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profitPage.yieldPerAcre}
                </label>
                <input
                  type="number"
                  value={expectedYieldQ}
                  onChange={(e) => setExpectedYieldQ(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.profitPage.marketPrice}
                </label>
                <input
                  type="number"
                  value={pricePerQ}
                  onChange={(e) => setPricePerQ(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Profit & Loss Card (Right Column) */}
          <div className="bg-gradient-to-br from-emerald-900 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 block mb-1">
                {t.profitPage.revenueTitle}
              </span>

              <div className="my-6">
                <span className="text-xs text-emerald-200 font-semibold block">
                  {netProfit >= 0 ? t.profitPage.netProfit : t.profitPage.netLoss}
                </span>
                <span
                  className={`text-4xl sm:text-5xl font-black tracking-tight ${
                    netProfit >= 0 ? 'text-white' : 'text-rose-300'
                  }`}
                >
                  ₹{Math.round(netProfit).toLocaleString()}
                </span>
                <p className="text-xs text-emerald-200 mt-1">
                  ₹{Math.round(parseFloat(profitPerAcre)).toLocaleString()} {t.common.perAcre}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-emerald-700/60 text-xs">
                <div className="flex justify-between">
                  <span className="text-emerald-200">{t.profitPage.totalExpenses}:</span>
                  <span className="font-bold">₹{Math.round(totalCost).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-200">{t.profitPage.grossRevenue}:</span>
                  <span className="font-bold">₹{Math.round(grossRevenue).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-200">{t.profitPage.roi}:</span>
                  <span className="font-black text-amber-300 text-sm">{roi}%</span>
                </div>
              </div>
            </div>

            {netProfit > 20000 && (
              <button
                onClick={triggerCelebration}
                className="mt-6 w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                🎉 {t.profitPage.netProfit} ({roi}%)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
