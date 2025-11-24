import React, { useEffect, useState } from 'react';

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (e) => {
      const id = Math.random().toString(36).slice(2,9);
      const t = { id, message: e.detail?.message || '', type: e.detail?.type || 'info', timeout: e.detail?.timeout || 4000 };
      setToasts(prev => [...prev, t]);
      if (t.timeout > 0) {
        setTimeout(() => {
          setToasts(prev => prev.filter(x => x.id !== id));
        }, t.timeout);
      }
    };
    window.addEventListener('dt-toast', handler);
    return () => window.removeEventListener('dt-toast', handler);
  }, []);

  if (!toasts || toasts.length === 0) return null;

  return (
    <div aria-live="polite" className="fixed top-4 right-4 z-50 flex flex-col items-end gap-3">
      {toasts.map(t => (
        <div key={t.id} className={`max-w-sm w-full px-4 py-2 rounded shadow-md border ${t.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : t.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-white border-gray-200 text-gray-800'}`}>
          <div className="text-sm">{t.message}</div>
        </div>
      ))}
    </div>
  );
}
