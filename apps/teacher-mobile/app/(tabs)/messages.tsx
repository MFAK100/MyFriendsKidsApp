import { useEffect, useMemo, useState } from "react";
import { getMessageFeed, sendConversationMessage } from "@myfriendskids/api";
import type { Conversation, Message } from "@myfriendskids/types";
import { Pressable, Text, TextInput, View } from "react-native";
import { Card } from "../../components/card";
import { ScreenShell } from "../../components/screen-shell";
import { SectionTitle } from "../../components/section-title";

export default function TeacherMessagesScreen() {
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
    async function loadFeed() {
      const feed = await getMessageFeed();
      setConversations(feed.conversations);
      setMessages(feed.messages);
      setIsDemo(feed.isDemo);
      setActiveConversationId((currentId) => currentId ?? feed.conversations[0]?.id ?? null);
    }

    void loadFeed();
  }, []);

  async function handleReply() {
    if (!message.trim()) {
      setStatus("Yanit metni bos birakilamaz.");
      return;
    }

    if (!activeConversation) {
      setStatus("Yanitlanacak aktif bir konusma bulunamadi.");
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
    setStatus(result.mode === "demo" ? "Yanit isleme alindi." : "Yanit gonderildi.");
    setMessage("");
  }

  return (
    <ScreenShell title="Veli mesajlari" subtitle="Sinif konusmalarina hizli yanit">
      <Card>
        <SectionTitle
          title={activeConversation?.subject ?? "Sinif konusmalari"}
          subtitle={isDemo ? "Baglanti hazirlanirken yedek konusmalar gosterilir." : "Yalnizca sinifinizdaki veli yazismalari listelenir."}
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
                <Text style={{ fontWeight: "700", color: "#213547" }}>{item.senderId === activeConversation.teacherId ? "Siz" : "Veli"}</Text>
                <Text style={{ color: "#5F6E75", marginTop: 4 }}>{item.body}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={{ borderRadius: 18, backgroundColor: "#F6F4EF", padding: 16 }}>
            <Text style={{ color: "#5F6E75" }}>Bu ogretmen hesabi icin acik bir veli konusmasi bulunmuyor.</Text>
          </View>
        )}
      </Card>

      <Card>
        <SectionTitle title="Yanit yaz" />
        <TextInput
          value={message}
          onChangeText={setMessage}
          multiline
          placeholder="Velinin mesajina cevap verin"
          placeholderTextColor="#8AA0A7"
          style={{ minHeight: 110, borderRadius: 18, backgroundColor: "#F6F4EF", padding: 14, color: "#213547" }}
        />
        <Pressable
          onPress={handleReply}
          disabled={!activeConversation}
          style={{
            backgroundColor: activeConversation ? "#213547" : "#7F9199",
            borderRadius: 18,
            paddingVertical: 14,
            alignItems: "center"
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Yaniti gonder</Text>
        </Pressable>
        {status ? <Text style={{ color: "#5F6E75" }}>{status}</Text> : null}
      </Card>
    </ScreenShell>
  );
}
