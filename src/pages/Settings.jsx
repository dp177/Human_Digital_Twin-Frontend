import React, { useState } from 'react';

export default function Settings(){
  const [name, setName] = useState(localStorage.getItem('dt_name') || '');
  const [email, setEmail] = useState(localStorage.getItem('dt_email') || '');
  const [theme, setTheme] = useState(localStorage.getItem('dt_theme') || 'green');

  function save(e){
    e.preventDefault();
    localStorage.setItem('dt_name', name);
    localStorage.setItem('dt_email', email);
    localStorage.setItem('dt_theme', theme);
    alert('Settings saved');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
          <p className="text-sm text-gray-500">Manage your profile and app preferences.</p>
        </div>
      </div>

      <form onSubmit={save} className="bg-white rounded-lg shadow-sm p-6 max-w-2xl">
        <div className="grid grid-cols-1 gap-4">
          <label className="flex flex-col">
            <span className="text-xs text-gray-600">Full name</span>
            <input value={name} onChange={e=>setName(e.target.value)} className="mt-1 p-2 border rounded focus:ring-2 focus:ring-green-200" />
          </label>

          <label className="flex flex-col">
            <span className="text-xs text-gray-600">Email</span>
            <input value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 p-2 border rounded focus:ring-2 focus:ring-green-200" />
          </label>

          <label className="flex flex-col">
            <span className="text-xs text-gray-600">Theme</span>
            <select value={theme} onChange={e=>setTheme(e.target.value)} className="mt-1 p-2 border rounded focus:ring-2 focus:ring-green-200">
              <option value="green">Green (default)</option>
              <option value="teal">Teal</option>
              <option value="olive">Olive</option>
            </select>
          </label>

          <div className="pt-4">
            <button type="submit" className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700">Save settings</button>
          </div>
        </div>
      </form>
    </div>
  );
}
