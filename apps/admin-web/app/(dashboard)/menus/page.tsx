import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { TableCard } from "@/components/dashboard/table-card";
import { getAdminDatasets } from "@/lib/admin-data";

export default async function MenusPage() {
  const { menus } = await getAdminDatasets();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Haftalık Yemek Listesi" title="Yemek planları" description="Veliler haftalık menüyü mobil uygulamadan görüntüler." />
      <SectionShell title="Yaklaşan menü planı" description="Alerjen notları genişletilebilir şekilde veri modeline açık bırakılmıştır.">
        <TableCard columns={["Tarih", "Sabah", "Öğle", "İkindi"]}>
          {menus.map((menu) => (
            <tr key={menu.id} className="border-t border-brand-50">
              <td className="px-5 py-4 font-medium text-ink">{menu.serviceDate}</td>
              <td className="px-5 py-4 text-sm text-slate-500">{menu.morningSnack}</td>
              <td className="px-5 py-4 text-sm text-slate-500">{menu.lunch}</td>
              <td className="px-5 py-4 text-sm text-slate-500">{menu.afternoonSnack}</td>
            </tr>
          ))}
        </TableCard>
      </SectionShell>
    </div>
  );
}
