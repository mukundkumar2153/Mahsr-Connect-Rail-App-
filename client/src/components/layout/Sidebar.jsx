import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Train,
  Ticket,
  Activity,
  Compass,
  FileSpreadsheet,
  Bot,
  Settings,
  HelpCircle,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { useJourney } from '../../context/JourneyContext';

export default function Sidebar({ currentView, onViewChange, isOpen, onClose }) {
  const { t } = useTranslation();
  const { telemetry } = useJourney();

  const navItems = [
    { id: 'flow', label: t('searchJourney'), icon: Train, badge: 'Active Flow' },
    { id: 'bookings', label: t('myBookings'), icon: Ticket },
    { id: 'live', label: t('liveStatus'), icon: Activity, pulse: true },
    { id: 'wayfinding', label: t('stationNav'), icon: Compass },
    { id: 'fare-guide', label: t('fareGuide'), icon: FileSpreadsheet },
    { id: 'assistant', label: 'AI Assistant (Mitra)', icon: Bot, isNew: true },
    { id: 'settings', label: t('settings'), icon: Settings },
    { id: 'help', label: t('help'), icon: HelpCircle },
  ];

  const handleSelect = (id) => {
    onViewChange(id);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 bg-navy-950 text-slate-300 border-r border-navy-850 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Navigation Links */}
        <div className="p-4 space-y-1 overflow-y-auto">
          <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider px-3 mb-2">
            Passenger Services
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-navy-850'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-cyan-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.pulse && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                )}

                {item.badge && !isActive && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800">
                    {item.badge}
                  </span>
                )}

                {item.isNew && !isActive && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 font-bold border border-cyan-800">
                    AI
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Shinkansen Speed / Corridor Widget at Bottom */}
        <div className="p-4 border-t border-navy-850 bg-navy-900/60">
          <div className="rounded-xl p-3 bg-gradient-to-br from-navy-850 to-navy-900 border border-navy-750">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                Corridor Telemetry
              </span>
              <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                ● Live 320 km/h
              </span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Distance:</span>
                <strong className="text-white">508.17 km</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Fastest Time:</span>
                <strong className="text-white">1h 58m</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Undersea Tunnel:</span>
                <strong className="text-cyan-300">21 km active</strong>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-navy-700/60 flex items-center justify-between text-[11px] text-slate-400">
              <span>Emergency SOS:</span>
              <a href="tel:139" className="text-red-400 font-bold hover:underline">
                Call 139
              </a>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
