"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { announcementSchema, eventSchema, invoiceSchema, studentSchema } from "@myfriendskids/validation";
import { createServerAdminClient, createServerSupabaseClient } from "@/lib/supabase-server";

type AdminRoleRow = {
  role_key: "admin" | "teacher" | "parent";
};

function buildRedirect(path: string, status: "created" | "error", message?: string): never {
  const params = new URLSearchParams({ status });

  if (message) {
    params.set("message", message);
  }

  redirect(`${path}?${params.toString()}`);
}

function normalizeOptionalValue(value: string | File | null) {
  const parsed = typeof value === "string" ? value.trim() : "";
  return parsed.length ? parsed : null;
}

function normalizeRequiredValue(value: string | File | null) {
  const parsed = normalizeOptionalValue(value);
  return parsed ?? "";
}

function parsePositiveNumber(value: string | File | null) {
  const parsed = Number(normalizeRequiredValue(value).replace(",", "."));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function normalizeEmail(value: string | File | null) {
  return normalizeRequiredValue(value).toLowerCase();
}

function toIsoDateTime(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.valueOf()) ? null : parsed.toISOString();
}

async function uploadMediaFile(file: File, studentId: string) {
  const admin = createServerAdminClient();
  const extensionFromName = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() : null;
  const extensionFromType = file.type.split("/").pop()?.toLowerCase() ?? null;
  const extension = extensionFromName ?? extensionFromType ?? "jpg";
  const safeExtension = extension.replace(/[^a-z0-9]/gi, "") || "jpg";
  const objectPath = `${studentId}/${Date.now()}-${crypto.randomUUID()}.${safeExtension}`;
  const arrayBuffer = await file.arrayBuffer();
  const fileBuffer = Buffer.from(arrayBuffer);

  const { error } = await admin.storage.from("student-media").upload(objectPath, fileBuffer, {
    contentType: file.type || "application/octet-stream",
    upsert: false
  });

  if (error) {
    throw new Error(error.message);
  }

  return objectPath;
}

async function getPushRecipientProfileIds(
  admin: ReturnType<typeof createServerAdminClient>,
  audience: "all" | "parents" | "teachers" | "classroom",
  classroomId: string | null
) {
  if (audience === "classroom") {
    if (!classroomId) {
      return [];
    }

    const [{ data: teacherRows }, { data: studentRows }] = await Promise.all([
      admin.from("teacher_classrooms").select("teacher_id").eq("classroom_id", classroomId),
      admin.from("students").select("id").eq("primary_classroom_id", classroomId).eq("is_active", true)
    ]);

    const studentIds = (studentRows ?? []).map((row: { id: string }) => row.id);
    const { data: parentRows } = studentIds.length
      ? await admin.from("student_parents").select("parent_id").in("student_id", studentIds)
      : { data: [] as Array<{ parent_id: string }> };

    return Array.from(
      new Set([
        ...(teacherRows ?? []).map((row: { teacher_id: string }) => row.teacher_id),
        ...(parentRows ?? []).map((row: { parent_id: string }) => row.parent_id)
      ])
    );
  }

  const roleFilter = audience === "all" ? ["parent", "teacher"] : [audience === "parents" ? "parent" : "teacher"];
  const { data: profileRows } = await admin.from("profiles").select("id").eq("is_active", true).in("role_key", roleFilter);

  return (profileRows ?? []).map((row: { id: string }) => row.id);
}

async function sendExpoPushNotifications(
  admin: ReturnType<typeof createServerAdminClient>,
  options: {
    audience: "all" | "parents" | "teachers" | "classroom";
    classroomId: string | null;
    title: string;
    body: string;
    data?: Record<string, string>;
  }
) {
  const recipientIds = await getPushRecipientProfileIds(admin, options.audience, options.classroomId);
  if (!recipientIds.length) {
    return { sentCount: 0, attempted: false };
  }

  const { data: tokenRows, error: tokenError } = await admin
    .from("device_tokens")
    .select("token")
    .in("profile_id", recipientIds);

  if (tokenError || !tokenRows?.length) {
    return { sentCount: 0, attempted: false };
  }

  const tokens = Array.from(
    new Set(
      tokenRows
        .map((row: { token: string }) => row.token)
        .filter((token) => typeof token === "string" && /Expo(nent)?PushToken\[.+\]/.test(token))
    )
  );

  if (!tokens.length) {
    return { sentCount: 0, attempted: false };
  }

  let sentCount = 0;
  for (let index = 0; index < tokens.length; index += 100) {
    const batch = tokens.slice(index, index + 100).map((token) => ({
      to: token,
      sound: "default",
      title: options.title,
      body: options.body,
      data: options.data ?? {}
    }));

    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip, deflate",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(batch)
    });

    if (!response.ok) {
      continue;
    }

    const payload = (await response.json()) as {
      data?: Array<{ status?: string }>;
    };

    sentCount += (payload.data ?? []).filter((ticket) => ticket.status === "ok").length;
  }

  return { sentCount, attempted: true };
}

async function requireAdminUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role_key")
    .eq("id", user.id)
    .maybeSingle<AdminRoleRow>();

  if (profileError || profile?.role_key !== "admin") {
    redirect("/login");
  }

  return user;
}

async function rollbackAuthUser(userId: string) {
  const admin = createServerAdminClient();
  await admin.auth.admin.deleteUser(userId);
}

export async function createAnnouncementAction(formData: FormData) {
  const user = await requireAdminUser();
  const admin = createServerAdminClient();

  const audience = String(formData.get("audience") ?? "all");
  const classroomId = normalizeOptionalValue(formData.get("classroomId"));
  const sendPush = normalizeOptionalValue(formData.get("sendPush")) === "on";
  const parsed = announcementSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    content: String(formData.get("content") ?? ""),
    audience,
    classroomId: audience === "classroom" ? classroomId : null
  });

  if (!parsed.success) {
    buildRedirect("/announcements", "error", "Duyuru formundaki alanlari kontrol edin.");
  }

  const data = parsed.data;

  if (data.audience === "classroom" && !data.classroomId) {
    buildRedirect("/announcements", "error", "Sinif duyurusu icin bir sinif secin.");
  }

  const { error } = await admin.from("announcements").insert({
    title: data.title,
    content: data.content,
    audience_scope: data.audience,
    classroom_id: data.audience === "classroom" ? data.classroomId : null,
    created_by: user.id,
    published_at: new Date().toISOString()
  } as never);

  if (error) {
    buildRedirect("/announcements", "error", "Duyuru kaydedilemedi.");
  }

  const pushResult = sendPush
    ? await sendExpoPushNotifications(admin, {
        audience: data.audience,
        classroomId: data.audience === "classroom" ? data.classroomId ?? null : null,
        title: data.title,
        body: data.content,
        data: {
          type: "announcement"
        }
      })
    : { attempted: false, sentCount: 0 };

  revalidatePath("/announcements");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect(
    "/announcements",
    "created",
    pushResult.attempted
      ? `Duyuru yayinlandi. ${pushResult.sentCount} cihaza bildirim gonderildi.`
      : "Duyuru yayinlandi."
  );
}

export async function updateAnnouncementAction(formData: FormData) {
  const user = await requireAdminUser();
  const admin = createServerAdminClient();
  const announcementId = normalizeRequiredValue(formData.get("announcementId"));
  const audience = String(formData.get("audience") ?? "all");
  const classroomId = normalizeOptionalValue(formData.get("classroomId"));
  const parsed = announcementSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    content: String(formData.get("content") ?? ""),
    audience,
    classroomId: audience === "classroom" ? classroomId : null
  });

  if (!announcementId || !parsed.success) {
    buildRedirect("/announcements", "error", "Duyuru guncellenemedi.");
  }

  const data = parsed.data;
  const { error } = await admin
    .from("announcements")
    .update({
      title: data.title,
      content: data.content,
      audience_scope: data.audience,
      classroom_id: data.audience === "classroom" ? data.classroomId : null,
      created_by: user.id
    } as never)
    .eq("id", announcementId);

  if (error) {
    buildRedirect("/announcements", "error", "Duyuru guncellenemedi.");
  }

  revalidatePath("/announcements");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/announcements", "created", "Duyuru guncellendi.");
}

export async function createEventAction(formData: FormData) {
  const user = await requireAdminUser();
  const admin = createServerAdminClient();

  const startsAtInput = String(formData.get("startsAt") ?? "");
  const endsAtInput = String(formData.get("endsAt") ?? "");
  const startsAt = toIsoDateTime(startsAtInput);
  const endsAt = toIsoDateTime(endsAtInput);
  const classroomId = normalizeOptionalValue(formData.get("classroomId"));
  const sendPush = normalizeOptionalValue(formData.get("sendPush")) === "on";

  const parsed = eventSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    description: normalizeOptionalValue(formData.get("description")),
    startsAt: startsAtInput,
    endsAt: endsAtInput,
    classroomId
  });

  if (!parsed.success || !startsAt || !endsAt) {
    buildRedirect("/events", "error", "Etkinlik alanlarini kontrol edin.");
  }

  const data = parsed.data;
  const startsAtIso = startsAt;
  const endsAtIso = endsAt;

  if (new Date(endsAtIso) <= new Date(startsAtIso)) {
    buildRedirect("/events", "error", "Bitis tarihi baslangictan sonra olmali.");
  }

  const { error } = await admin.from("events").insert({
    title: data.title,
    description: data.description,
    starts_at: startsAtIso,
    ends_at: endsAtIso,
    classroom_id: data.classroomId,
    created_by: user.id
  } as never);

  if (error) {
    buildRedirect("/events", "error", "Etkinlik kaydedilemedi.");
  }

  const pushResult = sendPush
    ? await sendExpoPushNotifications(admin, {
        audience: data.classroomId ? "classroom" : "all",
        classroomId: data.classroomId ?? null,
        title: data.title,
        body: data.description ?? "Yeni bir etkinlik takvime eklendi.",
        data: {
          type: "event",
          startsAt: startsAtIso
        }
      })
    : { attempted: false, sentCount: 0 };

  revalidatePath("/events");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect(
    "/events",
    "created",
    pushResult.attempted
      ? `Etkinlik takvime eklendi. ${pushResult.sentCount} cihaza bildirim gonderildi.`
      : "Etkinlik takvime eklendi."
  );
}

export async function updateEventAction(formData: FormData) {
  const user = await requireAdminUser();
  const admin = createServerAdminClient();
  const eventId = normalizeRequiredValue(formData.get("eventId"));
  const startsAtInput = String(formData.get("startsAt") ?? "");
  const endsAtInput = String(formData.get("endsAt") ?? "");
  const startsAt = toIsoDateTime(startsAtInput);
  const endsAt = toIsoDateTime(endsAtInput);
  const classroomId = normalizeOptionalValue(formData.get("classroomId"));

  const parsed = eventSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    description: normalizeOptionalValue(formData.get("description")),
    startsAt: startsAtInput,
    endsAt: endsAtInput,
    classroomId
  });

  if (!eventId || !parsed.success || !startsAt || !endsAt) {
    buildRedirect("/events", "error", "Etkinlik guncellenemedi.");
  }

  const data = parsed.data;
  const { error } = await admin
    .from("events")
    .update({
      title: data.title,
      description: data.description,
      starts_at: startsAt,
      ends_at: endsAt,
      classroom_id: data.classroomId,
      created_by: user.id
    } as never)
    .eq("id", eventId);

  if (error) {
    buildRedirect("/events", "error", "Etkinlik guncellenemedi.");
  }

  revalidatePath("/events");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/events", "created", "Etkinlik guncellendi.");
}

export async function createStudentAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();

  const parsed = studentSchema.safeParse({
    fullName: String(formData.get("fullName") ?? ""),
    birthDate: String(formData.get("birthDate") ?? ""),
    classroomId: String(formData.get("classroomId") ?? ""),
    allergyNotes: normalizeOptionalValue(formData.get("allergyNotes"))
  });

  if (!parsed.success) {
    buildRedirect("/students", "error", "Ogrenci formundaki alanlari kontrol edin.");
  }

  const data = parsed.data;

  const { data: student, error: studentError } = await admin
    .from("students")
    .insert({
      full_name: data.fullName,
      birth_date: data.birthDate,
      primary_classroom_id: data.classroomId,
      allergy_notes: data.allergyNotes
    } as never)
    .select("id")
    .single<{ id: string }>();

  if (studentError || !student?.id) {
    buildRedirect("/students", "error", "Ogrenci kaydedilemedi.");
  }

  const studentId = student.id;

  const { error: enrollmentError } = await admin.from("enrollments").insert({
    student_id: studentId,
    classroom_id: data.classroomId,
    start_date: new Date().toISOString().slice(0, 10),
    status: "active"
  } as never);

  if (enrollmentError) {
    buildRedirect("/students", "error", "Ogrenci kaydi olustu ama sinif baglantisi kurulamadI.");
  }

  revalidatePath("/students");
  revalidatePath("/classrooms");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/students", "created", "Ogrenci kaydi eklendi.");
}

export async function updateStudentAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const studentId = normalizeRequiredValue(formData.get("studentId"));
  const parsed = studentSchema.safeParse({
    fullName: String(formData.get("fullName") ?? ""),
    birthDate: String(formData.get("birthDate") ?? ""),
    classroomId: String(formData.get("classroomId") ?? ""),
    allergyNotes: normalizeOptionalValue(formData.get("allergyNotes"))
  });

  if (!studentId || !parsed.success) {
    buildRedirect("/students", "error", "Ogrenci guncellenemedi.");
  }

  const data = parsed.data;
  const currentDate = new Date().toISOString().slice(0, 10);
  const { error: updateError } = await admin
    .from("students")
    .update({
      full_name: data.fullName,
      birth_date: data.birthDate,
      primary_classroom_id: data.classroomId,
      allergy_notes: data.allergyNotes,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", studentId);

  if (updateError) {
    buildRedirect("/students", "error", "Ogrenci guncellenemedi.");
  }

  const { data: activeEnrollment } = await admin
    .from("enrollments")
    .select("id, classroom_id")
    .eq("student_id", studentId)
    .eq("status", "active")
    .order("start_date", { ascending: false })
    .limit(1)
    .maybeSingle<{ id: string; classroom_id: string }>();

  if (!activeEnrollment || activeEnrollment.classroom_id !== data.classroomId) {
    if (activeEnrollment?.id) {
      await admin
        .from("enrollments")
        .update({
          status: "inactive",
          end_date: currentDate
        } as never)
        .eq("id", activeEnrollment.id);
    }

    await admin.from("enrollments").insert({
      student_id: studentId,
      classroom_id: data.classroomId,
      start_date: currentDate,
      status: "active"
    } as never);
  }

  revalidatePath("/students");
  revalidatePath("/classrooms");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/students", "created", "Ogrenci guncellendi.");
}

export async function createClassroomAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();

  const name = normalizeRequiredValue(formData.get("name"));
  const ageGroup = normalizeRequiredValue(formData.get("ageGroup"));
  const capacity = Number(normalizeRequiredValue(formData.get("capacity")));

  if (name.length < 2 || ageGroup.length < 2 || !Number.isInteger(capacity) || capacity < 1) {
    buildRedirect("/classrooms", "error", "Sinif alanlarini kontrol edin.");
  }

  const { error } = await admin.from("classrooms").insert({
    name,
    age_group: ageGroup,
    capacity
  } as never);

  if (error) {
    buildRedirect("/classrooms", "error", "Sinif kaydedilemedi.");
  }

  revalidatePath("/classrooms");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/classrooms", "created", "Sinif kaydi eklendi.");
}

export async function updateClassroomAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const classroomId = normalizeRequiredValue(formData.get("classroomId"));
  const name = normalizeRequiredValue(formData.get("name"));
  const ageGroup = normalizeRequiredValue(formData.get("ageGroup"));
  const capacity = Number(normalizeRequiredValue(formData.get("capacity")));

  if (!classroomId || name.length < 2 || ageGroup.length < 2 || !Number.isInteger(capacity) || capacity < 1) {
    buildRedirect("/classrooms", "error", "Sinif alanlarini kontrol edin.");
  }

  const { error } = await admin
    .from("classrooms")
    .update({
      name,
      age_group: ageGroup,
      capacity,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", classroomId);

  if (error) {
    buildRedirect("/classrooms", "error", "Sinif guncellenemedi.");
  }

  revalidatePath("/classrooms");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/classrooms", "created", "Sinif guncellendi.");
}

export async function createInvoiceAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();

  const amount = parsePositiveNumber(formData.get("amount"));
  const parsed = invoiceSchema.safeParse({
    studentId: normalizeRequiredValue(formData.get("studentId")),
    monthLabel: normalizeRequiredValue(formData.get("monthLabel")),
    amount: amount ?? 0,
    dueDate: normalizeRequiredValue(formData.get("dueDate")),
    status: normalizeRequiredValue(formData.get("status"))
  });
  const note = normalizeOptionalValue(formData.get("note"));

  if (!parsed.success || !amount) {
    buildRedirect("/finance", "error", "Aidat formundaki alanlari kontrol edin.");
  }

  const { error } = await admin.from("invoices").insert({
    student_id: parsed.data.studentId,
    month_label: parsed.data.monthLabel,
    amount,
    due_date: parsed.data.dueDate,
    status: parsed.data.status,
    note
  } as never);

  if (error) {
    buildRedirect("/finance", "error", "Aidat kaydi olusturulamadi.");
  }

  revalidatePath("/finance");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/finance", "created", "Aidat kaydi eklendi.");
}

export async function updateInvoiceAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const invoiceId = normalizeRequiredValue(formData.get("invoiceId"));
  const amount = parsePositiveNumber(formData.get("amount"));
  const parsed = invoiceSchema.safeParse({
    studentId: normalizeRequiredValue(formData.get("studentId")),
    monthLabel: normalizeRequiredValue(formData.get("monthLabel")),
    amount: amount ?? 0,
    dueDate: normalizeRequiredValue(formData.get("dueDate")),
    status: normalizeRequiredValue(formData.get("status"))
  });
  const note = normalizeOptionalValue(formData.get("note"));

  if (!invoiceId || !parsed.success || !amount) {
    buildRedirect("/finance", "error", "Aidat formundaki alanlari kontrol edin.");
  }

  const { error } = await admin
    .from("invoices")
    .update({
      student_id: parsed.data.studentId,
      month_label: parsed.data.monthLabel,
      amount,
      due_date: parsed.data.dueDate,
      status: parsed.data.status,
      note
    } as never)
    .eq("id", invoiceId);

  if (error) {
    buildRedirect("/finance", "error", "Aidat kaydi guncellenemedi.");
  }

  revalidatePath("/finance");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/finance", "created", "Aidat kaydi guncellendi.");
}

export async function createPaymentAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();

  const invoiceId = normalizeRequiredValue(formData.get("invoiceId"));
  const amount = parsePositiveNumber(formData.get("amount"));
  const paidAt = toIsoDateTime(normalizeRequiredValue(formData.get("paidAt")));
  const method = normalizeRequiredValue(formData.get("method"));
  const note = normalizeOptionalValue(formData.get("note"));

  if (!invoiceId || !amount || !paidAt || method.length < 2) {
    buildRedirect("/finance", "error", "Odeme formundaki alanlari kontrol edin.");
  }

  const { error } = await admin.from("payments").insert({
    invoice_id: invoiceId,
    amount,
    paid_at: paidAt,
    method,
    note
  } as never);

  if (error) {
    buildRedirect("/finance", "error", "Odeme kaydi olusturulamadi.");
  }

  revalidatePath("/finance");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/finance", "created", "Odeme kaydi eklendi.");
}

export async function updatePaymentAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const paymentId = normalizeRequiredValue(formData.get("paymentId"));
  const invoiceId = normalizeRequiredValue(formData.get("invoiceId"));
  const amount = parsePositiveNumber(formData.get("amount"));
  const paidAt = toIsoDateTime(normalizeRequiredValue(formData.get("paidAt")));
  const method = normalizeRequiredValue(formData.get("method"));
  const note = normalizeOptionalValue(formData.get("note"));

  if (!paymentId || !invoiceId || !amount || !paidAt || method.length < 2) {
    buildRedirect("/finance", "error", "Odeme formundaki alanlari kontrol edin.");
  }

  const { error } = await admin
    .from("payments")
    .update({
      invoice_id: invoiceId,
      amount,
      paid_at: paidAt,
      method,
      note
    } as never)
    .eq("id", paymentId);

  if (error) {
    buildRedirect("/finance", "error", "Odeme kaydi guncellenemedi.");
  }

  revalidatePath("/finance");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/finance", "created", "Odeme kaydi guncellendi.");
}

export async function createParentAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();

  const fullName = normalizeRequiredValue(formData.get("fullName"));
  const email = normalizeEmail(formData.get("email"));
  const password = normalizeRequiredValue(formData.get("password"));
  const phone = normalizeOptionalValue(formData.get("phone"));
  const emergencyContactName = normalizeOptionalValue(formData.get("emergencyContactName"));
  const emergencyContactPhone = normalizeOptionalValue(formData.get("emergencyContactPhone"));
  const studentId = normalizeOptionalValue(formData.get("studentId"));
  const relationship = normalizeOptionalValue(formData.get("relationship")) ?? "Veli";
  const isPrimary = normalizeOptionalValue(formData.get("isPrimary")) === "on";

  if (fullName.length < 3 || !email.includes("@") || password.length < 8) {
    buildRedirect("/parents", "error", "Veli formundaki alanlari kontrol edin.");
  }

  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
      role_key: "parent"
    }
  });

  if (authError || !authData.user) {
    buildRedirect("/parents", "error", "Veli hesabi olusturulamadi.");
  }

  const authUserId = authData.user.id;

  const { error: profileError } = await admin.from("profiles").insert({
    id: authUserId,
    role_key: "parent",
    full_name: fullName,
    email,
    phone
  } as never);

  if (profileError) {
    await rollbackAuthUser(authUserId);
    buildRedirect("/parents", "error", "Veli profili kaydedilemedi.");
  }

  const { error: parentError } = await admin.from("parents").insert({
    id: authUserId,
    emergency_contact_name: emergencyContactName,
    emergency_contact_phone: emergencyContactPhone
  } as never);

  if (parentError) {
    await rollbackAuthUser(authUserId);
    buildRedirect("/parents", "error", "Veli detaylari kaydedilemedi.");
  }

  if (studentId) {
    const { error: linkError } = await admin.from("student_parents").insert({
      student_id: studentId,
      parent_id: authUserId,
      relationship,
      is_primary: isPrimary
    } as never);

    if (linkError) {
      await rollbackAuthUser(authUserId);
      buildRedirect("/parents", "error", "Veli olustu ancak ogrenci baglantisi kaydedilemedi.");
    }
  }

  revalidatePath("/parents");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/parents", "created", "Veli hesabi olusturuldu.");
}

export async function updateParentAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const parentId = normalizeRequiredValue(formData.get("parentId"));
  const fullName = normalizeRequiredValue(formData.get("fullName"));
  const email = normalizeEmail(formData.get("email"));
  const password = normalizeOptionalValue(formData.get("password"));
  const phone = normalizeOptionalValue(formData.get("phone"));
  const emergencyContactName = normalizeOptionalValue(formData.get("emergencyContactName"));
  const emergencyContactPhone = normalizeOptionalValue(formData.get("emergencyContactPhone"));
  const studentId = normalizeOptionalValue(formData.get("studentId"));
  const relationship = normalizeOptionalValue(formData.get("relationship")) ?? "Veli";
  const isPrimary = normalizeOptionalValue(formData.get("isPrimary")) === "on";

  if (!parentId || fullName.length < 3 || !email.includes("@")) {
    buildRedirect("/parents", "error", "Veli formundaki alanlari kontrol edin.");
  }

  const { error: authError } = await admin.auth.admin.updateUserById(parentId, {
    email,
    password: password ?? undefined,
    user_metadata: {
      full_name: fullName,
      role_key: "parent"
    }
  });

  if (authError) {
    buildRedirect("/parents", "error", "Veli auth bilgileri guncellenemedi.");
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({
      full_name: fullName,
      email,
      phone,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", parentId);

  if (profileError) {
    buildRedirect("/parents", "error", "Veli profili guncellenemedi.");
  }

  const { error: parentError } = await admin
    .from("parents")
    .update({
      emergency_contact_name: emergencyContactName,
      emergency_contact_phone: emergencyContactPhone
    } as never)
    .eq("id", parentId);

  if (parentError) {
    buildRedirect("/parents", "error", "Veli detaylari guncellenemedi.");
  }

  if (studentId) {
    const { data: existingLink } = await admin
      .from("student_parents")
      .select("student_id")
      .eq("parent_id", parentId)
      .eq("student_id", studentId)
      .maybeSingle<{ student_id: string }>();

    if (isPrimary) {
      await admin
        .from("student_parents")
        .update({ is_primary: false } as never)
        .eq("parent_id", parentId);
    }

    if (existingLink?.student_id) {
      await admin
        .from("student_parents")
        .update({
          relationship,
          is_primary: isPrimary
        } as never)
        .eq("parent_id", parentId)
        .eq("student_id", studentId);
    } else {
      await admin.from("student_parents").insert({
        student_id: studentId,
        parent_id: parentId,
        relationship,
        is_primary: isPrimary
      } as never);
    }
  }

  revalidatePath("/parents");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/parents", "created", "Veli hesabi guncellendi.");
}

export async function createTeacherAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();

  const fullName = normalizeRequiredValue(formData.get("fullName"));
  const email = normalizeEmail(formData.get("email"));
  const password = normalizeRequiredValue(formData.get("password"));
  const phone = normalizeOptionalValue(formData.get("phone"));
  const branch = normalizeOptionalValue(formData.get("branch"));
  const hiredAt = normalizeOptionalValue(formData.get("hiredAt"));
  const classroomId = normalizeOptionalValue(formData.get("classroomId"));

  if (fullName.length < 3 || !email.includes("@") || password.length < 8) {
    buildRedirect("/teachers", "error", "Ogretmen formundaki alanlari kontrol edin.");
  }

  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
      role_key: "teacher"
    }
  });

  if (authError || !authData.user) {
    buildRedirect("/teachers", "error", "Ogretmen hesabi olusturulamadi.");
  }

  const authUserId = authData.user.id;

  const { error: profileError } = await admin.from("profiles").insert({
    id: authUserId,
    role_key: "teacher",
    full_name: fullName,
    email,
    phone
  } as never);

  if (profileError) {
    await rollbackAuthUser(authUserId);
    buildRedirect("/teachers", "error", "Ogretmen profili kaydedilemedi.");
  }

  const { error: teacherError } = await admin.from("teachers").insert({
    id: authUserId,
    branch,
    hired_at: hiredAt
  } as never);

  if (teacherError) {
    await rollbackAuthUser(authUserId);
    buildRedirect("/teachers", "error", "Ogretmen detaylari kaydedilemedi.");
  }

  if (classroomId) {
    const { error: assignmentError } = await admin.from("teacher_classrooms").insert({
      teacher_id: authUserId,
      classroom_id: classroomId
    } as never);

    if (assignmentError) {
      await rollbackAuthUser(authUserId);
      buildRedirect("/teachers", "error", "Ogretmen olustu ancak sinif atamasi yapilamadi.");
    }
  }

  revalidatePath("/teachers");
  revalidatePath("/classrooms");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/teachers", "created", "Ogretmen hesabi olusturuldu.");
}

export async function updateTeacherAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const teacherId = normalizeRequiredValue(formData.get("teacherId"));
  const fullName = normalizeRequiredValue(formData.get("fullName"));
  const email = normalizeEmail(formData.get("email"));
  const password = normalizeOptionalValue(formData.get("password"));
  const phone = normalizeOptionalValue(formData.get("phone"));
  const branch = normalizeOptionalValue(formData.get("branch"));
  const hiredAt = normalizeOptionalValue(formData.get("hiredAt"));
  const classroomId = normalizeOptionalValue(formData.get("classroomId"));

  if (!teacherId || fullName.length < 3 || !email.includes("@")) {
    buildRedirect("/teachers", "error", "Ogretmen formundaki alanlari kontrol edin.");
  }

  const { error: authError } = await admin.auth.admin.updateUserById(teacherId, {
    email,
    password: password ?? undefined,
    user_metadata: {
      full_name: fullName,
      role_key: "teacher"
    }
  });

  if (authError) {
    buildRedirect("/teachers", "error", "Ogretmen auth bilgileri guncellenemedi.");
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({
      full_name: fullName,
      email,
      phone,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", teacherId);

  if (profileError) {
    buildRedirect("/teachers", "error", "Ogretmen profili guncellenemedi.");
  }

  const { error: teacherError } = await admin
    .from("teachers")
    .update({
      branch,
      hired_at: hiredAt
    } as never)
    .eq("id", teacherId);

  if (teacherError) {
    buildRedirect("/teachers", "error", "Ogretmen detaylari guncellenemedi.");
  }

  await admin.from("teacher_classrooms").delete().eq("teacher_id", teacherId);

  if (classroomId) {
    const { error: assignmentError } = await admin.from("teacher_classrooms").insert({
      teacher_id: teacherId,
      classroom_id: classroomId
    } as never);

    if (assignmentError) {
      buildRedirect("/teachers", "error", "Sinif atamasi guncellenemedi.");
    }
  }

  revalidatePath("/teachers");
  revalidatePath("/classrooms");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/teachers", "created", "Ogretmen hesabi guncellendi.");
}

export async function createMediaAction(formData: FormData) {
  const user = await requireAdminUser();
  const admin = createServerAdminClient();

  const studentId = normalizeRequiredValue(formData.get("studentId"));
  const classroomId = normalizeRequiredValue(formData.get("classroomId"));
  const fileUrl = normalizeOptionalValue(formData.get("fileUrl"));
  const file = formData.get("file");
  const caption = normalizeOptionalValue(formData.get("caption"));

  if (!studentId || !classroomId) {
    buildRedirect("/media", "error", "Medya formundaki alanlari kontrol edin.");
  }

  let storagePath = fileUrl ?? "";

  if (file instanceof File && file.size > 0) {
    try {
      storagePath = await uploadMediaFile(file, studentId);
    } catch {
      buildRedirect("/media", "error", "Dosya yuklenemedi.");
    }
  }

  if (!storagePath || (!storagePath.startsWith("http") && !storagePath.includes("/"))) {
    buildRedirect("/media", "error", "Medya formundaki alanlari kontrol edin.");
  }

  const { error } = await admin.from("media").insert({
    student_id: studentId,
    classroom_id: classroomId,
    uploaded_by: user.id,
    storage_path: storagePath,
    caption
  } as never);

  if (error) {
    buildRedirect("/media", "error", "Medya kaydi olusturulamadi.");
  }

  revalidatePath("/media");
  revalidatePath("/dashboard");
  buildRedirect("/media", "created", "Medya kaydi eklendi.");
}

export async function updateMediaAction(formData: FormData) {
  const user = await requireAdminUser();
  const admin = createServerAdminClient();
  const mediaId = normalizeRequiredValue(formData.get("mediaId"));
  const studentId = normalizeOptionalValue(formData.get("studentId"));
  const classroomId = normalizeOptionalValue(formData.get("classroomId"));
  const fileUrl = normalizeOptionalValue(formData.get("fileUrl"));
  const file = formData.get("file");
  const caption = normalizeOptionalValue(formData.get("caption"));

  if (!mediaId) {
    buildRedirect("/media", "error", "Medya formundaki alanlari kontrol edin.");
  }

  const { data: existingMedia, error: existingMediaError } = await admin
    .from("media")
    .select("student_id, classroom_id, storage_path")
    .eq("id", mediaId)
    .maybeSingle<{ student_id: string; classroom_id: string; storage_path: string }>();

  if (existingMediaError || !existingMedia) {
    buildRedirect("/media", "error", "Duzenlenecek medya kaydi bulunamadi.");
  }

  const nextStudentId = studentId ?? existingMedia.student_id;
  const nextClassroomId = classroomId ?? existingMedia.classroom_id;
  let nextFileUrl = fileUrl ?? existingMedia.storage_path;

  if (file instanceof File && file.size > 0) {
    try {
      nextFileUrl = await uploadMediaFile(file, nextStudentId);
      if (!existingMedia.storage_path.startsWith("http")) {
        await admin.storage.from("student-media").remove([existingMedia.storage_path]);
      }
    } catch {
      buildRedirect("/media", "error", "Dosya yuklenemedi.");
    }
  }

  if (!nextStudentId || !nextClassroomId || (!nextFileUrl.startsWith("http") && !nextFileUrl.includes("/"))) {
    buildRedirect("/media", "error", "Medya formundaki alanlari kontrol edin.");
  }

  const { error } = await admin
    .from("media")
    .update({
      student_id: nextStudentId,
      classroom_id: nextClassroomId,
      uploaded_by: user.id,
      storage_path: nextFileUrl,
      caption
    } as never)
    .eq("id", mediaId);

  if (error) {
    buildRedirect("/media", "error", "Medya kaydi guncellenemedi.");
  }

  revalidatePath("/media");
  revalidatePath("/dashboard");
  buildRedirect("/media", "created", "Medya kaydi guncellendi.");
}

export async function deleteAnnouncementAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const announcementId = normalizeRequiredValue(formData.get("announcementId"));

  if (!announcementId) {
    buildRedirect("/announcements", "error", "Silinecek duyuru bulunamadi.");
  }

  const { error } = await admin.from("announcements").delete().eq("id", announcementId);
  if (error) {
    buildRedirect("/announcements", "error", "Duyuru silinemedi.");
  }

  revalidatePath("/announcements");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/announcements", "created", "Duyuru silindi.");
}

export async function deleteEventAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const eventId = normalizeRequiredValue(formData.get("eventId"));

  if (!eventId) {
    buildRedirect("/events", "error", "Silinecek etkinlik bulunamadi.");
  }

  const { error } = await admin.from("events").delete().eq("id", eventId);
  if (error) {
    buildRedirect("/events", "error", "Etkinlik silinemedi.");
  }

  revalidatePath("/events");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/events", "created", "Etkinlik silindi.");
}

export async function deleteStudentAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const studentId = normalizeRequiredValue(formData.get("studentId"));

  if (!studentId) {
    buildRedirect("/students", "error", "Silinecek ogrenci bulunamadi.");
  }

  const { error } = await admin.from("students").delete().eq("id", studentId);
  if (error) {
    buildRedirect("/students", "error", "Ogrenci silinemedi.");
  }

  revalidatePath("/students");
  revalidatePath("/parents");
  revalidatePath("/finance");
  revalidatePath("/media");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/students", "created", "Ogrenci silindi.");
}

export async function archiveClassroomAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const classroomId = normalizeRequiredValue(formData.get("classroomId"));

  if (!classroomId) {
    buildRedirect("/classrooms", "error", "Pasife alinacak sinif bulunamadi.");
  }

  const { error } = await admin
    .from("classrooms")
    .update({
      is_active: false,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", classroomId);

  if (error) {
    buildRedirect("/classrooms", "error", "Sinif pasife alinamadi.");
  }

  revalidatePath("/classrooms");
  revalidatePath("/teachers");
  revalidatePath("/students");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/classrooms", "created", "Sinif pasife alindi.");
}

export async function deleteInvoiceAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const invoiceId = normalizeRequiredValue(formData.get("invoiceId"));

  if (!invoiceId) {
    buildRedirect("/finance", "error", "Silinecek aidat bulunamadi.");
  }

  const { error } = await admin.from("invoices").delete().eq("id", invoiceId);
  if (error) {
    buildRedirect("/finance", "error", "Aidat kaydi silinemedi.");
  }

  revalidatePath("/finance");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/finance", "created", "Aidat kaydi silindi.");
}

export async function deletePaymentAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const paymentId = normalizeRequiredValue(formData.get("paymentId"));

  if (!paymentId) {
    buildRedirect("/finance", "error", "Silinecek odeme bulunamadi.");
  }

  const { error } = await admin.from("payments").delete().eq("id", paymentId);
  if (error) {
    buildRedirect("/finance", "error", "Odeme kaydi silinemedi.");
  }

  revalidatePath("/finance");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/finance", "created", "Odeme kaydi silindi.");
}

export async function deactivateParentAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const parentId = normalizeRequiredValue(formData.get("parentId"));

  if (!parentId) {
    buildRedirect("/parents", "error", "Pasife alinacak veli bulunamadi.");
  }

  const { error } = await admin
    .from("profiles")
    .update({
      is_active: false,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", parentId);

  if (error) {
    buildRedirect("/parents", "error", "Veli hesabi pasife alinamadi.");
  }

  revalidatePath("/parents");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/parents", "created", "Veli hesabi pasife alindi.");
}

export async function deactivateTeacherAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const teacherId = normalizeRequiredValue(formData.get("teacherId"));

  if (!teacherId) {
    buildRedirect("/teachers", "error", "Pasife alinacak ogretmen bulunamadi.");
  }

  const { error } = await admin
    .from("profiles")
    .update({
      is_active: false,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", teacherId);

  if (error) {
    buildRedirect("/teachers", "error", "Ogretmen hesabi pasife alinamadi.");
  }

  revalidatePath("/teachers");
  revalidatePath("/classrooms");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  buildRedirect("/teachers", "created", "Ogretmen hesabi pasife alindi.");
}

export async function deleteMediaAction(formData: FormData) {
  await requireAdminUser();
  const admin = createServerAdminClient();
  const mediaId = normalizeRequiredValue(formData.get("mediaId"));

  if (!mediaId) {
    buildRedirect("/media", "error", "Silinecek medya kaydi bulunamadi.");
  }

  const { error } = await admin.from("media").delete().eq("id", mediaId);
  if (error) {
    buildRedirect("/media", "error", "Medya kaydi silinemedi.");
  }

  revalidatePath("/media");
  revalidatePath("/dashboard");
  buildRedirect("/media", "created", "Medya kaydi silindi.");
}
