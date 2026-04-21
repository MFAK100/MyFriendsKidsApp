import { Text, TextInput, View } from "react-native";
import { palette } from "../lib/theme";

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontSize: 14, fontWeight: "600", color: palette.text }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.placeholder}
        multiline={multiline}
        style={{
          borderRadius: 18,
          backgroundColor: palette.backgroundAlt,
          paddingHorizontal: 16,
          paddingVertical: 14,
          borderWidth: 1,
          borderColor: palette.border,
          color: palette.text,
          minHeight: multiline ? 90 : undefined
        }}
      />
    </View>
  );
}
