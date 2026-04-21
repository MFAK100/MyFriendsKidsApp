import { useEffect, useState } from "react";
import { getTeacherOverview, submitAttendanceRecords, submitDailyLog } from "@myfriendskids/api";
import { attendanceSchema, dailyLogSchema } from "@myfriendskids/validation";
import type { AttendanceInput } from "@myfriendskids/validation";
import type { AwaitedReturn } from "../../lib/types";
import { Pressable, Text, View } from "react-native";
import { Card } from "../../components/card";
import { SectionTitle } from "../../components/section-title";
import { ScreenShell } from "../../components/screen-shell";
import { TextField } from "../../components/text-field";

type TeacherOverview = AwaitedReturn<typeof getTeacherOverview>;

export default function AttendanceScreen() {
  const [data, setData] = useState<TeacherOverview | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState("student-1");
  const [teacherNote, setTeacherNote] = useState("Boyama etkinligine aktif katildi.");
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    getTeacherOverview().then(setData);
  }, []);

  async function handleSaveAttendance() {
    const today = "2026-04-18";
    const records: AttendanceInput[] = (data?.students ?? []).map((student, index) => ({
      studentId: student.id,
      date: today,
      status: index === 0 ? "present" : index === 1 ? "late" : "present",
      note: null
    }));

    const parsed = records.map((record) => attendanceSchema.safeParse(record));
    const invalid = parsed.find((result) => !result.success);
    if (invalid && !invalid.success) {
      setStatus(invalid.error.issues[0]?.message ?? "Yoklama dogrulamasi basarisiz.");
      return;
    }

    const result = await submitAttendanceRecords(records);
    setStatus(result.error ? result.error.message : result.mode === "demo" ? "Yoklama isleme alindi." : "Yoklama kaydedildi.");
  }

  async function handleSaveLog() {
    const parsed = dailyLogSchema.safeParse({
      studentId: selectedStudentId,
      date: "2026-04-18",
      mealStatus: "ate_all",
      sleepStatus: "slept",
      toiletNote: "2 kez tuvalet",
      teacherNote
    });

    if (!parsed.success) {
      setStatus(parsed.error.issues[0]?.message ?? "Gunluk kayit dogrulanamadi.");
      return;
    }

    const result = await submitDailyLog(parsed.data);
    setStatus(result.error ? result.error.message : result.mode === "demo" ? "Gunluk kayit isleme alindi." : "Gunluk kayit kaydedildi.");
  }

  return (
    <ScreenShell title="Yoklama ve gunluk kayit" subtitle="Sinif bazli hizli giris ekrani">
      <Card>
        <SectionTitle title="Bugunku yoklama" subtitle="Tek dokunusla toplu kayit" />
        {data?.attendance.map((item) => (
          <View key={item.studentId} style={{ flexDirection: "row", justifyContent: "space-between", borderRadius: 18, backgroundColor: "#F6F4EF", padding: 14 }}>
            <Text style={{ color: "#213547", fontWeight: "700" }}>{item.fullName}</Text>
            <Text style={{ color: "#5F6E75" }}>{item.status}</Text>
          </View>
        ))}
        <Pressable onPress={handleSaveAttendance} style={{ backgroundColor: "#213547", borderRadius: 18, paddingVertical: 14, alignItems: "center" }}>
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Yoklamayi kaydet</Text>
        </Pressable>
      </Card>

      <Card>
        <SectionTitle title="Ogrenci bazli gunluk kayit" />
        <Text style={{ color: "#5F6E75" }}>
          Secili ogrenci: {data?.students.find((student) => student.id === selectedStudentId)?.fullName ?? "-"}
        </Text>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          {data?.students.map((student) => (
            <Pressable
              key={student.id}
              onPress={() => setSelectedStudentId(student.id)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 999,
                backgroundColor: selectedStudentId === student.id ? "#213547" : "#DEECEC"
              }}
            >
              <Text style={{ color: selectedStudentId === student.id ? "#FFFFFF" : "#365656", fontWeight: "700" }}>
                {student.fullName.split(" ")[0]}
              </Text>
            </Pressable>
          ))}
        </View>
        <TextField label="Genel aciklama" value={teacherNote} onChangeText={setTeacherNote} multiline placeholder="Ogrencinin gun ici durumu" />
        <Pressable onPress={handleSaveLog} style={{ backgroundColor: "#4F8383", borderRadius: 18, paddingVertical: 14, alignItems: "center" }}>
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Gunluk kaydi kaydet</Text>
        </Pressable>
        {status ? <Text style={{ color: "#5F6E75" }}>{status}</Text> : null}
      </Card>
    </ScreenShell>
  );
}
