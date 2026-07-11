import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Appointment, LabTest, MedicineOrder } from '../types';
import { Calendar, Pill, FileText, Video, MessageSquare, CreditCard, Clock, CheckCircle, Download, UploadCloud, Truck, Phone, AlertCircle, RefreshCw, Lock } from 'lucide-react';
import { VideoConsultation } from './VideoConsultation';
import { RazorpayCheckout } from './RazorpayCheckout';

export const PatientDashboard: React.FC = () => {
  const {
    currentUser,
    appointments,
    medicines,
    prescriptions,
    medicineOrders,
    labTests,
    invoices,
    users,
    addAppointment,
    addMedicineOrder,
    addLabTest,
    updateAppointmentStatus,
    updateMedicineOrderStatus,
    addInvoice,
    payInvoice,
    addAudit
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'appointments' | 'pharmacy' | 'labs' | 'records'>('overview');
  
  // Active Razorpay checkout overlay state
  const [activeCheckout, setActiveCheckout] = useState<{
    amount: number;
    description: string;
    onSuccess: (paymentId: string) => void;
  } | null>(null);

  // States for Appointment Booking
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState('09:30 AM');
  const [bookingNotes, setBookingNotes] = useState('');
  const [payMethod, setPayMethod] = useState<'UPI' | 'Card' | 'Cash' | 'Wallet'>('UPI');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // States for Medicine Order Booking
  const [uploadFile, setUploadFile] = useState(false);
  const [medicineOrderSuccess, setMedicineOrderSuccess] = useState(false);

  // States for Telehealth Consultation Overlay
  const [activeCallAptId, setActiveCallAptId] = useState<string | null>(null);

  const doctors = users.filter((u) => u.role === 'Doctor');
  const myAppointments = appointments.filter((a) => a.patientId === currentUser.id);
  const myPrescriptions = prescriptions.filter((p) => p.patientId === currentUser.id);
  const myOrders = medicineOrders.filter((o) => o.patientId === currentUser.id);
  const myLabTests = labTests.filter((t) => t.patientId === currentUser.id);
  const myInvoices = invoices.filter((i) => i.patientId === currentUser.id);

  // Constants
  const SLOTS = ['09:30 AM', '10:15 AM', '11:00 AM', '11:45 AM', '02:00 PM', '02:45 PM', '03:30 PM', '04:15 PM'];

  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor) return;

    const docObj = doctors.find((d) => d.id === selectedDoctor);
    if (!docObj) return;

    const fee = docObj.specialty === 'Cardiology' ? 500 : 400;

    setActiveCheckout({
      amount: fee,
      description: `Consultation Booking with ${docObj.name}`,
      onSuccess: (paymentId) => {
        const invId = `INV-CON-${Math.floor(1000 + Math.random() * 9000)}`;
        const newApt: Appointment = {
          id: `apt-${Math.floor(1000 + Math.random() * 9000)}`,
          patientId: currentUser.id,
          patientName: currentUser.name,
          patientPhone: currentUser.phone || '+91 94422 66778',
          patientGender: 'Male',
          patientAge: 34,
          doctorId: docObj.id,
          doctorName: docObj.name,
          doctorSpecialty: docObj.specialty || 'General Physician',
          date: selectedDate,
          slot: selectedSlot,
          status: 'Confirmed',
          tokenNumber: `PND-${Math.floor(100 + Math.random() * 900)}`,
          consultationFee: fee,
          paymentStatus: 'Paid',
          paymentMethod: payMethod,
          notes: bookingNotes,
          invoiceId: invId,
          createdAt: new Date().toISOString()
        };

        addAppointment(newApt);
        
        // Add invoice record
        addInvoice({
          id: invId,
          patientId: currentUser.id,
          patientName: currentUser.name,
          date: new Date().toISOString().split('T')[0],
          category: 'Consultation',
          referenceId: newApt.id,
          subtotal: Math.round(fee / 1.12 * 100) / 100,
          gstAmount: Math.round((fee - fee / 1.12) * 100) / 100,
          totalAmount: fee,
          paymentStatus: 'Paid',
          paymentMethod: payMethod
        });

        setActiveCheckout(null);
        setBookingSuccess(true);
        setTimeout(() => {
          setBookingSuccess(false);
          setSelectedDoctor('');
          setBookingNotes('');
          setActiveTab('appointments');
        }, 2000);
      }
    });
  };

  const handleOrderMedicines = () => {
    const newOrder: MedicineOrder = {
      id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
      patientId: currentUser.id,
      patientName: currentUser.name,
      patientAddress: currentUser.address || '42 Rue de la Marine, White Town, Pondicherry',
      patientPhone: currentUser.phone || '+91 94422 66778',
      prescriptionFileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      medicines: [], // empty initially, pharmacist fills upon prescription validation
      billingAmount: 0,
      gstAmount: 0,
      totalAmount: 0,
      status: 'Prescription Received',
      paymentStatus: 'Unpaid',
      createdAt: new Date().toISOString()
    };

    addMedicineOrder(newOrder);
    setMedicineOrderSuccess(true);
    setTimeout(() => {
      setMedicineOrderSuccess(false);
      setUploadFile(false);
      setActiveTab('pharmacy');
    }, 2000);
  };

  const handleDownloadInvoicePDF = (invId: string) => {
    addAudit(`Downloaded PDF invoice for invoice ${invId}`);
    alert(`Downloading Invoice ${invId} (PDF Format) prepared with PondiCare GST invoices.`);
  };

  const handleDownloadReportPDF = (testName: string) => {
    addAudit(`Downloaded lab report for: ${testName}`);
    alert(`Downloading PDF Diagnostic Report for "${testName}" from PondiCare Laboratories.`);
  };

  return (
    <div className="space-y-6" id="patient-dashboard">
      {/* Tab Controls */}
      <div className="flex border-b border-slate-100 overflow-x-auto gap-2 bg-white p-2 rounded-2xl shadow-3xs">
        {[
          { id: 'overview', label: 'Patient Hub', icon: <Clock size={15} /> },
          { id: 'appointments', label: 'Doctor Visits', icon: <Calendar size={15} /> },
          { id: 'pharmacy', label: 'Pill Pharmacy', icon: <Pill size={15} /> },
          { id: 'labs', label: 'Lab Reports', icon: <FileText size={15} /> },
          { id: 'records', label: 'Medical History', icon: <Download size={15} /> }
        ].map((tab) => (
          <button
            key={tab.id}
            id={`patient-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Main Tab Rendering */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Quick Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-r from-blue-600 to-emerald-600 text-white p-6 rounded-2xl shadow-sm">
              <h2 className="text-xl font-bold">Vanakkam, {currentUser.name}!</h2>
              <p className="text-xs text-blue-100 mt-1 max-w-md">
                Welcome to your patient portal. View prescription timelines, join high-fidelity video consults, or dispatch new pharmacy orders instantly.
              </p>
              <div className="flex flex-wrap gap-3 mt-4">
                <button
                  onClick={() => setActiveTab('appointments')}
                  className="bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
                >
                  Book New Visit
                </button>
                <button
                  onClick={() => setActiveTab('pharmacy')}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs transition-colors"
                >
                  Order Medicines
                </button>
              </div>
            </div>

            {/* Next Active Appointments */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Upcoming Consultations</h3>
              {myAppointments.filter(a => a.status === 'Confirmed' || a.status === 'In Consultation').length === 0 ? (
                <p className="text-xs text-slate-500 py-4 italic text-center">No upcoming consultations. Book an appointment below!</p>
              ) : (
                <div className="space-y-3">
                  {myAppointments
                    .filter(a => a.status === 'Confirmed' || a.status === 'In Consultation')
                    .map((apt) => (
                      <div key={apt.id} className="flex flex-col sm:flex-row justify-between sm:items-center p-3.5 bg-slate-50 border border-slate-100 rounded-xl gap-3">
                        <div className="flex items-start gap-3">
                          <span className="p-2 bg-blue-100 text-blue-700 rounded-xl font-bold text-xs h-fit mt-0.5">
                            {apt.tokenNumber}
                          </span>
                          <div>
                            <h4 className="text-xs font-bold text-slate-800">{apt.doctorName}</h4>
                            <p className="text-[11px] text-slate-500">{apt.doctorSpecialty} | PondiCare White Town</p>
                            <span className="text-[10px] font-mono text-blue-600 block mt-1">
                              Slot: {apt.date} at {apt.slot}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2 self-end sm:self-auto">
                          {apt.status === 'In Consultation' ? (
                            <button
                              onClick={() => setActiveCallAptId(apt.id)}
                              className="bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 animate-pulse"
                            >
                              <Video size={13} /> Join Call
                            </button>
                          ) : (
                            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-md">
                              Confirmed
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Area: Small Actions & Health Metrics */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Active Vitals / Metrics</h3>
              <div className="space-y-3.5">
                {[
                  { name: 'Blood Pressure', value: '134/86 mmHg', desc: 'Slightly high - June 10', color: 'text-rose-500' },
                  { name: 'Fasting Glucose', value: '108 mg/dL', desc: 'Impaired - Lab report FBS', color: 'text-amber-500' },
                  { name: 'Body Weight', value: '78.5 kg', desc: 'BMI: 24.2 - Healthy', color: 'text-emerald-500' }
                ].map((metric) => (
                  <div key={metric.name} className="flex items-center justify-between p-2.5 border-b border-slate-100 last:border-b-0">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-700">{metric.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{metric.desc}</p>
                    </div>
                    <span className={`text-xs font-bold font-mono ${metric.color}`}>
                      {metric.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Contact PondiCare Hotline</h3>
              <div className="flex items-center gap-3 bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                <span className="p-2.5 bg-blue-100 text-blue-600 rounded-lg">
                  <Phone size={16} />
                </span>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Support Desk</h4>
                  <p className="text-[10px] text-slate-500">24/7 Pondicherry Care</p>
                  <span className="text-[11px] font-semibold text-blue-600 block mt-1">+91 413 222 4567</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Visit Bookings */}
      {activeTab === 'appointments' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-4">Schedule a Doctor Consultation</h3>
            
            {bookingSuccess && (
              <div className="mb-4 bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-600" />
                Appointment booked successfully! Consultation invoice generated under records.
              </div>
            )}

            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Select Physician</label>
                  <select
                    required
                    value={selectedDoctor}
                    onChange={(e) => setSelectedDoctor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                  >
                    <option value="">Choose a doctor...</option>
                    {doctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} - {doc.specialty} (₹{doc.specialty === 'Cardiology' ? 500 : 400})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Available Time Slots</label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {SLOTS.map((slot) => {
                    const isSelected = selectedSlot === slot;
                    return (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2 text-[11px] font-semibold rounded-xl border text-center transition-all ${
                          isSelected
                            ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                            : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Reason for Visit / Clinical Notes</label>
                <textarea
                  placeholder="Describe your current medical concerns..."
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 min-h-[70px]"
                />
              </div>

              <div className="p-4 bg-blue-50/40 rounded-xl border border-blue-100/60">
                <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block mb-2">Pondicherry Integrated Payment Gateway</span>
                <div className="flex gap-4">
                  {['UPI', 'Card', 'Wallet'].map((m) => (
                    <label key={m} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="pay"
                        value={m}
                        checked={payMethod === m}
                        onChange={() => setPayMethod(m as any)}
                        className="text-blue-600"
                      />
                      {m}
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                id="patient-book-submit-btn"
              >
                <CreditCard size={14} /> Confirm and Pay Consultation Fee
              </button>
            </form>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Your Appointment Log</h3>
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {myAppointments.map((apt) => (
                  <div key={apt.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-bold text-slate-700 bg-slate-200 px-1.5 py-0.5 rounded">
                        {apt.tokenNumber}
                      </span>
                      <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${
                        {
                          Confirmed: 'bg-blue-100 text-blue-800',
                          Completed: 'bg-emerald-100 text-emerald-800',
                          Cancelled: 'bg-red-100 text-red-800',
                          Pending: 'bg-slate-100 text-slate-600',
                          'In Consultation': 'bg-rose-100 text-rose-800'
                        }[apt.status]
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-800">{apt.doctorName}</h4>
                    <p className="text-[10px] text-slate-500">{apt.doctorSpecialty}</p>
                    <span className="text-[9px] font-mono text-slate-400 block mt-1.5">{apt.date} at {apt.slot}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pill Pharmacy Medicine Ordering */}
      {activeTab === 'pharmacy' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Order Prescription Medicines</h3>
            <p className="text-xs text-slate-500 mb-4">
              Instantly upload digital prescriptions from your device or use past consultation histories. PondiCare Pharmacy processes, packs, and dispatches directly with live delivery tracking.
            </p>

            {medicineOrderSuccess && (
              <div className="mb-4 bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-600" />
                Prescription uploaded successfully! Pharmacist will verify and prepare billing shortly.
              </div>
            )}

            <div className="border-2 border-dashed border-slate-200 hover:border-blue-500 rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all bg-slate-50/50">
              <UploadCloud className="text-slate-400 mb-3" size={36} />
              <h4 className="text-xs font-bold text-slate-800 mb-1">Upload Scanned/Doctor Prescription</h4>
              <p className="text-[11px] text-slate-500 max-w-sm mb-4">
                Drag and drop your medical PDF, prescription scan, or JPG invoice here (Supports up to 5MB file sizes).
              </p>
              <button
                type="button"
                onClick={handleOrderMedicines}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
                id="patient-upload-prescription-btn"
              >
                Choose and Upload Prescription
              </button>
            </div>

            {/* Past Prescriptions to easily click and order */}
            <div className="mt-6">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Your Digital Prescriptions</h4>
              {myPrescriptions.length === 0 ? (
                <p className="text-[11px] text-slate-500 italic">No digital prescriptions available from doctors yet.</p>
              ) : (
                <div className="space-y-2">
                  {myPrescriptions.map((prc) => (
                    <div key={prc.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                      <div>
                        <h5 className="text-xs font-bold text-slate-800">Prescription: {prc.diagnosis}</h5>
                        <p className="text-[10px] text-slate-500">By Dr. {prc.doctorName} on {prc.date}</p>
                      </div>
                      <button
                        onClick={() => {
                          const newOrder: MedicineOrder = {
                            id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
                            patientId: currentUser.id,
                            patientName: currentUser.name,
                            patientAddress: currentUser.address || '42 Rue de la Marine, White Town, Pondicherry',
                            patientPhone: currentUser.phone || '+91 94422 66778',
                            prescriptionId: prc.id,
                            medicines: prc.medicines.map(m => ({ name: m.name, quantity: m.quantity, price: 5 })), // default price for order mock
                            billingAmount: prc.medicines.reduce((sum, m) => sum + m.quantity * 5, 0),
                            gstAmount: prc.medicines.reduce((sum, m) => sum + m.quantity * 5 * 0.12, 0),
                            totalAmount: prc.medicines.reduce((sum, m) => sum + m.quantity * 5 * 1.12, 0),
                            status: 'Preparing', // Straight to Preparing since it is already internally verified!
                            paymentStatus: 'Paid',
                            createdAt: new Date().toISOString()
                          };
                          addMedicineOrder(newOrder);
                          alert('Dispatched medicine order directly using digital record! Status: Preparing.');
                          setActiveTab('pharmacy');
                        }}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs px-3 py-1.5 rounded-xl transition-all"
                      >
                        Auto-Order Now
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Medication Deliveries</h3>
              <div className="space-y-4">
                {myOrders.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic">No medicine deliveries booked yet.</p>
                ) : (
                  myOrders.map((ord) => {
                    // Calculate step progress percentage
                    const statusSteps = ['Prescription Received', 'Accepted', 'Preparing', 'Packed', 'Out for Delivery', 'Delivered'];
                    const activeStepIdx = statusSteps.indexOf(ord.status);

                    return (
                      <div key={ord.id} className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl relative">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] font-mono font-semibold text-slate-700">Order #{ord.id}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            ord.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800 animate-pulse'
                          }`}>
                            {ord.status}
                          </span>
                        </div>

                        {ord.medicines.length > 0 && (
                          <div className="mb-2 text-[10px] text-slate-600 border-b border-slate-200/50 pb-1.5">
                            {ord.medicines.map((m) => `${m.name} (x${m.quantity})`).join(', ')}
                          </div>
                        )}

                        {ord.paymentStatus === 'Unpaid' && ord.totalAmount > 0 && (
                          <div className="my-2.5 p-3 bg-amber-50/50 rounded-xl border border-amber-100 flex flex-col gap-2">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-amber-800 font-semibold">Payment Awaiting Verification</span>
                              <span className="font-mono font-bold text-amber-900">₹{ord.totalAmount.toFixed(2)}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveCheckout({
                                  amount: ord.totalAmount,
                                  description: `PondiCare Pharmacy Order #${ord.id}`,
                                  onSuccess: (paymentId) => {
                                    updateMedicineOrderStatus(ord.id, 'Preparing', {
                                      paymentStatus: 'Paid'
                                    });
                                    setActiveCheckout(null);
                                    alert(`Pharmacy Payment captured! Order #${ord.id} is now Preparing.`);
                                  }
                                });
                              }}
                              className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1"
                            >
                              <Lock size={12} /> Pay ₹{ord.totalAmount.toFixed(2)} via Razorpay
                            </button>
                          </div>
                        )}

                        {/* Visual Progress Steps */}
                        <div className="relative pt-1">
                          <div className="flex mb-1 items-center justify-between">
                            <div>
                              <span className="text-[8px] font-semibold inline-block py-0.5 px-1.5 uppercase rounded bg-blue-100 text-blue-800">
                                Delivery Tracker
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[9px] font-bold text-blue-600">
                                {Math.round(((activeStepIdx + 1) / statusSteps.length) * 100)}% Complete
                              </span>
                            </div>
                          </div>
                          <div className="overflow-hidden h-1.5 text-xs flex rounded bg-slate-200">
                            <div
                              style={{ width: `${((activeStepIdx + 1) / statusSteps.length) * 100}%` }}
                              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600 transition-all duration-500"
                            ></div>
                          </div>
                          <div className="flex justify-between text-[8px] text-slate-400 mt-1">
                            <span>Upload</span>
                            <span>Verify</span>
                            <span>Pack</span>
                            <span>Transit</span>
                            <span>Done</span>
                          </div>
                        </div>

                        {ord.deliveryExecutiveName && (
                          <div className="mt-3 p-2 bg-blue-50/50 rounded-xl border border-blue-100 text-left text-[10px] text-slate-700 flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-blue-800">Rider: {ord.deliveryExecutiveName}</p>
                              {ord.otpCode && !ord.otpVerified && (
                                <p className="text-[9px] font-mono text-slate-500">Provide OTP: <strong className="text-emerald-600">{ord.otpCode}</strong> on delivery</p>
                              )}
                            </div>
                            <a href={`tel:${ord.patientPhone}`} className="text-blue-600 underline">Call Rider</a>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lab Diagnostic Reports */}
      {activeTab === 'labs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Book Laboratory Diagnostics</h3>
            <p className="text-xs text-slate-500 mb-4">
              Schedule blood work, urine tests, lipid, pathology panels or thyroid screening. PondiCare pathology lab uploads digital verification results within 6-12 hours.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                { name: 'Complete Blood Count (CBC) with FBS', price: 650, cat: 'Biochemistry' },
                { name: 'Lipid Profile & Serum Creatinine', price: 800, cat: 'Biochemistry' },
                { name: 'Thyroid Profile (T3, T4, TSH)', price: 950, cat: 'Hormones' },
                { name: 'HbA1c Glycated Hemoglobin', price: 500, cat: 'Diabetes' }
              ].map((test) => (
                <div key={test.name} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/60 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded-md font-medium">{test.cat}</span>
                    <h4 className="text-xs font-bold text-slate-800 mt-1">{test.name}</h4>
                    <span className="text-xs font-mono font-bold text-blue-600">₹{test.price}</span>
                  </div>
                  <button
                    onClick={() => {
                      setActiveCheckout({
                        amount: test.price,
                        description: `Diagnostic booking for ${test.name}`,
                        onSuccess: (paymentId) => {
                          addLabTest({
                            id: `lab-${Math.floor(1000 + Math.random() * 9000)}`,
                            patientId: currentUser.id,
                            patientName: currentUser.name,
                            testName: test.name,
                            category: test.cat,
                            bookingDate: new Date().toISOString().split('T')[0],
                            price: test.price,
                            gst: 12,
                            status: 'Pending',
                            paymentStatus: 'Paid'
                          });
                          setActiveCheckout(null);
                          alert(`Payment Captured via Razorpay! Successfully booked test "${test.name}"`);
                        }
                      });
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold px-3 py-1.5 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Book & Pay
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Your Diagnostics History</h3>
              <div className="space-y-3">
                {myLabTests.map((t) => (
                  <div key={t.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono font-medium">#{t.id}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        t.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {t.status}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-800 mt-1.5">{t.testName}</h4>
                    {t.status === 'Completed' && t.reportUrl ? (
                      <div className="mt-2.5 pt-2 border-t border-slate-200/40 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500">Report Ready</span>
                        <button
                          onClick={() => handleDownloadReportPDF(t.testName)}
                          className="text-[10px] text-blue-600 font-semibold flex items-center gap-0.5 hover:underline"
                        >
                          <Download size={11} /> Download PDF
                        </button>
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-400 mt-1 italic">Awaiting lab technician verification</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Medical Records / Invoices */}
      {activeTab === 'records' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Download Reports & Clinical Invoices</h3>
            <p className="text-xs text-slate-500 mb-4">
              Access GST-compliant clinical receipts, consultations bills, and diagnostic records. Use printer/download integration-ready setups.
            </p>

            <div className="space-y-2.5">
              {myInvoices.map((inv) => (
                <div key={inv.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`p-2.5 rounded-lg ${inv.paymentStatus === 'Paid' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700 animate-pulse'}`}>
                      <FileText size={16} />
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-xs font-bold text-slate-800">{inv.category} Invoice</h4>
                        <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${inv.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                          {inv.paymentStatus}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500">ID: {inv.id} | {inv.date}</p>
                      <span className="text-[11px] text-blue-600 font-mono font-bold mt-1 block">₹{inv.totalAmount} (GST included)</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {inv.paymentStatus === 'Unpaid' && (
                      <button
                        onClick={() => {
                          setActiveCheckout({
                            amount: inv.totalAmount,
                            description: `Clear outstanding ${inv.category} Invoice ${inv.id}`,
                            onSuccess: (paymentId) => {
                              payInvoice(inv.id, 'UPI');
                              setActiveCheckout(null);
                              alert(`Successfully cleared Outstanding Invoice ${inv.id}!`);
                            }
                          });
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                      >
                        Pay Invoice
                      </button>
                    )}
                    <button
                      onClick={() => handleDownloadInvoicePDF(inv.id)}
                      className="flex items-center gap-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-colors"
                    >
                      <Download size={13} /> PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Allergies & Vaccinations</h3>
              <div className="space-y-2.5">
                <div className="p-2.5 bg-rose-50/50 border border-rose-100 rounded-xl">
                  <span className="text-[10px] font-bold text-rose-800">ALLERGIES</span>
                  <p className="text-xs text-slate-700 mt-1">Penicillin (Severe Rash reaction recorded in history)</p>
                </div>
                <div className="p-2.5 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                  <span className="text-[10px] font-bold text-emerald-800">VACCINATIONS</span>
                  <p className="text-xs text-slate-700 mt-1">Hepatitis B, Covishield (Double Dosages - Certified)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Telehealth Call View */}
      {activeCallAptId && (
        <VideoConsultation
          appointmentId={activeCallAptId}
          onClose={() => {
            setActiveCallAptId(null);
            updateAppointmentStatus(activeCallAptId, 'Completed', 'Consultation successfully held via video link. Prescription written.');
          }}
        />
      )}

      {/* Razorpay Checkout Modal Overlay */}
      {activeCheckout && (
        <RazorpayCheckout
          amount={activeCheckout.amount}
          description={activeCheckout.description}
          patientName={currentUser.name}
          patientEmail={currentUser.email}
          patientPhone={currentUser.phone || '+91 94422 66778'}
          onSuccess={activeCheckout.onSuccess}
          onClose={() => setActiveCheckout(null)}
        />
      )}
    </div>
  );
};
