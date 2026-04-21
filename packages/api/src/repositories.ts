import type { Announcement, Conversation, DashboardSnapshot, EventItem, Invoice, MediaItem, Message, Payment, Student } from "@myfriendskids/types";
import {
  demoAnnouncements,
  demoClassrooms,
  demoConversations,
  demoDashboard,
  demoDailyLogs,
  demoEvents,
  demoInvoices,
  demoMedia,
  demoMenus,
  demoMessages,
  demoPayments,
  demoProfiles,
  demoStudents
} from "./demo-data";
import { createMobileSupabaseClient } from "./client";
import { isSupabaseConfigured } from "./env";

function notReadyReason() {
  return {
    isDemo: true,
    note: "Supabase ortam degiskenleri tanimlanana kadar yedek veri gorunumu kullanilir."
  };
}

function mapAnnouncementRow(row: {
  id: string;
  title: string;
  content: string;
  audience_scope: Announcement["audience"];
  classroom_id: string | null;
  published_at: string | null;
  created_by: string;
}): Announcement {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    audience: row.audience_scope,
    classroomId: row.classroom_id,
    publishedAt: row.published_at ?? new Date().toISOString(),
    createdBy: row.created_by
  };
}

function mapConversationRow(row: {
  id: string;
  subject: string;
  student_id: string | null;
  parent_id: string;
  teacher_id: string;
  last_message_at: string | null;
}): Conversation {
  return {
    id: row.id,
    subject: row.subject,
    studentId: row.student_id,
    parentId: row.parent_id,
    teacherId: row.teacher_id,
    lastMessageAt: row.last_message_at ?? new Date().toISOString()
  };
}

function mapMessageRow(row: {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string | null;
}): Message {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    body: row.body,
    createdAt: row.created_at ?? new Date().toISOString()
  };
}

function mapEventRow(row: {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  classroom_id: string | null;
}): EventItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    classroomId: row.classroom_id
  };
}

function mapInvoiceRow(row: {
  id: string;
  student_id: string;
  month_label: string;
  amount: number;
  due_date: string;
  status: Invoice["status"];
}): Invoice {
  return {
    id: row.id,
    studentId: row.student_id,
    monthLabel: row.month_label,
    amount: Number(row.amount),
    dueDate: row.due_date,
    status: row.status
  };
}

function mapPaymentRow(row: {
  id: string;
  invoice_id: string;
  amount: number;
  paid_at: string;
  method: string;
  note: string | null;
}): Payment {
  return {
    id: row.id,
    invoiceId: row.invoice_id,
    amount: Number(row.amount),
    paidAt: row.paid_at,
    method: row.method,
    note: row.note
  };
}

function mapStudentRow(row: {
  id: string;
  full_name: string;
  birth_date: string;
  primary_classroom_id: string | null;
  allergy_notes: string | null;
  photo_url: string | null;
}): Student {
  return {
    id: row.id,
    fullName: row.full_name,
    birthDate: row.birth_date,
    classroomId: row.primary_classroom_id ?? "",
    allergyNotes: row.allergy_notes,
    photoUrl: row.photo_url
  };
}

function mapMediaRow(row: {
  id: string;
  student_id: string;
  classroom_id: string;
  uploaded_by: string;
  storage_path: string;
  caption: string | null;
  created_at: string | null;
}): MediaItem {
  return {
    id: row.id,
    studentId: row.student_id,
    classroomId: row.classroom_id,
    uploadedBy: row.uploaded_by,
    filePath: row.storage_path,
    caption: row.caption,
    createdAt: row.created_at ?? new Date().toISOString()
  };
}

async function resolveMediaUrl(supabase: ReturnType<typeof createMobileSupabaseClient>, storagePath: string) {
  const fallback = demoMedia[0]?.filePath ?? "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80";
  if (storagePath.startsWith("http://") || storagePath.startsWith("https://")) {
    return storagePath;
  }

  const { data, error } = await supabase.storage.from("student-media").createSignedUrl(storagePath, 60 * 60);
  if (error || !data?.signedUrl) {
    return fallback;
  }

  return data.signedUrl;
}

export async function getAnnouncements() {
  if (!isSupabaseConfigured()) {
    return demoAnnouncements;
  }

  const supabase = createMobileSupabaseClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, content, audience_scope, classroom_id, published_at, created_by")
    .order("published_at", { ascending: false });

  if (error || !data) {
    return demoAnnouncements;
  }

  return data.map(mapAnnouncementRow);
}

export async function getEvents() {
  if (!isSupabaseConfigured()) {
    return demoEvents;
  }

  const supabase = createMobileSupabaseClient();
  const { data, error } = await supabase
    .from("events")
    .select("id, title, description, starts_at, ends_at, classroom_id")
    .order("starts_at", { ascending: true });

  if (error || !data) {
    return demoEvents;
  }

  return data.map(mapEventRow);
}

export async function getMessageFeed() {
  if (!isSupabaseConfigured()) {
    return {
      conversations: demoConversations,
      messages: demoMessages,
      isDemo: true
    };
  }

  const supabase = createMobileSupabaseClient();
  const { data: conversationsData, error: conversationsError } = await supabase
    .from("conversations")
    .select("id, subject, student_id, parent_id, teacher_id, last_message_at")
    .order("last_message_at", { ascending: false });

  if (conversationsError || !conversationsData) {
    return {
      conversations: demoConversations,
      messages: demoMessages,
      isDemo: true
    };
  }

  const conversations = conversationsData.map(mapConversationRow);
  if (!conversations.length) {
    return {
      conversations: [],
      messages: [],
      isDemo: false
    };
  }

  const conversationIds = conversations.map((item) => item.id);
  const { data: messagesData, error: messagesError } = await supabase
    .from("messages")
    .select("id, conversation_id, sender_id, body, created_at")
    .in("conversation_id", conversationIds)
    .order("created_at", { ascending: true });

  if (messagesError || !messagesData) {
    return {
      conversations: demoConversations,
      messages: demoMessages,
      isDemo: true
    };
  }

  return {
    conversations,
    messages: messagesData.map(mapMessageRow),
    isDemo: false
  };
}

export async function getParentFinanceOverview() {
  if (!isSupabaseConfigured()) {
    return {
      invoices: demoInvoices.filter((invoice) => invoice.studentId === "student-1"),
      payments: demoPayments,
      isDemo: true
    };
  }

  const supabase = createMobileSupabaseClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      invoices: demoInvoices.filter((invoice) => invoice.studentId === "student-1"),
      payments: demoPayments,
      isDemo: true
    };
  }

  const { data: links, error: linksError } = await supabase.from("student_parents").select("student_id").eq("parent_id", user.id);

  if (linksError || !links) {
    return {
      invoices: demoInvoices.filter((invoice) => invoice.studentId === "student-1"),
      payments: demoPayments,
      isDemo: true
    };
  }

  const studentLinks = links as Array<{ student_id: string }>;
  const studentIds = studentLinks.map((item) => item.student_id);
  if (!studentIds.length) {
    return {
      invoices: [],
      payments: [],
      isDemo: false
    };
  }

  const { data: invoicesData, error: invoicesError } = await supabase
    .from("invoices")
    .select("id, student_id, month_label, amount, due_date, status")
    .in("student_id", studentIds)
    .order("due_date", { ascending: false });

  if (invoicesError || !invoicesData) {
    return {
      invoices: demoInvoices.filter((invoice) => invoice.studentId === "student-1"),
      payments: demoPayments,
      isDemo: true
    };
  }

  const invoices = invoicesData.map(mapInvoiceRow);
  const invoiceIds = invoices.map((item) => item.id);
  if (!invoiceIds.length) {
    return {
      invoices,
      payments: [],
      isDemo: false
    };
  }

  const { data: paymentsData, error: paymentsError } = await supabase
    .from("payments")
    .select("id, invoice_id, amount, paid_at, method, note")
    .in("invoice_id", invoiceIds)
    .order("paid_at", { ascending: false });

  if (paymentsError || !paymentsData) {
    return {
      invoices,
      payments: [],
      isDemo: false
    };
  }

  return {
    invoices,
    payments: paymentsData.map(mapPaymentRow),
    isDemo: false
  };
}

export async function getScopedMedia() {
  if (!isSupabaseConfigured()) {
    return demoMedia;
  }

  const supabase = createMobileSupabaseClient();
  const { data, error } = await supabase
    .from("media")
    .select("id, student_id, classroom_id, uploaded_by, storage_path, caption, created_at")
    .order("created_at", { ascending: false });

  if (error || !data) {
    return demoMedia;
  }

  return Promise.all(
    data.map(async (row) => {
      const item = mapMediaRow(row);
      return {
        ...item,
        filePath: await resolveMediaUrl(supabase, item.filePath)
      };
    })
  );
}

export async function getParentChildOverview() {
  if (!isSupabaseConfigured()) {
    return {
      student: demoStudents[0],
      media: demoMedia,
      events: demoEvents,
      isDemo: true
    };
  }

  const supabase = createMobileSupabaseClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      student: demoStudents[0],
      media: demoMedia,
      events: demoEvents,
      isDemo: true
    };
  }

  const { data: links, error: linksError } = await supabase
    .from("student_parents")
    .select("student_id, is_primary")
    .eq("parent_id", user.id)
    .order("is_primary", { ascending: false });

  if (linksError || !links?.length) {
    return {
      student: null,
      media: [],
      events: await getEvents(),
      isDemo: false
    };
  }

  const primaryStudentId = (links as Array<{ student_id: string }>)[0]?.student_id;
  const { data: studentRow, error: studentError } = await supabase
    .from("students")
    .select("id, full_name, birth_date, primary_classroom_id, allergy_notes, photo_url")
    .eq("id", primaryStudentId)
    .maybeSingle();

  const events = await getEvents();
  if (studentError || !studentRow) {
    return {
      student: null,
      media: [],
      events,
      isDemo: false
    };
  }

  const { data: mediaRows, error: mediaError } = await supabase
    .from("media")
    .select("id, student_id, classroom_id, uploaded_by, storage_path, caption, created_at")
    .eq("student_id", primaryStudentId)
    .order("created_at", { ascending: false });

  return {
    student: mapStudentRow(studentRow),
    media:
      mediaError || !mediaRows
        ? []
        : await Promise.all(
            mediaRows.map(async (row) => {
              const item = mapMediaRow(row);
              return {
                ...item,
                filePath: await resolveMediaUrl(supabase, item.filePath)
              };
            })
          ),
    events,
    isDemo: false
  };
}

export async function getAdminDashboard(): Promise<DashboardSnapshot & { isDemo?: boolean; note?: string }> {
  if (!isSupabaseConfigured()) {
    return { ...demoDashboard, ...notReadyReason() };
  }

  return demoDashboard;
}

export async function getAdminDatasets() {
  return {
    profiles: demoProfiles,
    classrooms: demoClassrooms,
    students: demoStudents,
    announcements: demoAnnouncements,
    menus: demoMenus,
    events: demoEvents,
    invoices: demoInvoices,
    payments: demoPayments,
    media: demoMedia,
    conversations: demoConversations,
    messages: demoMessages
  };
}

export async function getParentOverview() {
  const [announcements, events] = await Promise.all([getAnnouncements(), getEvents()]);

  return {
    student: demoStudents[0],
    dailyLog: demoDailyLogs[0],
    attendance: {
      status: "present",
      label: "Bugun yoklamada var"
    },
    announcements,
    menu: demoMenus[0],
    events,
    invoices: demoInvoices.filter((invoice) => invoice.studentId === "student-1"),
    payments: demoPayments
  };
}

export async function getTeacherOverview() {
  const [announcements, events, feed, media] = await Promise.all([getAnnouncements(), getEvents(), getMessageFeed(), getScopedMedia()]);

  return {
    classroom: demoClassrooms[0],
    students: demoStudents.filter((student) => student.classroomId === "class-1"),
    attendance: demoAttendanceSubset(),
    logs: demoDailyLogs,
    events,
    media,
    announcements,
    conversations: feed.conversations,
    messages: feed.messages
  };
}

function demoAttendanceSubset() {
  return [
    { studentId: "student-1", fullName: "Deniz Kaya", status: "present", updatedAt: "08:45" },
    { studentId: "student-3", fullName: "Aras Demir", status: "absent", updatedAt: "08:50" }
  ];
}
