import type {
  Announcement,
  AttendanceRecord,
  Classroom,
  Conversation,
  DailyLog,
  DashboardSnapshot,
  EventItem,
  Invoice,
  MediaItem,
  MenuPlanItem,
  Message,
  Payment,
  Profile,
  Student
} from "@myfriendskids/types";

export const demoProfiles: Profile[] = [
  { id: "admin-1", fullName: "Derya Yönetici", email: "admin@ozelarkadasim.com", role: "admin" },
  { id: "teacher-1", fullName: "Elif Öğretmen", email: "elif@ozelarkadasim.com", role: "teacher" },
  { id: "teacher-2", fullName: "Mert Öğretmen", email: "mert@ozelarkadasim.com", role: "teacher" },
  { id: "parent-1", fullName: "Ayşe Kaya", email: "ayse@example.com", role: "parent" },
  { id: "parent-2", fullName: "Fatma Demir", email: "fatma@example.com", role: "parent" }
];

export const demoClassrooms: Classroom[] = [
  { id: "class-1", name: "Gokkusagi", ageGroup: "3-4 Yas", capacity: 10, teacherIds: ["teacher-1"] },
  { id: "class-2", name: "Yildizlar", ageGroup: "4-5 Yas", capacity: 12, teacherIds: ["teacher-2"] }
];

export const demoStudents: Student[] = [
  { id: "student-1", fullName: "Deniz Kaya", birthDate: "2021-04-12", classroomId: "class-1", allergyNotes: "Cilek hassasiyeti" },
  { id: "student-2", fullName: "Ada Kaya", birthDate: "2020-09-21", classroomId: "class-2" },
  { id: "student-3", fullName: "Aras Demir", birthDate: "2021-01-16", classroomId: "class-1" }
];

export const demoAttendance: AttendanceRecord[] = [
  { id: "att-1", studentId: "student-1", date: "2026-04-18", status: "present", recordedBy: "teacher-1" },
  { id: "att-2", studentId: "student-2", date: "2026-04-18", status: "late", recordedBy: "teacher-2" },
  { id: "att-3", studentId: "student-3", date: "2026-04-18", status: "absent", recordedBy: "teacher-1", note: "Aile bilgisi var" }
];

export const demoDailyLogs: DailyLog[] = [
  { id: "log-1", studentId: "student-1", date: "2026-04-18", mealStatus: "ate_all", sleepStatus: "slept", toiletNote: "2 kez tuvalet", teacherNote: "Boyama etkinligine aktif katildi." },
  { id: "log-2", studentId: "student-2", date: "2026-04-18", mealStatus: "ate_some", sleepStatus: "slept", teacherNote: "Uykuya gec daldi." }
];

export const demoAnnouncements: Announcement[] = [
  {
    id: "ann-1",
    title: "23 Nisan Prova Hatirlatmasi",
    content: "Cocuklarimizin yarin rahat kiyafet ile gelmesini rica ediyoruz.",
    audience: "all",
    publishedAt: "2026-04-17T09:00:00.000Z",
    createdBy: "admin-1"
  }
];

export const demoMenus: MenuPlanItem[] = [
  {
    id: "menu-1",
    serviceDate: "2026-04-20",
    morningSnack: "Peynir, zeytin, meyve",
    lunch: "Mercimek corbasi, tavuk sote, pilav, yogurt",
    afternoonSnack: "Ev yapimi kek ve sut"
  }
];

export const demoEvents: EventItem[] = [
  {
    id: "event-1",
    title: "Bahce Etkinligi",
    description: "Sinif bazli doga kesfi oyunu.",
    startsAt: "2026-04-21T10:00:00.000Z",
    endsAt: "2026-04-21T11:00:00.000Z",
    classroomId: "class-1"
  }
];

export const demoInvoices: Invoice[] = [
  { id: "inv-1", studentId: "student-1", monthLabel: "Nisan 2026", amount: 18500, dueDate: "2026-04-05", status: "paid" },
  { id: "inv-2", studentId: "student-2", monthLabel: "Nisan 2026", amount: 18500, dueDate: "2026-04-05", status: "partial" }
];

export const demoPayments: Payment[] = [
  { id: "pay-1", invoiceId: "inv-1", amount: 18500, paidAt: "2026-04-03T10:30:00.000Z", method: "Havale" },
  { id: "pay-2", invoiceId: "inv-2", amount: 9000, paidAt: "2026-04-04T08:00:00.000Z", method: "Nakit", note: "Ilk taksit" }
];

export const demoMedia: MediaItem[] = [
  {
    id: "media-1",
    studentId: "student-1",
    classroomId: "class-1",
    uploadedBy: "teacher-1",
    filePath: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80",
    caption: "Bahce oyun saatinden bir kare",
    createdAt: "2026-04-17T12:00:00.000Z"
  }
];

export const demoConversations: Conversation[] = [
  {
    id: "conv-1",
    subject: "Deniz Kaya gunluk durumu",
    studentId: "student-1",
    parentId: "parent-1",
    teacherId: "teacher-1",
    lastMessageAt: "2026-04-18T13:00:00.000Z"
  }
];

export const demoMessages: Message[] = [
  { id: "msg-1", conversationId: "conv-1", senderId: "parent-1", body: "Bugun cikista biraz erken alacagim.", createdAt: "2026-04-18T12:45:00.000Z" },
  { id: "msg-2", conversationId: "conv-1", senderId: "teacher-1", body: "Bilgim var, hazir ederiz.", createdAt: "2026-04-18T12:49:00.000Z" }
];

export const demoDashboard: DashboardSnapshot = {
  totals: {
    studentCount: 6,
    classroomCount: 2,
    teacherCount: 2,
    parentCount: 4
  },
  attendanceSummary: {
    present: 4,
    absent: 1,
    late: 1
  },
  financeSummary: {
    totalInvoices: 6,
    paidInvoices: 4,
    overdueInvoices: 1
  },
  classroomOccupancy: [
    { classroomId: "class-1", classroomName: "Gokkusagi", enrolled: 3, capacity: 10 },
    { classroomId: "class-2", classroomName: "Yildizlar", enrolled: 3, capacity: 12 }
  ]
};

