import React from 'react';

export default function Support(){
  const supportEmail = 'support@digitaltwin.app';
  const userEmail = localStorage.getItem('dt_email') || '';
  const username = localStorage.getItem('dt_username') || '';

  const subject = encodeURIComponent(`Support request from ${username || 'user'}`);
  const body = encodeURIComponent(`User email: ${userEmail}\n\nPlease describe your issue or question here:`);
  const mailto = `mailto:${supportEmail}?subject=${subject}&body=${body}`;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Support</h1>
        <p className="text-sm text-gray-500">For fastest help, email our support team. This page only provides email support.</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800">Email Support</h2>
        <p className="text-sm text-gray-600 mt-2">Click the button below to open your email client and send a message to our support team.</p>

        <div className="mt-4">
          <a href={mailto} className="inline-flex items-center gap-2 px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M3 8l8.5 6L20 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M21 6H3v12a2 2 0 002 2h14a2 2 0 002-2V6z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Email Support
          </a>
        </div>

        <div className="mt-4 text-sm text-gray-500">
          <div><strong>Support email:</strong> <span className="text-gray-700">{supportEmail}</span></div>
          {userEmail && (<div className="mt-1"><strong>Your account:</strong> <span className="text-gray-700">{userEmail}</span></div>)}
        </div>
      </div>
    </div>
  );
}
