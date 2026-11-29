import React, { useState } from 'react';
import {
  FileSpreadsheet,
  AlertTriangle,
  Info,
  Check,
  Calculator,
  ArrowRight
} from 'lucide-react';

export default function FareGuidePage() {
  const [distanceKm, setDistanceKm] = useState(508);

  const calcStandardFare = Math.round(distanceKm * 3.05 + 50);
  const calcExecFare = Math.round(distanceKm * 6.1 + 100);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Required Regulatory Disclaimer */}
      <div className="p-4 rounded-3xl bg-amber-50 border border-amber-300 text-amber-900 shadow-sm flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider">Statutory Notice on Tariff Rates</h4>
          <p className="text-xs mt-0.5 font-medium">
            <strong>Fares displayed are indicative and subject to final gazette notification by the National High Speed Rail Corporation Limited (NHSRCL) and Ministry of Railways.</strong> Fares will be finalized closer to commercial commissioning.
          </p>
        </div>
      </div>

      {/* Header */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200">
        <h2 className="text-xl font-extrabold text-slate-900">MAHSR Bullet Train Fare Guide</h2>
        <p className="text-xs text-slate-500 mt-1">
          Standard Class vs Executive Class (Gran Class) fare structure and distance-based fare breakdown.
        </p>
      </div>

      {/* Class Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Standard Class */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400">Class Option 1</span>
              <h3 className="text-lg font-black text-slate-900">Standard Class</h3>
            </div>
            <span className="text-xl font-black text-blue-600">~ ₹1,550 <span className="text-xs text-slate-400 font-normal">full route</span></span>
          </div>

          <p className="text-xs text-slate-600">
            Comfortable aerodynamic 2+2 seating configuration with ergonomic headrests, 180-degree rotation, and high speed connectivity.
          </p>

          <ul className="space-y-2 text-xs text-slate-700">
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> 2+2 Seating arrangement</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Universal 230V & USB charging at each seat</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> 180° Rotating seats for group travel</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Up to 2 check-in bags (30kg max each)</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> Free high-speed 5G Wi-Fi</li>
          </ul>
        </div>

        {/* Executive Class */}
        <div className="bg-gradient-to-br from-navy-950 to-blue-950 text-white rounded-3xl p-6 shadow-md border border-navy-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-navy-800">
            <div>
              <span className="text-[10px] uppercase font-bold text-cyan-300">Class Option 2 • Luxury</span>
              <h3 className="text-lg font-black text-white">Executive (Gran Class)</h3>
            </div>
            <span className="text-xl font-black text-cyan-300">~ ₹3,100 <span className="text-xs text-slate-400 font-normal">full route</span></span>
          </div>

          <p className="text-xs text-slate-300">
            First-class Japanese Shinkansen Gran Class luxury with ultra-plush motorized recline, gourmet meal service, and lounge access.
          </p>

          <ul className="space-y-2 text-xs text-slate-200">
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400" /> Motorized leather recline & footrest (Gran Class)</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400" /> Complimentary chef-curated breakfast & beverages</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400" /> Access to Executive Lounges at BKC & Ahmedabad</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400" /> Priority turnstile boarding gate lanes</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-cyan-400" /> Generous 960mm legroom spacing</li>
          </ul>
        </div>
      </div>

      {/* Dynamic Distance Fare Estimator */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-blue-600" />
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
            Dynamic Distance Tariff Calculator
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Corridor Distance:</span>
              <strong className="text-blue-600 font-mono text-sm">{distanceKm} km</strong>
            </div>
            <input
              type="range"
              min="26"
              max="508"
              step="10"
              value={distanceKm}
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center">
              <span className="text-xs text-slate-500 font-semibold">Estimated Standard Class</span>
              <div className="text-2xl font-black text-slate-900 mt-1">₹{calcStandardFare}</div>
              <span className="text-[10px] text-slate-400">+ 5% GST</span>
            </div>

            <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-200 text-center">
              <span className="text-xs text-blue-900 font-semibold">Estimated Executive Class</span>
              <div className="text-2xl font-black text-blue-600 mt-1">₹{calcExecFare}</div>
              <span className="text-[10px] text-slate-400">+ 5% GST</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
