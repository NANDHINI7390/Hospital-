import React from 'react';
import { useApp } from './AppContext';
import { UserRole } from '../types';
import { ShieldCheck, User as UserIcon, Heart, Settings, Briefcase, FileText, Truck, Database } from 'lucide-react';

export const RoleSelector: React.FC = () => {
  const { currentUser, switchUserRole } = useApp();

  const roles: { role: UserRole; desc: string; icon: React.ReactNode; color: string }[] = [
    {
      role: 'Patient',
      desc: 'Book visits, consult via video, track prescription orders, pay fees & view reports.',
      icon: <Heart size={16} />,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    },
    {
      role: 'Doctor',
      desc: 'Set timings, write digital prescriptions, start video consulting, view patient histories.',
      icon: <FileText size={16} />,
      color: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      role: 'Receptionist',
      desc: 'Live check-in token queue, booking calendar, manage doctor availability, and register.',
      icon: <Briefcase size={16} />,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200'
    },
    {
      role: 'Pharmacist',
      desc: 'Verify uploads, manage stocks, GST, barcode mockup, low stock alerts, dispatch orders.',
      icon: <Database size={16} />,
      color: 'bg-amber-50 text-amber-700 border-amber-200'
    },
    {
      role: 'Lab Technician',
      desc: 'View test bookings, record chemistry/blood findings, and upload PDF-ready reports.',
      icon: <Settings size={16} />,
      color: 'bg-violet-50 text-violet-700 border-violet-200'
    },
    {
      role: 'Delivery Executive',
      desc: 'Street route map simulation, patient phone call, OTP verification, and update delivery status.',
      icon: <Truck size={16} />,
      color: 'bg-teal-50 text-teal-700 border-teal-200'
    },
    {
      role: 'Clinic Admin',
      desc: 'Overview clinic revenues, manage staff, review suppliers, audit trails, export logs.',
      icon: <ShieldCheck size={16} />,
      color: 'bg-cyan-50 text-cyan-700 border-cyan-200'
    },
    {
      role: 'Super Admin',
      desc: 'Multi-clinic SaaS dashboard, analytics, billing presets, subscription states.',
      icon: <UserIcon size={16} />,
      color: 'bg-rose-50 text-rose-700 border-rose-200'
    }
  ];

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-4 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
            <ShieldCheck className="text-blue-600" size={18} />
            Interactive Demo Persona Switcher
          </h2>
          <p className="text-xs text-slate-500">
            Switch roles instantly to experience how appointments, notifications, prescriptions, and deliveries sync in real-time across users.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-100 rounded-lg px-2.5 py-1 text-xs self-start md:self-auto font-medium text-slate-700">
          <span>Active View:</span>
          <span className="font-semibold text-blue-600 px-1.5 py-0.5 bg-white rounded shadow-2xs">
            {currentUser.role} ({currentUser.name})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {roles.map((r) => {
          const isActive = currentUser.role === r.role;
          return (
            <button
              id={`role-btn-${r.role.toLowerCase().replace(' ', '-')}`}
              key={r.role}
              onClick={() => switchUserRole(r.role)}
              className={`flex flex-col items-start text-left p-3 rounded-xl border transition-all hover:scale-[1.01] hover:shadow-2xs ${
                isActive
                  ? 'border-blue-600 ring-2 ring-blue-50 bg-blue-50/20'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/30'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1 w-full">
                <span className={`p-1.5 rounded-lg border ${r.color}`}>
                  {r.icon}
                </span>
                <span className="text-xs font-semibold text-slate-800">{r.role}</span>
                {isActive && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
                )}
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500 line-clamp-2">
                {r.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
