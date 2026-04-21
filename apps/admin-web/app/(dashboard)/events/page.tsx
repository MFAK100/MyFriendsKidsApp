import Link from "next/link";
import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { createEventAction, deleteEventAction, updateEventAction } from "@/app/(dashboard)/actions";
import { DestructiveSubmit } from "@/components/forms/destructive-submit";
import { FeedbackBanner } from "@/components/forms/feedback-banner";
import { getAdminDatasets } from "@/lib/admin-data";

type EventsPageProps = {
  searchParams?: Promise<{
    status?: string;
    message?: string;
    edit?: string;
  }>;
};

function toDateTimeLocal(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) {
    return "";
  }

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60_000);
  return localDate.toISOString().slice(0, 16);
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const { events, classrooms } = await getAdminDatasets();
  const params = searchParams ? await searchParams : undefined;
  const editingEvent = events.find((event) => event.id === params?.edit);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Etkinlikler"
        title="Etkinlik takvimi"
        description="Sinif bazli veya tum kuruma acik etkinlikleri buradan planlayin."
      />
      <FeedbackBanner status={params?.status} message={params?.message} />

      <SectionShell
        title={editingEvent ? "Etkinligi duzenle" : "Yeni etkinlik"}
        description={editingEvent ? "Secili etkinlikte degisiklik yapip kaydedin." : "Takvime eklenen etkinlikler veli ve ogretmen tarafinda aninda guncellenir."}
      >
        <form action={editingEvent ? updateEventAction : createEventAction} className="grid gap-4 lg:grid-cols-2">
          {editingEvent ? <input type="hidden" name="eventId" value={editingEvent.id} /> : null}
          <div className="lg:col-span-2">
            <label className="mb-2 block text-sm font-medium text-ink">Etkinlik basligi</label>
            <input
              name="title"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="Ornek: Bahar piknigi"
              defaultValue={editingEvent?.title}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Baslangic</label>
            <input
              type="datetime-local"
              name="startsAt"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              defaultValue={editingEvent ? toDateTimeLocal(editingEvent.startsAt) : ""}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Bitis</label>
            <input
              type="datetime-local"
              name="endsAt"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              defaultValue={editingEvent ? toDateTimeLocal(editingEvent.endsAt) : ""}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Sinif</label>
            <select
              name="classroomId"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              defaultValue={editingEvent?.classroomId ?? ""}
            >
              <option value="">Tum okul</option>
              {classrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.name}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="mb-2 block text-sm font-medium text-ink">Aciklama</label>
            <textarea
              name="description"
              rows={4}
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="Etkinlik detaylarini, gerekli malzemeleri ve katilim notlarini ekleyin."
              defaultValue={editingEvent?.description ?? ""}
            />
          </div>
          {!editingEvent ? (
            <label className="lg:col-span-2 flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-ink">
              <input type="checkbox" name="sendPush" className="h-4 w-4" defaultChecked />
              Etkinlik olusturuldugunda ilgili cihazlara push bildirimi gonder
            </label>
          ) : null}
          <div className="lg:col-span-2 flex justify-end gap-3">
            {editingEvent ? (
              <Link href="/events" className="rounded-2xl border border-brand-100 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-50">
                Iptal
              </Link>
            ) : null}
            <button type="submit" className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
              {editingEvent ? "Etkinligi guncelle" : "Etkinligi ekle"}
            </button>
          </div>
        </form>
      </SectionShell>

      <SectionShell title="Yaklasan etkinlikler" description="Takvimdeki kayitlar tarih sirasina gore listelenir.">
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((event) => (
            <article key={event.id} className="rounded-4xl border border-brand-100 bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-brand-700">{new Date(event.startsAt).toLocaleDateString("tr-TR")}</p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-ink">{event.title}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <Link href={`/events?edit=${event.id}`} className="rounded-2xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100">
                    Duzenle
                  </Link>
                  <form action={deleteEventAction}>
                    <input type="hidden" name="eventId" value={event.id} />
                    <DestructiveSubmit label="Sil" confirmMessage="Bu etkinligi silmek istediginize emin misiniz?" />
                  </form>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">{event.description ?? "Aciklama eklenmedi."}</p>
              <p className="mt-4 text-sm text-slate-500">
                Sinif: {classrooms.find((classroom) => classroom.id === event.classroomId)?.name ?? "Tum okul"}
              </p>
            </article>
          ))}
        </div>
      </SectionShell>
    </div>
  );
}
