import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

function IconHome({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M3 10.5L12 4l9 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconChart({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M3 3v18h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 13l3-3 4 5 5-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconBell({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M15 17H9a3 3 0 0 1-3-3V10a6 6 0 0 1 12 0v4a3 3 0 0 1-3 3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      const v = localStorage.getItem('dt_sidebar_collapsed');
      return v === '1';
    } catch (e) {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('dt_sidebar_collapsed', collapsed ? '1' : '0');
    } catch (e) {}
  }, [collapsed]);

  const base = 'bg-white p-4 border-r shadow-sm';
  const widthClass = collapsed ? 'w-20' : 'w-64';

  const linkBase = 'flex items-center gap-3 p-3 rounded transition-colors duration-150';
  const activeClass = 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-100';

  

  function IconHelp({ className = 'w-6 h-6' }) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
        <path d="M12 2a10 10 0 100 20 10 10 0 000-20z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9.09 9a3 3 0 115.82 1c0 2-3 2.5-3 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  const navItems = [
    { to: '/dashboard', label: 'Overview', Icon: IconHome },
    { to: '/analytics', label: 'Analytics', Icon: IconChart },
    { to: '/alerts', label: 'Alerts', Icon: IconBell }
  ];

  return (
    <aside className={`${widthClass} ${base} h-screen sticky top-0 flex flex-col`} aria-label="Primary navigation">
      <div className={`flex items-center justify-between mb-4 ${collapsed ? 'px-1' : ''}`}>
        <div className={`text-lg font-semibold text-green-700 ${collapsed ? 'sr-only' : ''}`}>Dashboard</div>
        <button
          type="button"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setCollapsed(c => !c)}
          className="p-1 rounded hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-200"
        >
          <svg className={`w-5 h-5 transform transition-transform ${collapsed ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <nav className="flex flex-col gap-1 overflow-auto" style={{ maxHeight: 'calc(100vh - 64px)' }} role="navigation">
        {navItems.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `${linkBase} ${isActive ? activeClass : 'hover:bg-gray-50 text-gray-700'}`}
            title={label}
          >
            <Icon className="w-6 h-6 text-gray-600" />
            <span className={`${collapsed ? 'hidden' : 'block text-sm'}`}>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-4">
        <div className="px-3 mb-3">
          {/* Support link moved to footer area */}
          <NavLink to="/support" className={`${linkBase} ${activeClass} items-center justify-start`} title="Support">
            <IconHelp className="w-5 h-5 text-gray-600" />
            <span className={`${collapsed ? 'hidden' : 'block text-sm'}`}>Support</span>
          </NavLink>
        </div>

        <div className="px-3">
          <div className={`text-xs text-gray-500 ${collapsed ? 'sr-only' : ''}`}>Version: 1.0.0</div>
          <div className={`inline-flex items-center justify-center w-full ${collapsed ? 'block' : 'hidden'}`}>
            <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-xs">v1</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
