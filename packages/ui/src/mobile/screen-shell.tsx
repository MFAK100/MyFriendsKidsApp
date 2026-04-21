import type { ReactNode } from "react";
import { SafeAreaView, ScrollView, Text, View } from "react-native";

interface ScreenShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function ScreenShell({ title, subtitle, children }: ScreenShellProps) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F6F4EF" }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 28, fontWeight: "700", color: "#213547" }}>{title}</Text>
          {subtitle ? <Text style={{ color: "#5F6E75", fontSize: 15 }}>{subtitle}</Text> : null}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

