/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './components/AppContext';
import { RoleSelector } from './components/RoleSelector';
import { GlobalSearch } from './components/GlobalSearch';
import { NotificationCenter } from './components/NotificationCenter';
import { ChatSystem } from './components/ChatSystem';
import { PatientDashboard } from './components/PatientDashboard';
import { DoctorDashboard } from './components/DoctorDashboard';
import { PharmacyDashboard } from './components/PharmacyDashboard';
import { LabDashboard } from './components/LabDashboard';
import { DeliveryDashboard } from './components/DeliveryDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ReceptionistDashboard } from './components/ReceptionistDashboard';
import { Heart, Activity, MessageSquare, ShieldCheck, Clock, User, X, Check } from 'lucide-react';

function DashboardContainer() {
  const { currentUser, auditLogs } = useApp();
  const [time, setTime] = useState(new Date());
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const renderDashboard = () => {
    switch (currentUser.role) {
      case 'Patient':
        return <PatientDashboard />;
      case 'Doctor':
        return <DoctorDashboard />;
      case 'Pharmacist':
        return <PharmacyDashboard />;
      case 'Lab Technician':
        return <LabDashboard />;
      case 'Delivery Executive':
        return <DeliveryDashboard />;
      case 'Receptionist':
        return <ReceptionistDashboard />;
      case 'Clinic Admin':
      case 'Super Admin':
        return <AdminDashboard />;
      default:
        return <PatientDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col text-slate-800 font-sans antialiased">
      {/* SaaS Top Header */}
      <header className="sticky top-0 bg-white border-b border-slate-100 z-40 shadow-3xs" id="app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo Brand */}
          <div className="flex items-center gap-2">
            <span className="p-2.5 bg-blue-600 text-white rounded-xl shadow-xs">
              <Heart size={20} fill="#fff" />
            </span>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1">
                PondiCare <span className="text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-mono font-bold">MVP Demo</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-medium">Hospital & Clinic Management System</p>
            </div>
          </div>

          {/* Search bar & clock */}
          <div className="flex-1 max-w-md hidden md:block">
            <GlobalSearch />
          </div>

          {/* Action Center (Clock, Notifications, Profile) */}
          <div className="flex items-center gap-3">
            {/* Clock */}
            <div className="hidden lg:flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100/70 px-2.5 py-1.5 rounded-xl border border-slate-100 font-mono">
              <Clock size={12} />
              <span>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </div>

            {/* Notifications panel dropdown */}
            <NotificationCenter />

            {/* Chat system shortcut toggler */}
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all relative"
              title="Secure Clinical Chat support"
              id="header-chat-btn"
            >
              <MessageSquare size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full"></span>
            </button>

            {/* Logged in Badge */}
            <div className="flex items-center gap-2 border-l border-slate-100 pl-3">
              <img
                src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'}
                alt={currentUser.name}
                className="w-8 h-8 rounded-xl object-cover ring-2 ring-blue-50"
              />
              <div className="hidden xl:block text-left">
                <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[120px]">{currentUser.name}</p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-blue-600 leading-none mt-0.5">{currentUser.role}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Scaffold */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Persistent Demo switch triggers */}
        <RoleSelector />

        {/* Dynamic RBAC Dashboard view */}
        <div className="transition-all duration-300">
          {renderDashboard()}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-4 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© 2026 PondiCare SaaS. Designed for Clinic Networks in Pondicherry, India.</p>
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1 font-semibold text-emerald-600">
              <Check size={12} /> HIPAA Compliant
            </span>
            <span className="flex items-center gap-1 font-semibold text-blue-600">
              <ShieldCheck size={12} /> NABL Diagnostic Certified
            </span>
          </div>
        </div>
      </footer>

      {/* Secure clinical chat slider overlay */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" id="chat-system-modal">
          <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs" onClick={() => setIsChatOpen(false)}></div>
          <div className="relative w-full max-w-3xl bg-white h-full shadow-2xl flex flex-col z-50 animate-slide-in">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1">
                  <MessageSquare size={16} className="text-blue-600" /> Secure Medical Chat Network
                </h3>
                <p className="text-[10px] text-slate-500">Encrypted channels for clinical handshakes</p>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <ChatSystem />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <DashboardContainer />
    </AppProvider>
  );
}
