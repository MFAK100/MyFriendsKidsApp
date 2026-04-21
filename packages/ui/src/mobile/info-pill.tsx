import { Text, View } from "react-native";

interface InfoPillProps {
  label: string;
  tone?: "default" | "success" | "warning";
}

const toneMap = {
  default: { backgroundColor: "#DEECEC", color: "#365656" },
  success: { backgroundColor: "#DDEFE6", color: "#2B7A5F" },
  warning: { backgroundColor: "#F7E8C8", color: "#A66C00" }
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

