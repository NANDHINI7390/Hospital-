import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Clinic,
  Appointment,
  Medicine,
  Prescription,
  MedicineOrder,
  LabTest,
  Invoice,
  ChatMessage,
  ClinicNotification,
  AuditLog,
  UserRole
} from '../types';
import { getDBItem, setDBItem, initializeDB } from '../data';

interface AppContextProps {
  currentUser: User;
  users: User[];
  clinics: Clinic[];
  appointments: Appointment[];
  medicines: Medicine[];
  prescriptions: Prescription[];
  medicineOrders: MedicineOrder[];
  labTests: LabTest[];
  invoices: Invoice[];
  notifications: ClinicNotification[];
  chatMessages: ChatMessage[];
  auditLogs: AuditLog[];
  switchUserRole: (role: UserRole) => void;
  // State Mutators
  addAppointment: (apt: Appointment) => void;
  updateAppointmentStatus: (id: string, status: Appointment['status'], notes?: string) => void;
  addPrescription: (prc: Prescription) => void;
  addMedicine: (med: Medicine) => void;
  updateMedicine: (med: Medicine) => void;
  addMedicineOrder: (order: MedicineOrder) => void;
  updateMedicineOrderStatus: (id: string, status: MedicineOrder['status'], billingDetails?: Partial<MedicineOrder>) => void;
  addLabTest: (test: LabTest) => void;
  updateLabTestStatus: (id: string, status: LabTest['status'], notes?: string, reportUrl?: string) => void;
  addInvoice: (inv: Invoice) => void;
  addNotification: (not: Omit<ClinicNotification, 'id' | 'timestamp' | 'read'>) => void;
  sendChatMessage: (channelId: string, text: string, attachment?: { url: string; name: string }) => void;
  addAudit: (action: string) => void;
  triggerSystemReminder: (appointmentId: string, hours: '24h' | '2h' | '30m') => void;
  addUser: (u: User) => void;
  updateClinicDomain: (id: string, domain: string) => void;
  payInvoice: (id: string, method: 'UPI' | 'Card' | 'Cash' | 'Wallet') => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'usr-patient-1',
    name: 'Arun Kumar',
    email: 'nandygavas@gmail.com',
    role: 'Patient',
    phone: '+91 94422 66778',
    address: '42 Rue de la Marine, White Town, Pondicherry - 605001',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150'
  });

  const [users, setUsers] = useState<User[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [medicineOrders, setMedicineOrders] = useState<MedicineOrder[]>([]);
  const [labTests, setLabTests] = useState<LabTest[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [notifications, setNotifications] = useState<ClinicNotification[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    initializeDB();
    setUsers(getDBItem<User[]>('users'));
    setClinics(getDBItem<Clinic[]>('clinics'));
    setAppointments(getDBItem<Appointment[]>('appointments'));
    setMedicines(getDBItem<Medicine[]>('medicines'));
    setPrescriptions(getDBItem<Prescription[]>('prescriptions'));
    setMedicineOrders(getDBItem<MedicineOrder[]>('medicineOrders'));
    setLabTests(getDBItem<LabTest[]>('labTests'));
    setInvoices(getDBItem<Invoice[]>('invoices'));
    setNotifications(getDBItem<ClinicNotification[]>('notifications'));
    setChatMessages(getDBItem<ChatMessage[]>('chatMessages'));
    setAuditLogs(getDBItem<AuditLog[]>('auditLogs'));
  }, []);

  // Switch role helper for Demo
  const switchUserRole = (role: UserRole) => {
    const allUsers = getDBItem<User[]>('users');
    const matched = allUsers.find((u) => u.role === role);
    if (matched) {
      setCurrentUser(matched);
      addAudit(`Switched active view to role: ${role}`);
    }
  };

  // State mutators and sync with LocalStorage
  const addAppointment = (apt: Appointment) => {
    const updated = [apt, ...appointments];
    setAppointments(updated);
    setDBItem('appointments', updated);

    // Auto generate notification
    addNotification({
      userId: apt.patientId,
      title: 'Appointment Booked',
      content: `Your appointment with ${apt.doctorName} for ${apt.date} at ${apt.slot} is booked. Token: ${apt.tokenNumber}.`,
      type: 'appointment',
      deliveryChannels: { inApp: true, sms: true, whatsapp: true, email: true, push: true }
    });

    addNotification({
      userId: apt.doctorId,
      title: 'New Appointment',
      content: `${apt.patientName} booked a slot on ${apt.date} at ${apt.slot}.`,
      type: 'appointment'
    });

    addAudit(`Booked new appointment with ${apt.doctorName} (ID: ${apt.id})`);
  };

  const updateAppointmentStatus = (id: string, status: Appointment['status'], notes?: string) => {
    const updated = appointments.map((apt) => {
      if (apt.id === id) {
        const updatedApt = { ...apt, status, notes: notes || apt.notes };
        // If changing to Completed, create consultation invoice if not exists
        if (status === 'Completed' && !apt.invoiceId) {
          const invId = `INV-CON-${Math.floor(1000 + Math.random() * 9000)}`;
          updatedApt.invoiceId = invId;
          updatedApt.paymentStatus = 'Paid'; // Assumed paid at counter

          setTimeout(() => {
            addInvoice({
              id: invId,
              patientId: apt.patientId,
              patientName: apt.patientName,
              date: new Date().toISOString().split('T')[0],
              category: 'Consultation',
              referenceId: apt.id,
              subtotal: Math.round(apt.consultationFee / 1.12 * 100) / 100,
              gstAmount: Math.round((apt.consultationFee - apt.consultationFee / 1.12) * 100) / 100,
              totalAmount: apt.consultationFee,
              paymentStatus: 'Paid',
              paymentMethod: apt.paymentMethod || 'UPI'
            });
          }, 100);
        }
        return updatedApt;
      }
      return apt;
    });

    setAppointments(updated);
    setDBItem('appointments', updated);

    const apt = appointments.find(a => a.id === id);
    if (apt) {
      addNotification({
        userId: apt.patientId,
        title: `Appointment ${status}`,
        content: `Your consultation status with ${apt.doctorName} has been updated to ${status}.`,
        type: 'appointment'
      });
      addAudit(`Updated appointment ${id} status to ${status}`);
    }
  };

  const addPrescription = (prc: Prescription) => {
    const updated = [prc, ...prescriptions];
    setPrescriptions(updated);
    setDBItem('prescriptions', updated);

    addNotification({
      userId: prc.patientId,
      title: 'Prescription Uploaded',
      content: `Dr. ${prc.doctorName} has uploaded your digital prescription.`,
      type: 'pharmacy'
    });

    addAudit(`Prescribed medicines to patient ${prc.patientName} (Prescription ID: ${prc.id})`);
  };

  const addMedicine = (med: Medicine) => {
    const updated = [med, ...medicines];
    setMedicines(updated);
    setDBItem('medicines', updated);
    addAudit(`Added new medicine to inventory: ${med.name}`);
  };

  const updateMedicine = (med: Medicine) => {
    const updated = medicines.map((m) => (m.id === med.id ? med : m));
    setMedicines(updated);
    setDBItem('medicines', updated);
    addAudit(`Updated inventory stock/details for: ${med.name}`);
  };

  const addMedicineOrder = (order: MedicineOrder) => {
    const updated = [order, ...medicineOrders];
    setMedicineOrders(updated);
    setDBItem('medicineOrders', updated);

    // Notify pharmacy
    addNotification({
      userId: 'usr-pharma-1',
      title: 'New Medicine Order',
      content: `Patient ${order.patientName} has submitted a new medicine order (ID: ${order.id}).`,
      type: 'pharmacy'
    });

    addAudit(`Submitted medicine order (Order ID: ${order.id})`);
  };

  const updateMedicineOrderStatus = (
    id: string,
    status: MedicineOrder['status'],
    billingDetails?: Partial<MedicineOrder>
  ) => {
    const updated = medicineOrders.map((ord) => {
      if (ord.id === id) {
        const updatedOrd = { ...ord, ...billingDetails, status };
        
        // If order gets delivered, register invoice & verify OTP if needed
        if (status === 'Delivered') {
          updatedOrd.otpVerified = true;
          updatedOrd.paymentStatus = 'Paid';
          
          setTimeout(() => {
            const invId = `INV-PHA-${Math.floor(1000 + Math.random() * 9000)}`;
            addInvoice({
              id: invId,
              patientId: ord.patientId,
              patientName: ord.patientName,
              date: new Date().toISOString().split('T')[0],
              category: 'Pharmacy',
              referenceId: ord.id,
              subtotal: Math.round(updatedOrd.billingAmount * 100) / 100,
              gstAmount: Math.round(updatedOrd.gstAmount * 100) / 100,
              totalAmount: updatedOrd.totalAmount,
              paymentStatus: 'Paid',
              paymentMethod: 'UPI'
            });
          }, 100);

          // Deduct stock levels for medicine inventory
          if (updatedOrd.medicines && updatedOrd.medicines.length > 0) {
            setTimeout(() => {
              const meds = getDBItem<Medicine[]>('medicines');
              const modifiedMeds = meds.map(m => {
                const purchased = updatedOrd.medicines.find(p => m.name.toLowerCase().includes(p.name.toLowerCase()));
                if (purchased) {
                  const newStock = Math.max(0, m.stock - purchased.quantity);
                  // Generate system alert if stock falls below minStock
                  if (newStock <= m.minStock) {
                    addNotification({
                      userId: 'all',
                      title: 'Low Stock Alert',
                      content: `Medicine ${m.name} has fallen below minimum required inventory (${newStock} items remaining).`,
                      type: 'system'
                    });
                  }
                  return { ...m, stock: newStock };
                }
                return m;
              });
              setMedicines(modifiedMeds);
              setDBItem('medicines', modifiedMeds);
            }, 200);
          }
        }
        return updatedOrd;
      }
      return ord;
    });

    setMedicineOrders(updated);
    setDBItem('medicineOrders', updated);

    const ord = medicineOrders.find(o => o.id === id);
    if (ord) {
      addNotification({
        userId: ord.patientId,
        title: `Medicine Order Status: ${status}`,
        content: `Your medicine order (ID: ${ord.id}) is now: ${status}.`,
        type: 'pharmacy',
        deliveryChannels: { inApp: true, sms: true, whatsapp: status === 'Out for Delivery', email: status === 'Delivered', push: true }
      });
      addAudit(`Updated medicine order ${id} status to ${status}`);
    }
  };

  const addLabTest = (test: LabTest) => {
    const updated = [test, ...labTests];
    setLabTests(updated);
    setDBItem('labTests', updated);

    // Notify lab
    addNotification({
      userId: 'usr-tech-1',
      title: 'New Lab Test Booked',
      content: `${test.patientName} booked a ${test.testName} test.`,
      type: 'lab'
    });

    // Create Invoice if Paid
    if (test.paymentStatus === 'Paid') {
      const invId = `INV-LAB-${Math.floor(1000 + Math.random() * 9000)}`;
      addInvoice({
        id: invId,
        patientId: test.patientId,
        patientName: test.patientName,
        date: new Date().toISOString().split('T')[0],
        category: 'Laboratory',
        referenceId: test.id,
        subtotal: Math.round(test.price / 1.12 * 100) / 100,
        gstAmount: Math.round((test.price - test.price / 1.12) * 100) / 100,
        totalAmount: test.price,
        paymentStatus: 'Paid',
        paymentMethod: 'UPI'
      });
    }

    addAudit(`Booked laboratory test: ${test.testName} for ${test.patientName}`);
  };

  const updateLabTestStatus = (
    id: string,
    status: LabTest['status'],
    notes?: string,
    reportUrl?: string
  ) => {
    const updated = labTests.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          status,
          technicianNotes: notes || t.technicianNotes,
          reportUrl: reportUrl || t.reportUrl,
          completedAt: status === 'Completed' ? new Date().toISOString() : t.completedAt
        };
      }
      return t;
    });

    setLabTests(updated);
    setDBItem('labTests', updated);

    const test = labTests.find(t => t.id === id);
    if (test) {
      addNotification({
        userId: test.patientId,
        title: `Lab Report Ready: ${test.testName}`,
        content: `Your medical laboratory test report is ready for download. Result uploaded by technician.`,
        type: 'lab',
        deliveryChannels: { inApp: true, sms: true, whatsapp: true, email: true, push: false }
      });
      addAudit(`Completed and uploaded results for lab test: ${test.testName} (ID: ${id})`);
    }
  };

  const addInvoice = (inv: Invoice) => {
    const updated = [inv, ...invoices];
    setInvoices(updated);
    setDBItem('invoices', updated);

    addNotification({
      userId: inv.patientId,
      title: 'Invoice Generated',
      content: `A new invoice (${inv.id}) of ₹${inv.totalAmount} has been generated. Payment: ${inv.paymentStatus}.`,
      type: 'billing'
    });
  };

  const addNotification = (not: Omit<ClinicNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNot: ClinicNotification = {
      ...not,
      id: `not-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      read: false
    };
    const updated = [newNot, ...notifications];
    setNotifications(updated);
    setDBItem('notifications', updated);
  };

  const sendChatMessage = (channelId: string, text: string, attachment?: { url: string; name: string }) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      channelId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      text,
      timestamp: new Date().toISOString(),
      attachmentUrl: attachment?.url,
      attachmentName: attachment?.name,
      read: false
    };

    const updated = [...chatMessages, newMsg];
    setChatMessages(updated);
    setDBItem('chatMessages', updated);

    // Auto-reply simulation to make the chat feel alive!
    if (channelId.includes('usr-patient-1')) {
      setTimeout(() => {
        const isToDoctor = channelId.includes('usr-doc-1');
        const isToPharma = channelId.includes('usr-pharma-1');
        const isToReception = channelId.includes('usr-reception-1');

        let replyText = 'Thank you for reaching out. A staff member will respond to you shortly.';
        let senderName = 'Front Desk Support';
        let senderRole: UserRole = 'Receptionist';
        let senderId = 'usr-reception-1';

        if (isToDoctor) {
          replyText = `Thank you Arun. I have received your message. Let me review your medical history, and we can discuss this in our upcoming consult. If it is an emergency, please visit the White Town clinic immediately.`;
          senderName = 'Dr. Anandakrishnan Swamy';
          senderRole = 'Doctor';
          senderId = 'usr-doc-1';
        } else if (isToPharma) {
          replyText = `Hello Arun, I'm checking the stock right now. It is available. I will prepare your order list once you finalize it.`;
          senderName = 'Karthik Raja';
          senderRole = 'Pharmacist';
          senderId = 'usr-pharma-1';
        } else if (isToReception) {
          replyText = `Welcome to PondiCare reception. Yes, we are accepting walk-ins today, but booking an appointment here will give you priority token allocation!`;
          senderName = 'Latha Magesh';
          senderRole = 'Receptionist';
          senderId = 'usr-reception-1';
        }

        const autoReply: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          channelId,
          senderId,
          senderName,
          senderRole,
          text: replyText,
          timestamp: new Date().toISOString(),
          read: false
        };

        const finalUpdated = [...getDBItem<ChatMessage[]>('chatMessages'), autoReply];
        setChatMessages(finalUpdated);
        setDBItem('chatMessages', finalUpdated);

        // Notify client
        addNotification({
          userId: currentUser.id,
          title: `New Chat from ${senderName}`,
          content: replyText.substring(0, 50) + '...',
          type: 'chat'
        });
      }, 3000);
    }
  };

  const addAudit = (action: string) => {
    const newLog: AuditLog = {
      id: `log-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      userName: currentUser.name,
      role: currentUser.role,
      action,
      ipAddress: '192.168.1.' + Math.floor(10 + Math.random() * 240)
    };
    const updated = [newLog, ...auditLogs];
    setAuditLogs(updated);
    setDBItem('auditLogs', updated);
  };

  // Simulates sending 24h, 2h, and 30m appointment reminders
  const triggerSystemReminder = (appointmentId: string, hours: '24h' | '2h' | '30m') => {
    const apt = appointments.find((a) => a.id === appointmentId);
    if (!apt) return;

    let text = '';
    if (hours === '24h') {
      text = `Reminder: Your appointment with ${apt.doctorName} (${apt.doctorSpecialty}) is in 24 hours (Tomorrow at ${apt.slot}).`;
    } else if (hours === '2h') {
      text = `Reminder: Your appointment is in 2 hours (Today at ${apt.slot}). Please check-in 15 mins early.`;
    } else {
      text = `Final Call: Your appointment is starting in 30 minutes. Token ${apt.tokenNumber} is active in queue!`;
    }

    addNotification({
      userId: apt.patientId,
      title: 'Appointment Reminder',
      content: text,
      type: 'appointment',
      deliveryChannels: { inApp: true, sms: true, whatsapp: true, email: true, push: true }
    });

    addAudit(`Triggered system reminder (${hours}) for appointment ${appointmentId}`);
  };

  const addUser = (newUser: User) => {
    const updated = [newUser, ...users];
    setUsers(updated);
    setDBItem('users', updated);
    addAudit(`Registered user: ${newUser.name} with role ${newUser.role}`);
  };

  const updateClinicDomain = (id: string, domain: string) => {
    const updated = clinics.map((c) => (c.id === id ? { ...c, customDomain: domain } : c));
    setClinics(updated);
    setDBItem('clinics', updated);
    addAudit(`Configured custom domain ${domain} for clinic ID: ${id}`);
  };

  const payInvoice = (id: string, method: 'UPI' | 'Card' | 'Cash' | 'Wallet') => {
    const updated = invoices.map((inv) => (inv.id === id ? { ...inv, paymentStatus: 'Paid' as const, paymentMethod: method } : inv));
    setInvoices(updated);
    setDBItem('invoices', updated);
    addAudit(`Paid invoice ID: ${id} via ${method}`);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        clinics,
        appointments,
        medicines,
        prescriptions,
        medicineOrders,
        labTests,
        invoices,
        notifications,
        chatMessages,
        auditLogs,
        switchUserRole,
        addAppointment,
        updateAppointmentStatus,
        addPrescription,
        addMedicine,
        updateMedicine,
        addMedicineOrder,
        updateMedicineOrderStatus,
        addLabTest,
        updateLabTestStatus,
        addInvoice,
        addNotification,
        sendChatMessage,
        addAudit,
        triggerSystemReminder,
        addUser,
        updateClinicDomain,
        payInvoice
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
