import { useState } from "react";
import { isSupabaseConfigured, signInMobile } from "@myfriendskids/api";
import { loginSchema } from "@myfriendskids/validation";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "../../components/card";
import { TextField } from "../../components/text-field";
import { palette } from "../../lib/theme";

export default function TeacherLoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("elif@myfriendskids.test");
  const [password, setPassword] = useState("Demo1234!");
  const [error, setError] = useState<string | null>(null);
  const demoMode = !isSupabaseConfigured();

  async function handleLogin() {
    setError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Form dogrulanamadi.");
      return;
    }

    if (demoMode) {
      router.replace("/(tabs)/home");
      return;
    }

    const { error: signInError } = await signInMobile(email, password);
    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.replace("/(tabs)/home");
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.background, padding: 20, justifyContent: "center", gap: 16 }}>
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 34, fontWeight: "700", color: palette.text }}>MyFriendsKids Ogretmen</Text>
        <Text style={{ fontSize: 15, color: palette.textMuted }}>
          Sinif yoklamasi, gunluk kayit, veli mesajlari ve etkinlik yonetimi tek akista.
        </Text>
      </View>

      <Card>
        <TextField label="E-posta" value={email} onChangeText={setEmail} placeholder="elif@myfriendskids.test" />
        <TextField label="Sifre" value={password} onChangeText={setPassword} placeholder="********" />
        {error ? <Text style={{ color: palette.danger, fontSize: 13 }}>{error}</Text> : null}
        <Pressable
          onPress={handleLogin}
          style={{ backgroundColor: palette.primaryDark, borderRadius: 18, paddingVertical: 14, alignItems: "center" }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>{demoMode ? "Uygulamayi ac" : "Giris yap"}</Text>
        </Pressable>
      </Card>
    </View>
  );
}
