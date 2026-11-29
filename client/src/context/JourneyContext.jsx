import React, { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const JourneyContext = createContext(null);

export const STEPS = [
  { id: 1, key: 'search', label: 'Search', path: '/search' },
  { id: 2, key: 'train', label: 'Train', path: '/train' },
  { id: 3, key: 'seat', label: 'Seat', path: '/seat' },
  { id: 4, key: 'ticket', label: 'Ticket', path: '/ticket' },
  { id: 5, key: 'navigate', label: 'Navigate', path: '/navigate' },
  { id: 6, key: 'boarding', label: 'Boarding', path: '/boarding' },
  { id: 7, key: 'journey', label: 'Journey', path: '/journey' },
  { id: 8, key: 'arrive', label: 'Arrive', path: '/arrive' },
];

export function JourneyProvider({ children }) {
  const [currentStep, setCurrentStep] = useState(1);

  // Search parameters
  const [searchParams, setSearchParams] = useState({
    from: 'bkc',
    to: 'ahmedabad',
    date: new Date().toISOString().split('T')[0],
    classType: 'ALL'
  });

  // Selected entities
  const [selectedTrain, setSelectedTrain] = useState({
    id: 'tr-201',
    train_number: 'MAHSR-201',
    name: 'MAHSR Express-201',
    type: 'E5 Shinkansen Super Express',
    rating: 4.9,
    max_speed_kmh: 350,
    operating_speed_kmh: 320,
    duration: '2h 12m',
    departureTime: '06:05 AM',
    arrivalTime: '08:17 AM',
    fare_base_standard: 1550,
    fare_base_executive: 3100
  });

  const [selectedCoach, setSelectedCoach] = useState('C4');
  const [selectedSeats, setSelectedSeats] = useState(['4A', '4B']);
  const [seatLockRemaining, setSeatLockRemaining] = useState(300);

  // Active confirmed booking
  const [activeBooking, setActiveBooking] = useState({
    id: 'bk-1001',
    pnr: 'MAHSR-92817420',
    train_number: 'MAHSR-201',
    train_name: 'MAHSR Express-201',
    from_station_name: 'Mumbai BKC Terminal',
    to_station_name: 'Ahmedabad Junction HSR',
    journey_date: new Date().toISOString().split('T')[0],
    departure_time: '06:05 AM',
    arrival_time: '08:17 AM',
    platform_no: 2,
    gate: 'Gate G-04 (Concourse B)',
    coach_number: 'C4',
    seat_numbers: ['4A', '4B'],
    coach_class: 'STANDARD',
    fare_base: 3100,
    fare_tax: 155,
    total_fare: 3255,
    status: 'CONFIRMED'
  });

  // Real-time telemetry from Socket.IO
  const [telemetry, setTelemetry] = useState({
    trainId: 'tr-201',
    trainNumber: 'MAHSR-201',
    name: 'MAHSR Express-201',
    currentStationName: 'Mumbai BKC Terminal',
    nextStationName: 'Surat HSR Hub',
    speed: 318,
    status: 'ON_TIME',
    delayMinutes: 0,
    distanceCoveredKm: 142.5,
    totalDistanceKm: 508.17,
    progressPct: 28,
    platformNo: 2,
    gate: 'Gate G-04 (Concourse B)',
    etaNextStation: '18 mins',
    underseaTunnelActive: false
  });

  // Notifications
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Boarding Gate Open',
      message: 'Gate G-04 Concourse B is now open for MAHSR-201 passengers.',
      type: 'INFO',
      time: 'Just now'
    }
  ]);

  // Accessibility & UX controls
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [fontSize, setFontSize] = useState('normal'); // 'normal' | 'large'
  const [isVoiceActive, setIsVoiceActive] = useState(false);

  // Socket.IO Setup
  useEffect(() => {
    const socket = io('/', {
      transports: ['websocket', 'polling']
    });

    socket.on('train:telemetry', (data) => {
      setTelemetry(prev => ({ ...prev, ...data }));
    });

    socket.on('train:platform_change', (alert) => {
      setTelemetry(prev => ({
        ...prev,
        platformNo: alert.newPlatform,
        gate: `Gate G-0${alert.newPlatform} (Concourse A)`
      }));

      // Trigger browser Notification if permitted
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(alert.title, { body: alert.message });
      }

      setNotifications(prev => [
        {
          id: Date.now(),
          title: alert.title,
          message: alert.message,
          type: 'ALERT',
          time: 'Just now'
        },
        ...prev
      ]);
    });

    socket.on('passenger:notification', (alert) => {
      setNotifications(prev => [
        {
          id: Date.now(),
          title: alert.title,
          message: alert.message,
          type: alert.type || 'INFO',
          time: 'Just now'
        },
        ...prev
      ]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Request browser notification permission once
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Text-To-Speech Audio Announcement helper
  const speakAnnouncement = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <JourneyContext.Provider value={{
      currentStep,
      setCurrentStep,
      searchParams,
      setSearchParams,
      selectedTrain,
      setSelectedTrain,
      selectedCoach,
      setSelectedCoach,
      selectedSeats,
      setSelectedSeats,
      seatLockRemaining,
      setSeatLockRemaining,
      activeBooking,
      setActiveBooking,
      telemetry,
      setTelemetry,
      notifications,
      setNotifications,
      isHighContrast,
      setIsHighContrast,
      fontSize,
      setFontSize,
      isVoiceActive,
      setIsVoiceActive,
      speakAnnouncement
    }}>
      {children}
    </JourneyContext.Provider>
  );
}

export function useJourney() {
  return useContext(JourneyContext);
}
