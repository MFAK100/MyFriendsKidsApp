import type { AttendanceInput, DailyLogInput } from "@myfriendskids/validation";
import { createMobileSupabaseClient } from "./client";
import { getSupabaseUrl, isSupabaseConfigured } from "./env";

function createMutationClient() {
  return createMobileSupabaseClient();
}

export async function submitAttendanceRecords(records: AttendanceInput[]) {
  if (!isSupabaseConfigured()) {
    return { error: null, mode: "demo" as const };
  }

  const supabase = createMutationClient();
  const payload = records.map((record) => ({
    student_id: record.studentId,
    attendance_date: record.date,
    status: record.status,
    note: record.note ?? null
  }));

  const result = await supabase.from("attendance").upsert(payload as never, {
    onConflict: "student_id,attendance_date"
  });

  return { ...result, mode: "live" as const };
}

export async function submitDailyLog(input: DailyLogInput) {
  if (!isSupabaseConfigured()) {
    return { error: null, mode: "demo" as const };
  }

  const supabase = createMutationClient();
  const result = await supabase.from("daily_logs").upsert(
    {
      student_id: input.studentId,
      log_date: input.date,
      meal_status: input.mealStatus,
      sleep_status: input.sleepStatus,
      toilet_note: input.toiletNote ?? null,
      teacher_note: input.teacherNote ?? null
    } as never,
    {
      onConflict: "student_id,log_date"
    }
  );

  return { ...result, mode: "live" as const };
}

export async function sendConversationMessage(conversationId: string, body: string) {
  if (!isSupabaseConfigured()) {
    return { error: null, mode: "demo" as const };
  }

  const supabase = createMutationClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: userError ?? new Error("Oturum bulunamadi."), mode: "live" as const };
  }

  const result = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    body
  } as never);

  if (!result.error) {
    await supabase.from("conversations").update({ last_message_at: new Date().toISOString() } as never).eq("id", conversationId);
  }

  return { ...result, mode: "live" as const };
}

export async function saveDeviceToken(_profileId: string, token: string, platform: string) {
  if (!isSupabaseConfigured()) {
    return { error: null, mode: "demo" as const };
  }

  const supabase = createMutationClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: userError ?? new Error("Oturum bulunamadi."), mode: "live" as const };
  }

  const result = await supabase.from("device_tokens").upsert(
    {
      profile_id: user.id,
      token,
      platform
    } as never,
    {
      onConflict: "profile_id,token"
    }
  );

  return { ...result, mode: "live" as const };
}
