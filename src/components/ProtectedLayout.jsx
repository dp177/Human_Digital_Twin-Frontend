import React, { useEffect } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { Outlet } from 'react-router-dom';
import ToastContainer from './ToastContainer';
import { setToken } from '../api';

export default function ProtectedLayout(){
  useEffect(() => {
    // Ensure axios has the auth token set on page load (handles direct navigation/refresh)
    const t = localStorage.getItem('dt_token');
    if (t) setToken(t);
  }, []);
  return (
    <div className="min-h-screen flex bg-green-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-6 overflow-auto flex-1">
          <Outlet />
        </main>
        <ToastContainer />
      </div>
    </div>
  );
}
