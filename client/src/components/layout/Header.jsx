import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useJourney } from '../../context/JourneyContext';
import {
  Bell,
  Globe,
  Eye,
  Volume2,
  VolumeX,
  User,
  LogOut,
  Zap,
  Menu,
  X,
  ShieldAlert,
  Sparkles
} from 'lucide-react';

export default function Header({ onToggleSidebar, sidebarOpen }) {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const {
    telemetry,
    notifications,
    isHighContrast,
    setIsHighContrast,
    isVoiceActive,
    setIsVoiceActive,
    speakAnnouncement
  } = useJourney();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  const handleVoiceToggle = () => {
    const nextState = !isVoiceActive;
    setIsVoiceActive(nextState);
    if (nextState) {
      speakAnnouncement(`Voice assistance activated. MAHSR bullet train is currently running at ${telemetry.speed} kilometers per hour towards ${telemetry.nextStationName}.`);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-navy-900 text-white border-b border-navy-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Left: Mobile Toggle & Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800 focus:outline-hidden"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.href = '/'}>
            {/* Shinkansen Bullet Train Emblem */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-500 to-cyan-400 p-0.5 shadow-lg flex items-center justify-center">
              <div className="w-full h-full bg-navy-900 rounded-[10px] flex items-center justify-center">
                <span className="text-xl">🚅</span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-wider text-white">MAHSR <span className="text-cyan-400">CONNECT</span></span>
                <span className="hidden lg:inline-block text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-blue-900/80 text-cyan-300 border border-blue-700/50">
                  NavUtkarsh x Leo 2026
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-medium tracking-wide">
                {t('tagline')} <span className="text-slate-400 hidden sm:inline">• Mumbai-Ahmedabad 508km HSR</span>
              </p>
            </div>
          </div>
        </div>

        {/* Center: Live Speed & Telemetry Ticker (Desktop) */}
        <div className="hidden xl:flex items-center gap-3 px-3 py-1.5 rounded-full bg-navy-800/90 border border-navy-700">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-semibold text-slate-200">
            MAHSR-201: <span className="text-cyan-300 font-bold">{telemetry.speed} km/h</span>
          </span>
          <span className="text-slate-500 text-xs">|</span>
          <span className="text-xs text-slate-300">
            Next: <strong className="text-white font-medium">{telemetry.nextStationName}</strong>
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-semibold border border-emerald-800">
            {telemetry.status}
          </span>
        </div>

        {/* Right: Actions, Language, Accessibility & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Voice Assistant Toggle */}
          <button
            onClick={handleVoiceToggle}
            title={isVoiceActive ? "Disable Voice Announcements" : "Enable Voice Announcements"}
            className={`p-2 rounded-lg transition-all ${
              isVoiceActive
                ? 'bg-blue-600 text-white ring-2 ring-blue-300 animate-pulse'
                : 'text-slate-300 hover:text-white hover:bg-navy-800'
            }`}
          >
            {isVoiceActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* High Contrast / Accessibility Mode */}
          <button
            onClick={() => setIsHighContrast(!isHighContrast)}
            title="Toggle High Contrast Mode"
            className={`p-2 rounded-lg transition-all ${
              isHighContrast
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-navy-800'
            }`}
          >
            <Eye className="w-4 h-4" />
          </button>

          {/* Language Selector */}
          <div className="relative group">
            <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-navy-800 border border-navy-700 transition-colors">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span className="uppercase">{i18n.language}</span>
            </button>
            <div className="absolute right-0 mt-1 w-36 bg-navy-850 rounded-xl shadow-xl border border-navy-700 py-1 hidden group-hover:block z-50">
              <button
                onClick={() => changeLanguage('en')}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-navy-700 ${i18n.language === 'en' ? 'text-cyan-400 font-bold' : 'text-slate-300'}`}
              >
                English
              </button>
              <button
                onClick={() => changeLanguage('hi')}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-navy-700 ${i18n.language === 'hi' ? 'text-cyan-400 font-bold' : 'text-slate-300'}`}
              >
                हिन्दी (Hindi)
              </button>
              <button
                onClick={() => changeLanguage('gu')}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-navy-700 ${i18n.language === 'gu' ? 'text-cyan-400 font-bold' : 'text-slate-300'}`}
              >
                ગુજરાતી (Gujarati)
              </button>
              <button
                onClick={() => changeLanguage('mr')}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-navy-700 ${i18n.language === 'mr' ? 'text-cyan-400 font-bold' : 'text-slate-300'}`}
              >
                मराठी (Marathi)
              </button>
            </div>
          </div>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800 relative transition-colors"
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400"></span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 p-3 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800">Live Passenger Alerts</span>
                  <span className="text-[10px] text-blue-600 font-semibold">{notifications.length} updates</span>
                </div>
                <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto mt-1">
                  {notifications.map(n => (
                    <div key={n.id} className="py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                        <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 pl-3">{n.message}</p>
                      <span className="text-[9px] text-slate-400 pl-3 block mt-1">{n.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-navy-800 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center ring-2 ring-cyan-400/50">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <span className="hidden sm:inline text-xs font-medium text-slate-200">
                {user?.name?.split(' ')[0] || 'Passenger'}
              </span>
            </button>

            {showProfile && (
              <div className="absolute right-0 mt-2 w-64 bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 p-4 z-50">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center">
                    {user?.name?.charAt(0) || 'P'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{user?.name || 'Aarav Sharma'}</h4>
                    <p className="text-[11px] text-slate-500">{user?.email || 'passenger@mahsr.gov.in'}</p>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold inline-block mt-0.5">
                      Verified Passenger
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-1 space-y-1">
                  <div className="text-[11px] text-slate-500 flex justify-between py-1">
                    <span>Idle Session Limit:</span>
                    <strong className="text-slate-700">15 mins auto-logout</strong>
                  </div>
                  <button
                    onClick={() => logout()}
                    className="w-full mt-2 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {t('logout')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
