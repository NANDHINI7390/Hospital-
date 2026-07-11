import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Appointment } from '../types';
import { Plus, Check, Clock, Calendar, ClipboardList, Sparkles, AlertCircle, PlayCircle, ToggleLeft, ToggleRight } from 'lucide-react';

export const ReceptionistDashboard: React.FC = () => {
  const {
    appointments,
    users,
    addAppointment,
    updateAppointmentStatus,
    addAudit
  } = useApp();

  const [walkinName, setWalkinName] = useState('');
  const [walkinAge, setWalkinAge] = useState(30);
  const [walkinGender, setWalkinGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [selectedDoc, setSelectedDoc] = useState('');
  const [walkinNotes, setWalkinNotes] = useState('');

  // Doctor list for allocation
  const doctors = users.filter((u) => u.role === 'Doctor');

  // Filter today's appointments across the whole clinic
  const todayDateStr = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter((a) => a.date === todayDateStr);

  // Separate queue statuses
  const waitingQueue = todayAppointments.filter((a) => a.status === 'Confirmed' || a.status === 'Pending');
  const activeConsultations = todayAppointments.filter((a) => a.status === 'In Consultation');
  const finishedToday = todayAppointments.filter((a) => a.status === 'Completed');

  const handleRegisterWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkinName || !selectedDoc) return;

    const docObj = doctors.find((d) => d.id === selectedDoc);
    if (!docObj) return;

    const tokenNum = `PND-W${Math.floor(200 + Math.random() * 700)}`;
    const newApt: Appointment = {
      id: `apt-walk-${Date.now()}`,
      patientId: `usr-walk-${Date.now()}`,
      patientName: walkinName,
      patientPhone: '+91 94432 walkin',
      patientGender: walkinGender,
      patientAge: walkinAge,
      doctorId: docObj.id,
      doctorName: docObj.name,
      doctorSpecialty: docObj.specialty || 'General Practitioner',
      date: todayDateStr,
      slot: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Confirmed', // Registered walk-in immediately confirmed and placed in line!
      tokenNumber: tokenNum,
      consultationFee: docObj.specialty === 'Cardiology' ? 500 : 400,
      paymentStatus: 'Paid',
      paymentMethod: 'Cash',
      notes: walkinNotes || 'Walk-in clinical checkup requested',
      createdAt: new Date().toISOString()
    };

    addAppointment(newApt);
    addAudit(`Registered walk-in patient ${walkinName} (Token: ${tokenNum})`);
    alert(`Success: Registered walk-in patient "${walkinName}" with Token ${tokenNum} for Dr. ${docObj.name}!`);

    // Reset Form
    setWalkinName('');
    setWalkinNotes('');
    setSelectedDoc('');
  };

  return (
    <div className="space-y-6" id="receptionist-dashboard">
      {/* Top statistics summary banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Clinic Queue", value: todayAppointments.length, desc: 'Patients registered today', icon: <ClipboardList className="text-blue-500" size={18} /> },
          { label: 'Waiting in Lounge', value: waitingQueue.length, desc: 'Awaiting doctor call', icon: <Clock className="text-amber-500" size={18} /> },
          { label: 'In Examination Rooms', value: activeConsultations.length, desc: 'Consultations underway', icon: <PlayCircle className="text-rose-500" size={18} /> },
          { label: 'Checkouts Done', value: finishedToday.length, desc: 'Checked out today', icon: <Check className="text-emerald-500" size={18} /> }
        ].map((stat, i) => (
          <div key={i} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center justify-between shadow-3xs">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{stat.label}</span>
              <span className="text-xl font-bold text-slate-800 mt-1 block">{stat.value}</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">{stat.desc}</span>
            </div>
            <span className="p-3 bg-slate-50 rounded-xl border border-slate-100/70">{stat.icon}</span>
          </div>
        ))}
      </div>

      {/* Main receptionist modules layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Waiting List Queue Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-4">Patient Check-In & Queue Management</h3>

            <div className="space-y-3">
              {todayAppointments.length === 0 ? (
                <p className="text-xs text-slate-500 italic text-center py-8">No appointments booked for today yet.</p>
              ) : (
                todayAppointments.map((apt) => (
                  <div key={apt.id} className="p-3.5 bg-slate-50 hover:bg-slate-100/50 rounded-xl border border-slate-200/50 flex flex-col sm:flex-row justify-between sm:items-center gap-3 transition-colors">
                    <div className="flex items-start gap-3">
                      <span className="p-2 bg-blue-100 text-blue-800 rounded-xl font-bold text-xs">
                        {apt.tokenNumber}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-slate-800">{apt.patientName}</h4>
                          <span className="text-[10px] text-slate-500 font-mono">({apt.patientAge}y, {apt.patientGender})</span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-medium">Doctor: <strong className="text-blue-600">{apt.doctorName}</strong> | {apt.doctorSpecialty}</p>
                        <p className="text-[9px] text-slate-400 mt-0.5">Booking time: {apt.slot}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 self-end sm:self-auto items-center">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        {
                          Pending: 'bg-slate-100 text-slate-600',
                          Confirmed: 'bg-blue-100 text-blue-800',
                          'In Consultation': 'bg-rose-100 text-rose-800 animate-pulse',
                          Completed: 'bg-emerald-100 text-emerald-800',
                          Cancelled: 'bg-red-100 text-red-800'
                        }[apt.status]
                      }`}>
                        {apt.status}
                      </span>

                      {apt.status === 'Pending' && (
                        <button
                          onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold px-2.5 py-1 rounded shadow-2xs"
                        >
                          Confirm Check-In
                        </button>
                      )}

                      {apt.status === 'Confirmed' && (
                        <button
                          onClick={() => updateAppointmentStatus(apt.id, 'In Consultation')}
                          className="bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-semibold px-2.5 py-1 rounded shadow-2xs"
                        >
                          Send to Doctor
                        </button>
                      )}

                      {apt.status === 'In Consultation' && (
                        <button
                          onClick={() => updateAppointmentStatus(apt.id, 'Completed')}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-semibold px-2.5 py-1 rounded shadow-2xs"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar: Register Walk-In patient Form */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Register Front-Desk Walk-In</h3>
            <form onSubmit={handleRegisterWalkIn} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Patient Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Govindasamy"
                  value={walkinName}
                  onChange={(e) => setWalkinName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">Age</label>
                  <input
                    type="number"
                    required
                    value={walkinAge}
                    onChange={(e) => setWalkinAge(parseInt(e.target.value) || 30)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">Gender</label>
                  <select
                    value={walkinGender}
                    onChange={(e) => setWalkinGender(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-700 outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Assign to Doctor</label>
                <select
                  required
                  value={selectedDoc}
                  onChange={(e) => setSelectedDoc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="">Select available physician...</option>
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} ({doc.specialty})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Symptoms/Reason</label>
                <textarea
                  placeholder="e.g. Mild headache and dizziness..."
                  value={walkinNotes}
                  onChange={(e) => setWalkinNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 min-h-[50px]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs"
              >
                Book Walk-In & Dispatch Token
              </button>
            </form>
          </div>

          {/* Active Physicians Board */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Doctor Availability Board</h3>
            <div className="space-y-3">
              {doctors.map((doc) => (
                <div key={doc.id} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-800">{doc.name}</h4>
                    <p className="text-[10px] text-slate-500">{doc.specialty}</p>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                    AVAILABLE
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
