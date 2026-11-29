import React, { useEffect } from 'react';
import { useJourney } from '../../context/JourneyContext';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Trophy,
  Leaf,
  Clock,
  Gauge,
  Home,
  FileText,
  Share2,
  Sparkles
} from 'lucide-react';

export default function DestinationArrivedScreen() {
  const { activeBooking, setCurrentStep, speakAnnouncement } = useJourney();

  useEffect(() => {
    // Fire festive celebration confetti
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.warn('Confetti error', e);
    }

    speakAnnouncement(`You have arrived at ${activeBooking.to_station_name}. Thank you for traveling with MAHSR bullet train.`);
  }, [activeBooking.to_station_name]);

  const handleReturnHome = () => {
    setCurrentStep(1); // Return to Step 1 (Search Journey)
  };

  return (
    <div className="space-y-6 animate-in zoom-in-95 duration-500 max-w-4xl mx-auto">
      {/* Celebration Hero Card */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-2xl border border-slate-200 text-center relative overflow-hidden">
        <div className="w-24 h-24 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-6 ring-8 ring-emerald-50">
          <Trophy className="w-12 h-12 stroke-[2.5]" />
        </div>

        <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-600 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
          Step 8 • Journey Completed
        </span>

        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-4 tracking-tight">
          Welcome to {activeBooking.to_station_name}!
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-lg mx-auto">
          You have arrived safely and comfortably aboard <strong>{activeBooking.train_name}</strong>. We hope you enjoyed your high-speed Shinkansen experience.
        </p>

        {/* Journey Environmental & Speed Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-slate-100">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-center gap-1.5 text-blue-600 mb-1">
              <Gauge className="w-4 h-4" />
              <span className="text-xs font-bold uppercase">Average Speed</span>
            </div>
            <strong className="text-2xl font-black text-slate-900 font-mono">285 km/h</strong>
            <p className="text-[11px] text-slate-500 mt-0.5">Top speed: 320 km/h</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-center gap-1.5 text-emerald-600 mb-1">
              <Leaf className="w-4 h-4" />
              <span className="text-xs font-bold uppercase">CO₂ Footprint Saved</span>
            </div>
            <strong className="text-2xl font-black text-emerald-700 font-mono">-82%</strong>
            <p className="text-[11px] text-slate-500 mt-0.5">Vs equivalent airline flight</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-center gap-1.5 text-purple-600 mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-bold uppercase">Total Time Saved</span>
            </div>
            <strong className="text-2xl font-black text-slate-900 font-mono">4.5 Hours</strong>
            <p className="text-[11px] text-slate-500 mt-0.5">Vs conventional road/railway</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => setCurrentStep(4)}
            className="w-full sm:w-auto py-3 px-6 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            <FileText className="w-4 h-4 text-blue-600" />
            View Ticket & Journey Receipt
          </button>

          <button
            onClick={handleReturnHome}
            className="w-full sm:w-auto py-3.5 px-8 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Back to Home / Book Next Journey
          </button>
        </div>
      </div>
    </div>
  );
}
