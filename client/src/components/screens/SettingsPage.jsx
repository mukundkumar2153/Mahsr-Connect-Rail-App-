import React from 'react';
import { useTranslation } from 'react-i18next';
import { useJourney } from '../../context/JourneyContext';
import { useAuth } from '../../context/AuthContext';
import {
  Settings,
  Globe,
  Eye,
  Volume2,
  Clock,
  Bell,
  Shield,
  Smartphone
} from 'lucide-react';

export default function SettingsPage() {
  const { i18n } = useTranslation();
  const { user } = useAuth();
  const {
    isHighContrast,
    setIsHighContrast,
    isVoiceActive,
    setIsVoiceActive,
    fontSize,
    setFontSize
  } = useJourney();

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-3xl">
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200">
        <h2 className="text-xl font-extrabold text-slate-900">Platform Preferences & Accessibility</h2>
        <p className="text-xs text-slate-500 mt-1">
          Configure multilingual voice assistance, visual contrast modes, and session security.
        </p>
      </div>

      {/* Multilingual Localization */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Globe className="w-5 h-5 text-blue-600" />
          <h3 className="text-sm font-extrabold text-slate-900">Regional Language Selection</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: 'en', label: 'English', desc: 'Default' },
            { id: 'hi', label: 'हिन्दी', desc: 'Hindi' },
            { id: 'gu', label: 'ગુજરાતી', desc: 'Gujarati' },
            { id: 'mr', label: 'मराठी', desc: 'Marathi' }
          ].map(lang => (
            <button
              key={lang.id}
              onClick={() => changeLanguage(lang.id)}
              className={`p-3 rounded-2xl text-left border transition-all ${
                i18n.language === lang.id
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md font-bold'
                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="text-sm">{lang.label}</div>
              <div className="text-[10px] opacity-75">{lang.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Accessibility Controls */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Eye className="w-5 h-5 text-amber-600" />
          <h3 className="text-sm font-extrabold text-slate-900">Visual & Audio Accessibility</h3>
        </div>

        <div className="space-y-4 text-xs">
          {/* High Contrast */}
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <strong className="text-slate-900 block">High Contrast Mode</strong>
              <span className="text-slate-500">Enhanced color contrast for visibility in bright outdoor sunlight</span>
            </div>
            <input
              type="checkbox"
              checked={isHighContrast}
              onChange={(e) => setIsHighContrast(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
            />
          </div>

          {/* Voice Announcements */}
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <strong className="text-slate-900 block">Audio Passenger Announcements (Web Speech API)</strong>
              <span className="text-slate-500">Reads out upcoming station halts and platform shifts aloud</span>
            </div>
            <input
              type="checkbox"
              checked={isVoiceActive}
              onChange={(e) => setIsVoiceActive(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Security & Idle Logout */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Clock className="w-5 h-5 text-purple-600" />
          <h3 className="text-sm font-extrabold text-slate-900">Session Security</h3>
        </div>
        <p className="text-xs text-slate-600">
          Auto-logout is enforced after <strong>15 minutes</strong> of idle inactivity to protect passenger PNR privacy.
        </p>
        <span className="inline-block text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          Active Device Session: Verified
        </span>
      </div>
    </div>
  );
}
