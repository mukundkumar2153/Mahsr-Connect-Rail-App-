import React, { useState } from 'react';
import { useJourney } from '../../context/JourneyContext';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Radio,
  Zap,
  X
} from 'lucide-react';

export default function LiveUpdatesModal({ onClose }) {
  const { telemetry, notifications, speakAnnouncement } = useJourney();
  const [isSimulating, setIsSimulating] = useState(false);
  const [platformShiftNotice, setPlatformShiftNotice] = useState(null);

  // Trigger real-time platform change simulation
  const handleTriggerPlatformChange = async () => {
    setIsSimulating(true);
    const newPlatform = telemetry.platformNo === 2 ? 3 : 2;

    try {
      const res = await fetch('/api/live/trigger-platform-change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPlatform })
      });
      const data = await res.json();

      setPlatformShiftNotice(`Platform changed from ${data.alert.oldPlatform} ➔ ${data.alert.newPlatform}`);
      speakAnnouncement(`Attention passengers, departure platform shifted to Platform ${data.alert.newPlatform}.`);
    } catch (err) {
      console.error('Simulation error', err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold text-xs"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <Activity className="w-5 h-5 text-blue-600 animate-pulse" />
          <h3 className="text-lg font-extrabold text-slate-900">
            Live Passenger Dispatch & Incident Alerts
          </h3>
        </div>
        <p className="text-xs text-slate-500 mb-6">
          Corridor real-time monitoring • 3-second Socket.IO synchronization
        </p>

        {/* Platform Change Simulation Sandbox (Evaluator Feature) */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 mb-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                Hackathon Evaluator Simulator
              </span>
              <h4 className="text-xs font-bold text-amber-950 mt-0.5">
                Simulate Instant Platform Change (e.g. 2 ➔ 3)
              </h4>
              <p className="text-[11px] text-amber-800 mt-1">
                Pushes a high-priority Socket.IO broadcast to all passenger devices, triggers audio announcement, and updates the platform status.
              </p>
            </div>

            <button
              onClick={handleTriggerPlatformChange}
              disabled={isSimulating}
              className="py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-md shadow-amber-600/20 shrink-0 cursor-pointer"
            >
              {isSimulating ? 'Broadcasting...' : 'Trigger Platform Change'}
            </button>
          </div>

          {platformShiftNotice && (
            <div className="mt-3 p-2 bg-white rounded-xl border border-amber-300 text-xs text-amber-900 font-bold flex items-center gap-2 animate-in fade-in">
              <Zap className="w-4 h-4 text-amber-600" />
              <span>{platformShiftNotice}</span>
            </div>
          )}
        </div>

        {/* Live Station Timeline with Actual vs Scheduled */}
        <div className="space-y-4 mb-6">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Next Stop Timeline
          </h4>

          <div className="space-y-3">
            {[
              { station: 'Mumbai BKC Terminal', scheduled: '06:05 AM', actual: '06:05 AM', status: 'Departed On Time' },
              { station: 'Surat HSR Hub', scheduled: '07:08 AM', actual: '07:08 AM', status: 'On Schedule (320 km/h)' },
              { station: 'Vadodara Central HSR', scheduled: '07:47 AM', actual: '07:47 AM', status: 'On Schedule' },
              { station: 'Ahmedabad Junction HSR', scheduled: '08:15 AM', actual: '08:15 AM', status: 'Expected On Time' }
            ].map((s, idx) => (
              <div key={s.station} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <strong className="text-slate-800">{s.station}</strong>
                  <span className="text-[10px] text-slate-500 block">Scheduled: {s.scheduled}</span>
                </div>
                <div className="text-right">
                  <span className="text-emerald-700 font-bold block">{s.actual}</span>
                  <span className="text-[10px] text-slate-500">{s.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notifications Feed */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Corridor Passenger Announcements ({notifications.length})
          </h4>

          <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
            {notifications.map(n => (
              <div key={n.id} className="py-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  <strong className="text-xs text-slate-800">{n.title}</strong>
                  <span className="text-[10px] text-slate-400 ml-auto">{n.time}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 pl-4">{n.message}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full py-3 rounded-2xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
        >
          Return to Journey Cockpit
        </button>
      </div>
    </div>
  );
}
