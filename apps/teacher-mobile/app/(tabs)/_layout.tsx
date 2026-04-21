import { useEffect, useState } from "react";
import { createMobileSupabaseClient, isSupabaseConfigured } from "@myfriendskids/api";
import { Tabs, useRouter } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { palette } from "../../lib/theme";

export default function TeacherTabsLayout() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured());

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setCheckingSession(false);
      return;
    }

    let active = true;

    async function ensureSession() {
      const supabase = createMobileSupabaseClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!active) {
        return;
      }

      if (!user) {
        router.replace("/(auth)/login");
      }

      setCheckingSession(false);
    }

    void ensureSession();

    return () => {
      active = false;
    };
  }, [router]);

  if (checkingSession) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: palette.background }}>
        <ActivityIndicator size="large" color={palette.primaryDark} />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.primaryDark,
        tabBarInactiveTintColor: palette.tabInactive,
        tabBarStyle: {
          height: 72,
          paddingTop: 8,
          backgroundColor: palette.surface,
          borderTopColor: palette.border
        }
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Sinifim" }} />
      <Tabs.Screen name="attendance" options={{ title: "Yoklama" }} />
      <Tabs.Screen name="messages" options={{ title: "Mesajlar" }} />
      <Tabs.Screen name="announcements" options={{ title: "Duyurular" }} />
      <Tabs.Screen name="calendar" options={{ title: "Takvim" }} />
    </Tabs>
  );
}
