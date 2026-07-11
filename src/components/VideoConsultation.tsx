import React, { useState, useEffect } from 'react';
import { useApp } from './AppContext';
import { Video, VideoOff, Mic, MicOff, Monitor, PhoneOff, ClipboardList, Send, Sparkles } from 'lucide-react';

interface VideoConsultationProps {
  appointmentId?: string;
  onClose: () => void;
}

export const VideoConsultation: React.FC<VideoConsultationProps> = ({ appointmentId = 'apt-3', onClose }) => {
  const { appointments, medicines, addPrescription, addNotification } = useApp();
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [diagnosis, setDiagnosis] = useState('');
  const [selectedMedicines, setSelectedMedicines] = useState<{ id: string; name: string; dosage: string; duration: string; qty: number }[]>([]);
  const [activeTab, setActiveTab] = useState<'video' | 'prescription'>('video');

  const apt = appointments.find((a) => a.id === appointmentId) || appointments[0];

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddMed = (medId: string) => {
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;
    if (selectedMedicines.some((m) => m.id === medId)) return;

    setSelectedMedicines([...selectedMedicines, { id: med.id, name: med.name, dosage: '1-0-1', duration: '5 Days', qty: 10 }]);
  };

  const handleRemoveMed = (id: string) => {
    setSelectedMedicines(selectedMedicines.filter((m) => m.id !== id));
  };

  const handlePrescribeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosis) return;

    addPrescription({
      id: `prc-${Math.floor(1000 + Math.random() * 9000)}`,
      appointmentId: apt.id,
      patientId: apt.patientId,
      patientName: apt.patientName,
      doctorId: 'usr-doc-1',
      doctorName: 'Dr. Anandakrishnan Swamy',
      date: new Date().toISOString().split('T')[0],
      diagnosis,
      medicines: selectedMedicines.map((m) => ({
        medicineId: m.id,
        name: m.name,
        dosage: m.dosage,
        duration: m.duration,
        frequency: 'After Food',
        quantity: m.qty
      }))
    });

    addNotification({
      userId: apt.patientId,
      title: 'Prescription Dispatched',
      content: `A prescription has been written and dispatched directly to the pharmacy for order-packing. Check your Pharmacy tab!`,
      type: 'pharmacy'
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/90 z-50 flex items-center justify-center p-4 backdrop-blur-xs" id="video-consultation-modal">
      <div className="bg-slate-800 rounded-3xl overflow-hidden shadow-2xl max-w-5xl w-full flex flex-col md:flex-row h-[600px] border border-slate-700">
        {/* Video Panels */}
        <div className="flex-1 flex flex-col p-4 bg-slate-950 relative justify-between">
          {/* Header */}
          <div className="flex items-center justify-between z-10">
            <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-700/50 backdrop-blur-md">
              <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping"></div>
              <span className="text-xs font-semibold text-white">Telehealth Session</span>
              <span className="text-xs font-mono text-slate-300">[{formatTime(seconds)}]</span>
            </div>
            <div className="text-xs text-white bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-700/50 backdrop-blur-md">
              Patient: <strong className="text-blue-300">{apt.patientName}</strong> ({apt.patientAge}y, {apt.patientGender})
            </div>
          </div>

          {/* Center Main Screen (Simulation) */}
          <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
            {sharing ? (
              <div className="flex flex-col items-center justify-center text-slate-300 gap-3">
                <Monitor size={48} className="text-blue-400 animate-pulse" />
                <p className="text-xs font-semibold">You are sharing your desktop screen</p>
                <button
                  onClick={() => setSharing(false)}
                  className="text-xs bg-red-600/30 hover:bg-red-600/50 text-red-100 px-3 py-1 rounded"
                >
                  Stop Sharing
                </button>
              </div>
            ) : camOn ? (
              <div className="relative w-full h-full">
                <img
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600"
                  alt="Patient Video"
                  className="w-full h-full object-cover opacity-85"
                />
                {/* Doctor PIP */}
                <div className="absolute bottom-4 right-4 w-32 h-44 bg-slate-900 rounded-2xl border border-slate-700 overflow-hidden shadow-lg z-10">
                  <img
                    src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150"
                    alt="Doctor Feed"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-1.5 left-1.5 bg-slate-950/70 px-1 py-0.5 rounded text-[8px] font-mono text-white">
                    Dr. Anand (You)
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-500 gap-2">
                <VideoOff size={36} />
                <p className="text-xs">Patient Video Paused</p>
              </div>
            )}
          </div>

          {/* Controls Bar */}
          <div className="flex items-center justify-center gap-3 z-10 mt-auto">
            <button
              onClick={() => setCamOn(!camOn)}
              className={`p-3.5 rounded-full transition-all border ${
                camOn ? 'bg-slate-800 text-white border-slate-700 hover:bg-slate-700' : 'bg-red-500 text-white border-transparent hover:bg-red-600'
              }`}
              id="video-toggle-cam"
            >
              {camOn ? <Video size={18} /> : <VideoOff size={18} />}
            </button>
            <button
              onClick={() => setMicOn(!micOn)}
              className={`p-3.5 rounded-full transition-all border ${
                micOn ? 'bg-slate-800 text-white border-slate-700 hover:bg-slate-700' : 'bg-red-500 text-white border-transparent hover:bg-red-600'
              }`}
              id="video-toggle-mic"
            >
              {micOn ? <Mic size={18} /> : <MicOff size={18} />}
            </button>
            <button
              onClick={() => setSharing(!sharing)}
              className={`p-3.5 rounded-full transition-all border ${
                sharing ? 'bg-blue-600 text-white border-transparent hover:bg-blue-700' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
              id="video-toggle-share"
            >
              <Monitor size={18} />
            </button>
            <button
              onClick={onClose}
              className="p-3.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition-all border border-transparent shadow-md"
              id="video-end-call"
            >
              <PhoneOff size={18} />
            </button>
          </div>
        </div>

        {/* Sidebar Consultation Notes / Prescription (Live during call) */}
        <div className="w-full md:w-96 border-t md:border-t-0 md:border-l border-slate-700 bg-slate-900 flex flex-col p-4">
          <div className="flex border-b border-slate-700 mb-4 gap-1">
            <button
              onClick={() => setActiveTab('video')}
              className={`flex-1 pb-2 text-xs font-semibold border-b-2 text-center transition-colors ${
                activeTab === 'video' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Patient Context
            </button>
            <button
              onClick={() => setActiveTab('prescription')}
              className={`flex-1 pb-2 text-xs font-semibold border-b-2 text-center transition-colors ${
                activeTab === 'prescription' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
              id="video-tab-prescribe"
            >
              Prescribe Medication
            </button>
          </div>

          {activeTab === 'video' ? (
            <div className="flex-1 overflow-y-auto space-y-4">
              <div className="p-3 bg-slate-800/50 rounded-2xl border border-slate-700/60">
                <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">Patient History</span>
                <p className="text-xs text-slate-300 mt-1 leading-normal">
                  History of Mild Hypertension. Last recorded BP on July 10: 134/86. Metformin 500mg currently prescribed.
                </p>
              </div>

              <div className="p-3 bg-slate-800/50 rounded-2xl border border-slate-700/60">
                <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">Presenting Symptoms</span>
                <p className="text-xs text-slate-300 mt-1 leading-normal">
                  {apt.notes || 'Patient complained of minor dizzy spells and requested check-up regarding cardiac risk.'}
                </p>
              </div>

              <div className="p-3 bg-slate-800/50 rounded-2xl border border-slate-700/60">
                <span className="text-[10px] uppercase font-bold text-violet-400 tracking-wider">Pondicherry Labs Grid</span>
                <p className="text-[11px] text-slate-400 mt-1">Available Lab orders: Hematology panel completed today at PondiCare White Town center.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handlePrescribeSubmit} className="flex-1 flex flex-col justify-between overflow-hidden">
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Diagnosis / Notes</label>
                  <textarea
                    required
                    placeholder="Enter patient clinical diagnosis (e.g., Acute Pharyngitis, Controlled Hypertension)..."
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    className="w-full bg-slate-850 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500 min-h-[60px]"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Clinic Drug Dispensary</label>
                  <select
                    onChange={(e) => handleAddMed(e.target.value)}
                    className="w-full bg-slate-850 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    defaultValue=""
                  >
                    <option value="" disabled>Select medication from stock...</option>
                    {medicines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.stock} units left)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Selected Formula List</span>
                  {selectedMedicines.length === 0 ? (
                    <p className="text-[11px] text-slate-500 italic py-2 text-center">No medications added yet</p>
                  ) : (
                    selectedMedicines.map((m) => (
                      <div key={m.id} className="p-2.5 bg-slate-850 rounded-xl border border-slate-700 flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-white truncate max-w-[160px]">{m.name}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveMed(m.id)}
                            className="text-[10px] text-red-400 hover:text-red-300 underline"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <input
                            type="text"
                            value={m.dosage}
                            onChange={(e) =>
                              setSelectedMedicines(
                                selectedMedicines.map((med) => (med.id === m.id ? { ...med, dosage: e.target.value } : med))
                              )
                            }
                            className="w-16 bg-slate-900 border border-slate-700 text-[11px] rounded px-1 text-center py-0.5 text-white"
                            placeholder="Dosage"
                          />
                          <input
                            type="text"
                            value={m.duration}
                            onChange={(e) =>
                              setSelectedMedicines(
                                selectedMedicines.map((med) => (med.id === m.id ? { ...med, duration: e.target.value } : med))
                              )
                            }
                            className="w-20 bg-slate-900 border border-slate-700 text-[11px] rounded px-1 text-center py-0.5 text-white"
                            placeholder="Duration"
                          />
                          <input
                            type="number"
                            value={m.qty}
                            onChange={(e) =>
                              setSelectedMedicines(
                                selectedMedicines.map((med) => (med.id === m.id ? { ...med, qty: parseInt(e.target.value) || 0 } : med))
                              )
                            }
                            className="w-12 bg-slate-900 border border-slate-700 text-[11px] rounded px-1 text-center py-0.5 text-white"
                            placeholder="Qty"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md mt-4"
                id="submit-prescribe-btn"
              >
                <Send size={14} /> Submit Prescription & End Call
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
