import { useEffect, useState } from "react";
import { getTeacherOverview, saveDeviceToken } from "@myfriendskids/api";
import type { AwaitedReturn } from "../../lib/types";
import { Image, Pressable, Text } from "react-native";
import { Card } from "../../components/card";
import { ScreenShell } from "../../components/screen-shell";
import { SectionTitle } from "../../components/section-title";
import { registerForPushNotificationsAsync } from "../../lib/notifications";

type TeacherOverview = AwaitedReturn<typeof getTeacherOverview>;

export default function CalendarScreen() {
  const [data, setData] = useState<TeacherOverview | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [notificationStatus, setNotificationStatus] = useState<string | null>(null);

  useEffect(() => {
    getTeacherOverview().then(setData);
  }, []);

  async function enableNotifications() {
    const registration = await registerForPushNotificationsAsync();
    if (!registration.token) {
      setNotificationStatus(
        registration.reason === "missing-project-id"
          ? "Push ayari icin EAS project id gerekli."
          : registration.reason === "permission-denied"
            ? "Bildirim izni verilmedi."
            : "Push bildirimi yalnizca gercek cihazda test edilebilir."
      );
      return;
    }

    const result = await saveDeviceToken("teacher-session", registration.token, "expo");
    setNotificationStatus(result.error ? result.error.message : "Push token kaydedildi.");
  }

  return (
    <ScreenShell title="Takvim ve medya" subtitle="Etkinlikler ile fotograf paylasim akisi">
      <Card>
        <SectionTitle title="Yaklasan etkinlikler" />
        {data?.events.map((item) => (
          <Text key={item.id} style={{ color: "#5F6E75" }}>
            {item.title} - {item.startsAt.slice(0, 16).replace("T", " ")}
          </Text>
        ))}
      </Card>

      <Card>
        <SectionTitle title="Fotograf yukleme altyapisi" subtitle="Supabase Storage bucket ile baglanir" />
        <Image source={{ uri: data?.media[0]?.filePath ?? "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80" }} style={{ width: "100%", height: 220, borderRadius: 20 }} />
        <Pressable
          onPress={() => setUploadStatus("Yukleme akisi hazir. Canli modda Storage baglantisi ile tamamlanir.")}
          style={{ backgroundColor: "#213547", borderRadius: 18, paddingVertical: 14, alignItems: "center" }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Fotograf yukle</Text>
        </Pressable>
        {data?.media[0]?.caption ? <Text style={{ color: "#5F6E75" }}>{data.media[0].caption}</Text> : null}
        {uploadStatus ? <Text style={{ color: "#5F6E75" }}>{uploadStatus}</Text> : null}
      </Card>

      <Card>
        <SectionTitle title="Push notification" subtitle="Ogretmen cihazi icin Expo token kaydi" />
        <Pressable
          onPress={enableNotifications}
          style={{ backgroundColor: "#213547", borderRadius: 18, paddingVertical: 14, alignItems: "center" }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Bildirimleri etkinlestir</Text>
        </Pressable>
        {notificationStatus ? <Text style={{ color: "#5F6E75" }}>{notificationStatus}</Text> : null}
      </Card>
    </ScreenShell>
  );
}
