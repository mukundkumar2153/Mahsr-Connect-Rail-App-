import React, { useState } from 'react';
import { useJourney } from '../../context/JourneyContext';
import {
  ShieldCheck,
  CheckCircle2,
  Train,
  QrCode,
  ArrowRight,
  Clock,
  Sparkles,
  Wifi,
  Radio,
  DoorOpen
} from 'lucide-react';

export default function BoardingScreen() {
  const { activeBooking, setCurrentStep, speakAnnouncement } = useJourney();
  const [gateStatus, setGateStatus] = useState('READY'); // 'READY' | 'SCANNING' | 'SUCCESS'

  const handleScanAtGate = () => {
    setGateStatus('SCANNING');
    speakAnnouncement('Ticket verified. Turnstile gate opened. Welcome aboard MAHSR 201.');

    setTimeout(() => {
      setGateStatus('SUCCESS');
    }, 1200);
  };

  const handleStartJourney = () => {
    setCurrentStep(7); // Advance to Journey Mode
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-5 shadow-md border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-bold text-blue-600 tracking-wider">
            Step 6 • Smart Turnstile Flap Gate & Platform Boarding
          </span>
          <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
            Platform {activeBooking.platform_no || 2} • {activeBooking.gate || 'Gate G-04 (Concourse B)'}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Service: {activeBooking.train_name} ({activeBooking.train_number}) • Boarding Time: 15 mins prior
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
            Boarding Commenced
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Platform & Coach Precision Positioning Guide */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 space-y-6">
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
            High-Speed Platform Alignment
          </h3>

          <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-blue-900">Your Coach Positioning:</span>
              <span className="text-xs font-mono font-bold text-blue-700 bg-white px-2 py-0.5 rounded-md border border-blue-200">
                Marker 14
              </span>
            </div>
            <p className="text-xs text-blue-800">
              The automated doors of <strong>Coach {activeBooking.coach_number}</strong> will halt with ±5 cm precision at floor marker 14.
            </p>
          </div>

          {/* Coach Timeline Visual */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Platform 2 Coach Layout</span>
            <div className="grid grid-cols-8 gap-1 text-center font-mono text-[10px] font-bold">
              {['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'].map(c => {
                const isMyCoach = c === activeBooking.coach_number;
                return (
                  <div
                    key={c}
                    className={`p-2 rounded-xl border ${
                      isMyCoach
                        ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-300 font-black shadow-md'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    <div>{c}</div>
                    <div className="text-[8px] opacity-75">{isMyCoach ? 'YOU' : '2+2'}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">Departure Time</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{activeBooking.departure_time}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">Estimated Halt</span>
              <span className="font-mono font-bold text-emerald-700 text-sm">3 Minutes</span>
            </div>
          </div>
        </div>

        {/* Right: Smart Turnstile Simulator */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 flex flex-col justify-between">
          <div className="space-y-4 text-center">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
              Smart Turnstile Flap Gate
            </h3>

            {gateStatus === 'READY' && (
              <div className="py-8 space-y-4">
                <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border-4 border-blue-200 shadow-inner">
                  <QrCode className="w-10 h-10" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-slate-900">Scan Ticket QR to Pass</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    Simulate presenting your e-ticket QR to the optical turnstile scanner at Gate G-04.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleScanAtGate}
                  className="py-3 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 mx-auto cursor-pointer"
                >
                  <Radio className="w-4 h-4 animate-pulse" />
                  Scan Ticket at Smart Flap Gate
                </button>
              </div>
            )}

            {gateStatus === 'SCANNING' && (
              <div className="py-12 space-y-3">
                <div className="w-16 h-16 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mx-auto"></div>
                <p className="text-xs font-bold text-blue-600">Verifying Cryptographic Ticket Hash...</p>
              </div>
            )}

            {gateStatus === 'SUCCESS' && (
              <div className="py-8 space-y-4 animate-in zoom-in-95 duration-300">
                <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto ring-8 ring-emerald-50">
                  <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 px-3 py-1 bg-emerald-50 rounded-full border border-emerald-200">
                    GATE UNLOCKED
                  </span>
                  <h4 className="text-xl font-black text-slate-900 mt-2">Boarding Successful!</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Welcome aboard MAHSR-201. Your seat {activeBooking.seat_numbers.join(', ')} in Coach {activeBooking.coach_number} is reserved.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action to Step 7 (Journey Mode) */}
          <button
            type="button"
            onClick={handleStartJourney}
            className={`w-full mt-6 py-4 px-6 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
              gateStatus === 'SUCCESS'
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25 cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-pointer hover:bg-slate-300 hover:text-slate-700'
            }`}
          >
            <Train className="w-4 h-4" />
            Start Journey Mode
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
