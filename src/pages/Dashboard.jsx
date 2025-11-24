import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { setToken } from '../api';
import io from 'socket.io-client';
import VitalCard from '../components/VitalCard';
import VitalGraphs from '../components/VitalGraphs';



export default function Dashboard(){
  // Build predict URL from env var `REACT_APP_PREDICT_URL` (set in Frontend/.env)
  // Fallback to the deployed FastAPI if the env var is missing.
  const rawPredictBase = process.env.REACT_APP_API_URL || 'https://human-digital-twin-api.onrender.com';
  const finalPredictUrl = `${rawPredictBase.replace(/\/+$/, '')}/predict`;

  // Using predict URL (no debug logging in production)
  const [twin, setTwin] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [predictAlerts, setPredictAlerts] = useState([]);
  const [predictLoading, setPredictLoading] = useState(false);
  const [predictUpdatedAt, setPredictUpdatedAt] = useState(null);
  const socketRef = useRef(null);
  const lastPredictTs = useRef(0);
  const scheduledPredict = useRef(null);
  const navigate = useNavigate();

  // Send vitals to FastAPI /predict endpoint automatically on twin update
  useEffect(() => {
    const sendVitalsToPredict = async () => {
      if (!twin) return;
      const HeartRate = Number(twin?.heartRate?.current) || 90;
      const RespiratoryRate = Number(twin?.respiratoryRate?.current) || 18;
      const BodyTemperature = Number(twin?.bodyTemperature?.current) || 37.1;
      const OxygenSaturation = Number(twin?.oxygen?.current) || 96;

      // Normalize blood pressure: allow either string "120/80" or object { systolic, diastolic }
      let SystolicBP = 130;
      let DiastolicBP = 85;
      try {
        const bpCur = twin?.bloodPressure?.current;
        if (typeof bpCur === 'string' && bpCur.includes('/')) {
          const [sStr, dStr] = bpCur.split('/');
          SystolicBP = Number(sStr) || SystolicBP;
          DiastolicBP = Number(dStr) || DiastolicBP;
        } else if (bpCur && typeof bpCur === 'object') {
          SystolicBP = Number(bpCur.systolic ?? bpCur.sys ?? bpCur.SystolicBP) || SystolicBP;
          DiastolicBP = Number(bpCur.diastolic ?? bpCur.dia ?? bpCur.DiastolicBP) || DiastolicBP;
        }
      } catch (e) { /* fallback defaults above */ }

      // Ask user for missing required features (weight, height)
      let Weight = twin?.weight;
      let Height = twin?.height;
      if (!Weight) {
        const w = window.localStorage.getItem('dt_weight') || prompt('Enter your weight in kg (used to compute BMI):', '70');
        Weight = w ? parseFloat(w) : 70;
        window.localStorage.setItem('dt_weight', Weight);
      }
      if (!Height) {
        const h = window.localStorage.getItem('dt_height') || prompt('Enter your height in meters (e.g., 1.75) (used to compute BMI):', '1.75');
        Height = h ? parseFloat(h) : 1.75;
        window.localStorage.setItem('dt_height', Height);
      }

      // Derived features
      const Derived_MAP = (SystolicBP + 2 * DiastolicBP) / 3;
      const Derived_BMI = Weight / (Height * Height);
      const Derived_HRV = (Math.random() * 0.05) + 0.05;

      // Build payload that matches the FastAPI predict schema
      const vitals = {
        HeartRate,
        RespiratoryRate,
        BodyTemperature,
        OxygenSaturation,
        SystolicBP,
        DiastolicBP,
        Derived_HRV,
        Derived_MAP,
        Derived_BMI
      };

      // Rate-limit: allow only 1 request per second. If called faster, schedule latest payload.
      const now = Date.now();
      const earliest = lastPredictTs.current + 1000;
      const doSend = async () => {
        setPredictLoading(true);
        try {
          const response = await fetch(finalPredictUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(vitals)
          });
          const text = await response.text();
          let data;
          try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
          if (!response.ok) {
            const msg = typeof data === 'string' ? data : JSON.stringify(data || {});
            setPrediction(`Prediction Error: ${response.status} ${response.statusText} - ${msg}`);
            setPredictAlerts([]);
            return;
          }
          if (typeof data === 'string') {
            setPrediction(data);
            setPredictAlerts([]);
          } else if (data && typeof data === 'object') {
            setPrediction(data.Predicted_Risk_Category || JSON.stringify(data));
            setPredictAlerts(data.alerts || []);
            // save prediction to backend
            const payload = {
              Predicted_Risk_Category: data.Predicted_Risk_Category,
              alerts: Array.isArray(data.alerts) ? data.alerts : [],
              Derived_MAP,
              Derived_BMI,
              Derived_HRV
            };
            api.post('/twin/prediction', payload).catch(err => console.error('Failed to save prediction to backend', err));
          } else {
            setPrediction('Prediction: (no content)');
            setPredictAlerts([]);
          }
        } catch (error) {
          setPrediction('Prediction Error: ' + (error.message || error));
          setPredictAlerts([]);
        } finally {
          setPredictLoading(false);
          setPredictUpdatedAt(new Date());
          lastPredictTs.current = Date.now();
          // if a newer predict was scheduled while this request was running, trigger it now
          if (scheduledPredict.current) {
            const fn = scheduledPredict.current;
            scheduledPredict.current = null;
            fn();
          }
        }
      };

      if (now >= earliest) {
        // send immediately
        doSend();
      } else {
        // schedule to run at earliest
        if (scheduledPredict.current) {
          // replace with newer scheduled call
          scheduledPredict.current = doSend;
        } else {
          scheduledPredict.current = doSend;
          setTimeout(() => {
            if (scheduledPredict.current) {
              const fn = scheduledPredict.current;
              scheduledPredict.current = null;
              fn();
            }
          }, earliest - now);
        }
      }
    };
    sendVitalsToPredict();
    // Only run when twin changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [twin]);

  useEffect(() => {
    const token = localStorage.getItem('dt_token');
    const userId = localStorage.getItem('dt_userId');
    if (!token || !userId) return navigate('/login');

    setToken(token);

    const fetchLive = async () => {
      try {
        const res = await api.get('/twin/live');
        setTwin(res.data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchLive();

    // connect socket
    // Derive backend base from BACKEND_URL or default to localhost:4000
    const rawBackend = process.env.BACKEND_URL || 'http://localhost:4000/api';
    const backendBase = rawBackend.replace(/\/api\/?$/, '').replace(/\/+$/, '');
    const socketUrl = backendBase || 'http://localhost:4000';
    const socket = io(socketUrl, {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });
    socket.on('connect_error', (err) => console.error('Socket connect_error', err));
    socket.on('connect_timeout', (err) => console.error('Socket connect_timeout', err));
    socketRef.current = socket;
    socket.on('connect', () => {
      socket.emit('registerUser', userId);
    });
    socket.on('twinStateUpdate', (data) => setTwin(data));
    socket.on('alertsUpdate', (a) => setAlerts(a));

    return () => {
      if (socket) socket.disconnect();
    };
  }, [navigate]);

  const fetchHistory = async (vitalName) => {
    try {
      const res = await api.get(`/twin/history/${vitalName}`);
      const data = Array.isArray(res.data) ? res.data : (res.data.result || res.data.history || res.data);
      const slice = Array.isArray(data) ? data.slice(-10) : [];
      // dispatch a non-blocking toast event showing a quick peek (shortened message)
      const short = slice.map(h => `${new Date(h.time).toLocaleTimeString()}: ${h.value}`).slice(-3).join(' | ');
      window.dispatchEvent(new CustomEvent('dt-toast', { detail: { message: `Quick Peek (${vitalName}): ${short || 'no recent points'}`, type: 'info', timeout: 6000 } }));
    } catch (err) {
      console.error(err);
      window.dispatchEvent(new CustomEvent('dt-toast', { detail: { message: 'History fetch failed', type: 'error', timeout: 5000 } }));
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">

      {/* Prediction and backend alerts from /predict */}
      <div className="mb-4">
        <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-2 flex items-center justify-between">
          <div>
            <div className="font-semibold">Prediction: <span className="text-blue-700">{prediction || '...'}</span></div>
            <div className="text-sm text-gray-600">{predictLoading ? 'Predicting... (rate-limited to 1 req/sec)' : predictUpdatedAt ? `Last updated: ${new Date(predictUpdatedAt).toLocaleTimeString()}` : 'No prediction yet'}</div>
          </div>
          <div className="flex items-center gap-2">
            {/* Manual predict removed — predictions run automatically when vitals update */}
          </div>
        </div>
        {predictAlerts.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
            <div className="font-semibold mb-1">Backend Alerts:</div>
            <ul className="list-disc ml-5">
              {predictAlerts.map((a, i) => (
                <li key={i} className="mb-1">
                  <span className="font-semibold">{a.vital}:</span> {a.message} <span className="italic text-xs">({a.level})</span>
                  <div className="text-xs text-gray-500">Mitigation: {a.mitigation}</div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <VitalCard title="heartRate" current={twin?.heartRate?.current} threshold={twin?.heartRate?.threshold} unit="BPM" onHistory={() => fetchHistory('heartRate')} onViewHistory={(v) => navigate(`/history/${v}`)} />
            <VitalCard title="oxygen" current={twin?.oxygen?.current} threshold={twin?.oxygen?.threshold} unit="%" onHistory={() => fetchHistory('oxygen')} onViewHistory={(v) => navigate(`/history/${v}`)} />
            <VitalCard title="bloodPressure" current={twin?.bloodPressure?.current} threshold={twin?.bloodPressure?.threshold} unit="mmHg" onHistory={() => fetchHistory('bloodPressure')} onViewHistory={(v) => navigate(`/history/${v}`)} />
          </div>

          <section className="mt-6">
            <h2 className="font-semibold text-lg mb-3">Active Alerts</h2>
            <ul className="space-y-3">
              {(!alerts || alerts.length === 0) && <li className="text-sm text-gray-500">No active alerts</li>}
              {alerts && alerts.map((a, idx) => (
                <li key={a._id || a.id || idx} className="bg-white p-3 rounded-lg shadow flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className={`px-2 py-1 rounded-full text-xs font-semibold ${a.level === 'CRITICAL' ? 'bg-red-100 text-red-700' : a.level === 'CAUTION' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>{a.level}</div>
                      <div className="font-semibold">{a.vital}</div>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">{a.message}</div>
                    <div className="text-xs text-gray-400 mt-1">Mitigation: {a.mitigation}</div>
                  </div>
                  <div className="text-xs text-gray-500">{a.timestamp ? new Date(a.timestamp).toLocaleString() : ''}</div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-sm font-semibold">Summary</h3>
            <div className="mt-3 text-sm text-gray-600">Latest vitals and quick actions. Click a card to explore history and visualizations.</div>
            {twin?.derived && (
              <div className="mt-2 text-sm text-gray-700">
                <div><strong>Derived MAP</strong> <span className="text-xs text-gray-500">(Mean Arterial Pressure)</span>: {twin.derived.Derived_MAP?.toFixed ? twin.derived.Derived_MAP.toFixed(1) : twin.derived.Derived_MAP}</div>
                <div><strong>Derived BMI</strong> <span className="text-xs text-gray-500">(Body Mass Index)</span>: {twin.derived.Derived_BMI?.toFixed ? twin.derived.Derived_BMI.toFixed(1) : twin.derived.Derived_BMI}</div>
                <div><strong>Derived HRV</strong> <span className="text-xs text-gray-500">(Heart Rate Variability)</span>: {twin.derived.Derived_HRV?.toFixed ? twin.derived.Derived_HRV.toFixed(3) : twin.derived.Derived_HRV}</div>
              </div>
            )}
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-sm font-semibold">Notifications</h3>
            <div className="mt-2 text-sm text-gray-600">{alerts.length || 0} active alerts</div>
          </div>
        </aside>
      </div>

      {/* Historical graphs */}
      <div className="mt-10">
        <VitalGraphs userId={localStorage.getItem('dt_userId')} twinState={twin} />
      </div>
    </div>
  );
}
