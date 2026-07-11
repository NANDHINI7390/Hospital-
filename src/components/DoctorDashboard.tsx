import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Appointment, Prescription } from '../types';
import { Calendar, Users, FileText, Video, MessageSquare, Plus, Check, Clock, TrendingUp, Sparkles, Send, Eye } from 'lucide-react';
import { VideoConsultation } from './VideoConsultation';

export const DoctorDashboard: React.FC = () => {
  const {
    appointments,
    medicines,
    prescriptions,
    updateAppointmentStatus,
    addPrescription,
    addNotification,
    addAudit
  } = useApp();

  const [activeCallAptId, setActiveCallAptId] = useState<string | null>(null);
  const [selectedAptIdForHistory, setSelectedAptIdForHistory] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'appointments' | 'schedule' | 'patients'>('appointments');

  // New Prescription Form States
  const [activePrescribingAptId, setActivePrescribingAptId] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [selectedMeds, setSelectedMeds] = useState<{ id: string; name: string; dosage: string; duration: string; qty: number }[]>([]);

  // Filter Doctor Specific items (Assuming logged in doctor is Dr. Anandakrishnan Swamy, ID: usr-doc-1)
  const myAppointments = appointments.filter((a) => a.doctorId === 'usr-doc-1');
  const todayAppointments = myAppointments.filter((a) => a.date === new Date().toISOString().split('T')[0]);
  const pendingPrescriptionsCount = myAppointments.filter((a) => a.status === 'Confirmed').length;

  const handleAddMed = (medId: string) => {
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;
    if (selectedMeds.some((m) => m.id === medId)) return;

    setSelectedMeds([...selectedMeds, { id: med.id, name: med.name, dosage: '1-0-1', duration: '5 Days', qty: 10 }]);
  };

  const handleRemoveMed = (id: string) => {
    setSelectedMeds(selectedMeds.filter((m) => m.id !== id));
  };

  const handlePrescriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePrescribingAptId || !diagnosis) return;

    const apt = appointments.find((a) => a.id === activePrescribingAptId);
    if (!apt) return;

    const newPresc: Prescription = {
      id: `prc-${Math.floor(1000 + Math.random() * 9000)}`,
      appointmentId: apt.id,
      patientId: apt.patientId,
      patientName: apt.patientName,
      doctorId: 'usr-doc-1',
      doctorName: 'Dr. Anandakrishnan Swamy',
      date: new Date().toISOString().split('T')[0],
      diagnosis,
      medicines: selectedMeds.map((m) => ({
        medicineId: m.id,
        name: m.name,
        dosage: m.dosage,
        duration: m.duration,
        frequency: 'After Food',
        quantity: m.qty
      }))
    };

    addPrescription(newPresc);
    updateAppointmentStatus(apt.id, 'Completed');

    // Notify patient
    addNotification({
      userId: apt.patientId,
      title: 'Digital Prescription Dispatched',
      content: `Your prescription for ${diagnosis} is prepared by Dr. Anandakrishnan Swamy and dispatched to PondiCare pharmacy.`,
      type: 'pharmacy'
    });

    // Reset prescription form
    setDiagnosis('');
    setSelectedMeds([]);
    setActivePrescribingAptId(null);
  };

  return (
    <div className="space-y-6" id="doctor-dashboard">
      {/* Overview Analytics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Appointments", value: todayAppointments.length, desc: "Slots filled", icon: <Calendar className="text-blue-500" size={18} /> },
          { label: "Patients Completed", value: todayAppointments.filter((a) => a.status === 'Completed').length, desc: "Finished checkups", icon: <Users className="text-emerald-500" size={18} /> },
          { label: "Pending Prescriptions", value: pendingPrescriptionsCount, desc: "Awaiting drug entry", icon: <FileText className="text-amber-500" size={18} /> },
          { label: "Consultation Status", value: "Active", desc: "Available for consults", icon: <Sparkles className="text-violet-500" size={18} /> }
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appointments Queue */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-3xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-800">Your Consultations Queue</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('appointments')}
                  className={`px-3 py-1 text-xs rounded-lg font-semibold transition-all ${
                    activeTab === 'appointments' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Appointments
                </button>
                <button
                  onClick={() => setActiveTab('patients')}
                  className={`px-3 py-1 text-xs rounded-lg font-semibold transition-all ${
                    activeTab === 'patients' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  My Patients
                </button>
              </div>
            </div>

            {activeTab === 'appointments' ? (
              <div className="space-y-3">
                {myAppointments.length === 0 ? (
                  <p className="text-xs text-slate-500 italic text-center py-6">No patient allocations found in your schedule today.</p>
                ) : (
                  myAppointments.map((apt) => (
                    <div key={apt.id} className="p-4 bg-slate-50 hover:bg-slate-100/50 rounded-xl border border-slate-200/50 flex flex-col sm:flex-row justify-between sm:items-center gap-3 transition-colors">
                      <div className="flex items-start gap-3">
                        <span className="p-2 bg-blue-100 text-blue-800 rounded-xl font-bold text-xs">
                          {apt.tokenNumber}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-slate-800">{apt.patientName}</h4>
                            <span className="text-[10px] text-slate-500 font-mono">({apt.patientAge}y, {apt.patientGender})</span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium">Slot: {apt.date} at {apt.slot}</p>
                          {apt.notes && <p className="text-[11px] text-slate-500 italic mt-1 font-sans">Reason: "{apt.notes}"</p>}
                        </div>
                      </div>

                      <div className="flex gap-2 self-end sm:self-auto">
                        {apt.status === 'In Consultation' ? (
                          <button
                            onClick={() => setActiveCallAptId(apt.id)}
                            className="bg-rose-500 hover:bg-rose-600 text-white text-xs px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1 shadow-2xs animate-pulse cursor-pointer"
                          >
                            <Video size={13} /> Video Consult
                          </button>
                        ) : apt.status === 'Confirmed' ? (
                          <>
                            <button
                              onClick={() => {
                                updateAppointmentStatus(apt.id, 'In Consultation');
                                addAudit(`Initiated consultation with ${apt.patientName}`);
                              }}
                              className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] px-3 py-1.5 rounded-xl font-semibold cursor-pointer"
                            >
                              Call In
                            </button>
                            <button
                              onClick={() => {
                                updateAppointmentStatus(apt.id, 'In Consultation');
                                setActiveCallAptId(apt.id);
                              }}
                              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] px-3 py-1.5 rounded-xl font-semibold cursor-pointer"
                            >
                              Telehealth Call
                            </button>
                          </>
                        ) : apt.status === 'Completed' ? (
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-md flex items-center gap-1">
                            <Check size={11} /> Completed
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                            {apt.status}
                          </span>
                        )}

                        {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                          <button
                            onClick={() => {
                              setActivePrescribingAptId(apt.id);
                              setSelectedMeds([]);
                              setDiagnosis('');
                            }}
                            className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] px-3 py-1.5 rounded-xl font-semibold shadow-2xs"
                          >
                            Prescribe
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  { name: 'Arun Kumar', age: 34, gen: 'Male', phone: '+91 94422 66778', blood: 'O +ve', visits: 4 },
                  { name: 'Meera Sundaram', age: 28, gen: 'Female', phone: '+91 90807 11223', blood: 'B +ve', visits: 2 },
                  { name: 'Jean-Pierre Dubois', age: 65, gen: 'Male', phone: '+91 94432 00112', blood: 'A -ve', visits: 1 }
                ].map((pat, i) => (
                  <div key={i} className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">{pat.name}</h4>
                      <p className="text-[10px] text-slate-500">{pat.gen}, {pat.age} years | Blood Group: {pat.blood}</p>
                      <span className="text-[9px] text-blue-600 font-semibold block mt-1">Total visits: {pat.visits} consultations</span>
                    </div>
                    <button
                      onClick={() => alert(`Opening comprehensive electronic health records for ${pat.name}.`)}
                      className="text-xs text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1"
                    >
                      <Eye size={13} /> View File
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Prescription formulation panel (Or schedule) */}
        <div className="space-y-6">
          {activePrescribingAptId ? (
            <div className="bg-white border border-slate-200 shadow-lg rounded-2xl p-5 relative">
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider">Fast prescription creator</h4>
                <button
                  onClick={() => setActivePrescribingAptId(null)}
                  className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Diagnosis</label>
                  <input
                    required
                    type="text"
                    placeholder="Enter diagnosis (e.g., Acute Pharyngitis)..."
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Dispensary Stock</label>
                  <select
                    onChange={(e) => handleAddMed(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    defaultValue=""
                  >
                    <option value="" disabled>Add medication to formula...</option>
                    {medicines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.stock} units left)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Formula list</span>
                  {selectedMeds.length === 0 ? (
                    <p className="text-[11px] text-slate-400 italic text-center py-2">No medications added yet.</p>
                  ) : (
                    selectedMeds.map((m) => (
                      <div key={m.id} className="p-2 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800 truncate max-w-[150px]">{m.name}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveMed(m.id)}
                            className="text-[10px] text-red-500 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <input
                            type="text"
                            value={m.dosage}
                            onChange={(e) =>
                              setSelectedMeds(
                                selectedMeds.map((med) => (med.id === m.id ? { ...med, dosage: e.target.value } : med))
                              )
                            }
                            className="w-16 bg-white border border-slate-200 text-[10px] rounded px-1 py-0.5 text-center text-slate-700"
                            placeholder="1-0-1"
                          />
                          <input
                            type="text"
                            value={m.duration}
                            onChange={(e) =>
                              setSelectedMeds(
                                selectedMeds.map((med) => (med.id === m.id ? { ...med, duration: e.target.value } : med))
                              )
                            }
                            className="w-20 bg-white border border-slate-200 text-[10px] rounded px-1 py-0.5 text-center text-slate-700"
                            placeholder="5 Days"
                          />
                          <input
                            type="number"
                            value={m.qty}
                            onChange={(e) =>
                              setSelectedMeds(
                                selectedMeds.map((med) => (med.id === m.id ? { ...med, qty: parseInt(e.target.value) || 0 } : med))
                              )
                            }
                            className="w-10 bg-white border border-slate-200 text-[10px] rounded px-1 py-0.5 text-center text-slate-700"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1"
                  id="doctor-submit-presc-btn"
                >
                  <Send size={14} /> Submit Prescription
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Doctor Availability Controls</h3>
              <div className="space-y-3">
                {[
                  { day: "Monday to Friday", time: "09:00 AM - 05:00 PM", status: "Active" },
                  { day: "Saturday", time: "09:00 AM - 01:00 PM", status: "Active" },
                  { day: "Sunday", time: "Closed", status: "Off" }
                ].map((sched, i) => (
                  <div key={i} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">{sched.day}</h4>
                      <p className="text-[10px] text-slate-500">{sched.time}</p>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      sched.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {sched.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Telehealth Modal */}
      {activeCallAptId && (
        <VideoConsultation
          appointmentId={activeCallAptId}
          onClose={() => {
            setActiveCallAptId(null);
            updateAppointmentStatus(activeCallAptId, 'Completed', 'Consultation successfully held via video link. Prescription written.');
          }}
        />
      )}
    </div>
  );
};
