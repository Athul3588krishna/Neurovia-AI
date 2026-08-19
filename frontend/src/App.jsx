import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/layout/ProtectedRoute';
import DisclaimerBanner from './components/common/DisclaimerBanner';
import MedicalDisclaimerModal from './components/common/MedicalDisclaimerModal';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import BehavioralPage from './pages/BehavioralPage';
import FacialPage from './pages/FacialPage';
import VoicePage from './pages/VoicePage';
import ChatPage from './pages/ChatPage';

import './App.css';

function AppContent() {
  const [disclaimerModalOpen, setDisclaimerModalOpen] = useState(false);

  const openDisclaimer = () => setDisclaimerModalOpen(true);
  const closeDisclaimer = () => setDisclaimerModalOpen(false);

  return (
    <div className="min-h-screen bg-neuro-dark text-slate-100 flex flex-col font-sans antialiased">
      <DisclaimerBanner />
      <Navbar onOpenDisclaimer={openDisclaimer} />

      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage onOpenDisclaimer={openDisclaimer} />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage onOpenDisclaimer={openDisclaimer} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessment/behavioral"
            element={
              <ProtectedRoute>
                <BehavioralPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessment/facial"
            element={
              <ProtectedRoute>
                <FacialPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessment/voice"
            element={
              <ProtectedRoute>
                <VoicePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <ChatPage onOpenDisclaimer={openDisclaimer} />
              </ProtectedRoute>
            }
          />

          {/* Fallback Redirect */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>

      <MedicalDisclaimerModal
        isOpen={disclaimerModalOpen}
        onClose={closeDisclaimer}
        onAccept={closeDisclaimer}
      />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
