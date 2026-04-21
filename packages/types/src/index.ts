export type AppRole = "admin" | "teacher" | "parent";

export type AttendanceStatus = "present" | "absent" | "late";
export type MealStatus = "ate_all" | "ate_some" | "did_not_eat";
export type SleepStatus = "slept" | "did_not_sleep";
export type PaymentStatus = "paid" | "partial" | "overdue" | "pending";
export type ConsentType = "media" | "data_processing" | "emergency_contact";

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  role: AppRole;
  avatarUrl?: string | null;
}

export interface Classroom {
  id: string;
  name: string;
  ageGroup: string;
  capacity: number;
  teacherIds: string[];
}

export interface Student {
  id: string;
  fullName: string;
  birthDate: string;
  classroomId: string;
  allergyNotes?: string | null;
  photoUrl?: string | null;
}

export interface ParentStudentLink {
  parentId: string;
  studentId: string;
  relationship: string;
  isPrimary: boolean;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  recordedBy: string;
  note?: string | null;
}

export interface DailyLog {
  id: string;
  studentId: string;
  date: string;
  mealStatus: MealStatus;
  sleepStatus: SleepStatus;
  toiletNote?: string | null;
  teacherNote?: string | null;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  audience: "all" | "parents" | "teachers" | "classroom";
  classroomId?: string | null;
  publishedAt: string;
  createdBy: string;
}

export interface MenuPlanItem {
  id: string;
  serviceDate: string;
  morningSnack: string;
  lunch: string;
  afternoonSnack: string;
}

export interface EventItem {
  id: string;
  title: string;
  description?: string | null;
  startsAt: string;
  endsAt: string;
  classroomId?: string | null;
}

export interface Invoice {
  id: string;
  studentId: string;
  monthLabel: string;
  amount: number;
  dueDate: string;
  status: PaymentStatus;
  note?: string | null;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  paidAt: string;
  method: string;
  note?: string | null;
}

export interface MediaItem {
  id: string;
  studentId: string;
  classroomId: string;
  uploadedBy: string;
  filePath: string;
  caption?: string | null;
  createdAt: string;
}

export interface Conversation {
  id: string;
  subject: string;
  studentId?: string | null;
  parentId: string;
  teacherId: string;
  lastMessageAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface ConsentRecord {
  id: string;
  studentId: string;
  parentId: string;
  consentType: ConsentType;
  granted: boolean;
  grantedAt?: string | null;
}

export interface DashboardSnapshot {
  totals: {
    studentCount: number;
    classroomCount: number;
    teacherCount: number;
    parentCount: number;
  };
  attendanceSummary: {
    present: number;
    absent: number;
    late: number;
  };
  financeSummary: {
    totalInvoices: number;
    paidInvoices: number;
    overdueInvoices: number;
  };
  classroomOccupancy: Array<{
    classroomId: string;
    classroomName: string;
    enrolled: number;
    capacity: number;
  }>;
}
