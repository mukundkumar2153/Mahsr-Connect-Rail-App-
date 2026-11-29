import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, Phone, ShieldCheck, KeyRound, ArrowRight, RefreshCw, Smartphone } from 'lucide-react';

export default function LoginScreen({ onLoginSuccess }) {
  const { login } = useAuth();
  const [activeTab, setActiveTab] = useState('password'); // 'password' | 'otp'

  // Form states
  const [email, setEmail] = useState('passenger@mahsr.gov.in');
  const [password, setPassword] = useState('password123');
  const [phone, setPhone] = useState('9876543210');
  const [captchaInput, setCaptchaInput] = useState('');
  const [trustDevice, setTrustDevice] = useState(true);

  // OTP flow
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const [simulatedOtpNotice, setSimulatedOtpNotice] = useState(null);

  // Error & loading
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 30s resend timer countdown
  useEffect(() => {
    let interval = null;
    if (otpSent && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent, resendTimer]);

  // Handle Password Submit
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (captchaInput.toUpperCase() !== 'MAHSR') {
      setError('Captcha validation failed. Please enter MAHSR.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, trustDevice })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      login(data.user, data.token);
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Send OTP
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/otp-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send OTP');

      setOtpSent(true);
      setResendTimer(30);
      setSimulatedOtpNotice(data.simulatedOtp);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP digit changes with auto-advance
  const handleOtpChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = value;
    setOtpDigits(newDigits);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  // Handle OTP Verification
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    const fullOtp = otpDigits.join('');
    if (fullOtp.length < 6) {
      setError('Please enter all 6 digits of the OTP.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/otp-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp: fullOtp, trustDevice })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed');

      login(data.user, data.token);
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-navy-950 text-white p-6 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 rounded-full blur-2xl"></div>
          <span className="text-3xl">🚅</span>
          <h2 className="text-xl font-extrabold tracking-wide mt-2">MAHSR CONNECT</h2>
          <p className="text-xs text-cyan-300 font-medium">High-Speed Passenger Digital Identity</p>
          <span className="inline-block mt-2 text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-blue-900 text-cyan-400 border border-blue-700/60">
            Auto-Logout after 15 min idle
          </span>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            onClick={() => { setActiveTab('password'); setError(''); }}
            className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-2 ${
              activeTab === 'password'
                ? 'border-blue-600 text-blue-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Password Login
          </button>
          <button
            onClick={() => { setActiveTab('otp'); setError(''); }}
            className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-2 ${
              activeTab === 'otp'
                ? 'border-blue-600 text-blue-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Login with OTP
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="m-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            ⚠️ {error}
          </div>
        )}

        {/* Tab 1: Password Login */}
        {activeTab === 'password' && (
          <form onSubmit={handlePasswordLogin} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Passenger Email or Mobile
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="passenger@mahsr.gov.in"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Password reset link sent to registered email.'); }} className="text-[11px] text-blue-600 hover:underline">
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Captcha Challenge */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-600">Enter Security Captcha:</span>
                <span className="px-3 py-1 bg-slate-800 text-cyan-300 font-mono font-bold tracking-widest text-sm rounded-lg select-none">
                  MAHSR
                </span>
              </div>
              <input
                type="text"
                placeholder="Type 'MAHSR' here"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                required
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 uppercase"
              />
            </div>

            {/* Trust this device */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="trust-pass"
                checked={trustDevice}
                onChange={(e) => setTrustDevice(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="trust-pass" className="text-xs text-slate-600">
                Trust this device (7-day extended session)
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-2"
            >
              {loading ? 'Authenticating...' : 'Sign In to MAHSR Connect'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Tab 2: Login with OTP */}
        {activeTab === 'otp' && (
          <div className="p-6">
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-semibold text-slate-500">+91</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="9876543210"
                      className="w-full pl-12 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    A 6-digit OTP will be dispatched to this mobile.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-2"
                >
                  {loading ? 'Sending OTP...' : 'Send 6-Digit OTP'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              /* OTP Verify Form (6-digit boxes + 30s resend timer) */
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                {simulatedOtpNotice && (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center justify-between">
                    <span>Demo OTP Code: <strong>{simulatedOtpNotice}</strong></span>
                    <button
                      type="button"
                      onClick={() => setOtpDigits(simulatedOtpNotice.split(''))}
                      className="text-[10px] font-bold text-emerald-700 underline"
                    >
                      Auto Fill
                    </button>
                  </div>
                )}

                <div className="text-center">
                  <p className="text-xs text-slate-600">Enter the 6-digit code sent to</p>
                  <strong className="text-xs text-slate-900">+91 {phone}</strong>
                </div>

                {/* 6 Digit Input Boxes */}
                <div className="flex justify-between gap-1.5 sm:gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`otp-input-${idx}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-10 h-12 sm:w-11 sm:h-12 text-center text-lg font-bold font-mono rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-hidden"
                    />
                  ))}
                </div>

                {/* Resend Timer */}
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Resend code in:</span>
                  {resendTimer > 0 ? (
                    <span className="font-mono font-bold text-blue-600">{resendTimer}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      Resend OTP Now
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-2"
                >
                  {loading ? 'Verifying...' : 'Verify OTP & Proceed'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 text-center text-[11px] text-slate-500">
          Official Digital Passenger Portal • National High Speed Rail Corporation Ltd.
        </div>
      </div>
    </div>
  );
}
