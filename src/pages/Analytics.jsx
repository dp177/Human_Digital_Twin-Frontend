import React, { useEffect, useState } from 'react';
import api from '../api';
import { GraphChart } from '../components/VitalGraphs';

export default function Analytics(){
  const [twin, setTwin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [histories, setHistories] = useState({});
  const [alertsByVital, setAlertsByVital] = useState({});

  const vitals = ['heartRate','oxygen','bloodPressure','bodyTemperature'];
  const labelMap = {
    heartRate: 'Heart Rate',
    oxygen: 'Oxygen Saturation',
    bloodPressure: 'Blood Pressure',
    bodyTemperature: 'Body Temperature'
  };

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/twin/live');
        setTwin(res.data || null);
      } catch (err) {
        console.error('Failed to load twin state', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  // When twin/loaded, fetch per-vital history and alerts
  useEffect(() => {
    if (!twin) return;
    let cancelled = false;
    const fetchAll = async () => {
      try {
        const histPromises = vitals.map(v => api.get(`/twin/history/${v}`).then(r => ({ v, data: r.data })).catch(() => ({ v, data: [] })));
        const alertPromises = vitals.map(v => api.get(`/alerts/filter?vital=${v}`).then(r => ({ v, data: r.data.items || [] })).catch(() => ({ v, data: [] })));

        const histResults = await Promise.all(histPromises);
        const alertResults = await Promise.all(alertPromises);

        if (cancelled) return;
        const nextHist = {};
        histResults.forEach(r => { nextHist[r.v] = r.data || []; });
        alertResults.forEach(r => { setAlertsByVital(prev => ({ ...prev, [r.v]: r.data || [] })); });
        setHistories(nextHist);
      } catch (e) {
        console.error('Failed to fetch analytics data', e);
      }
    };
    fetchAll();
    return () => { cancelled = true; };
  }, [twin]);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-2 text-gray-800">Analytics — Per-Vital Visualizations</h2>
      <p className="text-sm text-gray-500 mb-6">Each chart shows the historical series for that vital; the panel on the right lists alerts filtered for the selected vital.</p>

      {loading && <div>Loading…</div>}

      {!loading && (
        <div className="space-y-8">
          {vitals.map(v => (
            <section key={v} className="bg-green-50 p-4 rounded-lg">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                <div className="lg:col-span-2">
                  <GraphChart
                    vitalName={labelMap[v]}
                    history={histories[v] || []}
                    threshold={twin?.[v]?.threshold}
                    unit={twin?.[v]?.unit}
                  />
                </div>
                <aside className="lg:col-span-1">
                  <div className="bg-white p-3 rounded shadow h-96 overflow-auto">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-semibold">Alerts for {labelMap[v]}</div>
                      <div className="text-xs text-gray-500">{(alertsByVital[v] || []).length} found</div>
                    </div>
                    <div className="space-y-2">
                      {(!alertsByVital[v] || alertsByVital[v].length === 0) && <div className="text-sm text-gray-500">No alerts for this vital</div>}
                      {(alertsByVital[v] || []).map(a => (
                        <div key={a._id || a.timestamp} className="border-l-4 pl-3 py-2 rounded bg-gray-50">
                          <div className="flex items-center justify-between">
                            <div className={`text-sm font-semibold ${a.level === 'CRITICAL' ? 'text-red-700' : a.level === 'CAUTION' ? 'text-yellow-700' : 'text-blue-700'}`}>{a.vital} — {a.level}</div>
                            <div className="text-xs text-gray-400">{new Date(a.timestamp).toLocaleTimeString()}</div>
                          </div>
                          <div className="text-sm text-gray-600 mt-1">{a.message}</div>
                          <div className="text-xs text-gray-400 mt-1">Mitigation: {a.mitigation}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </aside>
              </div>
            </section>
          ))}

          {/* Derived metrics are intentionally omitted from Analytics (kept in Dashboard only) */}
        </div>
      )}
    </div>
  );
}
