import Image from "next/image";
import Link from "next/link";
import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { DestructiveSubmit } from "@/components/forms/destructive-submit";
import { FeedbackBanner } from "@/components/forms/feedback-banner";
import { createMediaAction, deleteMediaAction, updateMediaAction } from "@/app/(dashboard)/actions";
import { getAdminDatasets } from "@/lib/admin-data";

type MediaPageProps = {
  searchParams?: Promise<{
    status?: string;
    message?: string;
    edit?: string;
  }>;
};

export default async function MediaPage({ searchParams }: MediaPageProps) {
  const { media, students, classrooms } = await getAdminDatasets();
  const params = searchParams ? await searchParams : undefined;
  const editingMedia = media.find((item) => item.id === params?.edit);
  const editingStudent = editingMedia ? students.find((student) => student.id === editingMedia.studentId) : null;
  const editingClassroom = editingMedia ? classrooms.find((classroom) => classroom.id === editingMedia.classroomId) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Medya Yonetimi"
        title="Galeri ve dosya erisimi"
        description="Fotograflar Storage uzerinde tutulur; veli erisimi ogrenci iliskisi ve onay kaydi ile sinirlandirilir."
      />
      <FeedbackBanner status={params?.status} message={params?.message} />

      <SectionShell
        title={editingMedia ? "Medya kaydini duzenle" : "Yeni medya kaydi"}
        description={editingMedia ? "Secili medya kaydinda degisiklik yapip kaydedin." : "Bu ilk surumde gorsel URLsi ile kayit acilir; daha sonra dogrudan yukleme eklenebilir."}
      >
        <form action={editingMedia ? updateMediaAction : createMediaAction} className="grid gap-4 lg:grid-cols-3">
          {editingMedia ? <input type="hidden" name="mediaId" value={editingMedia.id} /> : null}
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Ogrenci</label>
            <select name="studentId" defaultValue={editingMedia?.studentId ?? ""} className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring">
              <option value="" disabled>
                Ogrenci secin
              </option>
              {editingMedia && !editingStudent ? (
                <option value={editingMedia.studentId}>Mevcut ogrenci baglantisi</option>
              ) : null}
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.fullName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Sinif</label>
            <select name="classroomId" defaultValue={editingMedia?.classroomId ?? ""} className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring">
              <option value="" disabled>
                Sinif secin
              </option>
              {editingMedia && !editingClassroom ? (
                <option value={editingMedia.classroomId}>Mevcut sinif baglantisi</option>
              ) : null}
              {classrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.name}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <label className="mb-2 block text-sm font-medium text-ink">Gorsel URLsi</label>
            <input name="fileUrl" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="https://..." defaultValue={editingMedia?.filePath.startsWith("http") ? editingMedia.filePath : ""} />
          </div>
          <div className="lg:col-span-3">
            <label className="mb-2 block text-sm font-medium text-ink">Dosya sec</label>
            <input type="file" name="file" accept="image/*" className="w-full rounded-2xl border border-dashed border-brand-200 bg-brand-50 px-4 py-3 text-sm text-slate-600" />
            <p className="mt-2 text-xs text-slate-500">URL veya dosya seciminden biri yeterlidir. Dosya secildiginde Supabase Storage bucket alanina yuklenir.</p>
          </div>
          <div className="lg:col-span-3">
            <label className="mb-2 block text-sm font-medium text-ink">Aciklama</label>
            <textarea name="caption" rows={3} className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="Velilere gorunecek kisa aciklamayi yazin." defaultValue={editingMedia?.caption ?? ""} />
          </div>
          <div className="lg:col-span-3 flex justify-end gap-3">
            {editingMedia ? (
              <Link href="/media" className="rounded-2xl border border-brand-100 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-50">
                Iptal
              </Link>
            ) : null}
            <button type="submit" className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
              {editingMedia ? "Medya kaydini guncelle" : "Medya kaydi ekle"}
            </button>
          </div>
        </form>
      </SectionShell>

      <SectionShell title="Son yuklenen gorseller" description="Canli kayit yoksa guvenli yedek gorsel kullanilir.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {media.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-4xl border border-brand-100 bg-white shadow-soft">
              <div className="relative h-52">
                <Image src={item.filePath} alt={item.caption ?? "Ogrenci medyasi"} fill className="object-cover" />
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-ink">{students.find((student) => student.id === item.studentId)?.fullName}</p>
                  <div className="flex items-center gap-3">
                    <Link href={`/media?edit=${item.id}`} className="rounded-2xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100">
                      Duzenle
                    </Link>
                    <form action={deleteMediaAction}>
                      <input type="hidden" name="mediaId" value={item.id} />
                      <DestructiveSubmit label="Sil" confirmMessage="Bu medya kaydini silmek istediginize emin misiniz?" />
                    </form>
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-600">{item.caption ?? "Aciklama eklenmedi."}</p>
              </div>
            </article>
          ))}
        </div>
      </SectionShell>
    </div>
  );
}
