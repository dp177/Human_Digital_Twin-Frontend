import React from 'react';

const levelFor = (title, current, threshold) => {
  // missing data
  if (current === null || current === undefined || threshold === null || threshold === undefined) {
    return { label: 'N/A', color: 'bg-gray-100', text: 'text-gray-600' };
  }

  const t = (str) => {
    if (str === null || str === undefined) return NaN;
    return Number(str);
  };

  const lower = title.toLowerCase();

  // Blood pressure is stored as 'sys/dia' strings
  if (lower.includes('pressure') || lower.includes('bloodpressure') || lower.includes('blood-pressure')) {
    try {
      const parseBP = (v) => {
        if (!v || typeof v !== 'string' || !v.includes('/')) return null;
        const [s, d] = v.split('/').map(x => Number(x));
        if (isNaN(s) || isNaN(d)) return null;
        return { sys: s, dia: d };
      };
      const cur = parseBP(current);
      const thr = parseBP(threshold);
      if (!cur || !thr) return { label: 'N/A', color: 'bg-gray-100', text: 'text-gray-600' };
      if (cur.sys > thr.sys || cur.dia > thr.dia) return { label: 'CRITICAL', color: 'bg-red-100', text: 'text-red-700' };
      if (cur.sys > Math.round(thr.sys * 0.9) || cur.dia > Math.round(thr.dia * 0.9)) return { label: 'CAUTION', color: 'bg-yellow-100', text: 'text-yellow-700' };
      return { label: 'OK', color: 'bg-green-100', text: 'text-green-700' };
    } catch (e) {
      return { label: 'N/A', color: 'bg-gray-100', text: 'text-gray-600' };
    }
  }

  // Heart rate: higher is worse
  if (lower.includes('heart') || lower.includes('heartrate') || lower.includes('hr')) {
    const cur = t(current);
    const thr = t(threshold);
    if (isNaN(cur) || isNaN(thr)) return { label: 'N/A', color: 'bg-gray-100', text: 'text-gray-600' };
    if (cur > thr) return { label: 'CRITICAL', color: 'bg-red-100', text: 'text-red-700' };
    if (cur > Math.max(90, Math.round(thr * 0.9))) return { label: 'CAUTION', color: 'bg-yellow-100', text: 'text-yellow-700' };
    return { label: 'OK', color: 'bg-green-100', text: 'text-green-700' };
  }

  // Oxygen: lower is worse
  if (lower.includes('oxygen') || lower.includes('spo2') || lower.includes('o2')) {
    const cur = t(current);
    const thr = t(threshold);
    if (isNaN(cur) || isNaN(thr)) return { label: 'N/A', color: 'bg-gray-100', text: 'text-gray-600' };
    if (cur < thr) return { label: 'CRITICAL', color: 'bg-red-100', text: 'text-red-700' };
    if (cur < Math.round(thr * 1.05)) return { label: 'CAUTION', color: 'bg-yellow-100', text: 'text-yellow-700' };
    return { label: 'OK', color: 'bg-green-100', text: 'text-green-700' };
  }

  // Default numeric handling
  const cur = t(current);
  const thr = t(threshold);
  if (isNaN(cur) || isNaN(thr)) return { label: 'N/A', color: 'bg-gray-100', text: 'text-gray-600' };
  if (cur > thr) return { label: 'CRITICAL', color: 'bg-red-100', text: 'text-red-700' };
  return { label: 'OK', color: 'bg-green-100', text: 'text-green-700' };
}

export default function VitalCard({ title, current, threshold, unit, onHistory, onViewHistory }) {
  const lvl = levelFor(title, current, threshold);

  return (
    <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
      <div className="p-4 flex items-start gap-4">
        <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-gray-50 text-gray-700 font-bold text-lg">{title[0]?.toUpperCase()}</div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</div>
              <div className="text-2xl font-extrabold mt-1 text-gray-800">{current ?? '—'} <span className="text-sm font-medium text-gray-400">{unit}</span></div>
              <div className="text-xs text-gray-400 mt-1">Threshold: {threshold ?? '—'} {unit}</div>
            </div>
            <div className="text-right">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${lvl.label === 'CRITICAL' ? 'bg-red-600' : lvl.label === 'CAUTION' ? 'bg-yellow-500' : 'bg-green-600'}`}>
                <span className="text-white text-xs font-semibold">{lvl.label}</span>
              </div>
            </div>
          </div>
          <div className="mt-3 flex justify-end gap-3">
            <button onClick={() => onViewHistory && onViewHistory(title)} className="text-sm px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700">View History</button>
            <button onClick={() => onHistory && onHistory(title)} className="text-sm px-3 py-1 rounded border border-gray-200 text-gray-600 hover:bg-gray-50">Quick Peek</button>
          </div>
        </div>
      </div>
    </div>
  );
}
