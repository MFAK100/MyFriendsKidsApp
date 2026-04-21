import { useEffect, useState } from "react";
import { getAnnouncements } from "@myfriendskids/api";
import type { Announcement } from "@myfriendskids/types";
import { Text } from "react-native";
import { Card } from "../../components/card";
import { ScreenShell } from "../../components/screen-shell";

export default function TeacherAnnouncementsScreen() {
  const [items, setItems] = useState<Announcement[]>([]);

  useEffect(() => {
    getAnnouncements().then(setItems);
  }, []);

  return (
    <ScreenShell title="Duyurular" subtitle="Yonetim tarafindan paylasilan son bilgilendirmeler">
      {items.map((item) => (
        <Card key={item.id}>
          <Text style={{ color: "#4F8383", fontWeight: "700", fontSize: 13 }}>{item.publishedAt.slice(0, 10)}</Text>
          <Text style={{ color: "#213547", fontWeight: "700", fontSize: 18 }}>{item.title}</Text>
          <Text style={{ color: "#5F6E75", lineHeight: 22 }}>{item.content}</Text>
        </Card>
      ))}
    </ScreenShell>
  );
}
