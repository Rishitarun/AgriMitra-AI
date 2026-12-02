import React from 'react';

interface BarItem {
  label: string;
  value: number;
}

export const SimpleBarChart: React.FC<{ data: BarItem[]; color?: string; emptyText?: string }> = ({
  data,
  color = '#047857',
  emptyText = 'No records in selected range',
}) => {
  if (!data || data.length === 0) {
    return <div className="py-10 text-center text-xs text-slate-400">{emptyText}</div>;
  }

  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const pct = Math.round((item.value / maxVal) * 100);
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 truncate pr-2">{item.label}</span>
              <span className="font-mono font-bold text-emerald-900 tabular-nums shrink-0">{item.value}</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(pct, 4)}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const PIE_COLORS = ['#065f46', '#059669', '#10b981', '#34d399', '#0d9488', '#d97706', '#0284c7', '#64748b'];

export const SimplePieChart: React.FC<{ data: BarItem[]; emptyText?: string }> = ({
  data,
  emptyText = 'No category data available',
}) => {
  if (!data || data.length === 0) {
    return <div className="py-10 text-center text-xs text-slate-400">{emptyText}</div>;
  }

  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  let cumulative = 0;

  const radius = 64;
  const cx = 80;
  const cy = 80;

  const slices = data.map((item, idx) => {
    const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    cumulative += item.value;
    const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;

    if (data.length === 1) {
      return { item, color: PIE_COLORS[0], fullCircle: true, d: '' };
    }

    const x1 = cx + radius * Math.cos(startAngle);
    const y1 = cy + radius * Math.sin(startAngle);
    const x2 = cx + radius * Math.cos(endAngle);
    const y2 = cy + radius * Math.sin(endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

    const d = `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    return { item, color: PIE_COLORS[idx % PIE_COLORS.length], fullCircle: false, d };
  });

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <svg viewBox="0 0 160 160" className="w-40 h-40 shrink-0">
        {slices.map((s, idx) =>
          s.fullCircle ? (
            <circle key={idx} cx={cx} cy={cy} r={radius} fill={s.color} />
          ) : (
            <path key={idx} d={s.d} fill={s.color} stroke="#ffffff" strokeWidth="1.5" />
          )
        )}
        <circle cx={cx} cy={cy} r={30} fill="#ffffff" />
        <text x={cx} y={cy + 4} textAnchor="middle" className="text-xs font-bold fill-emerald-950 font-mono">
          {total}
        </text>
      </svg>

      <div className="flex-1 w-full space-y-1.5">
        {slices.map((s, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: s.color }} />
              <span className="text-slate-700 truncate">{s.item.label}</span>
            </div>
            <span className="font-mono font-semibold text-slate-900 tabular-nums ml-2">
              {s.item.value} ({Math.round((s.item.value / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SimpleLineChart: React.FC<{ data: BarItem[]; emptyText?: string }> = ({
  data,
  emptyText = 'No monthly trend data available',
}) => {
  if (!data || data.length === 0) {
    return <div className="py-10 text-center text-xs text-slate-400">{emptyText}</div>;
  }

  const width = 440;
  const height = 160;
  const padX = 32;
  const padY = 24;
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y = height - padY - (d.value / maxVal) * (height - padY * 2);
    return { x, y, ...d };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[300px] h-44">
        <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="#e2e8f0" strokeWidth="1" />
        <line x1={padX} y1={padY} x2={width - padX} y2={padY} stroke="#f1f5f9" strokeDasharray="4 4" strokeWidth="1" />
        {points.length > 1 && (
          <polyline fill="none" stroke="#059669" strokeWidth="2.5" points={polyline} />
        )}
        {points.map((p, idx) => (
          <g key={idx}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#065f46" stroke="#ffffff" strokeWidth="1.5" />
            <text x={p.x} y={p.y - 9} textAnchor="middle" className="text-[10px] font-mono font-bold fill-emerald-950">
              {p.value}
            </text>
            <text x={p.x} y={height - 6} textAnchor="middle" className="text-[10px] fill-slate-500 font-mono">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
