import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Clinic, User } from '../types';
import { ShieldCheck, Users, TrendingUp, DollarSign, Activity, FileSpreadsheet, Key, Database, ToggleLeft, ToggleRight, Sparkles, Globe, PlusCircle, ExternalLink, UserPlus, FileText, CheckCircle, Mail, Phone, MapPin, Award, X, AlertCircle } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    clinics,
    users,
    invoices,
    appointments,
    auditLogs,
    medicines,
    addAudit,
    addUser,
    updateClinicDomain
  } = useApp();

  const [activeTab, setActiveTab] = useState<'analytics' | 'staff' | 'clinics' | 'audit' | 'settings'>('analytics');
  const [selectedReportType, setSelectedReportType] = useState('Revenue');
  const [selectedReportRange, setSelectedReportRange] = useState('Monthly');

  // Form states for adding users
  const [userFormType, setUserFormType] = useState<'Doctor' | 'Patient'>('Doctor');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserGender, setNewUserGender] = useState<'Male' | 'Female'>('Male');
  const [doctorSpecialty, setDoctorSpecialty] = useState('General Medicine');
  const [doctorLicense, setDoctorLicense] = useState('');
  const [doctorClinic, setDoctorClinic] = useState('cl-1');
  const [patientAddress, setPatientAddress] = useState('');
  const [formSuccessMsg, setFormSuccessMsg] = useState('');

  // Active Simulated Branded Portal Clinic state
  const [activeBrandedClinic, setActiveBrandedClinic] = useState<Clinic | null>(null);

  // Filter for Staff list
  const [staffFilter, setStaffFilter] = useState<'All' | 'Doctor' | 'Patient' | 'Staff'>('All');

  // Temp inline custom domain edits
  const [editingClinicId, setEditingClinicId] = useState<string | null>(null);
  const [tempDomainInput, setTempDomainInput] = useState('');

  // Calculations for Admin Analytics
  const totalRevenue = invoices.filter(i => i.paymentStatus === 'Paid').reduce((sum, i) => sum + i.totalAmount, 0);
  const totalAppointmentsCount = appointments.length;
  const patientsCount = users.filter((u) => u.role === 'Patient').length;

  const handleExportReport = () => {
    addAudit(`Exported financial ${selectedReportType} report (${selectedReportRange}) to Excel/CSV`);
    
    // Simulate real file download in CSV format!
    let csvContent = "data:text/csv;charset=utf-8,";
    if (selectedReportType === 'Revenue') {
      csvContent += "Invoice ID,Patient Name,Date,Category,Total Amount,Payment Status,Payment Method\n";
      invoices.forEach(inv => {
        csvContent += `${inv.id},${inv.patientName},${inv.date},${inv.category},${inv.totalAmount},${inv.paymentStatus},${inv.paymentMethod || 'UPI'}\n`;
      });
    } else {
      csvContent += "Appointment ID,Patient Name,Doctor,Specialty,Date,Slot,Status,Fee,Payment\n";
      appointments.forEach(apt => {
        csvContent += `${apt.id},${apt.patientName},${apt.doctorName},${apt.doctorSpecialty},${apt.date},${apt.slot},${apt.status},${apt.consultationFee},${apt.paymentStatus}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `PondiCare_${selectedReportType}_Report_${selectedReportRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    alert(`Success: Exported PondiCare ${selectedReportType} (${selectedReportRange}) report containing ${selectedReportType === 'Revenue' ? invoices.length : appointments.length} records in Excel-compatible CSV format!`);
  };

  return (
    <div className="space-y-6" id="admin-dashboard">
      {/* Top Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Cumulative Revenue', value: `₹${totalRevenue.toLocaleString()}`, desc: 'Paid transactions', icon: <DollarSign className="text-emerald-500" size={18} /> },
          { label: 'Total Appointments', value: totalAppointmentsCount, desc: 'Consultations logged', icon: <TrendingUp className="text-blue-500" size={18} /> },
          { label: 'Patient Registry', value: patientsCount, desc: 'Registered Pondicherry users', icon: <Users className="text-indigo-500" size={18} /> },
          { label: 'Clinic Outposts', value: clinics.length, desc: 'Active locations', icon: <Activity className="text-cyan-500" size={18} /> }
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

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-100 bg-white p-2 rounded-2xl shadow-3xs gap-2 overflow-x-auto">
        {[
          { id: 'analytics', label: 'Financial & Analytics' },
          { id: 'staff', label: 'User & Staff Management' },
          { id: 'clinics', label: 'Clinics Outposts' },
          { id: 'audit', label: 'Security & Audit Trails' },
          { id: 'settings', label: 'SaaS Presets (UI Ready)' }
        ].map((tab) => (
          <button
            key={tab.id}
            id={`admin-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
              activeTab === tab.id ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Analytics tab */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Custom Interactive SVG charts for bulletproof operation */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Monthly Revenue Stream (INR)</h3>
                  <p className="text-[10px] text-slate-500">Includes consultation fees, pharmacy GST orders, and lab bookings</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                  +18.4% YoY Growth
                </span>
              </div>

              {/* Vector SVG Line Chart */}
              <div className="relative h-60 w-full mt-4">
                <svg viewBox="0 0 500 200" className="w-full h-full">
                  {/* Grid Lines */}
                  <line x1="40" y1="20" x2="480" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="40" y1="60" x2="480" y2="60" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="40" y1="100" x2="480" y2="100" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="40" y1="140" x2="480" y2="140" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="40" y1="180" x2="480" y2="180" stroke="#cbd5e1" strokeWidth="1.5" />

                  {/* Gradient Fill under Line */}
                  <path
                    d="M 40,180 L 40,140 L 120,120 L 200,150 L 280,100 L 360,70 L 440,50 L 480,40 L 480,180 Z"
                    fill="url(#chartGrad)"
                    opacity="0.15"
                  />
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Line Path */}
                  <path
                    d="M 40,140 Q 120,100 200,150 T 360,70 T 480,40"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Scatter points with hover ring effect */}
                  <circle cx="40" cy="140" r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                  <circle cx="120" cy="115" r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                  <circle cx="200" cy="138" r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                  <circle cx="280" cy="98" r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                  <circle cx="360" cy="68" r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                  <circle cx="440" cy="52" r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                  <circle cx="480" cy="40" r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />

                  {/* X Axis Labels */}
                  <text x="40" y="195" fill="#94a3b8" fontSize="8" textAnchor="middle" fontWeight="semibold">Jan</text>
                  <text x="120" y="195" fill="#94a3b8" fontSize="8" textAnchor="middle" fontWeight="semibold">Feb</text>
                  <text x="200" y="195" fill="#94a3b8" fontSize="8" textAnchor="middle" fontWeight="semibold">Mar</text>
                  <text x="280" y="195" fill="#94a3b8" fontSize="8" textAnchor="middle" fontWeight="semibold">Apr</text>
                  <text x="360" y="195" fill="#94a3b8" fontSize="8" textAnchor="middle" fontWeight="semibold">May</text>
                  <text x="440" y="195" fill="#94a3b8" fontSize="8" textAnchor="middle" fontWeight="semibold">Jun</text>
                  <text x="480" y="195" fill="#2563eb" fontSize="8" textAnchor="middle" fontWeight="bold">Jul (Act)</text>
                </svg>
              </div>
            </div>

            {/* Specialty Split bar charts */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-sm font-bold text-slate-800 mb-4">Most Booked Specialties (Pondicherry central)</h3>
              <div className="space-y-4">
                {[
                  { name: 'Cardiology (Dr. Anandakrishnan Swamy)', percentage: 82, revenue: '₹42,500', count: 85 },
                  { name: 'Pediatrics (Dr. Priyadarshini Ramasamy)', percentage: 65, revenue: '₹26,000', count: 65 },
                  { name: 'General Medicine (Dr. Marie Claire Gaebele)', percentage: 48, revenue: '₹19,200', count: 48 },
                  { name: 'Dermatology (Dr. Sathish Kumar)', percentage: 34, revenue: '₹13,600', count: 34 }
                ].map((spec, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{spec.name}</span>
                      <span className="font-mono text-blue-600">{spec.revenue} <span className="text-slate-400 font-normal">({spec.count} bookings)</span></span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div style={{ width: `${spec.percentage}%` }} className="bg-blue-600 h-full rounded-full transition-all duration-500"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Area: Export Reports Generator & Supplier summary */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Central Export Utility</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Select Module</label>
                  <select
                    value={selectedReportType}
                    onChange={(e) => setSelectedReportType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs text-slate-700 outline-none"
                  >
                    <option value="Revenue">Financial & Revenue Summary</option>
                    <option value="Appointments">Appointments & Patient Logs</option>
                    <option value="Pharmacy">Pharmacy Stock & Movements</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Select Timeline Range</label>
                  <select
                    value={selectedReportRange}
                    onChange={(e) => setSelectedReportRange(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs text-slate-700 outline-none"
                  >
                    <option value="Daily">Today (Daily Log)</option>
                    <option value="Weekly">Weekly Cycle</option>
                    <option value="Monthly">Monthly Financial Segment</option>
                    <option value="Yearly">Annual Consolidated</option>
                  </select>
                </div>

                <button
                  onClick={handleExportReport}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  id="admin-export-btn"
                >
                  <FileSpreadsheet size={14} /> Export to Excel / CSV File
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Major Medicine Suppliers</h3>
              <div className="space-y-3">
                {[
                  { name: 'Cipla Ltd', phone: '+91 22 2482 6000', location: 'Mumbai Main', status: 'Primary' },
                  { name: 'Aurobindo Pharma', phone: '+91 40 6672 5000', location: 'Hyderabad Hub', status: 'Secondary' },
                  { name: 'Alkem Laboratories', phone: '+91 22 3982 9999', location: 'Bengaluru Core', status: 'Primary' }
                ].map((sup, i) => (
                  <div key={i} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-700">
                    <p className="font-bold">{sup.name}</p>
                    <p className="text-slate-500 mt-0.5">Phone: {sup.phone}</p>
                    <div className="flex justify-between mt-1 text-[10px] text-slate-400 font-medium">
                      <span>{sup.location}</span>
                      <span className="text-blue-600 uppercase font-bold">{sup.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Staff Management Tab */}
      {activeTab === 'staff' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6" id="staff-workspace">
          
          {/* Left Column: List (lg:col-span-3) */}
          <div className="lg:col-span-3 bg-white border border-slate-100 rounded-2xl shadow-3xs p-5 flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-4">
                <h3 className="text-sm font-bold text-slate-800">User Staff Registry & RBAC</h3>
                
                {/* Mini filters */}
                <div className="flex gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/50 text-[10px]">
                  {(['All', 'Doctor', 'Patient', 'Staff'] as const).map((filt) => (
                    <button
                      key={filt}
                      onClick={() => setStaffFilter(filt)}
                      className={`px-2 py-1 rounded-lg font-semibold transition-all ${
                        staffFilter === filt
                          ? 'bg-white text-blue-600 shadow-3xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {filt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                {users
                  .filter((usr) => {
                    if (staffFilter === 'All') return true;
                    if (staffFilter === 'Doctor') return usr.role === 'Doctor';
                    if (staffFilter === 'Patient') return usr.role === 'Patient';
                    if (staffFilter === 'Staff') return usr.role !== 'Patient';
                    return true;
                  })
                  .map((usr) => (
                    <div key={usr.id} className="p-3 bg-slate-50 border border-slate-200/50 rounded-xl flex items-center justify-between hover:border-slate-200 transition-colors">
                      <div className="flex items-center gap-3">
                        <img src={usr.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'} alt={usr.name} className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs font-bold text-slate-800">{usr.name}</h4>
                            {usr.specialty && (
                              <span className="text-[9px] bg-blue-50 text-blue-700 font-medium px-1.5 py-0.2 rounded">
                                {usr.specialty}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500">{usr.email} | {usr.phone || 'No phone'}</p>
                          <span className="text-[9px] font-mono text-slate-400 block mt-0.5">ID: {usr.id}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          {
                            'Super Admin': 'bg-rose-100 text-rose-800',
                            'Clinic Admin': 'bg-cyan-100 text-cyan-800',
                            Doctor: 'bg-blue-100 text-blue-800',
                            Pharmacist: 'bg-amber-100 text-amber-800',
                            'Lab Technician': 'bg-violet-100 text-violet-800',
                            'Delivery Executive': 'bg-teal-100 text-teal-800',
                            Receptionist: 'bg-indigo-100 text-indigo-800',
                            Patient: 'bg-slate-100 text-slate-700'
                          }[usr.role]
                        }`}>
                          {usr.role}
                        </span>
                        <button
                          onClick={() => {
                            addAudit(`Reset security access token for staff ${usr.name}.`);
                            alert(`Reset security access token for ${usr.name}. Active token refreshed and logged.`);
                          }}
                          className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500"
                          title="Reset API Auth Access"
                        >
                          <Key size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Right Column: Register Form (lg:col-span-2) */}
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-1.5">
              <UserPlus className="text-blue-600" size={16} /> Register New Member
            </h3>
            <p className="text-[11px] text-slate-500 mb-4 leading-normal">
              Directly onboard real doctors, staff, or register new patients to write real consultation documents.
            </p>

            {/* Toggle Form Type */}
            <div className="flex gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-100 mb-4">
              <button
                type="button"
                onClick={() => setUserFormType('Doctor')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  userFormType === 'Doctor'
                    ? 'bg-blue-600 text-white shadow-3xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Add Real Doctor
              </button>
              <button
                type="button"
                onClick={() => setUserFormType('Patient')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  userFormType === 'Patient'
                    ? 'bg-blue-600 text-white shadow-3xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Add Patient Record
              </button>
            </div>

            {formSuccessMsg && (
              <div className="mb-4 p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-xs flex items-center gap-1.5 font-medium animate-fade-in">
                <CheckCircle size={15} /> {formSuccessMsg}
              </div>
            )}

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newUserName || !newUserEmail || !newUserPhone) {
                alert('Please fill out Name, Email, and Phone.');
                return;
              }

              const newUserId = `usr-${userFormType.toLowerCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
              const avatar = userFormType === 'Doctor'
                ? newUserGender === 'Female'
                  ? 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
                  : 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
                : newUserGender === 'Female'
                  ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150'
                  : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150';

              const newUserObj: User = {
                id: newUserId,
                name: newUserName,
                email: newUserEmail,
                phone: newUserPhone,
                role: userFormType,
                avatar,
                ...(userFormType === 'Doctor' ? {
                  specialty: doctorSpecialty,
                  licenseNumber: doctorLicense || `MCI-TN-${Math.floor(10000 + Math.random() * 89999)}`,
                  associatedClinicId: doctorClinic
                } : {}),
                ...(userFormType === 'Patient' ? {
                  address: patientAddress || 'Pondicherry, India'
                } : {})
              };

              addUser(newUserObj);
              setFormSuccessMsg(`Successfully registered ${userFormType}: ${newUserName}!`);
              
              setNewUserName('');
              setNewUserEmail('');
              setNewUserPhone('');
              setDoctorLicense('');
              setPatientAddress('');

              setTimeout(() => {
                setFormSuccessMsg('');
              }, 3000);
            }} className="space-y-3.5">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder={userFormType === 'Doctor' ? 'Dr. Sarah French' : 'Subramanian Swamy'}
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-blue-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="name@pondicare.in"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-blue-500 font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Phone Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 94422 XXXXX"
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-blue-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Gender *</label>
                  <select
                    value={newUserGender}
                    onChange={(e) => setNewUserGender(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-blue-500 font-semibold"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                {userFormType === 'Doctor' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Specialty *</label>
                    <select
                      value={doctorSpecialty}
                      onChange={(e) => setDoctorSpecialty(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-blue-500 font-semibold"
                    >
                      <option value="General Medicine">General Medicine</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="Neurology">Neurology</option>
                      <option value="Orthopedics">Orthopedics</option>
                    </select>
                  </div>
                )}
              </div>

              {userFormType === 'Doctor' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">License Number</label>
                    <input
                      type="text"
                      placeholder="MCI-TN-12345"
                      value={doctorLicense}
                      onChange={(e) => setDoctorLicense(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-blue-500 font-semibold font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Clinic Location *</label>
                    <select
                      value={doctorClinic}
                      onChange={(e) => setDoctorClinic(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-blue-500 font-semibold"
                    >
                      {clinics.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Patient Address *</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="45, Mission Street, Pondicherry - 605001"
                    value={patientAddress}
                    onChange={(e) => setPatientAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-blue-500 font-medium resize-none"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-3"
              >
                <PlusCircle size={14} /> Onboard Member
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Clinics Outposts Tab */}
      {activeTab === 'clinics' && (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Clinic Outposts Node Controls</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {clinics.map((cl) => (
              <div key={cl.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl relative flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{cl.name}</h4>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">{cl.location}</p>
                  <span className="text-[9px] font-mono text-slate-400 block mt-2">Hotline: {cl.phone}</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200/50 pt-3 mt-4">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    cl.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                  }`}>
                    {cl.status}
                  </span>
                  <button
                    onClick={() => alert(`Toggled clinic outpost status for: ${cl.name}`)}
                    className="text-xs text-blue-600 font-semibold"
                  >
                    Toggle Status
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Audit Trails */}
      {activeTab === 'audit' && (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800">RBAC Security Logs & Audit Trail</h3>
            <span className="text-[9px] bg-rose-50 text-rose-700 px-2 py-0.5 rounded font-bold font-mono">ENCRYPTED & READ-ONLY</span>
          </div>
          <div className="space-y-2 max-h-[450px] overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-800">{log.action}</span>
                  <p className="text-[10px] text-slate-500">By: {log.userName} ({log.role})</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 font-mono block">{log.timestamp}</span>
                  <span className="text-[9px] font-mono text-slate-400 block">IP: {log.ipAddress}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Settings Tab - Custom Domains & Portal Sandbox */}
      {activeTab === 'settings' && (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5 space-y-6" id="settings-branding-tab">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Globe className="text-blue-600" size={16} /> Multi-Clinic Custom Domains & DNS Routing
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Add real branded custom domains for physical clinic outposts in Pondicherry. Click to launch and simulate the production branded client portals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {clinics.map((cl) => (
              <div key={cl.id} className="bg-slate-50 rounded-2xl border border-slate-200/60 p-4 flex flex-col justify-between hover:shadow-xs transition-shadow">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-sm bg-blue-100 text-blue-800 uppercase tracking-wider font-mono">
                      {cl.id}
                    </span>
                    <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 font-mono">
                      ● Active SSL
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 mb-1">{cl.name}</h4>
                  <p className="text-[10px] text-slate-500 mb-4">{cl.location}</p>

                  <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-200/50">
                    <label className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Mapped Custom Domain</label>
                    {editingClinicId === cl.id ? (
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={tempDomainInput}
                          onChange={(e) => setTempDomainInput(e.target.value)}
                          className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono outline-none"
                        />
                        <button
                          onClick={() => {
                            updateClinicDomain(cl.id, tempDomainInput);
                            setEditingClinicId(null);
                          }}
                          className="bg-emerald-600 text-white text-[9px] px-2 py-1 rounded-lg font-bold cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-bold text-blue-600 truncate">
                          {cl.customDomain || 'No domain configured'}
                        </span>
                        <button
                          onClick={() => {
                            setEditingClinicId(cl.id);
                            setTempDomainInput(cl.customDomain || '');
                          }}
                          className="text-[9px] font-semibold text-slate-500 hover:text-blue-600 cursor-pointer"
                        >
                          Change
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {cl.customDomain && (
                  <button
                    onClick={() => setActiveBrandedClinic(cl)}
                    className="mt-4 w-full py-1.5 border border-blue-600 text-blue-600 hover:bg-blue-50 text-[10px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ExternalLink size={11} /> Click Custom Domain
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-200/40 space-y-2">
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                <Database size={13} className="text-blue-600" /> Active DNS Registrar Settings
              </h4>
              <p className="text-[11px] text-slate-500 leading-normal">
                To bind custom domains, configure your DNS registrar's <strong className="text-slate-700 font-semibold font-mono">A records</strong> to target our Cloud Run ingress IP: <code className="bg-slate-200 text-slate-800 px-1 py-0.5 rounded font-mono text-[10px]">34.120.99.112</code>. SSL/TLS certificates auto-renew every 90 days.
              </p>
            </div>

            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-200/40 space-y-2">
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                <Key size={13} className="text-emerald-600" /> Production API Integrations (Live SaaS)
              </h4>
              <div className="text-xs space-y-1.5 text-slate-500">
                <p className="flex justify-between items-center">
                  <span>Razorpay Checkout Integration Status:</span>
                  <span className="font-mono text-[9px] px-1.5 py-0.2 rounded font-bold bg-blue-100 text-blue-800">READY</span>
                </p>
                <p className="flex justify-between items-center">
                  <span>Twilio In-App WhatsApp Dispatcher:</span>
                  <span className="font-mono text-[9px] px-1.5 py-0.2 rounded font-bold bg-emerald-100 text-emerald-800">CONNECTED</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clinic Branded Domain Simulation Sandbox Modal */}
      {activeBrandedClinic && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="branded-portal-sandbox">
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-2xl w-full border border-slate-200 flex flex-col relative animate-scale-in max-h-[85vh]">
            
            {/* Browser Address Bar Mockup */}
            <div className="bg-slate-100 border-b border-slate-200 px-4 py-3 flex items-center gap-3 shrink-0">
              <div className="flex gap-1.5 shrink-0">
                <button onClick={() => setActiveBrandedClinic(null)} className="w-3 h-3 rounded-full bg-rose-400 hover:bg-rose-500 cursor-pointer border-0" title="Close" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <div className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1 flex items-center gap-1.5 text-xs text-slate-600 shadow-3xs max-w-lg mx-auto">
                <Lock className="text-emerald-600 shrink-0" size={12} />
                <span className="text-emerald-700 font-semibold font-mono text-[10px] select-all truncate">
                  https://{activeBrandedClinic.customDomain}/patient-portal
                </span>
                <span className="ml-auto text-[9px] bg-emerald-50 text-emerald-800 px-1.5 py-0.2 rounded font-bold uppercase tracking-wider font-mono">
                  SSL Secure
                </span>
              </div>
              <button
                onClick={() => setActiveBrandedClinic(null)}
                className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800 font-semibold text-xs shrink-0 cursor-pointer"
              >
                Exit Sandbox
              </button>
            </div>

            {/* Branded Webpage Workspace inside Viewport */}
            <div className={`p-6 overflow-y-auto flex-1 text-slate-800 ${
              activeBrandedClinic.id === 'cl-1'
                ? 'bg-gradient-to-br from-blue-50/40 via-white to-blue-50/40 font-serif' // White Town (French theme)
                : activeBrandedClinic.id === 'cl-3'
                ? 'bg-gradient-to-br from-emerald-50/30 via-white to-emerald-50/20 font-sans' // Auroville (Eco)
                : 'bg-gradient-to-br from-indigo-50/30 via-white to-rose-50/10' // Heritage
            }`} id="branded-sandbox-viewport">
              
              {/* Dynamic Branded Header */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2.5 rounded-2xl text-white font-bold text-xs tracking-wider ${
                    activeBrandedClinic.id === 'cl-1'
                      ? 'bg-slate-800'
                      : activeBrandedClinic.id === 'cl-3'
                      ? 'bg-emerald-600'
                      : 'bg-indigo-700'
                  }`}>
                    {activeBrandedClinic.id === 'cl-1' ? 'PCWT' : activeBrandedClinic.id === 'cl-3' ? 'PCAV' : 'PCHM'}
                  </div>
                  <div>
                    <h2 className="text-sm font-black tracking-tight text-slate-800">
                      {activeBrandedClinic.name}
                    </h2>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-widest">
                      Branded Client Channel
                    </p>
                  </div>
                </div>
                <div className="text-[11px] font-semibold text-slate-500 font-mono text-right shrink-0">
                  Phone: {activeBrandedClinic.phone}
                </div>
              </div>

              {/* Jumbotron Banner */}
              <div className={`p-5 rounded-3xl text-left border mb-5 shadow-3xs ${
                activeBrandedClinic.id === 'cl-1'
                  ? 'bg-slate-900 border-slate-800 text-white'
                  : activeBrandedClinic.id === 'cl-3'
                  ? 'bg-emerald-950 border-emerald-900 text-emerald-100'
                  : 'bg-indigo-950 border-indigo-900 text-indigo-100'
              }`}>
                <h3 className="text-base font-bold mb-1 tracking-tight">
                  {activeBrandedClinic.id === 'cl-1'
                    ? 'Elegance & Professional French Care'
                    : activeBrandedClinic.id === 'cl-3'
                    ? 'Holistic Wellness & Eco Healing In Pondicherry'
                    : 'A Century of Clinical Heritage'}
                </h3>
                <p className="text-[11px] opacity-80 leading-relaxed max-w-lg">
                  {activeBrandedClinic.id === 'cl-1'
                    ? 'Welcome to the White Town executive client portal. Directly book consults with specialist Dr. Marie Claire and Dr. Anand Swamy under secure TLS protocols.'
                    : activeBrandedClinic.id === 'cl-3'
                    ? 'Auroville outpost patient booking hub. Complete diagnostic profiles, request organic pharmaceuticals, and connect with holistic doctors.'
                    : 'Direct reservation engine for Heritage Town residents. Instant invoice capture, verified secure prescriptions, and doorstep parcel drop.'}
                </p>
              </div>

              {/* Simulation Sandbox Features */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-3xs text-left">
                  <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                    <Activity size={14} className="text-blue-600" /> Virtual OPD Registration
                  </h4>
                  <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
                    Test the clinical routing. Select a slot to experience OPD appointment check-in simulation:
                  </p>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center p-2 bg-slate-50 border border-slate-100 rounded-lg">
                      <span className="font-semibold text-slate-700">Dr. Anandakrishnan Swamy</span>
                      <span className="bg-blue-100 text-blue-800 text-[9px] px-1.5 py-0.2 rounded font-bold font-mono">₹500</span>
                    </div>
                    <button
                      onClick={() => alert(`Simulated booking successful for doctor via ${activeBrandedClinic.customDomain}!`)}
                      className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg transition-all cursor-pointer"
                    >
                      Instant Booking (₹500 consultation)
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-3xs text-left flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                      <ShieldCheck size={14} className="text-emerald-600" /> Custom Domain DNS Verified
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      This simulated browser window operates directly at the custom mapping. Routing protocols bypass main portals to render localized custom brand guidelines.
                    </p>
                  </div>
                  <div className="mt-4 border-t border-slate-100 pt-3 flex justify-between items-center">
                    <span className="text-[9px] text-slate-400 font-mono font-bold uppercase">SSL: Active TLS 1.3</span>
                    <button
                      onClick={() => {
                        alert(`Verified DNS & Certificate for ${activeBrandedClinic.customDomain}. CNAME checks green.`);
                      }}
                      className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-lg cursor-pointer"
                    >
                      Run Health Check
                    </button>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <p className="text-center text-[9px] text-slate-400 mt-6 font-mono">
                Powered by PondiCare Multitenant SaaS. Secured via AES Custom DNS Gateways.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
