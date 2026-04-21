import { Text, View } from "react-native";
import { palette } from "../lib/theme";

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontSize: 18, fontWeight: "700", color: palette.text }}>{title}</Text>
      {subtitle ? <Text style={{ fontSize: 13, color: palette.textMuted }}>{subtitle}</Text> : null}
    </View>
  );
}
