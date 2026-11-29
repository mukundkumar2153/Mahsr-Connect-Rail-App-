import React, { useState } from 'react';
import { useJourney } from '../../context/JourneyContext';
import { useTranslation } from 'react-i18next';
import { ArrowLeftRight, Calendar, MapPin, Search, Shield, Zap, Info } from 'lucide-react';

const STATIONS = [
  { id: 'bkc', name: 'Mumbai BKC Terminal (Underground)', city: 'Mumbai', km: 0 },
  { id: 'thane', name: 'Thane HSR', city: 'Thane', km: 26.5 },
  { id: 'virar', name: 'Virar HSR', city: 'Virar', km: 64.9 },
  { id: 'boisar', name: 'Boisar HSR', city: 'Boisar', km: 110.2 },
  { id: 'vapi', name: 'Vapi HSR', city: 'Vapi', km: 167.3 },
  { id: 'bilimora', name: 'Bilimora HSR', city: 'Bilimora', km: 211.8 },
  { id: 'surat', name: 'Surat HSR Hub', city: 'Surat', km: 263.8 },
  { id: 'bharuch', name: 'Bharuch HSR', city: 'Bharuch', km: 338.2 },
  { id: 'vadodara', name: 'Vadodara Central HSR', city: 'Vadodara', km: 409.5 },
  { id: 'anand', name: 'Anand HSR', city: 'Anand', km: 448.1 },
  { id: 'ahmedabad', name: 'Ahmedabad Junction HSR', city: 'Ahmedabad', km: 503.2 },
  { id: 'sabarmati', name: 'Sabarmati Hub', city: 'Ahmedabad', km: 508.17 }
];

export default function SearchJourneyScreen() {
  const { t } = useTranslation();
  const { searchParams, setSearchParams, setCurrentStep } = useJourney();

  const [fromStation, setFromStation] = useState(searchParams.from || 'bkc');
  const [toStation, setToStation] = useState(searchParams.to || 'ahmedabad');
  
  // Format today's date YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];
  const [journeyDate, setJourneyDate] = useState(searchParams.date || todayStr);
  const [selectedClass, setSelectedClass] = useState('ALL');

  // Swap From and To stations
  const handleSwap = () => {
    setFromStation(toStation);
    setToStation(fromStation);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (fromStation === toStation) {
      alert('Source and destination stations cannot be the same.');
      return;
    }

    setSearchParams({
      from: fromStation,
      to: toStation,
      date: journeyDate,
      classType: selectedClass
    });

    setCurrentStep(2); // Advance to Train selection
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Hero Banner with Corridor Highlights */}
      <div className="relative rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-blue-950 text-white p-6 sm:p-8 overflow-hidden shadow-xl border border-navy-800">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/30 border border-blue-500/40 text-cyan-300 text-xs font-semibold mb-3">
            <Zap className="w-3.5 h-3.5" />
            <span>Japan E5 Shinkansen Technology • 320 km/h</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Mumbai - Ahmedabad Bullet Train
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-2">
            Experience ultra high-speed connectivity across the 508 km corridor in just 2 hours 7 minutes with seamless indoor navigation and zero double-booking reservations.
          </p>
        </div>

        {/* Ambient Shinkansen Art Background */}
        <div className="absolute -right-8 -bottom-10 opacity-15 pointer-events-none select-none text-9xl">
          🚅
        </div>
      </div>

      {/* Main Search Journey Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Search className="w-5 h-5 text-blue-600" />
          Plan Your High-Speed Rail Journey
        </h2>

        <form onSubmit={handleSearch} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
            {/* From Station */}
            <div className="md:col-span-5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                {t('from')}
              </label>
              <select
                value={fromStation}
                onChange={(e) => setFromStation(e.target.value)}
                className="w-full p-3.5 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white text-xs sm:text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-600 focus:outline-hidden transition-all shadow-xs"
              >
                {STATIONS.map(s => (
                  <option key={s.id} value={s.id} disabled={s.id === toStation}>
                    {s.name} ({s.km} km)
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <div className="md:col-span-1 flex justify-center pt-2 md:pt-6">
              <button
                type="button"
                onClick={handleSwap}
                title="Swap stations"
                className="p-3 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all transform hover:rotate-180 duration-300 shadow-sm border border-blue-200"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            {/* To Station */}
            <div className="md:col-span-5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                {t('to')}
              </label>
              <select
                value={toStation}
                onChange={(e) => setToStation(e.target.value)}
                className="w-full p-3.5 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white text-xs sm:text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-600 focus:outline-hidden transition-all shadow-xs"
              >
                {STATIONS.map(s => (
                  <option key={s.id} value={s.id} disabled={s.id === fromStation}>
                    {s.name} ({s.km} km)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date Picker & Class Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                {t('date')} (No past dates)
              </label>
              <input
                type="date"
                min={todayStr}
                value={journeyDate}
                onChange={(e) => setJourneyDate(e.target.value)}
                required
                className="w-full p-3.5 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white text-xs sm:text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-600 focus:outline-hidden transition-all shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('class')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'ALL', label: 'All Classes' },
                  { id: 'STANDARD', label: 'Standard (2+2)' },
                  { id: 'EXECUTIVE', label: 'Executive (Gran)' }
                ].map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedClass(c.id)}
                    className={`py-3 px-2 rounded-2xl text-xs font-bold transition-all border text-center ${
                      selectedClass === c.id
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Submit Search Button */}
          <button
            type="submit"
            className="w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold uppercase tracking-wider transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-3 cursor-pointer"
          >
            <Search className="w-4 h-4 stroke-[2.5]" />
            {t('searchTrains')}
          </button>
        </form>
      </div>

      {/* Corridor Interactive Route Preview Card */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">508 km Corridor Alignment</h3>
            <p className="text-xs text-slate-500">Key Stations: Mumbai BKC • Surat • Vadodara • Ahmedabad</p>
          </div>
          <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
            12 Stations Total
          </span>
        </div>

        {/* Visual Route Timeline */}
        <div className="relative py-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center justify-between min-w-[700px] relative">
            {/* Alignment Line */}
            <div className="absolute top-1/2 left-4 right-4 h-1.5 bg-gradient-to-r from-blue-700 via-cyan-500 to-blue-700 -translate-y-1/2 rounded-full -z-0"></div>

            {STATIONS.filter((_, i) => i % 2 === 0 || i === STATIONS.length - 1).map((stn, idx) => (
              <div key={stn.id} className="relative z-10 flex flex-col items-center">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shadow-md ${
                  stn.id === 'bkc' || stn.id === 'ahmedabad' || stn.id === 'surat' || stn.id === 'vadodara'
                    ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                    : 'bg-white text-slate-700 border-2 border-cyan-500'
                }`}>
                  {idx + 1}
                </div>
                <span className="text-[11px] font-bold text-slate-800 mt-2 text-center whitespace-nowrap">
                  {stn.name.split(' ')[0]}
                </span>
                <span className="text-[9px] text-slate-500 font-mono">
                  {stn.km} km
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 p-3 bg-cyan-50/70 rounded-2xl border border-cyan-200 flex items-center gap-3">
          <Info className="w-5 h-5 text-cyan-700 shrink-0" />
          <p className="text-xs text-cyan-900">
            <strong>Undersea Tunnel Highlight:</strong> The 21 km tunnel between BKC and Shilphata includes a 7 km undersea section beneath Thane Creek — India's first submarine transport artery.
          </p>
        </div>
      </div>
    </div>
  );
}
