import React, { useEffect, useState } from 'react';
import api from '../api';

export default function AlertsHistory(){
  const today = new Date();
  const iso = d => d.toISOString().slice(0,10);
  // default to last 7 days so users see recent history by default
  const sevenDaysAgo = new Date(Date.now() - (7 * 24 * 60 * 60 * 1000));
  const [from, setFrom] = useState(iso(sevenDaysAgo));
  const [to, setTo] = useState(iso(today));
  const [errorMsg, setErrorMsg] = useState('');
  const [vital, setVital] = useState('');
  const [level, setLevel] = useState('');
  const [alerts, setAlerts] = useState([]);
  const levels = ['CRITICAL','CAUTION','PREDICTIVE'];
  const vitals = ['heartRate','oxygen','bloodPressure'];

  useEffect(() => {
    // load today's alerts by default
    fetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetch = async () => {
    try {
      setErrorMsg('');
      const qs = new URLSearchParams();
      if (from) qs.append('from', from);
      if (to) qs.append('to', to);
      if (vital) qs.append('vital', vital);
      if (level) qs.append('level', level);
      let res;
      // call filter with the provided from/to (defaults to last 7 days)
      res = await api.get(`/alerts/filter?${qs.toString()}`);
      // backend returns { total, items }
      const items = (res && res.data && (res.data.items || res.data)) || [];
      setAlerts(Array.isArray(items) ? items : []);
      if (!items || items.length === 0) setErrorMsg('No alerts found for the selected filters.');
    } catch (err) {
      console.error('Failed to fetch alerts', err);
      const msg = err?.response?.data?.message || err?.response?.data || err.message || 'Failed to fetch alerts';
      setErrorMsg(String(msg));
      setAlerts([]);
    }
  };

  const showAll = async () => {
    try {
      const r = await api.get('/alerts');
      setAlerts(r.data.items || []);
      setFrom(''); setTo('');
    } catch (err) { console.error(err); alert('Failed to fetch alerts'); }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Alerts History</h2>
      <div className="flex gap-3 mb-4">
        <div>
          <label className="block text-sm">From</label>
          <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="border p-2 rounded" />
        </div>
        <div>
          <label className="block text-sm">To</label>
          <input type="date" value={to} onChange={e => setTo(e.target.value)} className="border p-2 rounded" />
        </div>
        <div>
          <label className="block text-sm">Vital</label>
          <select value={vital} onChange={e => setVital(e.target.value)} className="border p-2 rounded">
            <option value="">All</option>
            {vitals.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm">Level</label>
          <select value={level} onChange={e => setLevel(e.target.value)} className="border p-2 rounded">
            <option value="">All</option>
            {levels.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div className="flex items-end space-x-2">
          <button onClick={fetch} className="bg-blue-600 text-white px-4 py-2 rounded">Filter</button>
          <button onClick={showAll} className="bg-gray-200 text-gray-800 px-4 py-2 rounded">Show all</button>
        </div>
      </div>
      {errorMsg && <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded mb-4">{errorMsg}</div>}

      <div>
        {(!alerts || alerts.length === 0) && !errorMsg && <div className="bg-white p-4 rounded shadow text-sm text-gray-500">No results for the selected filters. Try widening the date range or remove filters.</div>}
        <div className="space-y-3">
          {alerts.map(a => (
            <div key={a._id} className="bg-white p-4 rounded shadow flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <div className={`px-2 py-1 rounded-full text-xs font-semibold ${a.level === 'CRITICAL' ? 'bg-red-100 text-red-700' : a.level === 'CAUTION' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>{a.level}</div>
                  <div className="font-semibold">{a.vital}</div>
                </div>
                <div className="text-sm text-gray-600 mt-2">{a.message}</div>
                <div className="text-xs text-gray-400 mt-1">Mitigation: {a.mitigation}</div>
              </div>
              <div className="text-xs text-gray-500">{new Date(a.timestamp).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
