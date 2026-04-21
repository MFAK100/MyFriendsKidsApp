import { useState } from "react";
import { isSupabaseConfigured, signInMobile } from "@myfriendskids/api";
import { loginSchema } from "@myfriendskids/validation";
import { Link, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "../../components/card";
import { TextField } from "../../components/text-field";
import { palette } from "../../lib/theme";

export default function ParentLoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("ayse@myfriendskids.test");
  const [password, setPassword] = useState("Demo1234!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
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

    setLoading(true);
    const { error: signInError } = await signInMobile(email, password);
    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.replace("/(tabs)/home");
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.background, padding: 20, justifyContent: "center", gap: 16 }}>
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 34, fontWeight: "700", color: palette.text }}>MyFriendsKids Veli</Text>
        <Text style={{ fontSize: 15, color: palette.textMuted }}>
          Cocugunuzun gunluk akisina, duyurulara ve aidat gorunumune tek yerden ulasin.
        </Text>
      </View>

      <Card>
        <TextField label="E-posta" value={email} onChangeText={setEmail} placeholder="ayse@myfriendskids.test" />
        <TextField label="Sifre" value={password} onChangeText={setPassword} secureTextEntry placeholder="********" />

        {error ? <Text style={{ color: palette.danger, fontSize: 13 }}>{error}</Text> : null}

        <Pressable
          onPress={handleLogin}
          style={{
            backgroundColor: palette.primaryDark,
            borderRadius: 18,
            paddingVertical: 14,
            alignItems: "center"
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
            {loading ? "Giris yapiliyor..." : demoMode ? "Uygulamayi ac" : "Giris yap"}
          </Text>
        </Pressable>

        <Link href="/(auth)/forgot-password" asChild>
          <Pressable>
            <Text style={{ color: palette.primary, fontWeight: "600", textAlign: "center" }}>Sifremi unuttum</Text>
          </Pressable>
        </Link>
      </Card>

      <Card>
        <Text style={{ fontSize: 15, fontWeight: "700", color: palette.text }}>Test hesabi</Text>
        <Text style={{ color: palette.textMuted }}>ayse@myfriendskids.test / Demo1234!</Text>
        <Text style={{ color: palette.textMuted }}>
          {demoMode ? "Supabase yoksa uygulama yedek veri ile acilir." : "Canli Supabase baglantisi ile oturum acilir."}
        </Text>
      </Card>
    </View>
  );
}
