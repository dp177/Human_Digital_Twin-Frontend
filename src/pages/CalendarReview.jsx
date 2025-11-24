import React, { useState } from 'react';
import api from '../api';

export default function CalendarReview(){
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rangeData, setRangeData] = useState(null);
  const [daily, setDaily] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchRange = async () => {
    if (!from || !to) return alert('Select from and to dates');
    setLoading(true);
    try {
      const r = await api.get(`/twin/history-range?from=${from}&to=${to}`);
      setRangeData(r.data.result);
    } catch (err) { console.error(err); alert('Failed to fetch range'); }
    setLoading(false);
  };

  const fetchDaily = async (date) => {
    try {
      const r = await api.get(`/analytics/daily?date=${date}`);
      setDaily(r.data.summary);
    } catch (err) { console.error(err); alert('Failed to fetch daily analytics'); }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Calendar Review</h2>
      <div className="flex gap-2 mb-4">
        <div>
          <label className="block text-sm">From</label>
          <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="border p-2 rounded" />
        </div>
        <div>
          <label className="block text-sm">To</label>
          <input type="date" value={to} onChange={e => setTo(e.target.value)} className="border p-2 rounded" />
        </div>
        <div className="flex items-end">
          <button onClick={fetchRange} className="bg-blue-600 text-white px-4 py-2 rounded">Fetch Range</button>
        </div>
      </div>

      {loading && <div>Loading...</div>}

      {rangeData && (
        <div>
          <h3 className="font-semibold">Range Results</h3>
          <pre className="bg-white p-4 rounded shadow overflow-auto">{JSON.stringify(rangeData, null, 2)}</pre>
        </div>
      )}

      <div className="mt-6">
        <h3 className="font-semibold">Daily Analytics</h3>
        <div className="flex gap-2 items-end">
          <input type="date" onChange={e => fetchDaily(e.target.value)} className="border p-2 rounded" />
        </div>
        {daily && <pre className="bg-white p-4 rounded shadow mt-2">{JSON.stringify(daily, null, 2)}</pre>}
      </div>
    </div>
  );
}
