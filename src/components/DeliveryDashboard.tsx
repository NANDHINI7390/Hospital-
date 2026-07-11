import React, { useState } from 'react';
import { useApp } from './AppContext';
import { MedicineOrder } from '../types';
import { Truck, MapPin, Phone, CheckCircle2, ShieldAlert, Sparkles, Navigation, Check } from 'lucide-react';

export const DeliveryDashboard: React.FC = () => {
  const { medicineOrders, updateMedicineOrderStatus, addAudit } = useApp();
  const [otpInput, setOtpInput] = useState('');
  const [activeOtpOrderId, setActiveOtpOrderId] = useState<string | null>(null);

  // Filter deliveries assigned to Ravi Loganathan (usr-del-1)
  const myDeliveries = medicineOrders.filter((o) => o.deliveryExecutiveId === 'usr-del-1');
  const activeDeliveries = myDeliveries.filter((o) => o.status !== 'Delivered' && o.status !== 'Rejected');
  const completedDeliveries = myDeliveries.filter((o) => o.status === 'Delivered');

  const handleVerifyOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOtpOrderId) return;

    const orderObj = medicineOrders.find((o) => o.id === activeOtpOrderId);
    if (!orderObj) return;

    if (otpInput === orderObj.otpCode) {
      updateMedicineOrderStatus(activeOtpOrderId, 'Delivered', { otpVerified: true });
      addAudit(`Verified OTP and delivered medicine order ${activeOtpOrderId}`);
      alert('OTP code verified successfully! Medicine order status updated to "Delivered". Submitting clinical transaction records.');
      setActiveOtpOrderId(null);
      setOtpInput('');
    } else {
      alert(`Invalid OTP code! Please check the code with the patient. (Hint: look at the order's code: ${orderObj.otpCode})`);
    }
  };

  return (
    <div className="space-y-6" id="delivery-dashboard">
      {/* Top Quick Status summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Assigned Shipments', value: activeDeliveries.length, desc: 'Fulfillment pending', icon: <Truck className="text-blue-500" size={18} /> },
          { label: 'Successful Deliveries', value: completedDeliveries.length, desc: 'OTP Handshakes complete', icon: <CheckCircle2 className="text-emerald-500" size={18} /> },
          { label: 'Pondicherry Hub Location', value: 'White Town Core', desc: 'Central Dispatch Point', icon: <MapPin className="text-indigo-500" size={18} /> }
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

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Deliveries Queue */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-4">Assigned Delivery Shipments</h3>

            {activeDeliveries.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-8">No pending shipments assigned to you. Dispatches automatically trigger here.</p>
            ) : (
              <div className="space-y-4">
                {activeDeliveries.map((ord) => (
                  <div key={ord.id} className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3">
                    <div className="flex justify-between items-start border-b border-slate-200/40 pb-2">
                      <div>
                        <span className="text-[9px] font-mono font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                          ORDER #{ord.id}
                        </span>
                        <h4 className="text-xs font-bold text-slate-800 mt-1">Patient: {ord.patientName}</h4>
                        <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin size={11} className="text-rose-500" /> {ord.patientAddress}
                        </p>
                      </div>
                      <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full animate-pulse">
                        {ord.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 pt-1 items-center">
                      <a
                        href={`tel:${ord.patientPhone}`}
                        className="text-[11px] text-blue-600 font-semibold flex items-center gap-1 hover:underline"
                      >
                        <Phone size={12} /> Call Patient: {ord.patientPhone}
                      </a>

                      <div className="flex gap-2">
                        {ord.status === 'Preparing' && (
                          <span className="text-[10px] font-semibold text-slate-500 italic bg-slate-100 px-3 py-1.5 rounded-xl">
                            Awaiting Pharmacy Packing...
                          </span>
                        )}

                        {ord.status === 'Packed' && (
                          <button
                            onClick={() => updateMedicineOrderStatus(ord.id, 'Out for Delivery')}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold px-3 py-1.5 rounded-xl shadow-2xs"
                          >
                            Mark: Picked up & Out for Delivery
                          </button>
                        )}

                        {ord.status === 'Out for Delivery' && (
                          <button
                            onClick={() => {
                              setActiveOtpOrderId(ord.id);
                              setOtpInput('');
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold px-4 py-1.5 rounded-xl shadow-2xs flex items-center gap-1 cursor-pointer"
                          >
                            <Navigation size={12} /> Confirm OTP & Mark Delivered
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completed deliveries history log */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Shipment Handover History</h3>
            {completedDeliveries.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No completed dispatches recorded today.</p>
            ) : (
              <div className="space-y-2">
                {completedDeliveries.map((ord) => (
                  <div key={ord.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-800">Order #{ord.id}</p>
                      <span className="text-[10px] text-slate-500">Delivered to: {ord.patientName}</span>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                      <Check size={11} /> Delivered
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: Street Route Map simulation & OTP Form */}
        <div className="space-y-6">
          {activeOtpOrderId ? (
            <div className="bg-white border border-slate-200 shadow-xl rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Secure Handshake OTP Verification</h4>
                <button
                  onClick={() => setActiveOtpOrderId(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                >
                  Cancel
                </button>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 mb-4 text-[11px] text-slate-700 leading-normal flex gap-1.5">
                <ShieldAlert className="text-emerald-600 shrink-0 mt-0.5" size={14} />
                <span>
                  The customer (Arun Kumar) has received a 4-digit OTP via SMS/WhatsApp. Please ask them for the code and verify it below to complete delivery.
                </span>
              </div>

              <form onSubmit={handleVerifyOtpSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">Enter 4-Digit Delivery Code</label>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    placeholder="e.g. 5812"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-bold tracking-widest text-center text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 font-mono"
                  />
                  <span className="text-[9px] text-slate-400 text-center block mt-1">Hint for demo test: look at patient's dashboard (OTP is in-app notification)</span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Check size={14} /> Verify OTP & Release Package
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Pondicherry Delivery Street Map</h3>
              
              {/* Interactive Vector Map SVG representation of Pondicherry */}
              <div className="relative border border-slate-200 rounded-2xl overflow-hidden bg-sky-50 h-52">
                <svg viewBox="0 0 200 150" className="w-full h-full">
                  {/* Grid / Streets of White town */}
                  <line x1="20" y1="0" x2="20" y2="150" stroke="#fff" strokeWidth="4" />
                  <line x1="60" y1="0" x2="60" y2="150" stroke="#fff" strokeWidth="4" />
                  <line x1="100" y1="0" x2="100" y2="150" stroke="#fff" strokeWidth="4" />
                  <line x1="140" y1="0" x2="140" y2="150" stroke="#fff" strokeWidth="4" />
                  <line x1="180" y1="0" x2="180" y2="150" stroke="#fff" strokeWidth="4" strokeWidthDasharray="4" />

                  <line x1="0" y1="30" x2="200" y2="30" stroke="#fff" strokeWidth="4" />
                  <line x1="0" y1="70" x2="200" y2="70" stroke="#fff" strokeWidth="4" />
                  <line x1="0" y1="110" x2="200" y2="110" stroke="#fff" strokeWidth="4" />

                  {/* Ocean right side (Goubert Avenue) */}
                  <rect x="180" y="0" width="20" height="150" fill="#38bdf8" opacity="0.4" />
                  <text x="185" y="75" fill="#0369a1" fontSize="5" transform="rotate(90 185 75)" fontWeight="bold">Bay of Bengal</text>

                  {/* Pins */}
                  {/* Dispensary (White Town main clinic) */}
                  <circle cx="60" cy="30" r="4" fill="#2563eb" />
                  <circle cx="60" cy="30" r="8" fill="#2563eb" fillOpacity="0.2" className="animate-ping" />
                  <text x="66" y="28" fill="#1e3a8a" fontSize="5" fontWeight="bold">Dispensary Hub</text>

                  {/* Patient Address (42 Rue de la Marine) */}
                  <circle cx="140" cy="110" r="4" fill="#ef4444" />
                  <text x="146" y="108" fill="#7f1d1d" fontSize="5" fontWeight="bold">Arun Kumar</text>

                  {/* Route path */}
                  <polyline points="60,30 140,30 140,110" fill="none" stroke="#22c55e" strokeWidth="2" strokeDasharray="3" />
                </svg>

                <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-700 text-white text-[9px] backdrop-blur-md">
                  <p className="font-semibold text-blue-300">Active Delivery Route</p>
                  <p className="text-slate-400 mt-0.5">Dispensary Core → Rue de la Marine (0.9 KM)</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
