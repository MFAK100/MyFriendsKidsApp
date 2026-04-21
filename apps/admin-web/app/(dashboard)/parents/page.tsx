import Link from "next/link";
import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { TableCard } from "@/components/dashboard/table-card";
import { DestructiveSubmit } from "@/components/forms/destructive-submit";
import { FeedbackBanner } from "@/components/forms/feedback-banner";
import { createParentAction, deactivateParentAction, updateParentAction } from "@/app/(dashboard)/actions";
import { getAdminDatasets } from "@/lib/admin-data";

type ParentsPageProps = {
  searchParams?: Promise<{
    status?: string;
    message?: string;
    edit?: string;
  }>;
};

export default async function ParentsPage({ searchParams }: ParentsPageProps) {
  const { profiles, students, parentStudentLinks, parentDetails } = await getAdminDatasets();
  const parents = profiles.filter((profile) => profile.role === "parent");
  const params = searchParams ? await searchParams : undefined;
  const editingParent = parents.find((parent) => parent.id === params?.edit);
  const editingParentDetails = editingParent ? parentDetails.find((parent) => parent.id === editingParent.id) : null;
  const editingParentLink = editingParent ? parentStudentLinks.find((link) => link.parentId === editingParent.id && link.isPrimary) ?? parentStudentLinks.find((link) => link.parentId === editingParent.id) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Veli Yonetimi"
        title="Veli listesi"
        description="Her veli yalnizca kendi ogrencileri ile iliskilendirilir; erisim sinirlari veritabani seviyesinde korunur."
      />
      <FeedbackBanner status={params?.status} message={params?.message} />

      <SectionShell
        title={editingParent ? "Veli hesabini duzenle" : "Yeni veli hesabi"}
        description={editingParent ? "Secili veli hesabinin temel bilgilerini guncelleyin." : "Olusan hesap ayni anda auth, profil ve veli tablosuna kaydedilir."}
      >
        <form action={editingParent ? updateParentAction : createParentAction} className="grid gap-4 lg:grid-cols-3">
          {editingParent ? <input type="hidden" name="parentId" value={editingParent.id} /> : null}
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Ad soyad</label>
            <input name="fullName" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="Ornek: Ayse Kaya" defaultValue={editingParent?.fullName} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">E-posta</label>
            <input type="email" name="email" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="ornek@myfriendskids.test" defaultValue={editingParent?.email} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">{editingParent ? "Yeni sifre (opsiyonel)" : "Gecici sifre"}</label>
            <input name="password" defaultValue={editingParent ? "" : "Demo1234!"} className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" required={!editingParent} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Telefon</label>
            <input name="phone" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="0555 000 00 00" defaultValue={editingParent?.phone ?? ""} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Acil durum kisisi</label>
            <input name="emergencyContactName" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="Ornek: Mehmet Kaya" defaultValue={editingParentDetails?.emergency_contact_name ?? ""} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Acil durum telefonu</label>
            <input name="emergencyContactPhone" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="0555 111 22 33" defaultValue={editingParentDetails?.emergency_contact_phone ?? ""} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Baglanacak ogrenci</label>
            <select name="studentId" defaultValue={editingParentLink?.studentId ?? ""} className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring">
              <option value="">Simdilik baglama</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.fullName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Iliski</label>
            <input name="relationship" defaultValue={editingParentLink?.relationship ?? "Anne"} className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" />
          </div>
          <label className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm text-ink">
            <input type="checkbox" name="isPrimary" className="h-4 w-4" defaultChecked={editingParentLink?.isPrimary ?? false} />
            Birincil veli olarak isaretle
          </label>
          <div className="lg:col-span-3 flex justify-end gap-3">
            {editingParent ? (
              <Link href="/parents" className="rounded-2xl border border-brand-100 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-50">
                Iptal
              </Link>
            ) : null}
            <button type="submit" className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
              {editingParent ? "Veli hesabini guncelle" : "Veli hesabi ekle"}
            </button>
          </div>
        </form>
      </SectionShell>

      <SectionShell title="Aktif veliler" description={`${parents.length} veli hesabi bu ekranda listeleniyor.`}>
        <TableCard columns={["Ad Soyad", "E-posta", "Bagli Ogrenciler", "Birincil Iliski", "Islem"]}>
          {parents.map((parent) => {
            const links = parentStudentLinks.filter((link) => link.parentId === parent.id);
            const linkedStudents = links.map((link) => students.find((student) => student.id === link.studentId)?.fullName).filter(Boolean);
            const primaryRelation = links.find((link) => link.isPrimary)?.relationship ?? "-";

            return (
              <tr key={parent.id} className="border-t border-brand-50">
                <td className="px-5 py-4 font-medium text-ink">{parent.fullName}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{parent.email}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{linkedStudents.length ? linkedStudents.join(", ") : "-"}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{primaryRelation}</td>
                <td className="px-5 py-4 text-sm text-slate-500">
                  <div className="flex items-center gap-3">
                    <Link href={`/parents?edit=${parent.id}`} className="rounded-2xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100">
                      Duzenle
                    </Link>
                    <form action={deactivateParentAction}>
                      <input type="hidden" name="parentId" value={parent.id} />
                      <DestructiveSubmit label="Pasife al" confirmMessage={`${parent.fullName} hesabini pasife almak istediginize emin misiniz?`} />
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
