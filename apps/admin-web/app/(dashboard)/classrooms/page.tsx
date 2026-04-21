import Link from "next/link";
import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { TableCard } from "@/components/dashboard/table-card";
import { DestructiveSubmit } from "@/components/forms/destructive-submit";
import { FeedbackBanner } from "@/components/forms/feedback-banner";
import { archiveClassroomAction, createClassroomAction, updateClassroomAction } from "@/app/(dashboard)/actions";
import { getAdminDatasets } from "@/lib/admin-data";

type ClassroomsPageProps = {
  searchParams?: Promise<{
    status?: string;
    message?: string;
    edit?: string;
  }>;
};

export default async function ClassroomsPage({ searchParams }: ClassroomsPageProps) {
  const { classrooms, students, profiles } = await getAdminDatasets();
  const params = searchParams ? await searchParams : undefined;
  const editingClassroom = classrooms.find((classroom) => classroom.id === params?.edit);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Sinif Yonetimi"
        title="Sinif kartlari"
        description="Kontenjan, yas grubu ve atanan ogretmen bilgileri buradan takip edilir."
      />
      <FeedbackBanner status={params?.status} message={params?.message} />

      <SectionShell
        title={editingClassroom ? "Sinifi duzenle" : "Yeni sinif"}
        description={editingClassroom ? "Secili sinifin temel bilgilerini guncelleyin." : "Yeni sinif olusturup daha sonra ogretmen ve ogrenci atayabilirsiniz."}
      >
        <form action={editingClassroom ? updateClassroomAction : createClassroomAction} className="grid gap-4 md:grid-cols-3">
          {editingClassroom ? <input type="hidden" name="classroomId" value={editingClassroom.id} /> : null}
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Sinif adi</label>
            <input
              name="name"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="Ornek: Yildizlar"
              defaultValue={editingClassroom?.name}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Yas grubu</label>
            <input
              name="ageGroup"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="Ornek: 4-5 yas"
              defaultValue={editingClassroom?.ageGroup}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Kontenjan</label>
            <input
              type="number"
              min="1"
              name="capacity"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="12"
              defaultValue={editingClassroom?.capacity}
              required
            />
          </div>
          <div className="md:col-span-3 flex justify-end gap-3">
            {editingClassroom ? (
              <Link href="/classrooms" className="rounded-2xl border border-brand-100 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-50">
                Iptal
              </Link>
            ) : null}
            <button type="submit" className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
              {editingClassroom ? "Sinifi guncelle" : "Sinifi ekle"}
            </button>
          </div>
        </form>
      </SectionShell>

      <SectionShell title="Sinif ozeti" description="Doluluk ve ogretmen atamalari canli veri ile hesaplanir.">
        <TableCard columns={["Sinif", "Yas Grubu", "Kontenjan", "Kayitli Ogrenci", "Ogretmen", "Islem"]}>
          {classrooms.map((classroom) => {
            const teacherNames = profiles
              .filter((profile) => profile.role === "teacher" && classroom.teacherIds.includes(profile.id))
              .map((profile) => profile.fullName)
              .join(", ");

            return (
              <tr key={classroom.id} className="border-t border-brand-50">
                <td className="px-5 py-4 font-medium text-ink">{classroom.name}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{classroom.ageGroup}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{classroom.capacity}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{students.filter((student) => student.classroomId === classroom.id).length}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{teacherNames || "-"}</td>
                <td className="px-5 py-4 text-sm text-slate-500">
                  <div className="flex items-center gap-3">
                    <Link href={`/classrooms?edit=${classroom.id}`} className="rounded-2xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100">
                      Duzenle
                    </Link>
                    <form action={archiveClassroomAction}>
                      <input type="hidden" name="classroomId" value={classroom.id} />
                      <DestructiveSubmit label="Pasife al" confirmMessage={`${classroom.name} sinifini pasife almak istediginize emin misiniz?`} />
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
