import { Text, View } from "react-native";
import { palette } from "../lib/theme";

interface InfoPillProps {
  label: string;
  tone?: "default" | "success" | "warning";
}

const toneMap = {
  default: { backgroundColor: palette.primarySoft, color: palette.primaryDark },
  success: { backgroundColor: palette.successBg, color: palette.successText },
  warning: { backgroundColor: palette.warningBg, color: palette.warningText }
};

export function InfoPill({ label, tone = "default" }: InfoPillProps) {
  const style = toneMap[tone];

  return (
    <View
      style={{
        alignSelf: "flex-start",
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: style.backgroundColor
      }}
    >
      <Text style={{ color: style.color, fontWeight: "600", fontSize: 12 }}>{label}</Text>
    </View>
  );
}
