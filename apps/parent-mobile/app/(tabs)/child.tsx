import { useEffect, useState } from "react";
import { getParentChildOverview } from "@myfriendskids/api";
import type { AwaitedReturn } from "../../lib/types";
import { Image, Text, View } from "react-native";
import { Card } from "../../components/card";
import { InfoPill } from "../../components/info-pill";
import { SectionTitle } from "../../components/section-title";
import { ScreenShell } from "../../components/screen-shell";

type ParentChildOverview = AwaitedReturn<typeof getParentChildOverview>;

export default function ChildScreen() {
  const [data, setData] = useState<ParentChildOverview | null>(null);

  useEffect(() => {
    getParentChildOverview().then(setData);
  }, []);

  if (!data) {
    return <ScreenShell title="Yukleniyor" />;
  }

  if (!data.student) {
    return <ScreenShell title="Cocugum" subtitle="Bu hesaba bagli ogrenci kaydi bulunamadi." />;
  }

  return (
    <ScreenShell title="Cocugum" subtitle="Profil, galeri ve takvim gorunumu">
      <Card>
        <SectionTitle title={data.student.fullName} subtitle={`Dogum tarihi: ${data.student.birthDate}`} />
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <InfoPill label={data.isDemo ? "Yedek veri gorunumu" : "Canli profil"} />
          {data.student.allergyNotes ? <InfoPill label={data.student.allergyNotes} tone="warning" /> : null}
        </View>
      </Card>

      <Card>
        <SectionTitle title="Fotograf galerisi" subtitle="Medya erisimi onay kayitlarina gore sinirlandirilir" />
        {data.media.length ? (
          <View style={{ gap: 12 }}>
            {data.media.map((item) => (
              <View key={item.id} style={{ gap: 8 }}>
                <Image source={{ uri: item.filePath }} style={{ width: "100%", height: 220, borderRadius: 20 }} />
                <Text style={{ color: "#5F6E75" }}>{item.caption ?? "Guvenli paylasim kaydi"}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={{ color: "#5F6E75" }}>Bu ogrenci icin henuz medya kaydi bulunmuyor.</Text>
        )}
      </Card>

      <Card>
        <SectionTitle title="Etkinlik takvimi" />
        {data.events.map((event) => (
          <View key={event.id} style={{ borderRadius: 18, backgroundColor: "#F6F4EF", padding: 14, gap: 4 }}>
            <Text style={{ fontWeight: "700", color: "#213547" }}>{event.title}</Text>
            <Text style={{ color: "#5F6E75" }}>{event.startsAt.slice(0, 16).replace("T", " ")}</Text>
            <Text style={{ color: "#5F6E75" }}>{event.description}</Text>
          </View>
        ))}
      </Card>
    </ScreenShell>
  );
}
