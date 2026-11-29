import React, { useState } from 'react';
import { useJourney } from '../../context/JourneyContext';
import {
  Navigation,
  Compass,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Car,
  Coffee,
  Accessibility,
  Luggage,
  Sparkles,
  MapPin,
  Footprints
} from 'lucide-react';

const NAV_STEPS = [
  { id: 1, title: 'Station Entry Gate', desc: 'Scan QR at Turnstile Gate G-04 (Concourse B)', dist: '0 m', time: '1 min', icon: '🚪' },
  { id: 2, title: 'Baggage Security & X-Ray', desc: 'Place bags on automated X-Ray conveyor belt', dist: '30 m', time: '2 mins', icon: '🛡️' },
  { id: 3, title: 'Main Concourse & Atrium', desc: 'Pass digital departure board and food court', dist: '70 m', time: '1 min', icon: '🏛️' },
  { id: 4, title: 'Escalator to Platform 2', desc: 'Take Escalator E-02 down to High-Speed Platform 2', dist: '40 m', time: '1 min', icon: '🛗' },
  { id: 5, title: 'Platform 2 Trackside', desc: 'Walk north along Platform 2 toward Marker 14', dist: '60 m', time: '2 mins', icon: '🚅' },
  { id: 6, title: 'Coach C4 Boarding Door', desc: 'Line up at Coach C4 door marker on platform floor', dist: '20 m', time: '30 sec', icon: '🚪' },
  { id: 7, title: 'Seat 4A & 4B', desc: 'Settle in your 180° rotatable ergonomic seat', dist: '5 m', time: 'Ready', icon: '💺' }
];

export default function StationNavScreen() {
  const { activeBooking, setCurrentStep } = useJourney();
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('directions'); // 'directions' | 'facilities' | 'parking'

  const currentNav = NAV_STEPS[activeStepIndex];

  const handleNextStep = () => {
    if (activeStepIndex < NAV_STEPS.length - 1) {
      setActiveStepIndex(prev => prev + 1);
    } else {
      setCurrentStep(6); // Step 6: Boarding
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Wayfinding Header */}
      <div className="bg-white rounded-3xl p-5 shadow-md border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-bold text-blue-600 tracking-wider">
            Step 5 • Indoor Station Wayfinding
          </span>
          <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
            {activeBooking.from_station_name} (Underground Terminal)
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Navigating to: <strong className="text-slate-800">Platform {activeBooking.platform_no || 2}</strong> • Coach {activeBooking.coach_number} • Seat(s) {activeBooking.seat_numbers.join(', ')}
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setActiveTab('directions')}
            className={`py-1.5 px-3 rounded-xl transition-all ${
              activeTab === 'directions' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Directions
          </button>
          <button
            onClick={() => setActiveTab('facilities')}
            className={`py-1.5 px-3 rounded-xl transition-all ${
              activeTab === 'facilities' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Station Amenities
          </button>
          <button
            onClick={() => setActiveTab('parking')}
            className={`py-1.5 px-3 rounded-xl transition-all ${
              activeTab === 'parking' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Parking & EV
          </button>
        </div>
      </div>

      {activeTab === 'directions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Indicative SVG Route Map + Live Turn-by-Turn Wayfinding Card */}
          <div className="lg:col-span-2 space-y-6">
            {/* Live Direction Cue Card ("Go straight 50 m") */}
            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white rounded-3xl p-6 shadow-xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-3xl">
                  {currentNav.icon}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-cyan-300 tracking-wider">
                    Current Waypoint ({activeStepIndex + 1} of {NAV_STEPS.length})
                  </span>
                  <h3 className="text-xl font-black mt-0.5">{currentNav.title}</h3>
                  <p className="text-xs text-slate-200 mt-1">{currentNav.desc}</p>
                </div>
              </div>

              <div className="text-right hidden sm:block">
                <span className="text-xs text-cyan-200 block">Distance</span>
                <strong className="text-xl font-black font-mono">{currentNav.dist}</strong>
              </div>
            </div>

            {/* Indicative SVG Terminal Floorplan */}
            <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Terminal Concourse & Platform Floorplan (SVG Guided)
                </h4>
                <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-bold">
                  Underground Level B2
                </span>
              </div>

              <div className="relative w-full h-64 bg-slate-950 rounded-2xl p-4 overflow-hidden border border-slate-800 flex items-center justify-center">
                {/* SVG Visual Terminal Map */}
                <svg className="w-full h-full" viewBox="0 0 600 240" fill="none">
                  {/* Grid Lines */}
                  <defs>
                    <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1E293B" strokeWidth="0.8"/>
                    </pattern>
                  </defs>
                  <rect width="600" height="240" fill="url(#grid)" />

                  {/* Terminal Sectors */}
                  {/* Concourse Entry */}
                  <rect x="20" y="30" width="120" height="180" rx="12" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
                  <text x="80" y="60" textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="bold">CONCOURSE B</text>
                  <text x="80" y="80" textAnchor="middle" fill="#38BDF8" fontSize="9">Gate G-04</text>

                  {/* Security Buffer */}
                  <rect x="170" y="50" width="90" height="140" rx="10" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
                  <text x="215" y="80" textAnchor="middle" fill="#94A3B8" fontSize="9" fontWeight="bold">SECURITY</text>
                  <text x="215" y="100" textAnchor="middle" fill="#10B981" fontSize="8">X-Ray Scanners</text>

                  {/* Escalators Atrium */}
                  <rect x="290" y="60" width="100" height="120" rx="10" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
                  <text x="340" y="90" textAnchor="middle" fill="#94A3B8" fontSize="9" fontWeight="bold">ESCALATORS</text>
                  <text x="340" y="110" textAnchor="middle" fill="#F59E0B" fontSize="8">To Platform 2</text>

                  {/* High Speed Track & Platform 2 */}
                  <rect x="420" y="20" width="160" height="200" rx="14" fill="#0284C7" fillOpacity="0.1" stroke="#0284C7" strokeWidth="2" />
                  <text x="500" y="45" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="bold">PLATFORM 2</text>
                  <text x="500" y="65" textAnchor="middle" fill="#E2E8F0" fontSize="9">Coach C4 Marker 14</text>

                  {/* Train Representation */}
                  <rect x="440" y="80" width="120" height="120" rx="8" fill="#1E40AF" stroke="#60A5FA" strokeWidth="1" />
                  <text x="500" y="115" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">MAHSR-201</text>
                  <text x="500" y="135" textAnchor="middle" fill="#67E8F9" fontSize="9">Coach C4</text>

                  {/* Dynamic Guided Pathway Line */}
                  <path
                    d="M 80 120 L 215 120 L 340 120 L 440 140"
                    fill="none"
                    stroke="#06B6D4"
                    strokeWidth="3"
                    strokeDasharray="6 6"
                  />

                  {/* Pulsing Passenger Position Marker */}
                  <circle
                    cx={activeStepIndex === 0 ? 80 : activeStepIndex <= 2 ? 215 : activeStepIndex <= 4 ? 340 : 500}
                    cy={activeStepIndex >= 5 ? 140 : 120}
                    r="8"
                    fill="#38BDF8"
                    className="animate-ping"
                  />
                  <circle
                    cx={activeStepIndex === 0 ? 80 : activeStepIndex <= 2 ? 215 : activeStepIndex <= 4 ? 340 : 500}
                    cy={activeStepIndex >= 5 ? 140 : 120}
                    r="6"
                    fill="#2563EB"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              {/* Wayfinding Action Buttons */}
              <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <button
                  onClick={() => setActiveStepIndex(Math.max(0, activeStepIndex - 1))}
                  disabled={activeStepIndex === 0}
                  className="py-2 px-4 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-40"
                >
                  Previous Step
                </button>

                <button
                  onClick={handleNextStep}
                  className="py-2.5 px-6 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer"
                >
                  {activeStepIndex === NAV_STEPS.length - 1 ? 'Proceed to Boarding Gate' : 'Next Navigation Step'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Step List Checklist & "Reached My Coach" Action */}
          <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100 mb-4">
                Indoor Navigation Milestones
              </h3>

              <div className="space-y-4">
                {NAV_STEPS.map((step, idx) => {
                  const isCurrent = idx === activeStepIndex;
                  const isDone = idx < activeStepIndex;

                  return (
                    <div
                      key={step.id}
                      onClick={() => setActiveStepIndex(idx)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                        isCurrent
                          ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-100'
                          : isDone
                          ? 'bg-emerald-50/50 border-emerald-200 opacity-80'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                          isDone
                            ? 'bg-emerald-600 text-white'
                            : isCurrent
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {isDone ? '✓' : idx + 1}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className={`text-xs font-bold ${isCurrent ? 'text-blue-900 font-extrabold' : 'text-slate-800'}`}>
                            {step.title}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-mono">{step.dist}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Primary Action Button: "Reached My Coach" */}
            <button
              onClick={() => setCurrentStep(6)}
              className="mt-6 w-full py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              Reached My Coach (Begin Boarding)
            </button>
          </div>
        </div>
      )}

      {/* Amenities & Facilities Tab */}
      {activeTab === 'facilities' && (
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 space-y-6">
          <h3 className="text-base font-extrabold text-slate-900">Mumbai BKC Terminal Amenities & Accessibility</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <Luggage className="w-6 h-6 text-blue-600 mb-2" />
              <h4 className="text-xs font-bold text-slate-900">Biometric Luggage Lockers</h4>
              <p className="text-xs text-slate-500 mt-1">Concourse Level B1 near Turnstile G-04. Automated lockers with OTP access.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <Accessibility className="w-6 h-6 text-purple-600 mb-2" />
              <h4 className="text-xs font-bold text-slate-900">Wheelchair & Tactile Paths</h4>
              <p className="text-xs text-slate-500 mt-1">Braille elevator signage and tactile ground indicators directly leading to Coach C1 & C4.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <Coffee className="w-6 h-6 text-amber-600 mb-2" />
              <h4 className="text-xs font-bold text-slate-900">Executive Lounge & Dining</h4>
              <p className="text-xs text-slate-500 mt-1">Complimentary refreshments, high-speed 5G Wi-Fi, and workstations for Executive Class passengers.</p>
            </div>
          </div>
        </div>
      )}

      {/* Parking Tab */}
      {activeTab === 'parking' && (
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900">Multi-Modal Transit & EV Charging</h3>
          <p className="text-xs text-slate-600">
            Mumbai BKC Terminal has 1,200 parking bays integrated directly with Mumbai Metro Line 3 (Aqua Line) and suburban rail.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
              <Car className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900">EV Fast-Charging Hub (Level P1)</h4>
                <p className="text-xs text-slate-500 mt-0.5">80 DC fast chargers (up to 120 kW) compatible with all major EV brands.</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
              <Footprints className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900">Dedicated App-Taxi Bay (Level P2)</h4>
                <p className="text-xs text-slate-500 mt-0.5">Pick-up zones for Ola, Uber, and airport shuttle shuttles with climate-controlled waiting hall.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
