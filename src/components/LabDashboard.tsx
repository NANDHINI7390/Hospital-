import React, { useState } from 'react';
import { useApp } from './AppContext';
import { LabTest } from '../types';
import { FileCheck, UploadCloud, Search, ShieldCheck, Check, Sparkles, Send, Download } from 'lucide-react';

export const LabDashboard: React.FC = () => {
  const { labTests, updateLabTestStatus, addAudit } = useApp();

  // Dialog states for report compilation
  const [activeTestIdForRecord, setActiveTestIdForRecord] = useState<string | null>(null);
  const [chemistryNotes, setChemistryNotes] = useState('');
  const [bloodSugarValue, setBloodSugarValue] = useState('105');
  const [lipidValue, setLipidValue] = useState('Normal');

  const pendingTests = labTests.filter((t) => t.status === 'Pending');
  const completedTests = labTests.filter((t) => t.status === 'Completed');

  const handleSubmitLabReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTestIdForRecord) return;

    const testObj = labTests.find((t) => t.id === activeTestIdForRecord);
    if (!testObj) return;

    // Compile clinical technician notes
    const assembledNotes = `Diagnostic metrics recorded. Fasting Blood Sugar: ${bloodSugarValue} mg/dL. Lipid Status: ${lipidValue}. Notes: ${chemistryNotes}`;

    // Update status in global database
    updateLabTestStatus(
      activeTestIdForRecord,
      'Completed',
      assembledNotes,
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' // Mock completed PDF report link
    );

    addAudit(`Uploaded laboratory verification report for ${testObj.patientName}`);
    alert(`Success: Compiled diagnostic results and generated official lab report PDF for patient "${testObj.patientName}".`);
    
    // Clear state
    setActiveTestIdForRecord(null);
    setChemistryNotes('');
  };

  return (
    <div className="space-y-6" id="lab-dashboard">
      {/* Top dashboard summary counts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Pending Specimen Runs', value: pendingTests.length, desc: 'Biochemistry queue active', icon: <Search className="text-amber-500" size={18} /> },
          { label: 'Reports Transmitted', value: completedTests.length, desc: 'Sync complete with health files', icon: <FileCheck className="text-emerald-500" size={18} /> },
          { label: 'Quality Audit Certification', value: 'NABL Accredited', desc: 'Continuous clinical compliance', icon: <ShieldCheck className="text-blue-500" size={18} /> }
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

      {/* Main split design */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lab work list */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Laboratory Diagnostic Bookings</h3>

          <div className="space-y-3">
            {labTests.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-6">No diagnostics assigned to pathology today.</p>
            ) : (
              labTests.map((t) => (
                <div key={t.id} className="p-4 bg-slate-50 hover:bg-slate-100/50 border border-slate-200/60 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 transition-all">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                        LAB-SPEC #{t.id}
                      </span>
                      <h4 className="text-xs font-bold text-slate-800">{t.patientName}</h4>
                    </div>
                    <h5 className="text-xs font-semibold text-blue-600 mt-1">{t.testName}</h5>
                    <p className="text-[10px] text-slate-500 mt-0.5">Booking timeline: {t.bookingDate} | Category: {t.category}</p>
                    {t.technicianNotes && (
                      <p className="text-[11px] text-slate-500 italic mt-2 bg-white p-2 border border-slate-100 rounded-lg">
                        <strong>Technician metrics:</strong> {t.technicianNotes}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2 shrink-0 items-center self-end sm:self-auto">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      t.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800 animate-pulse'
                    }`}>
                      {t.status}
                    </span>

                    {t.status === 'Pending' ? (
                      <button
                        onClick={() => {
                          setActiveTestIdForRecord(t.id);
                          setChemistryNotes('');
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold px-3 py-1.5 rounded-xl shadow-2xs cursor-pointer"
                        id="lab-enter-findings-btn"
                      >
                        Enter Biochemical Findings
                      </button>
                    ) : (
                      t.reportUrl && (
                        <a
                          href={t.reportUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-semibold px-3 py-1.5 rounded-xl shadow-3xs flex items-center gap-0.5"
                        >
                          <Download size={12} /> Report PDF
                        </a>
                      )
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sidebar Findings compiler drawer */}
        <div className="space-y-6">
          {activeTestIdForRecord ? (
            <div className="bg-white border border-slate-200 shadow-xl rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles size={13} /> Record Biochemical findings
                </h4>
                <button
                  onClick={() => setActiveTestIdForRecord(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleSubmitLabReport} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Fasting Sugar (FBS)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 108 mg/dL"
                      value={bloodSugarValue}
                      onChange={(e) => setBloodSugarValue(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Lipid Profile</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Normal Range"
                      value={lipidValue}
                      onChange={(e) => setLipidValue(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">General Lab Observations</label>
                  <textarea
                    placeholder="Enter observations, high/low indices alerts, diagnostic notes..."
                    value={chemistryNotes}
                    onChange={(e) => setChemistryNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 min-h-[70px]"
                  />
                </div>

                <div className="border border-dashed border-slate-200 rounded-xl p-4 text-center bg-slate-50 flex flex-col items-center">
                  <UploadCloud className="text-slate-400 mb-1" size={24} />
                  <span className="text-[10px] font-bold text-slate-700">Official Report PDF Generator</span>
                  <p className="text-[9px] text-slate-500 mt-0.5">We will auto-generate and stamp a verifiable NABL clinical PDF report upon check-in.</p>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 shadow-2xs"
                  id="lab-submit-findings-btn"
                >
                  <Check size={14} /> Validate & Transmit Lab File
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Laboratory Directives</h3>
              <div className="space-y-3 text-[11px] text-slate-600 leading-normal">
                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-50">
                  <strong className="text-blue-800">1. Collection Compliance:</strong> Match vial barcodes with specimen orders before running centrifuges.
                </div>
                <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-50">
                  <strong className="text-emerald-800">2. Critical Alerts:</strong> Report blood sugars above 250 mg/dL immediately to the duty general physician.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
