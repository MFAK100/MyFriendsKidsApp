import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { getAdminDatasets } from "@/lib/admin-data";

export default async function MessagesPage() {
  const { conversations, messages, profiles } = await getAdminDatasets();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Mesajlaşma" title="Konuşma takibi" description="Veli-öğretmen mesajlaşmaları yönetici tarafından denetlenebilir ancak içerik erişimi KVKK hassasiyetine göre sınırlandırılmalıdır." />
      <SectionShell title="Aktif konuşmalar" description="Gerçek zamanlı güncellemeler Supabase Realtime ile genişletilmeye hazırdır.">
        <div className="grid gap-4">
          {conversations.map((conversation) => (
            <article key={conversation.id} className="rounded-4xl border border-brand-100 bg-white p-5">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="font-display text-xl font-semibold text-ink">{conversation.subject}</h3>
                  <p className="text-sm text-slate-500">
                    {profiles.find((profile) => profile.id === conversation.parentId)?.fullName} -{" "}
                    {profiles.find((profile) => profile.id === conversation.teacherId)?.fullName}
                  </p>
                </div>
                <span className="text-sm text-brand-700">{conversation.lastMessageAt.slice(0, 16).replace("T", " ")}</span>
              </div>
              <div className="mt-4 space-y-2 rounded-3xl bg-sand p-4">
                {messages
                  .filter((message) => message.conversationId === conversation.id)
                  .map((message) => (
                    <div key={message.id} className="rounded-2xl bg-white px-4 py-3 text-sm text-slate-600">
                      <p className="font-medium text-ink">{profiles.find((profile) => profile.id === message.senderId)?.fullName}</p>
                      <p className="mt-1">{message.body}</p>
                    </div>
                  ))}
              </div>
            </article>
          ))}
        </div>
      </SectionShell>
    </div>
  );
}
