import Link from "next/link";
import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { TableCard } from "@/components/dashboard/table-card";
import { createStudentAction, deleteStudentAction, updateStudentAction } from "@/app/(dashboard)/actions";
import { DestructiveSubmit } from "@/components/forms/destructive-submit";
import { FeedbackBanner } from "@/components/forms/feedback-banner";
import { getAdminDatasets } from "@/lib/admin-data";

type StudentsPageProps = {
  searchParams?: Promise<{
    status?: string;
    message?: string;
    edit?: string;
  }>;
};

export default async function StudentsPage({ searchParams }: StudentsPageProps) {
  const { students, classrooms } = await getAdminDatasets();
  const params = searchParams ? await searchParams : undefined;
  const editingStudent = students.find((student) => student.id === params?.edit);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ogrenci Yonetimi"
        title="Ogrenci kartlari"
        description="Kayitli ogrencileri, sinif bilgilerini ve temel saglik notlarini tek bakista goruntuleyin."
      />
      <FeedbackBanner status={params?.status} message={params?.message} />

      <SectionShell
        title={editingStudent ? "Ogrenciyi duzenle" : "Yeni ogrenci"}
        description={editingStudent ? "Secili ogrencinin temel bilgilerini guncelleyin." : "Bu form ilk kaydi ve sinif baglantisini ayni anda olusturur."}
      >
        <form action={editingStudent ? updateStudentAction : createStudentAction} className="grid gap-4 lg:grid-cols-2">
          {editingStudent ? <input type="hidden" name="studentId" value={editingStudent.id} /> : null}
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Ad soyad</label>
            <input
              name="fullName"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="Ornek: Deniz Kaya"
              defaultValue={editingStudent?.fullName}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Dogum tarihi</label>
            <input
              type="date"
              name="birthDate"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              defaultValue={editingStudent?.birthDate}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Sinif</label>
            <select
              name="classroomId"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              defaultValue={editingStudent?.classroomId ?? ""}
              required
            >
              <option value="" disabled>
                Sinif secin
              </option>
              {classrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.name}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="mb-2 block text-sm font-medium text-ink">Saglik / alerji notu</label>
            <textarea
              name="allergyNotes"
              rows={4}
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="Varsa alerji, ilac veya dikkat notunu yazin."
              defaultValue={editingStudent?.allergyNotes ?? ""}
            />
          </div>
          <div className="lg:col-span-2 flex justify-end gap-3">
            {editingStudent ? (
              <Link href="/students" className="rounded-2xl border border-brand-100 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-50">
                Iptal
              </Link>
            ) : null}
            <button type="submit" className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
              {editingStudent ? "Ogrenciyi guncelle" : "Ogrenciyi ekle"}
            </button>
          </div>
        </form>
      </SectionShell>

      <SectionShell title="Aktif ogrenciler" description={`${students.length} aktif ogrenci listeleniyor.`}>
        <TableCard columns={["Ad Soyad", "Dogum Tarihi", "Sinif", "Saglik Notu", "Islem"]}>
          {students.map((student) => (
            <tr key={student.id} className="border-t border-brand-50">
              <td className="px-5 py-4 font-medium text-ink">{student.fullName}</td>
              <td className="px-5 py-4 text-sm text-slate-500">{student.birthDate}</td>
              <td className="px-5 py-4 text-sm text-slate-500">
                {classrooms.find((classroom) => classroom.id === student.classroomId)?.name ?? "-"}
              </td>
              <td className="px-5 py-4 text-sm text-slate-500">{student.allergyNotes ?? "Ek not yok"}</td>
              <td className="px-5 py-4 text-sm text-slate-500">
                <div className="flex items-center gap-3">
                  <Link href={`/students?edit=${student.id}`} className="rounded-2xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100">
                    Duzenle
                  </Link>
                  <form action={deleteStudentAction}>
                    <input type="hidden" name="studentId" value={student.id} />
                    <DestructiveSubmit label="Sil" confirmMessage={`${student.fullName} kaydini silmek istediginize emin misiniz?`} />
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </TableCard>
      </SectionShell>
    </div>
  );
}
