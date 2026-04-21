import { useState } from "react";
import { isSupabaseConfigured, requestPasswordReset } from "@myfriendskids/api";
import { forgotPasswordSchema } from "@myfriendskids/validation";
import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "../../components/card";
import { TextField } from "../../components/text-field";
import { palette } from "../../lib/theme";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit() {
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? "Form dogrulanamadi.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setMessage("Sifre sifirlama akisi Supabase Auth ile hazirdir. Ortam degiskenleri tanimlandiginda e-posta gonderilir.");
      return;
    }

    const { error } = await requestPasswordReset(email);
    setMessage(error ? error.message : "Sifre sifirlama e-postasi gonderildi.");
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.background, padding: 20, justifyContent: "center", gap: 16 }}>
      <Card>
        <Text style={{ fontSize: 28, fontWeight: "700", color: palette.text }}>MyFriendsKids sifre destegi</Text>
        <Text style={{ color: palette.textMuted }}>Kayitli e-posta adresinizi girin.</Text>
        <TextField label="E-posta" value={email} onChangeText={setEmail} placeholder="veli@ornek.com" />
        <Pressable
          onPress={handleSubmit}
          style={{ backgroundColor: palette.primaryDark, borderRadius: 18, paddingVertical: 14, alignItems: "center" }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Sifirlama baglantisi iste</Text>
        </Pressable>
        {message ? <Text style={{ color: palette.textMuted }}>{message}</Text> : null}
        <Link href="/(auth)/login" asChild>
          <Pressable>
            <Text style={{ color: palette.primary, fontWeight: "600", textAlign: "center" }}>Giris ekranina don</Text>
          </Pressable>
        </Link>
      </Card>
    </View>
  );
}
