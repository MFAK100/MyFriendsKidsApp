import { useEffect, useState } from "react";
import { getParentOverview } from "@myfriendskids/api";
import type { AwaitedReturn } from "../../lib/types";
import { Text, View } from "react-native";
import { Card } from "../../components/card";
import { InfoPill } from "../../components/info-pill";
import { SectionTitle } from "../../components/section-title";
import { ScreenShell } from "../../components/screen-shell";

type ParentOverview = AwaitedReturn<typeof getParentOverview>;

export default function ParentHomeScreen() {
  const [data, setData] = useState<ParentOverview | null>(null);

  useEffect(() => {
    getParentOverview().then(setData);
  }, []);

  if (!data) {
    return <ScreenShell title="Yukleniyor" subtitle="Veli ozet ekrani hazirlaniyor..." />;
  }

  return (
    <ScreenShell title={`Merhaba, ${data.student.fullName.split(" ")[0]} ailesi`} subtitle="Bugunun ana ozetini burada gorebilirsiniz.">
      <Card>
        <SectionTitle title="Bugunku durum" subtitle="Gunluk akis ozeti" />
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <InfoPill label={data.attendance.label} tone="success" />
          <InfoPill label={data.dailyLog.mealStatus === "ate_all" ? "Yemegini yedi" : "Yemek takibi var"} />
          <InfoPill label={data.dailyLog.sleepStatus === "slept" ? "Uyudu" : "Uyumadi"} tone="warning" />
        </View>
        <Text style={{ color: "#5F6E75", lineHeight: 22 }}>{data.dailyLog.teacherNote}</Text>
      </Card>

      <Card>
        <SectionTitle title="Hizli bilgiler" />
        <Text style={{ color: "#213547", fontWeight: "700" }}>Tuvalet / not</Text>
        <Text style={{ color: "#5F6E75" }}>{data.dailyLog.toiletNote}</Text>
        <Text style={{ color: "#213547", fontWeight: "700", marginTop: 4 }}>Siradaki etkinlik</Text>
        <Text style={{ color: "#5F6E75" }}>{data.events[0]?.title ?? "Etkinlik bulunmuyor"}</Text>
      </Card>

      <Card>
        <SectionTitle title="Bu haftanin menusu" subtitle={data.menu.serviceDate} />
        <Text style={{ color: "#5F6E75" }}>Sabah: {data.menu.morningSnack}</Text>
        <Text style={{ color: "#5F6E75" }}>Ogle: {data.menu.lunch}</Text>
        <Text style={{ color: "#5F6E75" }}>Ikindi: {data.menu.afternoonSnack}</Text>
      </Card>
    </ScreenShell>
  );
}
