import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { setToken } from '../api';
import api from '../api';

export default function Header({ username, role }) {
  const navigate = useNavigate();
  const logout = () => {
    localStorage.removeItem('dt_token');
    localStorage.removeItem('dt_userId');
    setToken(null);
    navigate('/login');
  };

  const u = username || localStorage.getItem('dt_username') || '';
  const [activeAlerts, setActiveAlerts] = useState([]);

  useEffect(() => {
    let mounted = true;
    const fetchAlerts = async () => {
      try {
        // backend endpoint: /api/alerts/active (frontend api.js prefixes /api)
        const res = await api.get('/alerts/active');
        if (!mounted) return;
        setActiveAlerts(Array.isArray(res.data.items) ? res.data.items : (res.data.items || []));
      } catch (err) {
        // silently ignore for now
      }
    };
    fetchAlerts();
    const id = setInterval(fetchAlerts, 10000);
    return () => { mounted = false; clearInterval(id); };
  }, []);

  const highestLevel = (() => {
    if (!activeAlerts || activeAlerts.length === 0) return null;
    if (activeAlerts.some(a => a.level === 'CRITICAL')) return 'CRITICAL';
    if (activeAlerts.some(a => a.level === 'CAUTION')) return 'CAUTION';
    return 'PREDICTIVE';
  })();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b" role="banner">
      <div className="max-w-full mx-auto px-6 py-3">
        <div className="flex items-center gap-4">
          {/* Left: Logo + title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-600 flex items-center justify-center text-white font-bold">DT</div>
            <div>
              <div className="text-lg font-semibold text-gray-800">Digital Twin</div>
              <div className="text-xs text-gray-500">Real-time health monitoring</div>
            </div>
          </div>

          {/* Center: compact live status + quick toggles + alerts */}
          <div className="flex-1 flex items-center justify-center">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 text-green-800 text-sm">
                <span className="w-2 h-2 rounded-full bg-green-600 block" />
                <span>Live</span>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm">
                <svg className="w-4 h-4 text-green-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M3 12h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M12 3v18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Auto-Predict</span>
              </div>

              <Link to="/alerts" className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-700 text-sm">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="font-semibold">{activeAlerts.length}</span>
              </Link>

              <div className="text-xs text-gray-500 ml-3">Last sync: <span className="text-gray-700 font-medium">{new Date().toLocaleTimeString()}</span></div>
            </div>
          </div>

          {/* Right: user info + actions */}
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600 text-right">
              <div className="font-medium">{u || 'dp111'}</div>
              <div className="text-xs text-gray-400">{localStorage.getItem('dt_email') || ''}</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-sm text-gray-700">{u ? u[0]?.toUpperCase() : 'D'}</div>
            <button onClick={logout} className="px-4 py-1 text-sm font-semibold text-white bg-green-600 rounded-full hover:bg-green-700">Logout</button>
          </div>
        </div>
      </div>
    </header>
  );
}
