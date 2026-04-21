import { Text, TextInput, View } from "react-native";
import { palette } from "../lib/theme";

export function TextField({
  label,
  value,
  onChangeText,
  secureTextEntry,
  placeholder
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
  placeholder?: string;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontSize: 14, fontWeight: "600", color: palette.text }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        placeholder={placeholder}
        placeholderTextColor={palette.placeholder}
        style={{
          borderRadius: 18,
          backgroundColor: palette.surface,
          paddingHorizontal: 16,
          paddingVertical: 14,
          borderWidth: 1,
          borderColor: palette.border,
          color: palette.text
        }}
      />
    </View>
  );
}
