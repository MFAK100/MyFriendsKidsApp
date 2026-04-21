import { useEffect, useMemo, useState } from "react";
import { getMessageFeed, sendConversationMessage } from "@myfriendskids/api";
import type { Conversation, Message } from "@myfriendskids/types";
import { Pressable, Text, TextInput, View } from "react-native";
import { Card } from "../../components/card";
import { SectionTitle } from "../../components/section-title";
import { ScreenShell } from "../../components/screen-shell";

export default function MessagesScreen() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);

  const activeConversation = useMemo(
    () => conversations.find((item) => item.id === activeConversationId) ?? conversations[0] ?? null,
    [activeConversationId, conversations]
  );

  const activeMessages = useMemo(
    () => messages.filter((item) => item.conversationId === activeConversation?.id),
    [activeConversation?.id, messages]
  );

  useEffect(() => {
    setStatus(null);

    async function loadFeed() {
      const feed = await getMessageFeed();
      setConversations(feed.conversations);
      setMessages(feed.messages);
      setIsDemo(feed.isDemo);
      setActiveConversationId((currentId) => currentId ?? feed.conversations[0]?.id ?? null);
    }

    void loadFeed();
  }, []);

  async function handleSend() {
    if (!message.trim()) {
      setStatus("Lutfen bir mesaj yazin.");
      return;
    }

    if (!activeConversation) {
      setStatus("Henuz aktif bir konusma bulunamadi.");
      return;
    }

    const result = await sendConversationMessage(activeConversation.id, message.trim());
    if (result.error) {
      setStatus(result.error.message);
      return;
    }

    const feed = await getMessageFeed();
    setConversations(feed.conversations);
    setMessages(feed.messages);
    setIsDemo(feed.isDemo);
    setActiveConversationId(activeConversation.id);
    setStatus(result.mode === "demo" ? "Mesaj isleme alindi." : "Mesaj gonderildi.");
    setMessage("");
  }

  return (
    <ScreenShell title="Mesajlar" subtitle="Ogretmen ile guvenli iletisim">
      <Card>
        <SectionTitle
          title={activeConversation?.subject ?? "Konusmalar"}
          subtitle={isDemo ? "Baglanti hazirlanana kadar yedek veri gosterilir." : "Veli yalnizca kendi konusmalarina erisir."}
        />
        <View style={{ gap: 10 }}>
          {conversations.map((item) => {
            const isActive = item.id === activeConversation?.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setActiveConversationId(item.id)}
                style={{
                  borderRadius: 16,
                  backgroundColor: isActive ? "#DDE8D8" : "#F6F4EF",
                  padding: 12
                }}
              >
                <Text style={{ color: "#213547", fontWeight: "700" }}>{item.subject}</Text>
                <Text style={{ color: "#5F6E75", marginTop: 4 }}>{new Date(item.lastMessageAt).toLocaleString("tr-TR")}</Text>
              </Pressable>
            );
          })}
        </View>
        {activeConversation ? (
          <View style={{ gap: 12 }}>
            {activeMessages.map((item) => (
              <View key={item.id} style={{ borderRadius: 18, backgroundColor: "#F6F4EF", padding: 14 }}>
                <Text style={{ fontWeight: "700", color: "#213547" }}>{item.senderId === activeConversation.parentId ? "Siz" : "Ogretmen"}</Text>
                <Text style={{ color: "#5F6E75", marginTop: 4 }}>{item.body}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={{ borderRadius: 18, backgroundColor: "#F6F4EF", padding: 16 }}>
            <Text style={{ color: "#5F6E75" }}>Bu hesap icin henuz mesaj konusmasi bulunmuyor.</Text>
          </View>
        )}
      </Card>

      <Card>
        <SectionTitle title="Yeni mesaj" />
        <TextInput
          value={message}
          onChangeText={setMessage}
          multiline
          placeholder="Mesajinizi yazin"
          placeholderTextColor="#8AA0A7"
          style={{
            minHeight: 110,
            borderRadius: 18,
            backgroundColor: "#F6F4EF",
            padding: 14,
            color: "#213547"
          }}
        />
        <Pressable
          onPress={handleSend}
          disabled={!activeConversation}
          style={{
            backgroundColor: activeConversation ? "#213547" : "#7F9199",
            borderRadius: 18,
            paddingVertical: 14,
            alignItems: "center"
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Mesaj gonder</Text>
        </Pressable>
        {status ? <Text style={{ color: "#5F6E75" }}>{status}</Text> : null}
      </Card>
    </ScreenShell>
  );
}
