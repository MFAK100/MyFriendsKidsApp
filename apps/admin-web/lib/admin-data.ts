import "server-only";

import type {
  Announcement,
  AppRole,
  Classroom,
  Conversation,
  DashboardSnapshot,
  EventItem,
  Invoice,
  MediaItem,
  MenuPlanItem,
  Message,
  Payment,
  ParentStudentLink,
  Profile,
  Student
} from "@myfriendskids/types";
import { demoMedia } from "@myfriendskids/api";
import { createServerAdminClient, createServerSupabaseClient } from "./supabase-server";

type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role_key: AppRole;
};

type ClassroomRow = {
  id: string;
  name: string;
  age_group: string;
  capacity: number;
};

type TeacherClassroomRow = {
  teacher_id: string;
  classroom_id: string;
};

type StudentParentRow = {
  student_id: string;
  parent_id: string;
  relationship: string;
  is_primary: boolean;
};

type StudentRow = {
  id: string;
  full_name: string;
  birth_date: string;
  primary_classroom_id: string | null;
  allergy_notes: string | null;
  photo_url: string | null;
};

type MealRow = {
  id: string;
  title: string;
};

type MenuPlanRow = {
  id: string;
  service_date: string;
  morning_meal_id: string | null;
  lunch_meal_id: string | null;
  afternoon_meal_id: string | null;
};

type AnnouncementRow = {
  id: string;
  title: string;
  content: string;
  audience_scope: Announcement["audience"];
  classroom_id: string | null;
  published_at: string;
  created_by: string;
};

type EventRow = {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  classroom_id: string | null;
};

type InvoiceRow = {
  id: string;
  student_id: string;
  month_label: string;
  amount: number;
  due_date: string;
  status: Invoice["status"];
  note: string | null;
};

type PaymentRow = {
  id: string;
  invoice_id: string;
  amount: number;
  paid_at: string;
  method: string;
  note: string | null;
};

type MediaRow = {
  id: string;
  student_id: string;
  classroom_id: string;
  uploaded_by: string;
  storage_path: string;
  caption: string | null;
  created_at: string;
};

type ConversationRow = {
  id: string;
  subject: string;
  student_id: string | null;
  parent_id: string;
  teacher_id: string;
  last_message_at: string;
};

type MessageRow = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

type ParentRow = {
  id: string;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
};

type TeacherRow = {
  id: string;
  branch: string | null;
  hired_at: string | null;
};

type AttendanceSummaryRow = {
  attendance_date: string;
};

type AttendanceStatusRow = {
  status: "present" | "absent" | "late";
};

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    avatarUrl: row.avatar_url,
    role: row.role_key
  };
}

function mapClassroom(row: ClassroomRow, links: TeacherClassroomRow[]): Classroom {
  return {
    id: row.id,
    name: row.name,
    ageGroup: row.age_group,
    capacity: row.capacity,
    teacherIds: links.filter((link) => link.classroom_id === row.id).map((link) => link.teacher_id)
  };
}

function mapStudent(row: StudentRow): Student {
  return {
    id: row.id,
    fullName: row.full_name,
    birthDate: row.birth_date,
    classroomId: row.primary_classroom_id ?? "",
    allergyNotes: row.allergy_notes,
    photoUrl: row.photo_url
  };
}

function mapStudentParent(row: StudentParentRow): ParentStudentLink {
  return {
    studentId: row.student_id,
    parentId: row.parent_id,
    relationship: row.relationship,
    isPrimary: row.is_primary
  };
}

function mapAnnouncement(row: AnnouncementRow): Announcement {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    audience: row.audience_scope,
    classroomId: row.classroom_id,
    publishedAt: row.published_at,
    createdBy: row.created_by
  };
}

function mapMenu(row: MenuPlanRow, meals: MealRow[]): MenuPlanItem {
  const findMealTitle = (mealId: string | null) => meals.find((meal) => meal.id === mealId)?.title ?? "-";

  return {
    id: row.id,
    serviceDate: row.service_date,
    morningSnack: findMealTitle(row.morning_meal_id),
    lunch: findMealTitle(row.lunch_meal_id),
    afternoonSnack: findMealTitle(row.afternoon_meal_id)
  };
}

function mapEvent(row: EventRow): EventItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    classroomId: row.classroom_id
  };
}

function mapInvoice(row: InvoiceRow): Invoice {
  return {
    id: row.id,
    studentId: row.student_id,
    monthLabel: row.month_label,
    amount: Number(row.amount),
    dueDate: row.due_date,
    status: row.status,
    note: row.note
  };
}

function mapPayment(row: PaymentRow): Payment {
  return {
    id: row.id,
    invoiceId: row.invoice_id,
    amount: Number(row.amount),
    paidAt: row.paid_at,
    method: row.method,
    note: row.note
  };
}

function mapConversation(row: ConversationRow): Conversation {
  return {
    id: row.id,
    subject: row.subject,
    studentId: row.student_id,
    parentId: row.parent_id,
    teacherId: row.teacher_id,
    lastMessageAt: row.last_message_at
  };
}

function mapMessage(row: MessageRow): Message {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    body: row.body,
    createdAt: row.created_at
  };
}

function mapMedia(row: MediaRow): MediaItem {
  return {
    id: row.id,
    studentId: row.student_id,
    classroomId: row.classroom_id,
    uploadedBy: row.uploaded_by,
    filePath: row.storage_path,
    caption: row.caption,
    createdAt: row.created_at
  };
}

async function resolveMediaUrl(storagePath: string) {
  const demoFallback = demoMedia[0]?.filePath ?? "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80";

  if (storagePath.startsWith("http://") || storagePath.startsWith("https://")) {
    return storagePath;
  }

  const admin = createServerAdminClient();
  const { data, error } = await admin.storage.from("student-media").createSignedUrl(storagePath, 60 * 60);
  if (error || !data?.signedUrl) {
    return demoFallback;
  }

  return data.signedUrl;
}

async function fetchOrThrow<T>(promise: PromiseLike<{ data: T | null; error: { message: string } | null }>, label: string) {
  const { data, error } = await promise;

  if (error) {
    throw new Error(`${label}: ${error.message}`);
  }

  return data;
}

export async function getCurrentAdminProfile() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const profile = (await fetchOrThrow(
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, avatar_url, role_key")
      .eq("id", user.id)
      .maybeSingle(),
    "Admin profili alinamadi"
  )) as ProfileRow | null;

  if (!profile || profile.role_key !== "admin") {
    return null;
  }

  return mapProfile(profile as ProfileRow);
}

export async function getAdminDashboard(): Promise<DashboardSnapshot & { isDemo?: boolean; note?: string }> {
  const supabase = createServerAdminClient();

  const [
    studentsDataRaw,
    classroomsDataRaw,
    profilesDataRaw,
    invoicesDataRaw,
    latestAttendanceDataRaw
  ] = await Promise.all([
    fetchOrThrow(supabase.from("students").select("id, primary_classroom_id").eq("is_active", true), "Ogrenciler alinamadi"),
    fetchOrThrow(supabase.from("classrooms").select("id, name, capacity").eq("is_active", true), "Siniflar alinamadi"),
    fetchOrThrow(supabase.from("profiles").select("id, role_key").eq("is_active", true), "Profiller alinamadi"),
    fetchOrThrow(supabase.from("invoices").select("id, status"), "Aidat kayitlari alinamadi"),
    fetchOrThrow(
      supabase.from("attendance").select("attendance_date").order("attendance_date", { ascending: false }).limit(1),
      "Son yoklama tarihi alinamadi"
    )
  ]);

  const studentsData = (studentsDataRaw ?? []) as Array<{ id: string; primary_classroom_id: string | null }>;
  const classroomsData = (classroomsDataRaw ?? []) as Array<{ id: string; name: string; capacity: number }>;
  const profilesData = (profilesDataRaw ?? []) as Array<{ id: string; role_key: AppRole }>;
  const invoicesData = (invoicesDataRaw ?? []) as Array<{ id: string; status: Invoice["status"] }>;
  const latestAttendanceData = (latestAttendanceDataRaw ?? []) as AttendanceSummaryRow[];

  const latestAttendanceDate = latestAttendanceData[0]?.attendance_date ?? null;
  const attendanceStatusRowsRaw = latestAttendanceDate
    ? await fetchOrThrow(
        supabase.from("attendance").select("status").eq("attendance_date", latestAttendanceDate),
        "Yoklama ozeti alinamadi"
      )
    : [];
  const attendanceStatusRows = (attendanceStatusRowsRaw ?? []) as AttendanceStatusRow[];

  const studentCount = studentsData.length;
  const classroomCount = classroomsData.length;
  const teacherCount = profilesData.filter((profile) => profile.role_key === "teacher").length;
  const parentCount = profilesData.filter((profile) => profile.role_key === "parent").length;

  const attendanceSummary = (attendanceStatusRows as AttendanceStatusRow[]).reduce(
    (summary, row) => {
      summary[row.status] += 1;
      return summary;
    },
    { present: 0, absent: 0, late: 0 }
  );

  const financeSummary = {
    totalInvoices: invoicesData.length,
    paidInvoices: invoicesData.filter((invoice) => invoice.status === "paid" || invoice.status === "partial").length,
    overdueInvoices: invoicesData.filter((invoice) => invoice.status === "overdue").length
  };

  const classroomOccupancy = classroomsData.map((classroom) => ({
    classroomId: classroom.id,
    classroomName: classroom.name,
    enrolled: studentsData.filter((student) => student.primary_classroom_id === classroom.id).length,
    capacity: classroom.capacity
  }));

  return {
    totals: {
      studentCount,
      classroomCount,
      teacherCount,
      parentCount
    },
    attendanceSummary,
    financeSummary,
    classroomOccupancy,
    isDemo: false,
    note: "Canli Supabase verisi"
  };
}

export async function getAdminDatasets() {
  const supabase = createServerAdminClient();

  const [
    profileRowsRaw,
    classroomRowsRaw,
    teacherClassroomRowsRaw,
    studentParentRowsRaw,
    studentRowsRaw,
    announcementRowsRaw,
    mealRowsRaw,
    menuRowsRaw,
    eventRowsRaw,
    invoiceRowsRaw,
    paymentRowsRaw,
    mediaRowsRaw,
    parentRowsRaw,
    teacherRowsRaw,
    conversationRowsRaw,
    messageRowsRaw
  ] = await Promise.all([
    fetchOrThrow(
      supabase.from("profiles").select("id, full_name, email, phone, avatar_url, role_key").eq("is_active", true).order("full_name"),
      "Profiller alinamadi"
    ),
    fetchOrThrow(
      supabase.from("classrooms").select("id, name, age_group, capacity").eq("is_active", true).order("name"),
      "Siniflar alinamadi"
    ),
    fetchOrThrow(supabase.from("teacher_classrooms").select("teacher_id, classroom_id"), "Ogretmen siniflari alinamadi"),
    fetchOrThrow(supabase.from("student_parents").select("student_id, parent_id, relationship, is_primary"), "Veli ogrenci eslesmeleri alinamadi"),
    fetchOrThrow(
      supabase
        .from("students")
        .select("id, full_name, birth_date, primary_classroom_id, allergy_notes, photo_url")
        .eq("is_active", true)
        .order("full_name"),
      "Ogrenciler alinamadi"
    ),
    fetchOrThrow(
      supabase.from("announcements").select("id, title, content, audience_scope, classroom_id, published_at, created_by").order("published_at", { ascending: false }),
      "Duyurular alinamadi"
    ),
    fetchOrThrow(supabase.from("meals").select("id, title"), "Yemekler alinamadi"),
    fetchOrThrow(
      supabase.from("menu_plans").select("id, service_date, morning_meal_id, lunch_meal_id, afternoon_meal_id").order("service_date", { ascending: false }),
      "Menu planlari alinamadi"
    ),
    fetchOrThrow(
      supabase.from("events").select("id, title, description, starts_at, ends_at, classroom_id").order("starts_at", { ascending: true }),
      "Etkinlikler alinamadi"
    ),
    fetchOrThrow(
      supabase.from("invoices").select("id, student_id, month_label, amount, due_date, status, note").order("due_date", { ascending: false }),
      "Aidat kayitlari alinamadi"
    ),
    fetchOrThrow(
      supabase.from("payments").select("id, invoice_id, amount, paid_at, method, note").order("paid_at", { ascending: false }),
      "Odeme kayitlari alinamadi"
    ),
    fetchOrThrow(
      supabase.from("media").select("id, student_id, classroom_id, uploaded_by, storage_path, caption, created_at").order("created_at", { ascending: false }),
      "Medya kayitlari alinamadi"
    ),
    fetchOrThrow(
      supabase.from("parents").select("id, emergency_contact_name, emergency_contact_phone"),
      "Veli detaylari alinamadi"
    ),
    fetchOrThrow(
      supabase.from("teachers").select("id, branch, hired_at"),
      "Ogretmen detaylari alinamadi"
    ),
    fetchOrThrow(
      supabase.from("conversations").select("id, subject, student_id, parent_id, teacher_id, last_message_at").order("last_message_at", { ascending: false }),
      "Konusmalar alinamadi"
    ),
    fetchOrThrow(
      supabase.from("messages").select("id, conversation_id, sender_id, body, created_at").order("created_at", { ascending: true }),
      "Mesajlar alinamadi"
    )
  ]);

  const profileRows = (profileRowsRaw ?? []) as ProfileRow[];
  const classroomRows = (classroomRowsRaw ?? []) as ClassroomRow[];
  const teacherClassroomRows = (teacherClassroomRowsRaw ?? []) as TeacherClassroomRow[];
  const studentParentRows = (studentParentRowsRaw ?? []) as StudentParentRow[];
  const studentRows = (studentRowsRaw ?? []) as StudentRow[];
  const announcementRows = (announcementRowsRaw ?? []) as AnnouncementRow[];
  const mealRows = (mealRowsRaw ?? []) as MealRow[];
  const menuRows = (menuRowsRaw ?? []) as MenuPlanRow[];
  const eventRows = (eventRowsRaw ?? []) as EventRow[];
  const invoiceRows = (invoiceRowsRaw ?? []) as InvoiceRow[];
  const paymentRows = (paymentRowsRaw ?? []) as PaymentRow[];
  const mediaRows = (mediaRowsRaw ?? []) as MediaRow[];
  const parentRows = (parentRowsRaw ?? []) as ParentRow[];
  const teacherRows = (teacherRowsRaw ?? []) as TeacherRow[];
  const conversationRows = (conversationRowsRaw ?? []) as ConversationRow[];
  const messageRows = (messageRowsRaw ?? []) as MessageRow[];

  const profiles = profileRows.map(mapProfile);
  const classrooms = classroomRows.map((row) => mapClassroom(row, teacherClassroomRows));
  const parentStudentLinks = studentParentRows.map(mapStudentParent);
  const students = studentRows.map(mapStudent);
  const announcements = announcementRows.map(mapAnnouncement);
  const menus = menuRows.map((row) => mapMenu(row, mealRows));
  const events = eventRows.map(mapEvent);
  const invoices = invoiceRows.map(mapInvoice);
  const payments = paymentRows.map(mapPayment);
  const media = await Promise.all(
    mediaRows.map(async (row) => {
      const item = mapMedia(row);
      return {
        ...item,
        filePath: await resolveMediaUrl(item.filePath)
      };
    })
  );
  const conversations = conversationRows.map(mapConversation);
  const messages = messageRows.map(mapMessage);

  return {
    profiles,
    classrooms,
    parentStudentLinks,
    students,
    announcements,
    menus,
    events,
    invoices,
    payments,
    media,
    parentDetails: parentRows,
    teacherDetails: teacherRows,
    conversations,
    messages
  };
}
