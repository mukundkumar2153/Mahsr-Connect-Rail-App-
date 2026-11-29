import React, { useState, useEffect } from 'react';
import { useJourney } from '../../context/JourneyContext';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import {
  Armchair,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Check,
  ArrowRight,
  Info,
  Sparkles,
  Lock
} from 'lucide-react';

export default function BookSeatScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    selectedTrain,
    searchParams,
    selectedCoach,
    setSelectedCoach,
    selectedSeats,
    setSelectedSeats,
    setActiveBooking,
    setCurrentStep
  } = useJourney();

  const [coaches, setCoaches] = useState([]);
  const [seats, setSeats] = useState([]);
  const [loadingSeats, setLoadingSeats] = useState(true);
  const [lockCountdown, setLockCountdown] = useState(300); // 5 min hold
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const trainId = selectedTrain?.id || 'tr-201';

  // Load coaches
  useEffect(() => {
    async function fetchCoaches() {
      try {
        const res = await fetch(`/api/journey/coaches/${trainId}`);
        const data = await res.json();
        setCoaches(data.coaches || []);
      } catch (err) {
        console.error('Failed to load coaches', err);
      }
    }
    fetchCoaches();
  }, [trainId]);

  // Load seats for selected coach & date
  useEffect(() => {
    async function fetchSeats() {
      setLoadingSeats(true);
      setErrorMsg('');
      try {
        const res = await fetch(`/api/journey/seats/${trainId}-${selectedCoach.toLowerCase()}?date=${searchParams.date}&userId=${user?.id}`);
        const data = await res.json();
        setSeats(data.seats || []);
      } catch (err) {
        console.error('Failed to load seats', err);
      } finally {
        setLoadingSeats(false);
      }
    }
    fetchSeats();
  }, [selectedCoach, trainId, searchParams.date, user?.id]);

  // Seat lock 5-minute countdown timer
  useEffect(() => {
    if (selectedSeats.length === 0) return;

    const timer = setInterval(() => {
      setLockCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          alert('5-minute seat hold expired. Please reselect your seats.');
          setSelectedSeats([]);
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedSeats.length]);

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Toggle seat selection with Redis atomic lock
  const handleSeatClick = async (seat) => {
    if (seat.status === 'BOOKED') return;
    if (seat.status === 'LOCKED' && !seat.isLockedByMe) {
      setErrorMsg(`Seat ${seat.seat_number} is temporarily held by another passenger.`);
      return;
    }

    const seatNum = seat.seat_number;
    const isAlreadySelected = selectedSeats.includes(seatNum);

    if (isAlreadySelected) {
      // Release lock
      setSelectedSeats(prev => prev.filter(s => s !== seatNum));
      try {
        await fetch('/api/booking/release-seat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            seatId: seat.id,
            journeyDate: searchParams.date,
            userId: user?.id
          })
        });
      } catch (e) {
        console.warn('Release error', e);
      }
    } else {
      if (selectedSeats.length >= 6) {
        alert('Maximum 6 seats permitted per booking transaction.');
        return;
      }

      // Acquire Redis 5-min lock
      try {
        const res = await fetch('/api/booking/lock-seat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            seatId: seat.id,
            journeyDate: searchParams.date,
            userId: user?.id
          })
        });
        const lockRes = await res.json();
        if (!res.ok) {
          setErrorMsg(lockRes.error || 'Seat could not be locked');
          return;
        }

        setSelectedSeats(prev => [...prev, seatNum]);
        setLockCountdown(300); // reset 5-min timer
        setErrorMsg('');
      } catch (err) {
        setErrorMsg('Network error locking seat.');
      }
    }
  };

  // Pricing calculation
  const isExecutive = selectedCoach === 'C1' || selectedCoach === 'C2';
  const basePricePerSeat = isExecutive
    ? (selectedTrain?.fare_base_executive || 3100)
    : (selectedTrain?.fare_base_standard || 1550);
  const subtotal = basePricePerSeat * Math.max(1, selectedSeats.length);
  const gst = Math.round(subtotal * 0.05); // 5% GST for HSR
  const total = subtotal + gst;

  // Confirm booking with idempotency key
  const handleConfirmBooking = async () => {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat to proceed.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    // Generate unique idempotency key
    const idempotencyKey = `idem-${user?.id || 'usr'}-${trainId}-${selectedCoach}-${selectedSeats.sort().join('-')}-${searchParams.date}`;

    try {
      const res = await fetch('/api/booking/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          passengerName: user?.name || 'Aarav Sharma',
          trainId: selectedTrain?.id || 'tr-201',
          fromStationId: searchParams.from,
          toStationId: searchParams.to,
          journeyDate: searchParams.date,
          coachNumber: selectedCoach,
          seatNumbers: selectedSeats,
          fareBase: subtotal,
          fareTax: gst,
          totalFare: total,
          idempotencyKey
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Booking reservation failed');

      setActiveBooking(data.booking);
      setCurrentStep(4); // Advance to QR Ticket Screen
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="bg-white rounded-3xl p-5 shadow-md border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-bold text-blue-600 tracking-wider">
            Step 3 • Seat Reservation Map
          </span>
          <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
            {selectedTrain?.name} ({selectedTrain?.train_number})
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Date: {searchParams.date} • Route: {searchParams.from.toUpperCase()} to {searchParams.to.toUpperCase()}
          </p>
        </div>

        {/* 5-minute Seat Lock Indicator */}
        {selectedSeats.length > 0 && (
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200 shadow-xs">
            <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
            <span className="text-xs font-semibold">
              Redis Lock Active: <strong className="font-mono text-amber-900">{formatCountdown(lockCountdown)}</strong>
            </span>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl font-semibold">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Coach Selector Tabs */}
      <div className="bg-white rounded-3xl p-4 shadow-md border border-slate-200">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Select Coach (8-Coach E5 Configuration)
        </label>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'].map((c, i) => {
            const isExec = i < 2;
            const isSelected = selectedCoach === c;

            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setSelectedCoach(c);
                  setSelectedSeats([]);
                }}
                className={`py-3 px-2 rounded-2xl text-center transition-all border ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 font-extrabold shadow-md shadow-blue-500/25 ring-2 ring-blue-200'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 font-semibold'
                }`}
              >
                <div className="text-xs">{c}</div>
                <div className="text-[9px] uppercase tracking-tighter opacity-80 mt-0.5">
                  {isExec ? 'Executive' : 'Standard'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Interactive Seat Map (Left) & Booking Summary (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Interactive Seat Map */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-md border border-slate-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200 gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Coach {selectedCoach} Seating Layout ({isExecutive ? 'Executive 2+2' : 'Standard 2+2'})
              </h3>
              <p className="text-[11px] text-slate-500">
                Aerodynamic forward facing • 180° rotatable seats with 230V sockets
              </p>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-3 text-[11px] text-slate-600 flex-wrap">
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-md bg-emerald-100 border border-emerald-400"></span>
                Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-md bg-blue-600"></span>
                Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-md bg-slate-300"></span>
                Booked
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-md bg-amber-200 border border-amber-400"></span>
                Locked
              </span>
            </div>
          </div>

          {/* Seat Rows Grid */}
          <div className="py-8 overflow-x-auto no-scrollbar">
            <div className="max-w-md mx-auto bg-slate-50 rounded-3xl p-6 border-2 border-dashed border-slate-300">
              {/* Train Nose Direction indicator */}
              <div className="text-center pb-4 text-[10px] uppercase font-bold text-slate-400 tracking-widest border-b border-slate-200 mb-4 flex items-center justify-center gap-2">
                <span>▲ Direction of Motion (320 km/h) ▲</span>
              </div>

              {loadingSeats ? (
                <div className="py-12 text-center text-xs text-slate-500 font-semibold">
                  Loading real-time seat locks...
                </div>
              ) : (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((row) => (
                    <div key={row} className="flex items-center justify-between gap-3">
                      {/* Left side: Seats A & B */}
                      <div className="flex gap-2">
                        {['A', 'B'].map((col) => {
                          const seatNum = `${row}${col}`;
                          const seatObj = seats.find(s => s.seat_number === seatNum) || {
                            id: `tr201-${selectedCoach.toLowerCase()}-${seatNum}`,
                            seat_number: seatNum,
                            status: (row === 2 && col === 'A') ? 'BOOKED' : 'AVAILABLE'
                          };
                          const isSelected = selectedSeats.includes(seatNum);
                          const isBooked = seatObj.status === 'BOOKED';
                          const isLocked = seatObj.status === 'LOCKED' && !seatObj.isLockedByMe;

                          return (
                            <button
                              key={seatNum}
                              type="button"
                              disabled={isBooked || isLocked}
                              onClick={() => handleSeatClick(seatObj)}
                              title={`Seat ${seatNum} (${col === 'A' ? 'Window' : 'Aisle'})`}
                              className={`w-10 h-10 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center cursor-pointer shadow-2xs ${
                                isSelected
                                  ? 'bg-blue-600 text-white ring-4 ring-blue-200 shadow-md scale-105'
                                  : isBooked
                                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-60'
                                  : isLocked
                                  ? 'bg-amber-100 text-amber-800 border border-amber-300 cursor-not-allowed'
                                  : 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 hover:border-emerald-500'
                              }`}
                            >
                              <span>{seatNum}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Center Aisle */}
                      <div className="text-[10px] text-slate-400 font-mono font-semibold px-2">
                        Row {row}
                      </div>

                      {/* Right side: Seats C & D */}
                      <div className="flex gap-2">
                        {['C', 'D'].map((col) => {
                          const seatNum = `${row}${col}`;
                          const seatObj = seats.find(s => s.seat_number === seatNum) || {
                            id: `tr201-${selectedCoach.toLowerCase()}-${seatNum}`,
                            seat_number: seatNum,
                            status: 'AVAILABLE'
                          };
                          const isSelected = selectedSeats.includes(seatNum);
                          const isBooked = seatObj.status === 'BOOKED';
                          const isLocked = seatObj.status === 'LOCKED' && !seatObj.isLockedByMe;

                          return (
                            <button
                              key={seatNum}
                              type="button"
                              disabled={isBooked || isLocked}
                              onClick={() => handleSeatClick(seatObj)}
                              title={`Seat ${seatNum} (${col === 'D' ? 'Window' : 'Aisle'})`}
                              className={`w-10 h-10 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center cursor-pointer shadow-2xs ${
                                isSelected
                                  ? 'bg-blue-600 text-white ring-4 ring-blue-200 shadow-md scale-105'
                                  : isBooked
                                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-60'
                                  : isLocked
                                  ? 'bg-amber-100 text-amber-800 border border-amber-300 cursor-not-allowed'
                                  : 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 hover:border-emerald-500'
                              }`}
                            >
                              <span>{seatNum}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Booking Summary Card */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
              Booking Summary
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Train:</span>
                <strong className="text-slate-900 font-semibold">{selectedTrain?.name}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Class:</span>
                <strong className="text-blue-600 font-bold">
                  {isExecutive ? 'Executive Class' : 'Standard Class'}
                </strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Coach:</span>
                <strong className="text-slate-900 font-semibold">{selectedCoach}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Seats Selected:</span>
                <strong className="text-emerald-700 font-bold">
                  {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None selected'}
                </strong>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Base Fare ({selectedSeats.length} × ₹{basePricePerSeat}):</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (5% HSR Tax):</span>
                <span>₹{gst}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                <span className="text-xs font-bold text-slate-900 uppercase">Total Amount:</span>
                <span className="text-2xl font-black text-blue-600">₹{total}</span>
              </div>
            </div>

            <div className="p-3 bg-blue-50/70 rounded-2xl border border-blue-200 text-[11px] text-blue-900 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                <strong>Idempotency Protected:</strong> Guaranteed zero double booking through Redis atomic locks and DB serialization.
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={selectedSeats.length === 0 || isSubmitting}
            onClick={handleConfirmBooking}
            className={`w-full mt-6 py-4 px-6 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
              selectedSeats.length > 0 && !isSubmitting
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25 cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? 'Reserving Seats in Queue...' : 'Confirm Booking'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
