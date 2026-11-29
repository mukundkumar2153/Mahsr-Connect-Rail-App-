import React, { useState } from 'react';
import {
  HelpCircle,
  Phone,
  Mail,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  MapPin,
  Clock,
  Sparkles
} from 'lucide-react';

const FAQS = [
  {
    q: 'What is the maximum speed of the MAHSR bullet train?',
    a: 'MAHSR bullet trains operate at a top commercial speed of 320 km/h with an engineered design speed of 350 km/h, cutting Mumbai to Ahmedabad journey time from 7+ hours down to just 2 hours and 7 minutes.'
  },
  {
    q: 'How does the Undersea Tunnel section work?',
    a: 'A 21 km long underground tunnel stretch exists between BKC and Shilphata, featuring India\'s first 7 km undersea tunnel segment under Thane Creek. Built with high-spec Tunnel Boring Machines (TBM) and strict seismic protections.'
  },
  {
    q: 'What is the permissible baggage allowance per passenger?',
    a: 'Each passenger is permitted up to 2 check-in bags up to 30 kg each, plus one cabin bag (backpack/laptop). Secure biometric luggage racks are located near coach entry doors.'
  },
  {
    q: 'What is the refund policy upon ticket cancellation?',
    a: 'Tickets cancelled more than 4 hours prior to departure receive an 85% immediate refund credited within 2 hours. Cancellations between 4 hours and 30 minutes receive a 50% refund.'
  },
  {
    q: 'What onboard catering is provided?',
    a: 'Executive Class tickets include complimentary gourmet chef-prepared meals (Gujarati farsan, Mumbai delicacies, continental breakfasts). Standard Class passengers can order hot food and beverages to their seats via the app.'
  }
];

export default function HelpSupportPage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200">
        <h2 className="text-xl font-extrabold text-slate-900">24x7 Passenger Help & Emergency Assistance</h2>
        <p className="text-xs text-slate-500 mt-1">
          National High Speed Rail Corporation (NHSRCL) Passenger Support Operations.
        </p>
      </div>

      {/* Emergency Helpline Numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-red-50 border border-red-200 text-red-900 shadow-2xs">
          <ShieldAlert className="w-6 h-6 text-red-600 mb-2" />
          <span className="text-[10px] uppercase font-bold text-red-700 tracking-wider">High-Speed SOS Helpline</span>
          <div className="text-2xl font-black font-mono mt-1">139</div>
          <p className="text-[11px] text-red-700 mt-1">Toll-free 24x7 Emergency Rail Control</p>
        </div>

        <div className="p-5 rounded-3xl bg-blue-50 border border-blue-200 text-blue-900 shadow-2xs">
          <Phone className="w-6 h-6 text-blue-600 mb-2" />
          <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider">MAHSR Bullet Customer Desk</span>
          <div className="text-xl font-black font-mono mt-1">1800-HSR-BULLET</div>
          <p className="text-[11px] text-blue-700 mt-1">Ticketing & Accessibility Queries</p>
        </div>

        <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-900 shadow-2xs">
          <Mail className="w-6 h-6 text-emerald-600 mb-2" />
          <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Digital Grievance Portal</span>
          <div className="text-sm font-bold mt-2">support@mahsr.nhsrcl.in</div>
          <p className="text-[11px] text-emerald-700 mt-1">Fast 2-hour response guarantee</p>
        </div>
      </div>

      {/* Station Master Contacts */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200">
        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-4">
          Terminal Station Masters Directory
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <strong className="text-slate-900 text-sm block">Mumbai BKC Terminal Hub</strong>
            <p className="text-slate-500 mt-0.5">Control Tower Room 102, Underground Level B1</p>
            <span className="text-blue-600 font-mono font-bold block mt-2">Tel: +91 22 2650 9200</span>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <strong className="text-slate-900 text-sm block">Ahmedabad Junction HSR Terminal</strong>
            <p className="text-slate-500 mt-0.5">Concourse Control Center, Platform 1 North</p>
            <span className="text-blue-600 font-mono font-bold block mt-2">Tel: +91 79 2214 8800</span>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <strong className="text-slate-900 text-sm block">Surat HSR Hub</strong>
            <p className="text-slate-500 mt-0.5">Diamond Concourse Terminal Master</p>
            <span className="text-blue-600 font-mono font-bold block mt-2">Tel: +91 261 2470 330</span>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <strong className="text-slate-900 text-sm block">Vadodara Central HSR</strong>
            <p className="text-slate-500 mt-0.5">Palace Gate Station Office</p>
            <span className="text-blue-600 font-mono font-bold block mt-2">Tel: +91 265 2330 110</span>
          </div>
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2">
          Frequently Asked Questions (FAQ)
        </h3>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="border border-slate-200 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 text-left font-bold text-xs sm:text-sm text-slate-800 flex items-center justify-between bg-slate-50/50 hover:bg-slate-100/50 transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-blue-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                </button>
                {isOpen && (
                  <div className="p-4 text-xs text-slate-600 bg-white border-t border-slate-100 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
