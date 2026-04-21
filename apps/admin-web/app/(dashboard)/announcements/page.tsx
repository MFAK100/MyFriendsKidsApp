import Link from "next/link";
import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { createAnnouncementAction, deleteAnnouncementAction, updateAnnouncementAction } from "@/app/(dashboard)/actions";
import { DestructiveSubmit } from "@/components/forms/destructive-submit";
import { FeedbackBanner } from "@/components/forms/feedback-banner";
import { getAdminDatasets } from "@/lib/admin-data";

type AnnouncementsPageProps = {
  searchParams?: Promise<{
    status?: string;
    message?: string;
    edit?: string;
  }>;
};

export default async function AnnouncementsPage({ searchParams }: AnnouncementsPageProps) {
  const { announcements, classrooms } = await getAdminDatasets();
  const params = searchParams ? await searchParams : undefined;
  const editingAnnouncement = announcements.find((announcement) => announcement.id === params?.edit);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Duyurular"
        title="Duyuru merkezi"
        description="Tum kurum, sinif veya rol bazli duyurulari bu ekrandan yayinlayin."
      />
      <FeedbackBanner status={params?.status} message={params?.message} />

      <SectionShell
        title={editingAnnouncement ? "Duyuruyu duzenle" : "Yeni duyuru"}
        description={editingAnnouncement ? "Secili duyuruda degisiklik yapip kaydedin." : "Kaydedilen duyurular veli ve ogretmen uygulamalarinda aninda gorunur."}
      >
        <form action={editingAnnouncement ? updateAnnouncementAction : createAnnouncementAction} className="grid gap-4 lg:grid-cols-2">
          {editingAnnouncement ? <input type="hidden" name="announcementId" value={editingAnnouncement.id} /> : null}
          <div className="lg:col-span-2">
            <label className="mb-2 block text-sm font-medium text-ink">Baslik</label>
            <input
              name="title"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="Ornek: Cuma gunu bahce etkinligi"
              defaultValue={editingAnnouncement?.title}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Hedef kitle</label>
            <select
              name="audience"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              defaultValue={editingAnnouncement?.audience ?? "all"}
            >
              <option value="all">Tum kullanicilar</option>
              <option value="parents">Veliler</option>
              <option value="teachers">Ogretmenler</option>
              <option value="classroom">Belirli sinif</option>
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Sinif</label>
            <select
              name="classroomId"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              defaultValue={editingAnnouncement?.classroomId ?? ""}
            >
              <option value="">Sinif secilmedi</option>
              {classrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.name}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="mb-2 block text-sm font-medium text-ink">Icerik</label>
            <textarea
              name="content"
              rows={5}
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="Velilere ve ogretmenlere gorunecek duyuru metnini yazin."
              defaultValue={editingAnnouncement?.content}
              required
            />
          </div>
          {!editingAnnouncement ? (
            <label className="lg:col-span-2 flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-ink">
              <input type="checkbox" name="sendPush" className="h-4 w-4" defaultChecked />
              Duyuru yayinlandiginda ilgili cihazlara push bildirimi gonder
            </label>
          ) : null}
          <div className="lg:col-span-2 flex justify-end gap-3">
            {editingAnnouncement ? (
              <Link href="/announcements" className="rounded-2xl border border-brand-100 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-50">
                Iptal
              </Link>
            ) : null}
            <button type="submit" className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
              {editingAnnouncement ? "Duyuruyu guncelle" : "Duyuruyu yayinla"}
            </button>
          </div>
        </form>
      </SectionShell>

      <SectionShell title="Son duyurular" description="En yeni duyurular ustte olacak sekilde listelenir.">
        <div className="grid gap-4">
          {announcements.map((announcement) => (
            <article key={announcement.id} className="rounded-3xl border border-brand-100 bg-sand p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-xl font-semibold text-ink">{announcement.title}</h3>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800">
                    {announcement.audience === "all"
                      ? "Tum kullanicilar"
                      : announcement.audience === "parents"
                        ? "Veliler"
                        : announcement.audience === "teachers"
                          ? "Ogretmenler"
                          : classrooms.find((classroom) => classroom.id === announcement.classroomId)?.name ?? "Sinif"}
                  </span>
                  <Link href={`/announcements?edit=${announcement.id}`} className="rounded-2xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100">
                    Duzenle
                  </Link>
                  <form action={deleteAnnouncementAction}>
                    <input type="hidden" name="announcementId" value={announcement.id} />
                    <DestructiveSubmit label="Sil" confirmMessage="Bu duyuruyu silmek istediginize emin misiniz?" />
                  </form>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">{announcement.content}</p>
              <p className="mt-3 text-xs text-slate-400">{new Date(announcement.publishedAt).toLocaleString("tr-TR")}</p>
            </article>
          ))}
        </div>
      </SectionShell>
    </div>
  );
}
