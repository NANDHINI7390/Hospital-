import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Search, Calendar, User, ShoppingBag, FileText, Pill } from 'lucide-react';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  category: 'Appointment' | 'Patient' | 'Doctor' | 'Medicine' | 'Invoice';
  meta?: string;
}

export const GlobalSearch: React.FC = () => {
  const { appointments, users, medicines, invoices } = useApp();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const getResults = (): SearchResult[] => {
    if (!query.trim()) return [];

    const q = query.toLowerCase();
    const results: SearchResult[] = [];

    // 1. Search Appointments
    appointments.forEach((apt) => {
      if (
        apt.patientName.toLowerCase().includes(q) ||
        apt.doctorName.toLowerCase().includes(q) ||
        apt.doctorSpecialty.toLowerCase().includes(q) ||
        apt.tokenNumber.toLowerCase().includes(q)
      ) {
        results.push({
          id: apt.id,
          title: `Appointment: ${apt.patientName}`,
          subtitle: `With ${apt.doctorName} (${apt.doctorSpecialty})`,
          category: 'Appointment',
          meta: `Date: ${apt.date} | Token: ${apt.tokenNumber}`
        });
      }
    });

    // 2. Search Users (Patients/Doctors)
    users.forEach((user) => {
      if (user.name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q) || (user.phone && user.phone.includes(q))) {
        const isDoc = user.role === 'Doctor';
        results.push({
          id: user.id,
          title: user.name,
          subtitle: isDoc ? `${user.specialty} (${user.email})` : `Patient | ${user.phone || ''}`,
          category: isDoc ? 'Doctor' : 'Patient',
          meta: user.role
        });
      }
    });

    // 3. Search Medicines
    medicines.forEach((med) => {
      if (
        med.name.toLowerCase().includes(q) ||
        med.category.toLowerCase().includes(q) ||
        med.batchNumber.toLowerCase().includes(q)
      ) {
        results.push({
          id: med.id,
          title: med.name,
          subtitle: `${med.category} | Batch: ${med.batchNumber}`,
          category: 'Medicine',
          meta: `Stock: ${med.stock} units | ₹${med.price}`
        });
      }
    });

    // 4. Search Invoices
    invoices.forEach((inv) => {
      if (inv.id.toLowerCase().includes(q) || inv.patientName.toLowerCase().includes(q) || inv.category.toLowerCase().includes(q)) {
        results.push({
          id: inv.id,
          title: `Invoice ${inv.id}`,
          subtitle: `${inv.patientName} | ${inv.category}`,
          category: 'Invoice',
          meta: `Amount: ₹${inv.totalAmount} | Status: ${inv.paymentStatus}`
        });
      }
    });

    return results.slice(0, 6);
  };

  const results = getResults();

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
        <input
          id="global-search-input"
          type="text"
          placeholder="Global Search (Patients, Doctors, Medicines, Invoices...)"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="w-full bg-slate-100 hover:bg-slate-200/70 focus:bg-white text-slate-700 text-xs rounded-xl pl-10 pr-4 py-2 border border-transparent focus:border-blue-500/30 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            className="absolute right-3 top-2 text-xs text-slate-400 hover:text-slate-600"
          >
            Clear
          </button>
        )}
      </div>

      {isOpen && query.trim() && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-100 shadow-xl p-2 z-20 max-h-[380px] overflow-y-auto">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5 border-b border-slate-50">
              Search Results ({results.length})
            </div>

            {results.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                No matching results found for "{query}"
              </div>
            ) : (
              results.map((r) => {
                const icon = {
                  Appointment: <Calendar className="text-blue-500" size={14} />,
                  Patient: <User className="text-emerald-500" size={14} />,
                  Doctor: <User className="text-blue-600" size={14} />,
                  Medicine: <Pill className="text-amber-500" size={14} />,
                  Invoice: <FileText className="text-rose-500" size={14} />
                }[r.category];

                return (
                  <div
                    key={r.id}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => {
                      setIsOpen(false);
                      setQuery('');
                      // Highlight/Action can be hooked up depending on current view context
                    }}
                  >
                    <span className="p-1.5 bg-slate-100 rounded-lg shrink-0 mt-0.5">
                      {icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-semibold text-slate-800 truncate">{r.title}</h4>
                        <span className="text-[9px] font-medium bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md shrink-0">
                          {r.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{r.subtitle}</p>
                      {r.meta && (
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5">{r.meta}</p>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
};
