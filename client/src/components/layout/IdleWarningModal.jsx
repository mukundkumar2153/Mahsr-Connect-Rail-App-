import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, Clock } from 'lucide-react';

export default function IdleWarningModal() {
  const { idleWarning, stayLoggedIn, logout } = useAuth();

  if (!idleWarning) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-amber-200">
        <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
          <Clock className="w-6 h-6 animate-pulse" />
        </div>

        <h3 className="text-lg font-bold text-center text-slate-900">
          Inactivity Auto-Logout Warning
        </h3>
        <p className="text-xs text-center text-slate-600 mt-2">
          For your security on the MAHSR Passenger Network, your session will automatically terminate in <strong>60 seconds</strong> due to 15 minutes of inactivity.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={stayLoggedIn}
            className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shadow-md shadow-blue-500/20"
          >
            Stay Logged In
          </button>
          <button
            onClick={() => logout('Logged out securely.')}
            className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
          >
            Logout Now
          </button>
        </div>
      </div>
    </div>
  );
}
