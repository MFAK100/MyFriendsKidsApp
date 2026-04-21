import Link from "next/link";
import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { TableCard } from "@/components/dashboard/table-card";
import { DestructiveSubmit } from "@/components/forms/destructive-submit";
import { FeedbackBanner } from "@/components/forms/feedback-banner";
import { createTeacherAction, deactivateTeacherAction, updateTeacherAction } from "@/app/(dashboard)/actions";
import { getAdminDatasets } from "@/lib/admin-data";

type TeachersPageProps = {
  searchParams?: Promise<{
    status?: string;
    message?: string;
    edit?: string;
  }>;
};

export default async function TeachersPage({ searchParams }: TeachersPageProps) {
  const { profiles, classrooms, teacherDetails } = await getAdminDatasets();
  const teachers = profiles.filter((profile) => profile.role === "teacher");
  const params = searchParams ? await searchParams : undefined;
  const editingTeacher = teachers.find((teacher) => teacher.id === params?.edit);
  const editingTeacherDetails = editingTeacher ? teacherDetails.find((teacher) => teacher.id === editingTeacher.id) : null;
  const editingAssignedClassroom = editingTeacher ? classrooms.find((classroom) => classroom.teacherIds.includes(editingTeacher.id)) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ogretmen Yonetimi"
        title="Ogretmen profilleri"
        description="Ogretmenler yalnizca sorumlu olduklari siniflara ait ogrenci ve gunluk kayitlara erisir."
      />
      <FeedbackBanner status={params?.status} message={params?.message} />

      <SectionShell
        title={editingTeacher ? "Ogretmen hesabini duzenle" : "Yeni ogretmen hesabi"}
        description={editingTeacher ? "Secili ogretmenin profil ve sinif bilgilerini guncelleyin." : "Olusan hesap ayni anda auth, profil ve ogretmen tablolarina yazilir."}
      >
        <form action={editingTeacher ? updateTeacherAction : createTeacherAction} className="grid gap-4 lg:grid-cols-3">
          {editingTeacher ? <input type="hidden" name="teacherId" value={editingTeacher.id} /> : null}
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Ad soyad</label>
            <input name="fullName" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="Ornek: Elif Yilmaz" defaultValue={editingTeacher?.fullName} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">E-posta</label>
            <input type="email" name="email" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="elif@myfriendskids.test" defaultValue={editingTeacher?.email} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">{editingTeacher ? "Yeni sifre (opsiyonel)" : "Gecici sifre"}</label>
            <input name="password" defaultValue={editingTeacher ? "" : "Demo1234!"} className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" required={!editingTeacher} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Telefon</label>
            <input name="phone" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="0555 222 33 44" defaultValue={editingTeacher?.phone ?? ""} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Brans</label>
            <input name="branch" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="Ornek: Okul oncesi ogretmeni" defaultValue={editingTeacherDetails?.branch ?? ""} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Ise baslama tarihi</label>
            <input type="date" name="hiredAt" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" defaultValue={editingTeacherDetails?.hired_at ?? ""} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Ilk sinif atamasi</label>
            <select name="classroomId" defaultValue={editingAssignedClassroom?.id ?? ""} className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring">
              <option value="">Simdilik atama yapma</option>
              {classrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.name}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3 flex justify-end gap-3">
            {editingTeacher ? (
              <Link href="/teachers" className="rounded-2xl border border-brand-100 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-50">
                Iptal
              </Link>
            ) : null}
            <button type="submit" className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
              {editingTeacher ? "Ogretmen hesabini guncelle" : "Ogretmen hesabi ekle"}
            </button>
          </div>
        </form>
      </SectionShell>

      <SectionShell title="Sinif atamalari" description="Her ogretmenin sorumlu oldugu siniflar canli veriden listelenir.">
        <TableCard columns={["Ad Soyad", "E-posta", "Sorumlu Siniflar", "Sinif Sayisi", "Islem"]}>
          {teachers.map((teacher) => {
            const assignedClassrooms = classrooms.filter((classroom) => classroom.teacherIds.includes(teacher.id));

            return (
              <tr key={teacher.id} className="border-t border-brand-50">
                <td className="px-5 py-4 font-medium text-ink">{teacher.fullName}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{teacher.email}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{assignedClassrooms.map((classroom) => classroom.name).join(", ") || "-"}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{assignedClassrooms.length}</td>
                <td className="px-5 py-4 text-sm text-slate-500">
                  <div className="flex items-center gap-3">
                    <Link href={`/teachers?edit=${teacher.id}`} className="rounded-2xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100">
                      Duzenle
                    </Link>
                    <form action={deactivateTeacherAction}>
                      <input type="hidden" name="teacherId" value={teacher.id} />
                      <DestructiveSubmit label="Pasife al" confirmMessage={`${teacher.fullName} hesabini pasife almak istediginize emin misiniz?`} />
                    </form>
                  </div>
                </td>
              </tr>
            );
          })}
        </TableCard>
      </SectionShell>
    </div>
  );
}
