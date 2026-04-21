import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Geçerli bir e-posta giriniz."),
  password: z.string().min(8, "Şifre en az 8 karakter olmalıdır.")
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Geçerli bir e-posta giriniz.")
});

export const announcementSchema = z.object({
  title: z.string().min(3, "Başlık en az 3 karakter olmalıdır."),
  content: z.string().min(10, "Duyuru içeriği en az 10 karakter olmalıdır."),
  audience: z.enum(["all", "parents", "teachers", "classroom"]),
  classroomId: z.string().uuid().optional().nullable()
});

export const studentSchema = z.object({
  fullName: z.string().min(3, "Ad soyad en az 3 karakter olmalıdır."),
  birthDate: z.string().min(10, "Doğum tarihi gereklidir."),
  classroomId: z.string().uuid("Sınıf seçimi gereklidir."),
  allergyNotes: z.string().optional().nullable()
});

export const attendanceSchema = z.object({
  studentId: z.string().uuid(),
  date: z.string().min(10),
  status: z.enum(["present", "absent", "late"]),
  note: z.string().max(280).optional().nullable()
});

export const dailyLogSchema = z.object({
  studentId: z.string().uuid(),
  date: z.string().min(10),
  mealStatus: z.enum(["ate_all", "ate_some", "did_not_eat"]),
  sleepStatus: z.enum(["slept", "did_not_sleep"]),
  toiletNote: z.string().max(280).optional().nullable(),
  teacherNote: z.string().max(500).optional().nullable()
});

export const eventSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional().nullable(),
  startsAt: z.string(),
  endsAt: z.string(),
  classroomId: z.string().uuid().optional().nullable()
});

export const invoiceSchema = z.object({
  studentId: z.string().uuid(),
  monthLabel: z.string().min(3),
  amount: z.number().positive(),
  dueDate: z.string(),
  status: z.enum(["paid", "partial", "overdue", "pending"])
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type AnnouncementInput = z.infer<typeof announcementSchema>;
export type StudentInput = z.infer<typeof studentSchema>;
export type AttendanceInput = z.infer<typeof attendanceSchema>;
export type DailyLogInput = z.infer<typeof dailyLogSchema>;
export type EventInput = z.infer<typeof eventSchema>;
export type InvoiceInput = z.infer<typeof invoiceSchema>;

