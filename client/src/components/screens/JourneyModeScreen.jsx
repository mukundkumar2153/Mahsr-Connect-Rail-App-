import React, { useState } from 'react';
import { useJourney } from '../../context/JourneyContext';
import {
  Gauge,
  Clock,
  MapPin,
  Wifi,
  Coffee,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Radio,
  BellRing,
  Activity
} from 'lucide-react';
import LiveUpdatesModal from './LiveUpdatesModal';

export default function JourneyModeScreen() {
  const { telemetry, activeBooking, setCurrentStep, speakAnnouncement } = useJourney();
  const [showUpdatesModal, setShowUpdatesModal] = useState(false);
  const [cateringOrdered, setCateringOrdered] = useState(false);

  const speedPercentage = Math.min(100, Math.round((telemetry.speed / 350) * 100));

  const handleDestinationAlertToggle = () => {
    speakAnnouncement(`Destination alert active. Train is cruising at ${telemetry.speed} km/h approaching ${telemetry.nextStationName}.`);
    alert(`Destination alert enabled! You will receive audio and haptic chime 10 minutes before arrival at ${activeBooking.to_station_name}.`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Realtime Speed & Corridor Hero Gauge */}
      <div className="rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-blue-950 text-white p-6 sm:p-8 shadow-2xl border border-navy-850 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          {/* Left: Speedometer Gauge */}
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <div className="flex items-center gap-2 mb-2">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <span className="text-xs uppercase font-bold text-cyan-300 tracking-wider">
                Active Bullet Train Telemetry
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-6xl sm:text-7xl font-black font-mono tracking-tighter text-white">
                {telemetry.speed}
              </span>
              <div className="text-left">
                <span className="text-xl font-bold text-cyan-400 block">km/h</span>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Design: 350 km/h</span>
              </div>
            </div>

            {/* Undersea Tunnel alert if active */}
            {telemetry.underseaTunnelActive && (
              <div className="mt-3 px-3 py-1 rounded-full bg-blue-900/80 border border-blue-500 text-cyan-300 text-xs font-bold flex items-center gap-1.5 animate-pulse">
                <span>🌊 Undersea Tunnel Active (Thane Creek 21km)</span>
              </div>
            )}
          </div>

          {/* Center / Right: Progress Arc & Next Station Info */}
          <div className="w-full md:w-auto flex-1 max-w-md bg-navy-850/80 p-5 rounded-2xl border border-navy-700/80 backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-400">Next Destination:</span>
              <span className="text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                {telemetry.status}
              </span>
            </div>

            <h3 className="text-xl font-extrabold text-white">{telemetry.nextStationName}</h3>

            <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-navy-700 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Estimated Arrival</span>
                <strong className="text-cyan-300 font-mono text-base">{telemetry.etaNextStation || '18 mins'}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Distance Covered</span>
                <strong className="text-white font-mono text-base">{telemetry.distanceCoveredKm} / 508 km</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Route Progress Bar */}
        <div className="mt-8 relative z-10">
          <div className="flex justify-between text-xs text-slate-300 font-bold mb-2">
            <span>{activeBooking.from_station_name}</span>
            <span className="text-cyan-400 font-mono">{telemetry.progressPct}% Corridor Covered</span>
            <span>{activeBooking.to_station_name}</span>
          </div>

          <div className="w-full h-3 bg-navy-800 rounded-full overflow-hidden p-0.5 border border-navy-700">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 rounded-full transition-all duration-700 shadow-md shadow-cyan-400/50"
              style={{ width: `${Math.max(5, telemetry.progressPct)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* In-Train Services & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Gourmet Catering */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <Coffee className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">Seat-side Gourmet Catering</h4>
            <p className="text-xs text-slate-500 mt-1">
              Complimentary regional breakfast (Gujarati Farsan or Mumbai Special) served at your seat.
            </p>
          </div>

          <button
            onClick={() => setCateringOrdered(true)}
            className={`mt-4 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
              cateringOrdered
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
            }`}
          >
            {cateringOrdered ? '✓ Breakfast Platter Requested' : 'Order Hot Snack to Seat'}
          </button>
        </div>

        {/* 5G Shinkansen Wi-Fi */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Wifi className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">Ultra-Fast 5G Wi-Fi Active</h4>
            <p className="text-xs text-slate-500 mt-1">
              Connected to MAHSR-HIGH-SPEED-WIFI aboard Coach {activeBooking.coach_number}.
            </p>
          </div>

          <div className="mt-4 p-2 bg-slate-50 rounded-xl border border-slate-200 text-center text-xs font-mono font-bold text-slate-700">
            Speed: 380 Mbps • Latency: 12ms
          </div>
        </div>

        {/* Emergency SOS & Train Master */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-3">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">Passenger Emergency SOS</h4>
            <p className="text-xs text-slate-500 mt-1">
              Immediate connection to train master and automated trackside safety center.
            </p>
          </div>

          <button
            onClick={() => alert('Emergency SOS alert notified to Train Master on MAHSR-201.')}
            className="mt-4 py-2.5 px-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-colors"
          >
            Trigger Emergency Assistance
          </button>
        </div>
      </div>

      {/* Action Footer Bar */}
      <div className="bg-white rounded-3xl p-5 shadow-md border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => setShowUpdatesModal(true)}
            className="flex-1 sm:flex-initial py-3 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            <Activity className="w-4 h-4 text-blue-600" />
            View Live Updates & Platform Shift Simulator
          </button>

          <button
            onClick={handleDestinationAlertToggle}
            className="py-3 px-4 rounded-2xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold hover:bg-blue-100 transition-colors flex items-center gap-2"
          >
            <BellRing className="w-4 h-4" />
            Set Destination Alert
          </button>
        </div>

        {/* Primary Action: Advance to Step 8 (Destination Arrived) */}
        <button
          onClick={() => setCurrentStep(8)}
          className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer"
        >
          Simulate Train Arrival (Step 8)
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Live Updates & Platform Change Simulator Modal */}
      {showUpdatesModal && (
        <LiveUpdatesModal onClose={() => setShowUpdatesModal(false)} />
      )}
    </div>
  );
}
