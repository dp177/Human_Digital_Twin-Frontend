import React, { useState } from 'react';
import api, { setToken } from '../api';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    // Basic client-side validation
    if (isRegister) {
      if (!username || username.length < 3) return setError('Please enter a valid name (at least 3 characters).');
      if (!email) return setError('Email is required for registration.');
      if (!password || password.length < 8) return setError('Password must be at least 8 characters.');
      if (password !== confirmPassword) return setError('Passwords do not match');
    } else {
      if (!email) return setError('Please enter your email.');
      if (!password || password.length < 8) return setError('Password must be at least 8 characters.');
    }
    try {
      setLoading(true);
      // Ensure we don't accidentally send any existing Authorization header
      // when calling login/register endpoints.
      if (api && api.defaults && api.defaults.headers && api.defaults.headers.common) {
        delete api.defaults.headers.common['Authorization'];
      }

      if (isRegister) {
        // call registration endpoint
        const res = await api.post('/auth/register', { username, password, email });
        const body = res.data || {};
        const token = body.token || body.token;
        const userId = body.userId || body.userId;
        const returnedUsername = body.username || username;
        const role = body.role || 'user';
        localStorage.setItem('dt_token', token);
        localStorage.setItem('dt_userId', userId);
        localStorage.setItem('dt_username', returnedUsername || username);
        localStorage.setItem('dt_role', role);
        setToken(token);
        navigate('/dashboard');
      } else {
        // login accepts identifier (username or email)
        const res = await api.post('/auth/login', { identifier: email, password });
        const body = res.data || {};
        const token = body.token;
        const userId = body.userId;
        const returnedUsername = body.username || username;
        const role = body.role || 'user';
        if (!token) throw new Error('Authentication failed');
        localStorage.setItem('dt_token', token);
        localStorage.setItem('dt_userId', userId);
        localStorage.setItem('dt_username', returnedUsername || username);
        localStorage.setItem('dt_role', role);
        setToken(token);
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Request failed. Please check your credentials and try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="w-full max-w-6xl bg-white rounded shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left: form panel */}
        <div className="p-10 bg-white">
          <div className="max-w-md mx-auto">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-800">{isRegister ? 'Create an account' : 'Sign in'}</h1>
              <p className="text-sm text-gray-500 mt-1">{isRegister ? 'Join Digital Twin — manage patient vitals and alerts.' : 'Welcome back — sign in to continue.'}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="text-sm text-gray-600">Name</label>
                  <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter your name" className="w-full mt-2 p-3 rounded-lg bg-gray-50 border border-transparent focus:border-green-200 focus:outline-none" aria-label="name" />
                </div>
              )}

                  {!isRegister && (
                    <div>
                      <label className="text-sm text-gray-600">Email</label>
                      <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="you@example.com" className="w-full mt-2 p-3 rounded-lg bg-gray-50 border border-transparent focus:border-green-200 focus:outline-none" aria-label="email" />
                    </div>
                  )}

              <div>
                <label className="text-sm text-gray-600">Password</label>
                <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Enter your password" className="w-full mt-2 p-3 rounded-lg bg-gray-50 border border-transparent focus:border-green-200 focus:outline-none" aria-label="password" />
              </div>

              {isRegister && (
                <div>
                  <label className="text-sm text-gray-600">Email</label>
                  <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="Enter your email" className="w-full mt-2 p-3 rounded-lg bg-gray-50 border border-transparent focus:border-green-200 focus:outline-none" aria-label="email" />
                </div>
              )}

              {error && <div className="text-red-600 text-sm">{error}</div>}

              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3">
                <button type="submit" className="w-full sm:flex-1 bg-green-700 text-white px-4 py-3 rounded-lg font-semibold" disabled={loading}>{loading ? (isRegister ? 'Registering...' : 'Signing in...') : (isRegister ? 'Sign up' : 'Sign in')}</button>
                <button type="button" onClick={() => { setIsRegister(s => { setError(null); setConfirmPassword(''); return !s; }); }} className="w-full sm:w-auto mt-3 sm:mt-0 px-4 py-3 border rounded-lg">{isRegister ? 'Have an account? Sign in' : 'Create account'}</button>
              </div>

              
            </form>

            <div className="text-center text-sm text-gray-500 mt-6">Already have an account? <button onClick={() => setIsRegister(false)} className="text-green-700 font-semibold">Log in</button></div>
          </div>
        </div>

        {/* Right: illustration / promo panel */}
        <div className="hidden md:flex items-center justify-center bg-teal-800 p-10">
          <div className="max-w-sm text-white flex flex-col items-center gap-6">
            <img src="/loginlogo.jpg" alt="Digital Twin logo" className="w-48 h-auto rounded-lg shadow-lg bg-white/5 p-2 object-cover" />
            <div className="text-center">
              <h2 className="text-2xl font-semibold">Very simple way you can engage</h2>
              <p className="mt-3 text-sm text-white/80">Welcome to Digital Twin — monitor vitals, receive predictive alerts, and act early with clear insights.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
