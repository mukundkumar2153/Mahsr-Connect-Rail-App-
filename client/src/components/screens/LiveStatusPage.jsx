import React, { useState } from 'react';
import { useJourney } from '../../context/JourneyContext';
import {
  Activity,
  Gauge,
  Clock,
  MapPin,
  Train,
  CheckCircle2,
  AlertTriangle,
  Zap,
  ArrowRight
} from 'lucide-react';

const STATIONS_FULL = [
  { name: 'Mumbai BKC Terminal', km: 0.0, halt: 'Origin' },
  { name: 'Thane HSR', km: 26.5, halt: 'Pass' },
  { name: 'Virar HSR', km: 64.9, halt: 'Pass' },
  { name: 'Boisar HSR', km: 110.2, halt: 'Pass' },
  { name: 'Vapi HSR', km: 167.3, halt: 'Pass' },
  { name: 'Bilimora HSR', km: 211.8, halt: 'Pass' },
  { name: 'Surat HSR Hub', km: 263.8, halt: '2 min halt' },
  { name: 'Bharuch HSR', km: 338.2, halt: 'Pass' },
  { name: 'Vadodara Central HSR', km: 409.5, halt: '2 min halt' },
  { name: 'Anand HSR', km: 448.1, halt: 'Pass' },
  { name: 'Ahmedabad Junction HSR', km: 503.2, halt: 'Terminal' },
  { name: 'Sabarmati Hub', km: 508.17, halt: 'Depot' }
];

export default function LiveStatusPage() {
  const { telemetry } = useJourney();
  const [selectedTrainNum, setSelectedTrainNum] = useState('MAHSR-201');

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">High-Speed Corridor Live Telemetry</h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time train positioning, track sensor telemetry, and predictive arrival modeling.
          </p>
        </div>

        {/* Train selector pills */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
          {['MAHSR-201', 'MAHSR-102', 'MAHSR-304'].map(num => (
            <button
              key={num}
              onClick={() => setSelectedTrainNum(num)}
              className={`py-1.5 px-3 rounded-xl transition-all ${
                selectedTrainNum === num
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {/* Corridor HUD Card */}
      <div className="bg-gradient-to-br from-navy-950 to-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-navy-850">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 items-center">
          <div>
            <span className="text-xs uppercase font-bold text-cyan-300">Active Service</span>
            <h3 className="text-2xl font-black text-white mt-1">{selectedTrainNum}</h3>
            <p className="text-xs text-slate-400">E5 Shinkansen Super Express</p>
          </div>

          <div>
            <span className="text-xs uppercase font-bold text-cyan-300">Current Velocity</span>
            <div className="flex items-baseline gap-1 mt-1">
              <strong className="text-3xl font-black text-white font-mono">{telemetry.speed}</strong>
              <span className="text-xs text-cyan-300 font-bold">km/h</span>
            </div>
            <p className="text-[10px] text-slate-400">Cruising speed: 320 km/h</p>
          </div>

          <div>
            <span className="text-xs uppercase font-bold text-cyan-300">Current Location</span>
            <strong className="text-lg font-bold text-white block mt-1">{telemetry.currentStationName}</strong>
            <p className="text-xs text-emerald-400 font-semibold">{telemetry.distanceCoveredKm} km from BKC</p>
          </div>

          <div>
            <span className="text-xs uppercase font-bold text-cyan-300">Next Scheduled Halt</span>
            <strong className="text-lg font-bold text-cyan-400 block mt-1">{telemetry.nextStationName}</strong>
            <p className="text-xs text-slate-400">ETA: {telemetry.etaNextStation}</p>
          </div>
        </div>

        {/* Corridor Route Visual Line */}
        <div className="mt-8 pt-6 border-t border-navy-800">
          <div className="flex justify-between text-xs text-slate-400 font-bold mb-2">
            <span>Mumbai BKC (0 km)</span>
            <span className="text-cyan-300 font-mono">Progress: {telemetry.progressPct}%</span>
            <span>Ahmedabad Junction (508 km)</span>
          </div>

          <div className="w-full h-3 bg-navy-900 rounded-full overflow-hidden p-0.5 border border-navy-800">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 rounded-full transition-all duration-700"
              style={{ width: `${Math.max(5, telemetry.progressPct)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Station-by-Station Live Progression Table */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200">
        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-4">
          All 12 Corridor Stations & Sensor Status
        </h3>

        <div className="divide-y divide-slate-100 overflow-x-auto">
          {STATIONS_FULL.map((s, idx) => {
            const hasPassed = telemetry.distanceCoveredKm >= s.km;
            const isApproaching = !hasPassed && (telemetry.distanceCoveredKm >= (s.km - 50));

            return (
              <div key={s.name} className="py-3.5 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] ${
                    hasPassed
                      ? 'bg-emerald-600 text-white'
                      : isApproaching
                      ? 'bg-blue-600 text-white animate-pulse'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {hasPassed ? '✓' : idx + 1}
                  </div>
                  <div>
                    <strong className="text-slate-800 text-sm">{s.name}</strong>
                    <span className="text-[10px] text-slate-400 block font-mono">{s.km} km marker • {s.halt}</span>
                  </div>
                </div>

                <span className={`font-bold px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider ${
                  hasPassed
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : isApproaching
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 animate-pulse'
                    : 'bg-slate-100 text-slate-500'
                }`}>
                  {hasPassed ? 'Passed' : isApproaching ? 'Approaching' : 'Scheduled'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
