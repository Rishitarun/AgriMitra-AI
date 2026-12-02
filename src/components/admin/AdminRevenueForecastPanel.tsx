import React, { useState, useEffect, useCallback } from 'react';
import { TrendingUp, IndianRupee, Sparkles, RefreshCw, Info, Building2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fetchAdminRevenueForecastApi } from '../../services/api';
import { SimpleBarChart, SimpleLineChart, SimplePieChart } from '../AdminCharts';

export const AdminRevenueForecastPanel: React.FC = () => {
  const { t } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const loadForecast = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminRevenueForecastApi();
      if (res.ok) setData(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadForecast();
  }, [loadForecast]);

  const fmtInr = (val: number) => `₹${Math.round(val || 0).toLocaleString('en-IN')}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-950">
            {t.admin.enterprise.forecastTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.admin.enterprise.forecastSub}
          </p>
        </div>
        <button
          onClick={loadForecast}
          disabled={loading}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? t.loading : t.retry}</span>
        </button>
      </div>

      {data && (
        <>
          {/* Realized Revenue Breakdown KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Annual Partnership Fees</p>
              <p className="text-2xl font-extrabold text-emerald-950 font-mono tabular-nums mt-1.5">
                {fmtInr(data.summary.activeAnnualFeesTotal)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                {data.summary.activeAgreementsCount} active · +{fmtInr(data.summary.pendingAnnualFeesPipeline)} pipeline
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Completed Order Commissions</p>
              <p className="text-2xl font-extrabold text-emerald-950 font-mono tabular-nums mt-1.5">
                {fmtInr(data.summary.totalOrderCommissions)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                From {data.summary.completedOrdersCount} orders ({fmtInr(data.summary.totalCompletedGrossGmv)} GMV)
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Qualifying Referral Fees</p>
              <p className="text-2xl font-extrabold text-emerald-950 font-mono tabular-nums mt-1.5">
                {fmtInr(data.summary.totalQualifyingReferralFees)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Per-order verified partner referral incentives
              </p>
            </div>
            <div className="bg-emerald-950 text-white rounded-2xl p-5">
              <p className="text-xs font-semibold text-emerald-300">Total Realized Platform Revenue</p>
              <p className="text-2xl font-extrabold font-mono tabular-nums mt-1.5">
                {fmtInr(data.summary.realizedPlatformRevenue)}
              </p>
              <p className="text-[11px] text-emerald-200 mt-1">
                Fees + Commissions + Referrals
              </p>
            </div>
          </div>

          {/* Yearly Scenario Forecast Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border-2 border-emerald-500 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Expected 12-Mo Forecast</span>
                <IndianRupee className="w-4 h-4 text-emerald-700" />
              </div>
              <p className="text-3xl font-extrabold text-emerald-950 font-mono tabular-nums mt-2">
                {fmtInr(data.summary.yearlyExpected)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                ~{fmtInr(data.summary.monthlyExpectedAvg)} projected next month
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-700">Optimistic 12-Mo Forecast</span>
                <TrendingUp className="w-4 h-4 text-sky-700" />
              </div>
              <p className="text-3xl font-extrabold text-sky-900 font-mono tabular-nums mt-2">
                {fmtInr(data.summary.yearlyOptimistic)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Full pending agreement conversion + seasonal surge
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Conservative 12-Mo Forecast</span>
                <Info className="w-4 h-4 text-amber-700" />
              </div>
              <p className="text-3xl font-extrabold text-amber-900 font-mono tabular-nums mt-2">
                {fmtInr(data.summary.yearlyConservative)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Active contracts only, cautious order growth
              </p>
            </div>
          </div>

          {/* AI CFO Summary */}
          <div className="bg-emerald-950 text-white rounded-2xl p-5 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                AI Revenue Intelligence Commentary
              </h2>
              <p className="text-sm text-emerald-50 mt-1 leading-relaxed">
                {data.aiForecastSummary}
              </p>
            </div>
          </div>

          {/* Charts Row: Next 6 Months Expected vs Revenue Mix */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-emerald-950 mb-4">
                Next 6 Months Expected Revenue Trajectory (₹)
              </h3>
              <SimpleLineChart
                data={(data.nextSixMonths || []).map((m: any) => ({
                  label: m.month,
                  value: m.expected,
                }))}
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-emerald-950 mb-4">
                Realized Revenue Mix by Stream (₹)
              </h3>
              <SimplePieChart
                data={[
                  { label: 'Annual Partnership Fees', value: data.summary.activeAnnualFeesTotal },
                  { label: 'Product Commissions', value: data.summary.totalOrderCommissions },
                  { label: 'Qualifying Referral Fees', value: data.summary.totalQualifyingReferralFees },
                ]}
              />
            </div>
          </div>

          {/* Actual vs Predicted Comparison Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-emerald-950">
                Historical Actual vs. Predicted Monthly Revenue Comparison
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-emerald-950 text-white">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Month</th>
                    <th className="py-3 px-4 font-semibold">Orders</th>
                    <th className="py-3 px-4 font-semibold">Prorated Annual Fee</th>
                    <th className="py-3 px-4 font-semibold">Commissions + Referrals</th>
                    <th className="py-3 px-4 font-semibold">Actual Revenue</th>
                    <th className="py-3 px-4 font-semibold">Model Predicted</th>
                    <th className="py-3 px-4 font-semibold">Variance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data.monthlyComparison || []).map((m: any) => (
                    <tr key={m.month} className="hover:bg-emerald-50/40">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{m.month}</td>
                      <td className="py-3 px-4 font-mono text-slate-700">{m.orders}</td>
                      <td className="py-3 px-4 font-mono text-slate-700">{fmtInr(m.annualFeeShare)}</td>
                      <td className="py-3 px-4 font-mono text-slate-700">
                        {fmtInr(m.commissions + m.referralFees)}
                      </td>
                      <td className="py-3 px-4 font-mono font-extrabold text-emerald-950">
                        {fmtInr(m.actualRevenue)}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">{fmtInr(m.predictedRevenue)}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded font-mono font-bold border ${
                            m.variancePercent >= 0
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {m.variancePercent >= 0 ? `+${m.variancePercent}%` : `${m.variancePercent}%`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Partner Company Revenue Contribution & Forecast Assumptions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-emerald-950 mb-4 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-emerald-700" />
                <span>Total Revenue Contribution by Partner Company (₹)</span>
              </h3>
              <SimpleBarChart
                data={(data.byCompany || []).map((c: any) => ({
                  label: c.companyName,
                  value: c.totalContribution,
                }))}
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-emerald-700" />
                <span>Forecast Assumptions & Grounded Methodology</span>
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-700">
                {(data.assumptions || []).map((a: string, idx: number) => (
                  <li key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed">
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
