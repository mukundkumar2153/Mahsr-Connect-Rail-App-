import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('mahsr_user');
      return saved ? JSON.parse(saved) : {
        id: 'usr-101',
        name: 'Aarav Sharma',
        email: 'passenger@mahsr.gov.in',
        phone: '9876543210',
        role: 'PASSENGER'
      };
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('mahsr_token') || 'demo-token');
  const [idleWarning, setIdleWarning] = useState(false);
  const idleTimerRef = useRef(null);
  const warningTimerRef = useRef(null);

  // 15-Minute Auto-logout Idle Detector
  const IDLE_LIMIT_MS = 15 * 60 * 1000; // 15 mins
  const WARNING_LIMIT_MS = 14 * 60 * 1000; // 14 mins

  const resetIdleTimer = () => {
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    setIdleWarning(false);

    if (token) {
      warningTimerRef.current = setTimeout(() => {
        setIdleWarning(true);
      }, WARNING_LIMIT_MS);

      idleTimerRef.current = setTimeout(() => {
        handleLogout('Session expired due to 15 minutes of inactivity.');
      }, IDLE_LIMIT_MS);
    }
  };

  useEffect(() => {
    const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    const handleActivity = () => resetIdleTimer();

    activityEvents.forEach(evt => window.addEventListener(evt, handleActivity));
    resetIdleTimer();

    return () => {
      activityEvents.forEach(evt => window.removeEventListener(evt, handleActivity));
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [token]);

  const handleLogin = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('mahsr_user', JSON.stringify(userData));
    localStorage.setItem('mahsr_token', authToken);
    resetIdleTimer();
  };

  const handleLogout = (message = null) => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('mahsr_user');
    localStorage.removeItem('mahsr_token');
    setIdleWarning(false);
    if (message) {
      alert(message);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login: handleLogin,
      logout: handleLogout,
      isAuthenticated: Boolean(user),
      idleWarning,
      stayLoggedIn: resetIdleTimer
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
