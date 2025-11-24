import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import api from '../api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function History(){
  const { vital } = useParams();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [twin, setTwin] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const h = await api.get(`/twin/history/${vital}`);
        setHistory(h.data || []);
        const twinResp = await api.get('/twin/live');
        setTwin(twinResp.data);
        const alertsResp = await api.get('/alerts');
        setAlerts(alertsResp.data.items || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetch();
  }, [vital]);

  const labels = history.map(h => new Date(h.time).toLocaleString());
  const threshold = twin?.[vital]?.threshold || null;

  // Helper: parse blood pressure value 'sys/dia' -> {sys, dia}
  const parseBP = (v) => {
    if (!v || typeof v !== 'string' || !v.includes('/')) return null;
    const [s, d] = v.split('/').map(x => Number(x));
    if (isNaN(s) || isNaN(d)) return null;
    return { sys: s, dia: d };
  };

  // shared: alerts for this vital
  const vitalAlerts = alerts.filter(a => a.vital && a.vital.toLowerCase().includes(vital.toLowerCase()));

  // If bloodPressure, build two datasets (systolic & diastolic) and compute analysis
  let data = { labels: [], datasets: [] };
  let options = { responsive: true, plugins: { legend: { display: true } } };
  let analysis = null;

  if (vital && vital.toLowerCase().includes('pressure')) {
    const sysPoints = [];
    const diaPoints = [];
    const times = [];
    for (const h of history) {
      const parsed = parseBP(h.value);
      times.push(new Date(h.time).toLocaleString());
      if (parsed) {
        sysPoints.push(parsed.sys);
        diaPoints.push(parsed.dia);
      } else {
        sysPoints.push(null);
        diaPoints.push(null);
      }
    }
    data = {
      labels: times,
      datasets: [
        { label: 'Systolic (mmHg)', data: sysPoints, borderColor: 'rgba(6,95,70,1)', backgroundColor: 'rgba(6,95,70,0.06)', tension: 0.2 },
        { label: 'Diastolic (mmHg)', data: diaPoints, borderColor: 'rgba(34,197,94,1)', backgroundColor: 'rgba(34,197,94,0.06)', tension: 0.2 }
      ]
    };

    // thresholds split
    let thrSys = null, thrDia = null;
    if (threshold && typeof threshold === 'string' && threshold.includes('/')) {
      const p = parseBP(threshold);
      if (p) { thrSys = p.sys; thrDia = p.dia; }
    }

    if (thrSys !== null) {
      data.datasets.push({ label: 'Systolic Threshold', data: new Array(sysPoints.length).fill(thrSys), borderColor: 'rgba(6,95,70,0.5)', borderDash: [6,6], pointRadius: 0, tension: 0 });
    }
    if (thrDia !== null) {
      data.datasets.push({ label: 'Diastolic Threshold', data: new Array(diaPoints.length).fill(thrDia), borderColor: 'rgba(34,197,94,0.5)', borderDash: [6,6], pointRadius: 0, tension: 0 });
    }

    // compute analysis: avg/min/max, breaches, simple trend (slope)
    const stats = (arr) => {
      const nums = arr.filter(v => v !== null && v !== undefined && !isNaN(v));
      if (!nums.length) return null;
      const sum = nums.reduce((s,x)=>s+x,0);
      const avg = sum/nums.length;
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      const first = nums[0];
      const last = nums[nums.length-1];
      const slope = nums.length>1 ? (last-first)/(nums.length-1) : 0;
      return { avg, min, max, slope, count: nums.length };
    };
    const sStats = stats(sysPoints);
    const dStats = stats(diaPoints);

    const breaches = { systolic: 0, diastolic: 0 };
    if (thrSys !== null) breaches.systolic = sysPoints.filter(v => v !== null && v > thrSys).length;
    if (thrDia !== null) breaches.diastolic = diaPoints.filter(v => v !== null && v > thrDia).length;

    analysis = { sStats, dStats, breaches, thrSys, thrDia };

  } else {
    // default behavior for non-BP vitals (single series)
    const dataPoints = history.map(h => (typeof h.value === 'string' && h.value.includes('/') ? parseFloat(h.value.split('/')[0]) : Number(h.value)));
    data = { labels, datasets: [ { label: vital, data: dataPoints, borderColor: 'rgba(16,185,129,1)', backgroundColor: 'rgba(16,185,129,0.08)', tension: 0.2 } ] };

    // Add alert markers as small datasets
    const vitalAlerts = alerts.filter(a => a.vital && a.vital.toLowerCase().includes(vital.toLowerCase()));
    if (vitalAlerts.length) {
      const markerData = new Array(data.datasets[0].data.length).fill(null);
      for (const a of vitalAlerts) {
        const idx = history.findIndex(h => new Date(h.time).getTime() <= new Date(a.timestamp).getTime());
        if (idx >= 0) markerData[idx] = data.datasets[0].data[idx];
      }
      data.datasets.push({ label: 'Alerts', data: markerData, pointBackgroundColor: 'rgba(220,38,38,1)', pointRadius: 6, showLine: false });
    }

    if (threshold !== null) {
      data.datasets.push({ label: 'Threshold', data: new Array(data.datasets[0].data.length).fill(Number(threshold)), borderColor: 'rgba(16,185,129,0.7)', borderDash: [6,6], pointRadius: 0, tension: 0 });
    }
  }

  return (
    <div className="p-6 min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto">
        <button className="mb-4 text-sm text-blue-600" onClick={() => navigate(-1)}>← Back</button>
        <h1 className="text-2xl font-bold mb-2">{vital} — Full History</h1>
        <p className="text-sm text-gray-600 mb-4">Showing historical points and alert markers.</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-4 rounded-lg shadow">
            <div style={{ height: 420 }}>
              <Line data={data} options={options} />
            </div>
          </div>

          <aside className="space-y-4">
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="font-semibold">Alerts for {vital}</h3>
              <div className="mt-3">
                {vitalAlerts.length === 0 && <div className="text-sm text-gray-500">No alerts for this vital.</div>}
                {vitalAlerts.map(a => (
                  <div key={a._id || a.id} className="border-l-4 rounded p-3 my-2" style={{ borderColor: a.level === 'CRITICAL' ? '#ef4444' : a.level === 'CAUTION' ? '#f59e0b' : '#3b82f6' }}>
                    <div className="flex justify-between">
                      <div>
                        <div className="font-semibold">{a.vital} — {a.level}</div>
                        <div className="text-sm text-gray-600">{a.message}</div>
                        <div className="text-xs text-gray-400 mt-1">Mitigation: {a.mitigation}</div>
                      </div>
                      <div className="text-xs text-gray-500">{new Date(a.timestamp).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {analysis && (
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="font-semibold">Blood Pressure Analysis</h3>
                <div className="mt-3 text-sm space-y-2">
                  <div> Systolic — avg: {analysis.sStats ? analysis.sStats.avg.toFixed(1) : '—'} (min {analysis.sStats?.min ?? '—'}, max {analysis.sStats?.max ?? '—'})</div>
                  <div> Diastolic — avg: {analysis.dStats ? analysis.dStats.avg.toFixed(1) : '—'} (min {analysis.dStats?.min ?? '—'}, max {analysis.dStats?.max ?? '—'})</div>
                  <div> Breaches — Systolic: {analysis.breaches.systolic}, Diastolic: {analysis.breaches.diastolic}</div>
                  <div> Trend (slope per sample) — Systolic: {analysis.sStats ? analysis.sStats.slope.toFixed(2) : '—'}, Diastolic: {analysis.dStats ? analysis.dStats.slope.toFixed(2) : '—'}</div>
                  <div className="text-xs text-gray-400">Thresholds: Systolic {analysis.thrSys ?? '—'} / Diastolic {analysis.thrDia ?? '—'}</div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
