import { useEffect, useState } from "react";
import { getParentFinanceOverview, saveDeviceToken } from "@myfriendskids/api";
import type { AwaitedReturn } from "../../lib/types";
import { Pressable, Text } from "react-native";
import { Card } from "../../components/card";
import { SectionTitle } from "../../components/section-title";
import { ScreenShell } from "../../components/screen-shell";
import { registerForPushNotificationsAsync } from "../../lib/notifications";

type ParentFinanceOverview = AwaitedReturn<typeof getParentFinanceOverview>;

const statusLabels = {
  paid: "Odendi",
  partial: "Kismi odendi",
  overdue: "Gecikmis",
  pending: "Bekliyor"
} as const;

export default function MoreScreen() {
  const [data, setData] = useState<ParentFinanceOverview | null>(null);
  const [notificationStatus, setNotificationStatus] = useState<string | null>(null);

  useEffect(() => {
    getParentFinanceOverview().then(setData);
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

    const result = await saveDeviceToken("parent-session", registration.token, "expo");
    setNotificationStatus(result.error ? result.error.message : "Push token kaydedildi.");
  }

  return (
    <ScreenShell title="Diger" subtitle="Aidat, odeme gecmisi ve bildirim ayarlari">
      <Card>
        <SectionTitle title="Aidat bilgisi" subtitle={data?.isDemo ? "Yedek veri gorunumu" : "Canli odeme kayitlari"} />
        {data?.invoices.length ? (
          data.invoices.map((invoice) => (
            <Text key={invoice.id} style={{ color: "#5F6E75" }}>
              {invoice.monthLabel}: {invoice.amount.toLocaleString("tr-TR")} TL - {statusLabels[invoice.status]}
            </Text>
          ))
        ) : (
          <Text style={{ color: "#5F6E75" }}>Bu hesap icin aidat kaydi bulunmuyor.</Text>
        )}
      </Card>

      <Card>
        <SectionTitle title="Odeme gecmisi" />
        {data?.payments.length ? (
          data.payments.map((payment) => (
            <Text key={payment.id} style={{ color: "#5F6E75" }}>
              {payment.paidAt.slice(0, 10)} - {payment.amount.toLocaleString("tr-TR")} TL ({payment.method})
            </Text>
          ))
        ) : (
          <Text style={{ color: "#5F6E75" }}>Henuz odeme kaydi bulunmuyor.</Text>
        )}
      </Card>

      <Card>
        <SectionTitle title="Push notification" subtitle="Expo token altyapisi hazir" />
        <Pressable onPress={enableNotifications} style={{ backgroundColor: "#213547", borderRadius: 18, paddingVertical: 14, alignItems: "center" }}>
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Bildirimleri etkinlestir</Text>
        </Pressable>
        {notificationStatus ? <Text style={{ color: "#5F6E75" }}>{notificationStatus}</Text> : null}
      </Card>
    </ScreenShell>
  );
}
