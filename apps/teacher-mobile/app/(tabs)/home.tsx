import { useEffect, useState } from "react";
import { getTeacherOverview } from "@myfriendskids/api";
import type { AwaitedReturn } from "../../lib/types";
import { Text, View } from "react-native";
import { Card } from "../../components/card";
import { InfoPill } from "../../components/info-pill";
import { SectionTitle } from "../../components/section-title";
import { ScreenShell } from "../../components/screen-shell";

type TeacherOverview = AwaitedReturn<typeof getTeacherOverview>;

export default function TeacherHomeScreen() {
  const [data, setData] = useState<TeacherOverview | null>(null);

  useEffect(() => {
    getTeacherOverview().then(setData);
  }, []);

  if (!data) {
    return <ScreenShell title="Yukleniyor" />;
  }

  return (
    <ScreenShell title={data.classroom.name} subtitle="Bugunku sinif akisi">
      <Card>
        <SectionTitle title="Sinif ozeti" subtitle={`${data.students.length} ogrenci listelendi`} />
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <InfoPill label={`${data.attendance.filter((item) => item.status === "present").length} ogrenci geldi`} tone="success" />
          <InfoPill label={`${data.attendance.filter((item) => item.status === "absent").length} devamsiz`} tone="warning" />
        </View>
      </Card>

      <Card>
        <SectionTitle title="Sinif listesi" />
        {data.students.map((student) => (
          <View key={student.id} style={{ borderRadius: 18, backgroundColor: "#F6F4EF", padding: 14, gap: 4 }}>
            <Text style={{ color: "#213547", fontWeight: "700" }}>{student.fullName}</Text>
            <Text style={{ color: "#5F6E75" }}>Dogum tarihi: {student.birthDate}</Text>
            {student.allergyNotes ? <Text style={{ color: "#A66C00" }}>Not: {student.allergyNotes}</Text> : null}
          </View>
        ))}
      </Card>
    </ScreenShell>
  );
}
