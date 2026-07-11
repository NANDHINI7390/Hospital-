export type UserRole =
  | 'Super Admin'
  | 'Clinic Admin'
  | 'Receptionist'
  | 'Doctor'
  | 'Pharmacist'
  | 'Lab Technician'
  | 'Delivery Executive'
  | 'Patient';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  clinicId?: string;
  specialty?: string; // For doctors
  licenseNumber?: string; // For doctors / pharmacists
  address?: string; // For patients / delivery executives
}

export interface Clinic {
  id: string;
  name: string;
  location: string;
  phone: string;
  email: string;
  status: 'Active' | 'Inactive';
  customDomain?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientGender: 'Male' | 'Female' | 'Other';
  patientAge: number;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  date: string; // YYYY-MM-DD
  slot: string; // e.g., "09:30 AM"
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'In Consultation';
  tokenNumber: string; // e.g. "PND-042"
  consultationFee: number;
  paymentStatus: 'Paid' | 'Unpaid' | 'Refunded';
  paymentMethod?: 'UPI' | 'Card' | 'Cash' | 'Wallet';
  invoiceId?: string;
  notes?: string;
  createdAt: string;
}

export interface Medicine {
  id: string;
  name: string;
  category: string; // e.g., Antibiotic, Painkiller, Anti-diabetic
  stock: number;
  minStock: number; // For low-stock alerts
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  supplierName: string;
  price: number; // Unit price (INR)
  gst: number; // GST percentage, e.g., 12
  location: string; // Rack coordinate, e.g., "A-12"
}

export interface Prescription {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  diagnosis: string;
  medicines: {
    medicineId: string;
    name: string;
    dosage: string; // e.g., "1-0-1"
    duration: string; // e.g., "5 Days"
    frequency: string; // e.g., "Before Food"
    quantity: number;
  }[];
  notes?: string;
  isUploadedByPatient?: boolean;
  uploadedFileUrl?: string; // If patient uploaded prescription
}

export interface MedicineOrder {
  id: string;
  patientId: string;
  patientName: string;
  patientAddress: string;
  patientPhone: string;
  prescriptionId?: string;
  prescriptionFileUrl?: string; // For uploaded prescriptions
  medicines: {
    name: string;
    quantity: number;
    price: number;
  }[];
  billingAmount: number;
  gstAmount: number;
  totalAmount: number;
  status: 'Prescription Received' | 'Accepted' | 'Preparing' | 'Packed' | 'Out for Delivery' | 'Delivered' | 'Rejected';
  deliveryExecutiveId?: string;
  deliveryExecutiveName?: string;
  otpCode?: string; // 4-digit verification code
  otpVerified?: boolean;
  paymentStatus: 'Paid' | 'Unpaid';
  createdAt: string;
}

export interface LabTest {
  id: string;
  patientId: string;
  patientName: string;
  testName: string;
  category: string; // e.g., Blood, Radiology, Pathology
  bookingDate: string;
  price: number;
  gst: number;
  status: 'Pending' | 'Completed';
  reportUrl?: string; // Downloadable mock file
  technicianNotes?: string;
  completedAt?: string;
  paymentStatus: 'Paid' | 'Unpaid';
}

export interface Invoice {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  category: 'Consultation' | 'Pharmacy' | 'Laboratory';
  referenceId: string; // appointmentId, orderId, or testId
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  paymentStatus: 'Paid' | 'Unpaid' | 'Refunded';
  paymentMethod?: 'UPI' | 'Card' | 'Cash' | 'Wallet';
}

export interface ChatMessage {
  id: string;
  channelId: string; // e.g., "patient-doctor-1", "patient-receptionist"
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
  attachmentUrl?: string;
  attachmentName?: string;
  read?: boolean;
}

export interface ChatChannel {
  id: string;
  participantA: { id: string; name: string; role: UserRole; avatar?: string };
  participantB: { id: string; name: string; role: UserRole; avatar?: string };
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

export interface ClinicNotification {
  id: string;
  userId: string; // recipient or 'all'
  title: string;
  content: string;
  type: 'appointment' | 'pharmacy' | 'lab' | 'billing' | 'chat' | 'system';
  timestamp: string;
  read: boolean;
  deliveryChannels?: {
    inApp: boolean;
    sms: boolean;
    whatsapp: boolean;
    email: boolean;
    push: boolean;
  };
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string;
  ipAddress: string;
}
