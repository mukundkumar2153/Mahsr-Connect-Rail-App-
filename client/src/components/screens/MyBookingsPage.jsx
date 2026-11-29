import React, { useState, useEffect } from 'react';
import { useJourney } from '../../context/JourneyContext';
import { useAuth } from '../../context/AuthContext';
import {
  Ticket,
  Calendar,
  Train,
  Clock,
  Download,
  XCircle,
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';

export default function MyBookingsPage() {
  const { user } = useAuth();
  const { setCurrentStep, setActiveBooking } = useJourney();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelNotice, setCancelNotice] = useState(null);

  useEffect(() => {
    async function fetchBookings() {
      try {
        const res = await fetch(`/api/booking/my-bookings?userId=${user?.id}`);
        const data = await res.json();
        setBookings(data.bookings || []);
      } catch (err) {
        console.error('Fetch bookings error', err);
      } finally {
        setLoading(false);
      }
    }
    fetchBookings();
  }, [user?.id]);

  const handleCancelBooking = async (pnr) => {
    if (!window.confirm(`Are you sure you want to cancel ticket ${pnr}?`)) return;

    try {
      const res = await fetch(`/api/booking/cancel/${pnr}`, { method: 'POST' });
      const data = await res.json();

      setCancelNotice(data.message);
      // update local state
      setBookings(prev => prev.map(b => b.pnr === pnr ? { ...b, status: 'CANCELLED' } : b));
    } catch (err) {
      alert('Cancellation failed: ' + err.message);
    }
  };

  const handleOpenTicket = (booking) => {
    setActiveBooking(booking);
    setCurrentStep(4); // Step 4: QR Ticket
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">My High-Speed Rail Bookings</h2>
          <p className="text-xs text-slate-500 mt-1">
            Manage your confirmed e-tickets, digital boarding passes, and cancellation refunds.
          </p>
        </div>

        <button
          onClick={() => setCurrentStep(1)}
          className="py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer"
        >
          <Train className="w-4 h-4" />
          Book New High-Speed Journey
        </button>
      </div>

      {cancelNotice && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>{cancelNotice}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-slate-500 text-xs font-semibold">
          Loading your travel history...
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-slate-500">
          <Ticket className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-slate-800 text-sm">No bookings recorded yet</h3>
          <p className="text-xs text-slate-400 mt-1">Ready to experience India's fastest rail corridor?</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const isCancelled = b.status === 'CANCELLED';

            return (
              <div
                key={b.id || b.pnr}
                className={`bg-white rounded-3xl p-6 shadow-md border transition-all ${
                  isCancelled ? 'border-slate-200 opacity-60' : 'border-slate-200 hover:shadow-lg'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                      <Ticket className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm text-slate-900">{b.train_name}</h3>
                        <span className="font-mono text-xs text-slate-500 font-semibold">({b.train_number})</span>
                      </div>
                      <span className="text-xs text-slate-500">
                        PNR: <strong className="font-mono text-slate-800">{b.pnr}</strong>
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full border ${
                      isCancelled
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {isCancelled ? 'CANCELLED' : 'CONFIRMED'}
                  </span>
                </div>

                <div className="py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">From</span>
                    <strong className="text-slate-800">{b.from_station_name}</strong>
                    <span className="block text-[11px] text-blue-600 font-mono">{b.departure_time}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">To</span>
                    <strong className="text-slate-800">{b.to_station_name}</strong>
                    <span className="block text-[11px] text-emerald-600 font-mono">{b.arrival_time}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Coach & Seats</span>
                    <strong className="text-slate-800">{b.coach_number} • {Array.isArray(b.seat_numbers) ? b.seat_numbers.join(', ') : b.seat_numbers}</strong>
                    <span className="block text-[11px] text-slate-500">{b.coach_class || 'Standard'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Fare</span>
                    <strong className="text-base font-black text-slate-900">₹{b.total_fare}</strong>
                    <span className="block text-[10px] text-emerald-600 font-semibold">Paid Online</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">
                    Journey Date: {b.journey_date}
                  </span>

                  <div className="flex items-center gap-2">
                    {!isCancelled && (
                      <button
                        onClick={() => handleCancelBooking(b.pnr)}
                        className="py-2 px-3 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors"
                      >
                        Cancel Ticket
                      </button>
                    )}

                    <button
                      onClick={() => handleOpenTicket(b)}
                      className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>View Boarding Pass</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
