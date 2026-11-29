import React, { useState, useEffect } from 'react';
import { useJourney } from '../../context/JourneyContext';
import { useTranslation } from 'react-i18next';
import {
  Train,
  Clock,
  Star,
  Gauge,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Sparkles,
  Wifi,
  Coffee,
  Zap
} from 'lucide-react';

export default function SelectTrainScreen() {
  const { t } = useTranslation();
  const { searchParams, setSelectedTrain, setCurrentStep } = useJourney();

  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedTrainId, setExpandedTrainId] = useState('tr-201');

  useEffect(() => {
    async function fetchTrains() {
      setLoading(true);
      try {
        const res = await fetch(`/api/journey/search?from=${searchParams.from}&to=${searchParams.to}&date=${searchParams.date}`);
        const data = await res.json();
        setTrains(data.trains || []);
      } catch (err) {
        console.error('Failed to fetch trains:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchTrains();
  }, [searchParams]);

  const handleSelectTrain = (train) => {
    setSelectedTrain(train);
    setCurrentStep(3); // Advance to Seat Map
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Route & Date Summary Header */}
      <div className="bg-white rounded-3xl p-5 shadow-md border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-bold text-blue-600 tracking-wider">
            High-Speed Bullet Train Services
          </span>
          <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
            {searchParams.from.toUpperCase()} ➔ {searchParams.to.toUpperCase()}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Date: {searchParams.date} • Class: {searchParams.classType || 'All Classes'}
          </p>
        </div>

        <button
          onClick={() => setCurrentStep(1)}
          className="py-2 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
        >
          Modify Search
        </button>
      </div>

      {/* Train Cards List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-16 text-center text-slate-500 text-xs font-semibold">
            Connecting to MAHSR Core Dispatch Engine...
          </div>
        ) : trains.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center text-slate-500">
            No bullet trains found for this route. Try switching to Mumbai BKC or Ahmedabad Junction.
          </div>
        ) : (
          trains.map((train) => {
            const isExpanded = expandedTrainId === train.id;

            return (
              <div
                key={train.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-md hover:shadow-xl transition-all overflow-hidden"
              >
                {/* Main Card Body */}
                <div className="p-6">
                  {/* Top Bar: Train Name, Badges & Speed */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                        <Train className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-base text-slate-900">{train.name}</h3>
                          <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md font-semibold">
                            {train.train_number}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500">{train.type}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        {train.rating}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-xl border border-blue-200">
                        <Gauge className="w-3.5 h-3.5" />
                        {train.operating_speed_kmh} km/h
                      </span>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200">
                        8 Coaches
                      </span>
                    </div>
                  </div>

                  {/* Center: Timeline, Duration & Stops */}
                  <div className="py-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    {/* Departure */}
                    <div>
                      <span className="text-xs text-slate-400 font-semibold block uppercase">Departure</span>
                      <span className="text-2xl font-black text-slate-900 font-mono">
                        {train.departureTime}
                      </span>
                      <p className="text-xs font-bold text-slate-700 mt-1">{train.fromStation}</p>
                      <span className="text-[11px] text-blue-600 font-semibold">
                        Platform {train.platformNo}
                      </span>
                    </div>

                    {/* Duration Graphic */}
                    <div className="flex flex-col items-center">
                      <div className="flex items-center gap-1 text-xs font-bold text-slate-600 mb-1">
                        <Clock className="w-3.5 h-3.5 text-blue-600" />
                        <span>{train.duration}</span>
                      </div>

                      <div className="w-full relative flex items-center justify-center">
                        <div className="w-full h-1 bg-slate-200 rounded-full"></div>
                        <div className="absolute w-3 h-3 rounded-full bg-blue-600 ring-4 ring-blue-100"></div>
                      </div>

                      <span className="text-[11px] text-slate-500 mt-1 font-mono">
                        {train.distanceKm} km
                      </span>
                    </div>

                    {/* Arrival */}
                    <div className="text-left md:text-right">
                      <span className="text-xs text-slate-400 font-semibold block uppercase">Arrival</span>
                      <span className="text-2xl font-black text-slate-900 font-mono">
                        {train.arrivalTime}
                      </span>
                      <p className="text-xs font-bold text-slate-700 mt-1">{train.toStation}</p>
                      <span className="text-[11px] text-emerald-600 font-semibold">
                        Terminal Hub
                      </span>
                    </div>
                  </div>

                  {/* Fares & Action Button */}
                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-6">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Standard Class</span>
                        <strong className="text-lg font-black text-slate-900">
                          ₹{train.fare_base_standard}
                        </strong>
                      </div>
                      <div className="h-8 w-px bg-slate-200"></div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Executive (Gran Class)</span>
                        <strong className="text-lg font-black text-blue-600">
                          ₹{train.fare_base_executive}
                        </strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => setExpandedTrainId(isExpanded ? null : train.id)}
                        className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1"
                      >
                        <span>Stops</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => handleSelectTrain(train)}
                        className="flex-1 sm:flex-initial py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold uppercase tracking-wider transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        Select & Choose Seats
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Collapsible Intermediate Stops */}
                {isExpanded && (
                  <div className="bg-slate-50 p-6 border-t border-slate-200 animate-in slide-in-from-top-2">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                      Intermediate Halts & Speed Milestones
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      {train.stops.map((stop, i) => (
                        <div key={stop} className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
                          <span className="text-[10px] text-slate-400 font-bold">Stop #{i + 1}</span>
                          <p className="font-bold text-slate-800 uppercase mt-0.5">{stop}</p>
                          <span className="text-[10px] text-blue-600 font-medium">Halt: 2 mins</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
