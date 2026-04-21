import type { ReactNode } from "react";
import { View } from "react-native";
import { palette } from "../lib/theme";

export function Card({ children }: { children: ReactNode }) {
  return (
    <View
      style={{
        backgroundColor: palette.surface,
        borderRadius: 24,
        padding: 16,
        gap: 10,
        borderWidth: 1,
        borderColor: palette.border,
        shadowColor: palette.shadow,
        shadowOpacity: 0.08,
        shadowRadius: 22,
        shadowOffset: { width: 0, height: 10 },
        elevation: 3
      }}
    >
      {children}
    </View>
  );
}
