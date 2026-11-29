import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { JourneyProvider, useJourney } from './context/JourneyContext';

// Layout
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import ProgressStepper from './components/layout/ProgressStepper';
import IdleWarningModal from './components/layout/IdleWarningModal';

// Screens
import LoginScreen from './components/screens/LoginScreen';
import SearchJourneyScreen from './components/screens/SearchJourneyScreen';
import SelectTrainScreen from './components/screens/SelectTrainScreen';
import BookSeatScreen from './components/screens/BookSeatScreen';
import QRTicketScreen from './components/screens/QRTicketScreen';
import StationNavScreen from './components/screens/StationNavScreen';
import BoardingScreen from './components/screens/BoardingScreen';
import JourneyModeScreen from './components/screens/JourneyModeScreen';
import DestinationArrivedScreen from './components/screens/DestinationArrivedScreen';

// Pages
import MyBookingsPage from './components/screens/MyBookingsPage';
import LiveStatusPage from './components/screens/LiveStatusPage';
import FareGuidePage from './components/screens/FareGuidePage';
import SettingsPage from './components/screens/SettingsPage';
import HelpSupportPage from './components/screens/HelpSupportPage';
import AIAssistantModal from './components/assistant/AIAssistantModal';

import { Bot } from 'lucide-react';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const { currentStep, isHighContrast } = useJourney();

  const [currentView, setCurrentView] = useState('flow'); // 'flow' | 'bookings' | 'live' | 'wayfinding' | 'fare-guide' | 'settings' | 'help'
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  // If user is not authenticated, show Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <LoginScreen onLoginSuccess={() => setCurrentView('flow')} />
      </div>
    );
  }

  // Render Core 8-Step Flow Screen
  const renderFlowScreen = () => {
    switch (currentStep) {
      case 1:
        return <SearchJourneyScreen />;
      case 2:
        return <SelectTrainScreen />;
      case 3:
        return <BookSeatScreen />;
      case 4:
        return <QRTicketScreen />;
      case 5:
        return <StationNavScreen />;
      case 6:
        return <BoardingScreen />;
      case 7:
        return <JourneyModeScreen />;
      case 8:
        return <DestinationArrivedScreen />;
      default:
        return <SearchJourneyScreen />;
    }
  };

  // Render Current Selected View
  const renderMainView = () => {
    switch (currentView) {
      case 'flow':
        return renderFlowScreen();
      case 'bookings':
        return <MyBookingsPage />;
      case 'live':
        return <LiveStatusPage />;
      case 'wayfinding':
        return <StationNavScreen />;
      case 'fare-guide':
        return <FareGuidePage />;
      case 'assistant':
        return (
          <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-200 text-center max-w-xl mx-auto">
            <span className="text-4xl">🤖</span>
            <h2 className="text-xl font-extrabold text-slate-900 mt-3">BulletMitra AI Travel Assistant</h2>
            <p className="text-xs text-slate-500 mt-1">
              Ask any question regarding Mumbai-Ahmedabad bullet train schedules, undersea tunnels, seat amenities, or luggage rules.
            </p>
            <button
              onClick={() => setIsAssistantOpen(true)}
              className="mt-6 py-3 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-500/25"
            >
              Open BulletMitra Chat
            </button>
          </div>
        );
      case 'settings':
        return <SettingsPage />;
      case 'help':
        return <HelpSupportPage />;
      default:
        return renderFlowScreen();
    }
  };

  return (
    <div className={`min-h-screen flex flex-col ${isHighContrast ? 'contrast-125 saturate-150 bg-black text-white' : 'bg-slate-50 text-slate-900'}`}>
      {/* Global Header */}
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* 8-Step Stepper (Shown prominently whenever in core booking flow) */}
      {currentView === 'flow' && <ProgressStepper />}

      {/* Main Body Layout: Navy Sidebar + Scrollable Content */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar
          currentView={currentView}
          onViewChange={(view) => {
            setCurrentView(view);
            setSidebarOpen(false);
          }}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {renderMainView()}
        </main>
      </div>

      {/* Floating Action Button for BulletMitra AI */}
      <button
        onClick={() => setIsAssistantOpen(true)}
        title="Ask BulletMitra AI"
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-400 text-white shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 ring-4 ring-cyan-400/30 cursor-pointer"
      >
        <span className="text-2xl">🤖</span>
      </button>

      {/* AI Assistant Modal */}
      <AIAssistantModal
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
      />

      {/* 15-Minute Inactivity Auto-Logout Modal */}
      <IdleWarningModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <JourneyProvider>
        <AppContent />
      </JourneyProvider>
    </AuthProvider>
  );
}
