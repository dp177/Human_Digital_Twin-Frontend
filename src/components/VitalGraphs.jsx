import React, { useEffect, useState } from 'react';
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

const GraphChart = ({ vitalName, history, threshold, unit }) => {
  const labels = history.map(h => new Date(h.time).toLocaleTimeString());
  const dataPoints = history.map(h => (typeof h.value === 'string' && h.value.includes('/') ? parseFloat(h.value.split('/')[0]) : Number(h.value)));

  const data = {
    labels,
    datasets: [
      {
        label: `${vitalName} (${unit})`,
        data: dataPoints,
        borderColor: 'rgba(4,120,87,1)',
        backgroundColor: 'rgba(16,185,129,0.08)',
        tension: 0.25,
        pointRadius: 2
      },
      // Threshold dataset (visualized as thin red line)
      ...(threshold !== undefined && threshold !== null ? [{
        label: 'Threshold',
        data: new Array(dataPoints.length).fill(Number(threshold)),
        borderColor: 'rgba(16,185,129,0.6)',
        borderDash: [6, 6],
        pointRadius: 0,
        tension: 0
      }] : [])
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true },
      title: { display: true, text: `${vitalName} History`, color: '#064e3b', font: { size: 14 } }
    },
    scales: {
      y: { beginAtZero: false, ticks: { color: '#065f46' } },
      x: { ticks: { color: '#065f46' } }
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow h-96">
      <Line data={data} options={options} />
    </div>
  );
};

const DerivedGraph = ({ history }) => {
  // history items: { time, value: { Derived_MAP, Derived_BMI, Derived_HRV } }
  const labels = history.map(h => new Date(h.time).toLocaleTimeString());
  const mapData = history.map(h => Number(h.value?.Derived_MAP || null));
  const bmiData = history.map(h => Number(h.value?.Derived_BMI || null));
  const hrvData = history.map(h => Number(h.value?.Derived_HRV || null));

  const data = {
    labels,
    datasets: [
      { label: 'MAP', data: mapData, borderColor: 'rgba(6,95,70,1)', tension: 0.25, pointRadius: 2 },
      { label: 'BMI', data: bmiData, borderColor: 'rgba(34,197,94,1)', tension: 0.25, pointRadius: 2 },
      { label: 'HRV', data: hrvData, borderColor: 'rgba(16,185,129,1)', tension: 0.25, pointRadius: 2 }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: true }, title: { display: true, text: `Derived Metrics`, font: { size: 14 } } },
    scales: { y: { beginAtZero: false }, x: {} }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow h-96">
      <Line data={data} options={options} />
    </div>
  );
};

const VitalGraphs = ({ userId, twinState }) => {
  const [history, setHistory] = useState({});
  const vitals = ['heartRate', 'oxygen', 'bloodPressure', 'bodyTemperature'];
  const labelMap = {
    heartRate: 'Heart Rate',
    oxygen: 'Oxygen Saturation',
    bloodPressure: 'Blood Pressure',
    bodyTemperature: 'Body Temperature'
  };

  useEffect(() => {
  const vitals = ['heartRate', 'oxygen', 'bloodPressure', 'bodyTemperature'];
    const fetchAll = async () => {
      try {
        const results = {};
        for (const v of vitals) {
          const res = await api.get(`/twin/history/${v}`);
          results[v] = res.data || [];
        }
        // derived metrics
        try {
          const resD = await api.get('/twin/history/derived');
          results['derived'] = resD.data || [];
        } catch (e) {
          results['derived'] = [];
        }
        setHistory(results);
      } catch (err) {
        console.error('Failed to fetch history', err);
      }
    };
    if (userId) fetchAll();
  }, [userId]);

  // Append live twinState updates to history so graphs appear live
  useEffect(() => {
      if (!twinState) return;
    setHistory(prev => {
      const next = { ...prev };
      const now = new Date();
      // heartRate, oxygen, bloodPressure, temperature (respiratoryRate removed from visualizations)
      ['heartRate','oxygen','bloodPressure','bodyTemperature'].forEach(key => {
        const val = twinState[key] && twinState[key].current;
        if (val !== undefined) {
          next[key] = Array.isArray(next[key]) ? [...next[key]] : [];
          const last = next[key][next[key].length - 1];
          const lastTime = last ? new Date(last.time).getTime() : 0;
          // avoid duplicate timestamps
          if (Date.now() - lastTime > 500) {
            next[key].push({ time: now.toISOString(), value: val });
            if (next[key].length > 50) next[key].shift();
          }
        }
      });

      // derived
      if (twinState.derived) {
        next['derived'] = Array.isArray(next['derived']) ? [...next['derived']] : [];
        const last = next['derived'][next['derived'].length - 1];
        const lastTime = last ? new Date(last.time).getTime() : 0;
        if (Date.now() - lastTime > 500) {
          next['derived'].push({ time: now.toISOString(), value: { Derived_MAP: twinState.derived.Derived_MAP, Derived_BMI: twinState.derived.Derived_BMI, Derived_HRV: twinState.derived.Derived_HRV } });
          if (next['derived'].length > 50) next['derived'].shift();
        }
      }

      return next;
    });
  }, [twinState]);

  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Historical Visualizations</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {vitals.map(v => (
          <GraphChart
            key={v}
            vitalName={labelMap[v] || v}
            history={history[v] || []}
            threshold={twinState?.[v]?.threshold}
            unit={twinState?.[v]?.unit}
          />
        ))}
        <DerivedGraph history={history['derived'] || []} />
      </div>
    </section>
  );
};

export default VitalGraphs;

// Named exports so other pages can render individual graphs
export { GraphChart, DerivedGraph };
