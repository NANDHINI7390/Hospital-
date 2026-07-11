import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Medicine, MedicineOrder } from '../types';
import { Plus, Check, Clock, Package, Truck, ClipboardList, Database, AlertTriangle, FileText, CheckCircle, RefreshCw } from 'lucide-react';

export const PharmacyDashboard: React.FC = () => {
  const {
    medicines,
    medicineOrders,
    updateMedicineOrderStatus,
    addMedicine,
    updateMedicine,
    addAudit,
    addNotification
  } = useApp();

  const [activeTab, setActiveTab] = useState<'orders' | 'inventory' | 'add-stock'>('orders');

  // Order Management helper states
  const [activeOrderForBilling, setActiveOrderForBilling] = useState<string | null>(null);
  const [billedMedicines, setBilledMedicines] = useState<{ name: string; quantity: number; price: number }[]>([]);
  const [selectedMedId, setSelectedMedId] = useState('');
  const [selectedMedQty, setSelectedMedQty] = useState(1);

  // New stock form states
  const [newMedName, setNewMedName] = useState('');
  const [newMedCat, setNewMedCat] = useState('');
  const [newMedStock, setNewMedStock] = useState(100);
  const [newMedBatch, setNewMedBatch] = useState('');
  const [newMedPrice, setNewMedPrice] = useState(50);
  const [newMedExpiry, setNewMedExpiry] = useState('2028-12-31');
  const [newMedSupplier, setNewMedSupplier] = useState('Cipla Ltd');

  const lowStockMeds = medicines.filter((m) => m.stock <= m.minStock);

  const handleAddBilledMedicine = () => {
    const med = medicines.find((m) => m.id === selectedMedId);
    if (!med) return;

    // Check stock limit
    if (selectedMedQty > med.stock) {
      alert(`Insufficient stock! Only ${med.stock} units of ${med.name} are available.`);
      return;
    }

    setBilledMedicines([...billedMedicines, { name: med.name, quantity: selectedMedQty, price: med.price }]);
    setSelectedMedId('');
    setSelectedMedQty(1);
  };

  const handleRemoveBilledMedicine = (idx: number) => {
    setBilledMedicines(billedMedicines.filter((_, i) => i !== idx));
  };

  const handleGenerateBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrderForBilling || billedMedicines.length === 0) return;

    const subtotal = billedMedicines.reduce((sum, item) => sum + item.quantity * item.price, 0);
    const gstAmount = subtotal * 0.12; // 12% GST
    const totalAmount = subtotal + gstAmount;

    // Assign to Ravi Loganathan by default for demo
    updateMedicineOrderStatus(activeOrderForBilling, 'Accepted', {
      medicines: billedMedicines,
      billingAmount: subtotal,
      gstAmount: gstAmount,
      totalAmount: totalAmount,
      deliveryExecutiveId: 'usr-del-1',
      deliveryExecutiveName: 'Ravi Loganathan',
      otpCode: '5812', // OTP preset for verification
      otpVerified: false
    });

    alert('Medicine bill generated! Order status updated to "Accepted" and assigned to Delivery Executive Ravi Loganathan.');
    setActiveOrderForBilling(null);
    setBilledMedicines([]);
  };

  const handleAddNewMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName || !newMedBatch) return;

    addMedicine({
      id: `med-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newMedName,
      category: newMedCat || 'General Formulation',
      stock: newMedStock,
      minStock: 20,
      batchNumber: newMedBatch,
      expiryDate: newMedExpiry,
      supplierName: newMedSupplier,
      price: newMedPrice,
      gst: 12,
      location: 'Shelf B-' + Math.floor(1 + Math.random() * 8)
    });

    alert('New medication added to central clinical pharmacy dispensary inventory!');
    setNewMedName('');
    setNewMedBatch('');
    setActiveTab('inventory');
  };

  return (
    <div className="space-y-6" id="pharmacy-dashboard">
      {/* Analytics Dashboard Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Active Medicine Orders', value: medicineOrders.filter((o) => o.status !== 'Delivered' && o.status !== 'Rejected').length, desc: 'Awaiting fulfillment', icon: <Package className="text-blue-500" size={18} /> },
          { label: 'Dispensary Stock Alerts', value: lowStockMeds.length, desc: 'Low stock items', icon: <AlertTriangle className="text-rose-500" size={18} /> },
          { label: 'Riders Out', value: medicineOrders.filter((o) => o.status === 'Out for Delivery').length, desc: 'In-transit deliveries', icon: <Truck className="text-emerald-500" size={18} /> }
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

      {/* Tab Menu */}
      <div className="flex border-b border-slate-100 bg-white p-2 rounded-2xl shadow-3xs gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
            activeTab === 'orders' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
          id="pharmacy-tab-orders"
        >
          Customer Orders
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
            activeTab === 'inventory' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
          id="pharmacy-tab-inventory"
        >
          Dispensary Stocks
        </button>
        <button
          onClick={() => setActiveTab('add-stock')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
            activeTab === 'add-stock' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Add New Formula
        </button>
      </div>

      {/* Main Grid content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {activeTab === 'orders' && (
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-800">Prescription Order Pipeline</h3>
              {medicineOrders.length === 0 ? (
                <p className="text-xs text-slate-500 italic text-center py-6">No pharmacy orders available.</p>
              ) : (
                medicineOrders.map((ord) => (
                  <div key={ord.id} className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-200/40 pb-2">
                      <div>
                        <span className="text-[10px] font-mono bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">
                          ORDER #{ord.id}
                        </span>
                        <h4 className="text-xs font-bold text-slate-800 mt-1">{ord.patientName}</h4>
                        <p className="text-[10px] text-slate-500 leading-normal">{ord.patientAddress}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full h-fit self-start sm:self-auto ${
                        {
                          'Prescription Received': 'bg-blue-100 text-blue-800',
                          Accepted: 'bg-emerald-100 text-emerald-800',
                          Preparing: 'bg-indigo-100 text-indigo-800',
                          Packed: 'bg-violet-100 text-violet-800',
                          'Out for Delivery': 'bg-amber-100 text-amber-800 animate-pulse',
                          Delivered: 'bg-green-100 text-green-800',
                          Rejected: 'bg-rose-100 text-rose-800'
                        }[ord.status]
                      }`}>
                        {ord.status}
                      </span>
                    </div>

                    {ord.prescriptionFileUrl && (
                      <div className="p-2 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-[11px] text-slate-700 font-medium">
                          <FileText className="text-blue-600 shrink-0" size={14} /> View Uploaded Prescription (PDF Scan)
                        </span>
                        <a
                          href={ord.prescriptionFileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] underline text-blue-600 font-semibold"
                        >
                          Review File
                        </a>
                      </div>
                    )}

                    {ord.medicines.length > 0 && (
                      <div className="text-[11px] text-slate-700 space-y-1">
                        <span className="font-bold text-[10px] text-slate-400 block uppercase">Formula List</span>
                        {ord.medicines.map((m, idx) => (
                          <div key={idx} className="flex justify-between font-medium">
                            <span>{m.name} (x{m.quantity})</span>
                            <span className="font-mono">₹{m.quantity * m.price}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Operational Actions */}
                    <div className="flex flex-wrap gap-2 pt-2 justify-end border-t border-slate-200/30">
                      {ord.status === 'Prescription Received' && (
                        <>
                          <button
                            onClick={() => {
                              setActiveOrderForBilling(ord.id);
                              setBilledMedicines([]);
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-xl shadow-2xs"
                          >
                            Verify & Generate Medicine Bill
                          </button>
                          <button
                            onClick={() => updateMedicineOrderStatus(ord.id, 'Rejected')}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-[11px] font-semibold px-3 py-1.5 rounded-xl"
                          >
                            Reject Prescription
                          </button>
                        </>
                      )}

                      {ord.status === 'Accepted' && (
                        <button
                          onClick={() => updateMedicineOrderStatus(ord.id, 'Preparing')}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-xl shadow-2xs"
                        >
                          Start Preparing Formula
                        </button>
                      )}

                      {ord.status === 'Preparing' && (
                        <button
                          onClick={() => updateMedicineOrderStatus(ord.id, 'Packed')}
                          className="bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-xl shadow-2xs"
                        >
                          Mark as Packed & Ready
                        </button>
                      )}

                      {ord.status === 'Packed' && (
                        <button
                          onClick={() => updateMedicineOrderStatus(ord.id, 'Out for Delivery')}
                          className="bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-xl shadow-2xs animate-pulse"
                        >
                          Dispatch - Handover to Rider
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-800">Pharmacy Stock Grid (GST Integrated)</h3>
                <span className="text-[10px] text-slate-500 font-mono">12% GST standard applied</span>
              </div>
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {medicines.map((med) => {
                  const isLow = med.stock <= med.minStock;
                  return (
                    <div key={med.id} className="p-3.5 bg-slate-50 hover:bg-slate-100/50 border border-slate-200/60 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 transition-colors">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-slate-800">{med.name}</h4>
                          <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-mono font-medium">Batch: {med.batchNumber}</span>
                        </div>
                        <p className="text-[10px] text-slate-500">{med.category} | Exp: {med.expiryDate}</p>
                        <span className="text-[10px] text-slate-400 block mt-1">Supplier: {med.supplierName} | Rack: {med.location}</span>
                      </div>
                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-xs font-bold font-mono text-blue-600">₹{med.price} <span className="text-[9px] text-slate-400 font-normal">(+12% GST)</span></span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            isLow ? 'bg-rose-100 text-rose-800 animate-pulse' : 'bg-slate-200 text-slate-700'
                          }`}>
                            Stock: {med.stock} units
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'add-stock' && (
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-sm font-bold text-slate-800 mb-4">Register New Medication Batch</h3>
              <form onSubmit={handleAddNewMedicine} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Medicine Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Amoxicillin 500mg"
                      value={newMedName}
                      onChange={(e) => setNewMedName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Batch Number</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., BT-AMX122"
                      value={newMedBatch}
                      onChange={(e) => setNewMedBatch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Initial Stock Qty</label>
                    <input
                      type="number"
                      required
                      value={newMedStock}
                      onChange={(e) => setNewMedStock(parseInt(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Price (₹ INR Per strip)</label>
                    <input
                      type="number"
                      required
                      value={newMedPrice}
                      onChange={(e) => setNewMedPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Category</label>
                    <input
                      type="text"
                      placeholder="e.g., Antibiotic"
                      value={newMedCat}
                      onChange={(e) => setNewMedCat(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Batch Expiry Date</label>
                    <input
                      type="date"
                      required
                      value={newMedExpiry}
                      onChange={(e) => setNewMedExpiry(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Manufacturer / Supplier</label>
                    <input
                      type="text"
                      value={newMedSupplier}
                      onChange={(e) => setNewMedSupplier(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs"
                >
                  Confirm and Add to Inventory
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Sidebar: Low Stock Alerts & GST Billing Drawer */}
        <div className="space-y-6">
          {activeOrderForBilling ? (
            <div className="bg-white border border-slate-200 shadow-xl rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider">Order Verification & Billing</h4>
                <button
                  onClick={() => setActiveOrderForBilling(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                >
                  Cancel
                </button>
              </div>

              <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 mb-4 text-[11px] text-slate-700">
                Patient requested medications. Select available dispensary matches below to generate itemized GST invoice.
              </div>

              <form onSubmit={handleGenerateBillSubmit} className="space-y-4">
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="text-[9px] font-bold text-slate-500 block">Select Formula</label>
                      <select
                        value={selectedMedId}
                        onChange={(e) => setSelectedMedId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1 text-[11px] outline-none"
                      >
                        <option value="">Choose drug...</option>
                        {medicines.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} (₹{m.price})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">Qty</label>
                      <input
                        type="number"
                        min="1"
                        value={selectedMedQty}
                        onChange={(e) => setSelectedMedQty(parseInt(e.target.value) || 1)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1 text-[11px] text-center outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddBilledMedicine}
                    className="w-full py-1.5 bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 rounded-lg text-[11px] font-bold transition-colors"
                  >
                    + Add Medication to Order
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Billed Medicines</span>
                  {billedMedicines.length === 0 ? (
                    <p className="text-[11px] text-slate-400 italic text-center py-2">No items added to invoice.</p>
                  ) : (
                    <div className="space-y-2.5 max-h-[200px] overflow-y-auto">
                      {billedMedicines.map((item, i) => (
                        <div key={i} className="flex justify-between items-center text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100">
                          <div>
                            <p className="font-semibold">{item.name}</p>
                            <span className="text-[10px] text-slate-500">Qty: {item.quantity} x ₹{item.price}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold">₹{item.quantity * item.price}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveBilledMedicine(i)}
                              className="text-red-500 hover:text-red-700 font-bold"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {billedMedicines.length > 0 && (
                  <div className="border-t border-slate-200/50 pt-3 text-xs space-y-1.5">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal:</span>
                      <span className="font-mono">₹{billedMedicines.reduce((sum, item) => sum + item.quantity * item.price, 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>GST (12%):</span>
                      <span className="font-mono">₹{(billedMedicines.reduce((sum, item) => sum + item.quantity * item.price, 0) * 0.12).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-800 border-t border-slate-100 pt-1.5">
                      <span>GST-Inclusive Total:</span>
                      <span className="font-mono text-blue-600">₹{(billedMedicines.reduce((sum, item) => sum + item.quantity * item.price, 0) * 1.12).toFixed(2)}</span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={billedMedicines.length === 0}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <CheckCircle size={13} /> Complete Billing & Dispatch Order
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl shadow-3xs p-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Stock Warning Center</h3>
              {lowStockMeds.length === 0 ? (
                <p className="text-[11px] text-slate-500 italic">Dispensary inventory is perfectly balanced.</p>
              ) : (
                <div className="space-y-2.5">
                  {lowStockMeds.map((med) => (
                    <div key={med.id} className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">{med.name}</h4>
                        <p className="text-[10px] text-rose-700 font-semibold">Only {med.stock} items remaining</p>
                      </div>
                      <button
                        onClick={() => {
                          const amt = prompt(`Refill stock count for ${med.name}:`, '100');
                          if (amt) {
                            const newStock = med.stock + parseInt(amt);
                            updateMedicine({ ...med, stock: newStock });
                            alert(`Refilled ${med.name} by ${amt} units! New Stock: ${newStock}.`);
                          }
                        }}
                        className="text-[10px] bg-rose-600 text-white font-semibold px-2.5 py-1 rounded shadow-2xs hover:bg-rose-700 cursor-pointer"
                      >
                        Refill
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
