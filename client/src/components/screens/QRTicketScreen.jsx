import React, { useState, useEffect } from 'react';
import { useJourney } from '../../context/JourneyContext';
import { useAuth } from '../../context/AuthContext';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import {
  QrCode,
  Download,
  Eye,
  Navigation,
  Train,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Share2,
  Printer
} from 'lucide-react';

export default function QRTicketScreen() {
  const { activeBooking, setCurrentStep } = useJourney();
  const { user } = useAuth();

  const [qrUrl, setQrUrl] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Generate Scannable QR code on mount
  useEffect(() => {
    async function makeQR() {
      if (!activeBooking) return;
      try {
        const payload = JSON.stringify({
          org: 'NHSRCL-MAHSR',
          pnr: activeBooking.pnr,
          train: activeBooking.train_number,
          coach: activeBooking.coach_number,
          seats: activeBooking.seat_numbers,
          date: activeBooking.journey_date,
          verified: true
        });
        const url = await QRCode.toDataURL(payload, {
          width: 300,
          margin: 1,
          color: { dark: '#0B1930', light: '#FFFFFF' }
        });
        setQrUrl(url);
      } catch (err) {
        console.error('QR error', err);
      }
    }
    makeQR();
  }, [activeBooking]);

  // Generate Official PDF Boarding Pass via jsPDF
  const handleDownloadPDF = () => {
    if (!activeBooking) return;
    const doc = new jsPDF();

    // MAHSR Header Banner
    doc.setFillColor(11, 25, 48); // Deep Navy
    doc.rect(0, 0, 210, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('MAHSR CONNECT - E-BOARDING PASS', 15, 20);

    doc.setFontSize(10);
    doc.setTextColor(6, 182, 212); // Cyan
    doc.text('Mumbai-Ahmedabad High-Speed Rail Project | NHSRCL', 15, 28);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    doc.text(`PNR: ${activeBooking.pnr}`, 15, 55);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Passenger: ${user?.name || activeBooking.passenger_name || 'Aarav Sharma'}`, 15, 65);
    doc.text(`Train: ${activeBooking.train_name} (${activeBooking.train_number})`, 15, 73);
    doc.text(`Route: ${activeBooking.from_station_name} to ${activeBooking.to_station_name}`, 15, 81);
    doc.text(`Journey Date: ${activeBooking.journey_date} | Departure: ${activeBooking.departure_time}`, 15, 89);
    doc.text(`Coach: ${activeBooking.coach_number} | Class: ${activeBooking.coach_class}`, 15, 97);
    doc.text(`Seats: ${activeBooking.seat_numbers.join(', ')}`, 15, 105);
    doc.text(`Platform: ${activeBooking.platform_no || 2} (${activeBooking.gate || 'Gate G-04'})`, 15, 113);
    doc.text(`Total Fare Paid: INR ${activeBooking.total_fare}`, 15, 121);

    // Embed QR Code
    if (qrUrl) {
      doc.addImage(qrUrl, 'PNG', 130, 50, 65, 65);
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('Scan at Smart Turnstile Gates', 135, 120);
    }

    // Security & Instructions
    doc.setDrawColor(203, 213, 225);
    doc.line(15, 135, 195, 135);

    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text('Important Passenger Instructions:', 15, 145);
    doc.text('1. Please arrive at the station concourse at least 15 minutes prior to scheduled departure.', 15, 153);
    doc.text('2. Scan this QR code at the automated turnstile flap gates at Concourse Level.', 15, 161);
    doc.text('3. Luggage limit: 2 check-in bags up to 30 kg each + 1 personal cabin item.', 15, 169);
    doc.text('4. Free 5G Wi-Fi is active aboard Coach ' + activeBooking.coach_number + '.', 15, 177);

    doc.save(`MAHSR-Ticket-${activeBooking.pnr}.pdf`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-emerald-950">
              Booking Confirmed & Seat Guaranteed!
            </h2>
            <p className="text-xs text-emerald-800">
              Your high-speed bullet train e-ticket has been issued with digital turnstile QR.
            </p>
          </div>
        </div>

        <span className="hidden sm:inline-block font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-xl">
          PNR: {activeBooking.pnr}
        </span>
      </div>

      {/* High-Fidelity Boarding Pass Ticket Card */}
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Navy Header */}
        <div className="bg-navy-950 text-white p-6 relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="relative z-10">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🚅</span>
              <span className="font-extrabold text-lg tracking-wider">MAHSR HIGH-SPEED RAIL</span>
            </div>
            <p className="text-xs text-cyan-300 font-medium mt-0.5">
              Official Digital E-Boarding Pass • Shinkansen E5 Series
            </p>
          </div>

          <div className="relative z-10 text-left sm:text-right">
            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">PNR Number</span>
            <span className="font-mono text-lg font-black text-white tracking-widest">{activeBooking.pnr}</span>
          </div>
        </div>

        {/* Ticket Content */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Left Details */}
          <div className="md:col-span-2 space-y-4">
            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Train Service</span>
                <p className="text-sm font-extrabold text-slate-900">{activeBooking.train_name}</p>
                <span className="text-xs font-mono text-blue-600 font-bold">{activeBooking.train_number}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Class of Travel</span>
                <p className="text-sm font-extrabold text-slate-900">{activeBooking.coach_class || 'Standard'}</p>
                <span className="text-xs text-slate-500 font-medium">Revolving Seating</span>
              </div>
            </div>

            {/* Route Timeline */}
            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Departure</span>
                <p className="text-xl font-mono font-black text-slate-900">{activeBooking.departure_time}</p>
                <p className="text-xs font-bold text-slate-700">{activeBooking.from_station_name}</p>
                <span className="text-[11px] text-blue-600 font-semibold">
                  Platform {activeBooking.platform_no || 2} ({activeBooking.gate || 'Gate G-04'})
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Arrival</span>
                <p className="text-xl font-mono font-black text-slate-900">{activeBooking.arrival_time}</p>
                <p className="text-xs font-bold text-slate-700">{activeBooking.to_station_name}</p>
                <span className="text-[11px] text-emerald-600 font-semibold">Terminal Hub</span>
              </div>
            </div>

            {/* Coach & Seats */}
            <div className="grid grid-cols-3 gap-4 pt-1">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Coach</span>
                <p className="text-lg font-black text-slate-900">{activeBooking.coach_number}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Seats</span>
                <p className="text-lg font-black text-blue-600">{activeBooking.seat_numbers.join(', ')}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Fare</span>
                <p className="text-lg font-black text-slate-900">₹{activeBooking.total_fare}</p>
              </div>
            </div>
          </div>

          {/* Right Scannable QR Code */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center">
            {qrUrl ? (
              <img
                src={qrUrl}
                alt="Ticket QR Code"
                className="w-44 h-44 object-contain shadow-xs rounded-xl bg-white p-2"
              />
            ) : (
              <div className="w-44 h-44 bg-slate-200 animate-pulse rounded-xl"></div>
            )}
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-2">
              Turnstile NFC / QR Pass
            </span>
            <span className="text-[9px] text-slate-400">Point at gate optical sensor</span>
          </div>
        </div>

        {/* Bottom Actions Bar */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleDownloadPDF}
              className="flex-1 sm:flex-initial py-2.5 px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all shadow-2xs flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 text-blue-600" />
              Download Ticket (PDF)
            </button>

            <button
              onClick={() => setShowModal(true)}
              className="py-2.5 px-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            >
              <Eye className="w-4 h-4 text-slate-600" />
              View Ticket
            </button>
          </div>

          {/* Primary Action to Step 5 */}
          <button
            onClick={() => setCurrentStep(5)}
            className="w-full sm:w-auto py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Navigation className="w-4 h-4" />
            Navigate to Station
          </button>
        </div>
      </div>

      {/* View Ticket Full-Screen Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full bg-slate-100 text-xs font-bold"
            >
              ✕
            </button>
            <h3 className="text-base font-extrabold text-slate-900 mb-4">Official E-Ticket View</h3>
            <div className="text-center p-4 bg-slate-50 rounded-2xl mb-4">
              <img src={qrUrl} alt="QR Code" className="w-48 h-48 mx-auto rounded-xl p-2 bg-white" />
              <p className="text-xs font-mono font-bold mt-2">PNR: {activeBooking.pnr}</p>
            </div>
            <div className="space-y-1.5 text-xs text-slate-600">
              <p><strong>Passenger:</strong> {user?.name || activeBooking.passenger_name || 'Aarav Sharma'}</p>
              <p><strong>Train:</strong> {activeBooking.train_name} ({activeBooking.train_number})</p>
              <p><strong>Coach & Seat:</strong> Coach {activeBooking.coach_number}, Seat(s) {activeBooking.seat_numbers.join(', ')}</p>
              <p><strong>Platform:</strong> Platform {activeBooking.platform_no || 2} ({activeBooking.gate})</p>
            </div>
            <button
              onClick={() => setShowModal(false)}
              className="mt-6 w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
