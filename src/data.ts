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
  AuditLog
} from './types';

// Initial Constant Data for Pondicherry Clinic Network
export const INITIAL_CLINICS: Clinic[] = [
  {
    id: 'cl-1',
    name: 'PondiCare White Town Clinic',
    location: '12 Rue de la Marine, White Town, Pondicherry',
    phone: '+91 413 222 4567',
    email: 'whitetown@pondicare.in',
    status: 'Active',
    customDomain: 'whitetown.pondicare.in'
  },
  {
    id: 'cl-2',
    name: 'PondiCare Heritage Medical Centre',
    location: '88 Mission Street, Heritage Town, Pondicherry',
    phone: '+91 413 223 9876',
    email: 'heritage@pondicare.in',
    status: 'Active',
    customDomain: 'heritage.pondicare.in'
  },
  {
    id: 'cl-3',
    name: 'PondiCare Auroville Wellness Clinic',
    location: 'Auroville Main Road, Kuilapalayam, Pondicherry',
    phone: '+91 413 262 3344',
    email: 'auroville@pondicare.in',
    status: 'Active',
    customDomain: 'auroville.pondicare.in'
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin-1',
    name: 'Vijay Balakrishnan',
    email: 'admin@pondicare.in',
    role: 'Clinic Admin',
    phone: '+91 98432 12345',
    clinicId: 'cl-1',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-super-1',
    name: 'Ananda Dev',
    email: 'superadmin@pondicare.in',
    role: 'Super Admin',
    phone: '+91 99944 55555',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-reception-1',
    name: 'Latha Magesh',
    email: 'latha@pondicare.in',
    role: 'Receptionist',
    phone: '+91 97890 87654',
    clinicId: 'cl-1',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-doc-1',
    name: 'Dr. Anandakrishnan Swamy',
    email: 'dr.anand@pondicare.in',
    role: 'Doctor',
    phone: '+91 94430 11223',
    clinicId: 'cl-1',
    specialty: 'Cardiology',
    licenseNumber: 'MCI-TN-45672',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-doc-2',
    name: 'Dr. Priyadarshini Ramasamy',
    email: 'dr.priya@pondicare.in',
    role: 'Doctor',
    phone: '+91 94432 55667',
    clinicId: 'cl-1',
    specialty: 'Pediatrics',
    licenseNumber: 'MCI-TN-89321',
    avatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-doc-3',
    name: 'Dr. Marie Claire Gaebele',
    email: 'dr.marie@pondicare.in',
    role: 'Doctor',
    phone: '+91 94860 33445',
    clinicId: 'cl-2',
    specialty: 'General Medicine',
    licenseNumber: 'MCI-TN-33451',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-doc-4',
    name: 'Dr. Sathish Kumar',
    email: 'dr.sathish@pondicare.in',
    role: 'Doctor',
    phone: '+91 94440 99887',
    clinicId: 'cl-1',
    specialty: 'Dermatology',
    licenseNumber: 'MCI-TN-11234',
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-pharma-1',
    name: 'Karthik Raja',
    email: 'karthik@pondicare.in',
    role: 'Pharmacist',
    phone: '+91 98940 12341',
    clinicId: 'cl-1',
    licenseNumber: 'PHA-PY-98431',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-tech-1',
    name: 'Sanjay Sen',
    email: 'sanjay@pondicare.in',
    role: 'Lab Technician',
    phone: '+91 98421 99882',
    clinicId: 'cl-1',
    licenseNumber: 'LAB-PY-11204',
    avatar: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-del-1',
    name: 'Ravi Loganathan',
    email: 'ravi@pondicare.in',
    role: 'Delivery Executive',
    phone: '+91 90420 54321',
    address: '45 Lal Bahadur Sastri Street, Pondicherry',
    avatar: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-patient-1',
    name: 'Arun Kumar',
    email: 'nandygavas@gmail.com', // Logged in patient
    role: 'Patient',
    phone: '+91 94422 66778',
    address: '42 Rue de la Marine, White Town, Pondicherry - 605001',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-patient-2',
    name: 'Meera Sundaram',
    email: 'meera@gmail.com',
    role: 'Patient',
    phone: '+91 90807 11223',
    address: '15 Anna Salai, Nellithope, Pondicherry - 605005',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-patient-3',
    name: 'Jean-Pierre Dubois',
    email: 'jeanpierre@gmail.com',
    role: 'Patient',
    phone: '+91 94432 00112',
    address: '8 Romain Rolland Street, Heritage Town, Pondicherry - 605001',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150'
  }
];

export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 'med-1',
    name: 'Paracetamol 650mg (Dolo)',
    category: 'Analgesics / Antipyretics',
    stock: 450,
    minStock: 50,
    batchNumber: 'BT-DOL784',
    expiryDate: '2028-04-12',
    supplierName: 'Aurobindo Pharma',
    price: 32.0, // Per strip of 15
    gst: 12,
    location: 'Shelf A-4'
  },
  {
    id: 'med-2',
    name: 'Amoxicillin 500mg',
    category: 'Antibiotics',
    stock: 28, // Low Stock!
    minStock: 40,
    batchNumber: 'BT-AMX122',
    expiryDate: '2027-09-18',
    supplierName: 'Cipla Ltd',
    price: 98.5,
    gst: 12,
    location: 'Shelf B-1'
  },
  {
    id: 'med-3',
    name: 'Metformin 500mg (Glycomet)',
    category: 'Anti-Diabetic',
    stock: 350,
    minStock: 40,
    batchNumber: 'BT-GLY901',
    expiryDate: '2028-11-20',
    supplierName: 'Sun Pharma',
    price: 45.0,
    gst: 12,
    location: 'Shelf C-3'
  },
  {
    id: 'med-4',
    name: 'Atorvastatin 10mg (Lipitor)',
    category: 'Cardiovascular',
    stock: 180,
    minStock: 30,
    batchNumber: 'BT-LIP232',
    expiryDate: '2027-05-15',
    supplierName: 'Pfizer India',
    price: 140.0,
    gst: 12,
    location: 'Shelf D-2'
  },
  {
    id: 'med-5',
    name: 'Pantoprazole 40mg (Pan-40)',
    category: 'Gastrointestinal',
    stock: 12, // Low Stock!
    minStock: 50,
    batchNumber: 'BT-PAN882',
    expiryDate: '2026-12-30',
    supplierName: 'Alkem Laboratories',
    price: 75.0,
    gst: 12,
    location: 'Shelf A-1'
  },
  {
    id: 'med-6',
    name: 'Cetirizine 10mg (Okacet)',
    category: 'Antihistamines',
    stock: 600,
    minStock: 100,
    batchNumber: 'BT-OKA041',
    expiryDate: '2028-02-14',
    supplierName: 'Cipla Ltd',
    price: 25.0,
    gst: 12,
    location: 'Shelf A-8'
  },
  {
    id: 'med-7',
    name: 'Azithromycin 500mg (Azee)',
    category: 'Antibiotics',
    stock: 110,
    minStock: 30,
    batchNumber: 'BT-AZE451',
    expiryDate: '2027-10-05',
    supplierName: 'Cipla Ltd',
    price: 125.0,
    gst: 12,
    location: 'Shelf B-2'
  },
  {
    id: 'med-8',
    name: 'Ibuprofen 400mg',
    category: 'Analgesics / NSAID',
    stock: 400,
    minStock: 40,
    batchNumber: 'BT-IBU302',
    expiryDate: '2028-06-21',
    supplierName: 'Abbott India',
    price: 18.0,
    gst: 12,
    location: 'Shelf A-5'
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    patientId: 'usr-patient-1',
    patientName: 'Arun Kumar',
    patientPhone: '+91 94422 66778',
    patientGender: 'Male',
    patientAge: 34,
    doctorId: 'usr-doc-1',
    doctorName: 'Dr. Anandakrishnan Swamy',
    doctorSpecialty: 'Cardiology',
    date: new Date().toISOString().split('T')[0], // Today
    slot: '09:30 AM',
    status: 'Completed',
    tokenNumber: 'PND-101',
    consultationFee: 500,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI',
    invoiceId: 'INV-2026-001',
    notes: 'Routine hypertension follow-up. Blood pressure recorded at 134/86. Recommended salt reduction and Metformin continue.',
    createdAt: '2026-07-10T09:00:00Z'
  },
  {
    id: 'apt-2',
    patientId: 'usr-patient-2',
    patientName: 'Meera Sundaram',
    patientPhone: '+91 90807 11223',
    patientGender: 'Female',
    patientAge: 28,
    doctorId: 'usr-doc-2',
    doctorName: 'Dr. Priyadarshini Ramasamy',
    doctorSpecialty: 'Pediatrics',
    date: new Date().toISOString().split('T')[0], // Today
    slot: '11:00 AM',
    status: 'Confirmed',
    tokenNumber: 'PND-102',
    consultationFee: 400,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI',
    invoiceId: 'INV-2026-002',
    notes: 'Infant cold and mild fever. Needs prescription check.',
    createdAt: '2026-07-10T10:15:00Z'
  },
  {
    id: 'apt-3',
    patientId: 'usr-patient-3',
    patientName: 'Jean-Pierre Dubois',
    patientPhone: '+91 94432 00112',
    patientGender: 'Male',
    patientAge: 65,
    doctorId: 'usr-doc-3',
    doctorName: 'Dr. Marie Claire Gaebele',
    doctorSpecialty: 'General Medicine',
    date: new Date().toISOString().split('T')[0], // Today
    slot: '02:00 PM',
    status: 'In Consultation',
    tokenNumber: 'PND-103',
    consultationFee: 400,
    paymentStatus: 'Unpaid',
    createdAt: '2026-07-11T08:30:00Z'
  },
  {
    id: 'apt-4',
    patientId: 'usr-patient-1',
    patientName: 'Arun Kumar',
    patientPhone: '+91 94422 66778',
    patientGender: 'Male',
    patientAge: 34,
    doctorId: 'usr-doc-4',
    doctorName: 'Dr. Sathish Kumar',
    doctorSpecialty: 'Dermatology',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    slot: '10:00 AM',
    status: 'Confirmed',
    tokenNumber: 'PND-104',
    consultationFee: 600,
    paymentStatus: 'Paid',
    paymentMethod: 'Card',
    invoiceId: 'INV-2026-003',
    createdAt: '2026-07-11T09:12:00Z'
  },
  {
    id: 'apt-5',
    patientId: 'usr-patient-2',
    patientName: 'Meera Sundaram',
    patientPhone: '+91 90807 11223',
    patientGender: 'Female',
    patientAge: 28,
    doctorId: 'usr-doc-1',
    doctorName: 'Dr. Anandakrishnan Swamy',
    doctorSpecialty: 'Cardiology',
    date: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Day after tomorrow
    slot: '04:15 PM',
    status: 'Pending',
    tokenNumber: 'PND-105',
    consultationFee: 500,
    paymentStatus: 'Unpaid',
    createdAt: '2026-07-11T11:00:00Z'
  }
];

export const INITIAL_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'prc-1',
    appointmentId: 'apt-1',
    patientId: 'usr-patient-1',
    patientName: 'Arun Kumar',
    doctorId: 'usr-doc-1',
    doctorName: 'Dr. Anandakrishnan Swamy',
    date: new Date().toISOString().split('T')[0],
    diagnosis: 'Hypertension, Mild Type-II Diabetes Mellitus',
    medicines: [
      {
        medicineId: 'med-3',
        name: 'Metformin 500mg (Glycomet)',
        dosage: '1-0-1',
        duration: '30 Days',
        frequency: 'After Food',
        quantity: 60
      },
      {
        medicineId: 'med-4',
        name: 'Atorvastatin 10mg (Lipitor)',
        dosage: '0-0-1',
        duration: '30 Days',
        frequency: 'Before Bed',
        quantity: 30
      },
      {
        medicineId: 'med-1',
        name: 'Paracetamol 650mg (Dolo)',
        dosage: '1-0-0',
        duration: '3 Days',
        frequency: 'SOS (As needed for headache)',
        quantity: 10
      }
    ],
    notes: 'Please check fasting and postprandial glucose levels after 15 days. Limit processed carbohydrate intake.'
  }
];

export const INITIAL_MEDICINE_ORDERS: MedicineOrder[] = [
  {
    id: 'ord-1',
    patientId: 'usr-patient-1',
    patientName: 'Arun Kumar',
    patientAddress: '42 Rue de la Marine, White Town, Pondicherry - 605001',
    patientPhone: '+91 94422 66778',
    prescriptionId: 'prc-1',
    medicines: [
      { name: 'Metformin 500mg (Glycomet)', quantity: 60, price: 3.0 }, // strip is 45 (contains 15) -> 3 per pill
      { name: 'Atorvastatin 10mg (Lipitor)', quantity: 30, price: 9.3 },
      { name: 'Paracetamol 650mg (Dolo)', quantity: 10, price: 2.1 }
    ],
    billingAmount: 480.0,
    gstAmount: 57.6,
    totalAmount: 537.6,
    status: 'Delivered',
    deliveryExecutiveId: 'usr-del-1',
    deliveryExecutiveName: 'Ravi Loganathan',
    otpCode: '8812',
    otpVerified: true,
    paymentStatus: 'Paid',
    createdAt: '2026-07-10T12:00:00Z'
  },
  {
    id: 'ord-2',
    patientId: 'usr-patient-2',
    patientName: 'Meera Sundaram',
    patientAddress: '15 Anna Salai, Nellithope, Pondicherry - 605005',
    patientPhone: '+91 90807 11223',
    prescriptionFileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', // Mock uploaded prescription
    medicines: [], // empty initially, pharmacist fills it
    billingAmount: 0,
    gstAmount: 0,
    totalAmount: 0,
    status: 'Prescription Received',
    paymentStatus: 'Unpaid',
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_LAB_TESTS: LabTest[] = [
  {
    id: 'lab-1',
    patientId: 'usr-patient-1',
    patientName: 'Arun Kumar',
    testName: 'Complete Blood Count (CBC) with Fasting Blood Sugar (FBS)',
    category: 'Hematology & Biochemistry',
    bookingDate: new Date().toISOString().split('T')[0],
    price: 650,
    gst: 12,
    status: 'Completed',
    reportUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    technicianNotes: 'FBS: 108 mg/dL (Borderline Impaired Fasting Glucose). CBC within normal ranges.',
    completedAt: '2026-07-11T04:30:00Z',
    paymentStatus: 'Paid'
  },
  {
    id: 'lab-2',
    patientId: 'usr-patient-2',
    patientName: 'Meera Sundaram',
    testName: 'Lipid Profile & Serum Creatinine',
    category: 'Biochemistry',
    bookingDate: new Date().toISOString().split('T')[0],
    price: 800,
    gst: 12,
    status: 'Pending',
    paymentStatus: 'Paid'
  }
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'INV-2026-001',
    patientId: 'usr-patient-1',
    patientName: 'Arun Kumar',
    date: '2026-07-10',
    category: 'Consultation',
    referenceId: 'apt-1',
    subtotal: 446.43,
    gstAmount: 53.57, // 12%
    totalAmount: 500.0,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI'
  },
  {
    id: 'INV-2026-002',
    patientId: 'usr-patient-2',
    patientName: 'Meera Sundaram',
    date: '2026-07-10',
    category: 'Consultation',
    referenceId: 'apt-2',
    subtotal: 357.14,
    gstAmount: 42.86,
    totalAmount: 400.0,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI'
  },
  {
    id: 'INV-2026-003',
    patientId: 'usr-patient-1',
    patientName: 'Arun Kumar',
    date: '2026-07-11',
    category: 'Consultation',
    referenceId: 'apt-4',
    subtotal: 535.71,
    gstAmount: 64.29,
    totalAmount: 600.0,
    paymentStatus: 'Paid',
    paymentMethod: 'Card'
  },
  {
    id: 'INV-2026-004',
    patientId: 'usr-patient-1',
    patientName: 'Arun Kumar',
    date: '2026-07-10',
    category: 'Pharmacy',
    referenceId: 'ord-1',
    subtotal: 480.0,
    gstAmount: 57.6,
    totalAmount: 537.6,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI'
  },
  {
    id: 'INV-2026-005',
    patientId: 'usr-patient-1',
    patientName: 'Arun Kumar',
    date: '2026-07-11',
    category: 'Laboratory',
    referenceId: 'lab-1',
    subtotal: 580.36,
    gstAmount: 69.64,
    totalAmount: 650.0,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI'
  }
];

export const INITIAL_NOTIFICATIONS: ClinicNotification[] = [
  {
    id: 'not-1',
    userId: 'usr-patient-1',
    title: 'Appointment Confirmed',
    content: 'Your appointment with Dr. Anandakrishnan Swamy is confirmed for today at 09:30 AM. Token Number: PND-101.',
    type: 'appointment',
    timestamp: '2026-07-11T01:00:00Z',
    read: true,
    deliveryChannels: { inApp: true, sms: true, whatsapp: true, email: true, push: true }
  },
  {
    id: 'not-2',
    userId: 'usr-patient-1',
    title: 'Medicine Delivered',
    content: 'Your medicine order (ID: ord-1) has been successfully delivered by Ravi Loganathan.',
    type: 'pharmacy',
    timestamp: '2026-07-10T13:00:00Z',
    read: false,
    deliveryChannels: { inApp: true, sms: true, whatsapp: true, email: true, push: false }
  },
  {
    id: 'not-3',
    userId: 'usr-doc-1',
    title: 'New Appointment Booked',
    content: 'Arun Kumar has booked an appointment for today at 09:30 AM.',
    type: 'appointment',
    timestamp: '2026-07-11T01:05:00Z',
    read: false
  },
  {
    id: 'not-4',
    userId: 'usr-pharma-1',
    title: 'New Prescription Uploaded',
    content: 'Patient Meera Sundaram has uploaded a new prescription for verification.',
    type: 'pharmacy',
    timestamp: new Date().toISOString(),
    read: false
  }
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    channelId: 'usr-patient-1_usr-doc-1',
    senderId: 'usr-patient-1',
    senderName: 'Arun Kumar',
    senderRole: 'Patient',
    text: 'Good morning Dr. Anand, I have been experiencing mild dizziness in the afternoon for the past 2 days. Is it related to Atorvastatin?',
    timestamp: '2026-07-10T08:15:00Z',
    read: true
  },
  {
    id: 'msg-2',
    channelId: 'usr-patient-1_usr-doc-1',
    senderId: 'usr-doc-1',
    senderName: 'Dr. Anandakrishnan Swamy',
    senderRole: 'Doctor',
    text: 'Hello Arun. Atorvastatin generally does not cause daytime dizziness unless taken in combination with blood pressure medication when dehydrated. Please check your blood pressure at the clinic today, we will review the prescription.',
    timestamp: '2026-07-10T08:22:00Z',
    read: true
  },
  {
    id: 'msg-3',
    channelId: 'usr-patient-1_usr-pharma-1',
    senderId: 'usr-patient-1',
    senderName: 'Arun Kumar',
    senderRole: 'Patient',
    text: 'Hi Pharmacist, could you tell me if you have Amoxicillin 500mg in stock? I will order it with my other medicines.',
    timestamp: '2026-07-11T02:10:00Z',
    read: true
  },
  {
    id: 'msg-4',
    channelId: 'usr-patient-1_usr-pharma-1',
    senderId: 'usr-pharma-1',
    senderName: 'Karthik Raja',
    senderRole: 'Pharmacist',
    text: 'Yes Arun, we do have Amoxicillin in stock (though stock is low). Please upload your doctor prescription directly, we will review and bill it for you.',
    timestamp: '2026-07-11T02:15:00Z',
    read: true
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-07-11T09:00:00Z',
    userId: 'usr-reception-1',
    userName: 'Latha Magesh',
    role: 'Receptionist',
    action: 'Checked-in Patient Meera Sundaram',
    ipAddress: '192.168.1.104'
  },
  {
    id: 'log-2',
    timestamp: '2026-07-11T09:15:00Z',
    userId: 'usr-doc-1',
    userName: 'Dr. Anandakrishnan Swamy',
    role: 'Doctor',
    action: 'Prescribed medications for Arun Kumar',
    ipAddress: '192.168.1.55'
  }
];

// LocalStorage DB Initialization and Helpers
export function initializeDB() {
  if (typeof window === 'undefined') return;

  const keys = {
    clinics: INITIAL_CLINICS,
    users: INITIAL_USERS,
    medicines: INITIAL_MEDICINES,
    appointments: INITIAL_APPOINTMENTS,
    prescriptions: INITIAL_PRESCRIPTIONS,
    medicineOrders: INITIAL_MEDICINE_ORDERS,
    labTests: INITIAL_LAB_TESTS,
    invoices: INITIAL_INVOICES,
    notifications: INITIAL_NOTIFICATIONS,
    chatMessages: INITIAL_CHAT_MESSAGES,
    auditLogs: INITIAL_AUDIT_LOGS
  };

  Object.entries(keys).forEach(([key, val]) => {
    if (!localStorage.getItem(`pondicare_${key}`)) {
      localStorage.setItem(`pondicare_${key}`, JSON.stringify(val));
    }
  });
}

// Quick state accessor
export function getDBItem<T>(key: string): T {
  if (typeof window === 'undefined') return [] as unknown as T;
  const data = localStorage.getItem(`pondicare_${key}`);
  return data ? JSON.parse(data) : ([] as unknown as T);
}

export function setDBItem<T>(key: string, data: T) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`pondicare_${key}`, JSON.stringify(data));
}
