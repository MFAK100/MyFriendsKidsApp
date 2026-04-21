import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { TableCard } from "@/components/dashboard/table-card";
import { getAdminDashboard, getAdminDatasets } from "@/lib/admin-data";

export default async function ReportsPage() {
  const [dashboard, datasets] = await Promise.all([getAdminDashboard(), getAdminDatasets()]);

  const overdueInvoices = datasets.invoices.filter((invoice) => invoice.status === "overdue");
  const todayAttendanceLabel = `${dashboard.attendanceSummary.present} var, ${dashboard.attendanceSummary.absent} yok, ${dashboard.attendanceSummary.late} gec`;
  const recentPayments = datasets.payments.slice(0, 3);
  const upcomingEvents = datasets.events.slice(0, 3);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Raporlar"
        title="Yonetim raporlari"
        description="Gunluk kararlar icin ogrenci, yoklama, aidat ve etkinlik ozetlerini tek ekranda inceleyin."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionShell title="Ogrenci ve sinif ozeti" description="Aktif kayit ve doluluk bilgileri">
          <div className="space-y-3 text-sm text-slate-600">
            <p>Toplam ogrenci sayisi: {dashboard.totals.studentCount}</p>
            <p>Toplam sinif sayisi: {dashboard.totals.classroomCount}</p>
            <p>Toplam ogretmen sayisi: {dashboard.totals.teacherCount}</p>
            <p>Toplam veli hesabi: {dashboard.totals.parentCount}</p>
          </div>
        </SectionShell>

        <SectionShell title="Aidat ve yoklama ozeti" description="Canli finans ve devam durumu">
          <div className="space-y-3 text-sm text-slate-600">
            <p>Odeme kaydi bulunan aidat: {dashboard.financeSummary.paidInvoices}</p>
            <p>Gecikmis aidat: {dashboard.financeSummary.overdueInvoices}</p>
            <p>Toplam aidat kaydi: {dashboard.financeSummary.totalInvoices}</p>
            <p>Bugunku yoklama ozet: {todayAttendanceLabel}</p>
          </div>
        </SectionShell>
      </div>

      <SectionShell title="Sinif doluluk raporu" description="Kontenjan ve aktif kayit dengesi">
        <TableCard columns={["Sinif", "Kayitli Ogrenci", "Kontenjan", "Doluluk"]}>
          {dashboard.classroomOccupancy.map((classroom) => {
            const ratio = `${classroom.enrolled}/${classroom.capacity}`;
            const percent = Math.round((classroom.enrolled / classroom.capacity) * 100);

            return (
              <tr key={classroom.classroomId} className="border-t border-brand-50">
                <td className="px-5 py-4 font-medium text-ink">{classroom.classroomName}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{classroom.enrolled}</td>
                <td className="px-5 py-4 text-sm text-slate-500">{classroom.capacity}</td>
                <td className="px-5 py-4 text-sm text-slate-500">
                  {ratio} ({percent}%)
                </td>
              </tr>
            );
          })}
        </TableCard>
      </SectionShell>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionShell title="Gecikmis aidatlar" description="Takip gerektiren kayitlar">
          {overdueInvoices.length ? (
            <TableCard columns={["Ogrenci", "Donem", "Tutar", "Vade"]}>
              {overdueInvoices.map((invoice) => (
                <tr key={invoice.id} className="border-t border-brand-50">
                  <td className="px-5 py-4 font-medium text-ink">{datasets.students.find((student) => student.id === invoice.studentId)?.fullName ?? "-"}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{invoice.monthLabel}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{invoice.amount.toLocaleString("tr-TR")} TL</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{invoice.dueDate}</td>
                </tr>
              ))}
            </TableCard>
          ) : (
            <p className="text-sm text-slate-500">Gecikmis aidat kaydi bulunmuyor.</p>
          )}
        </SectionShell>

        <SectionShell title="Yaklasan etkinlikler" description="Takvimde yakinda olan planlar">
          <div className="space-y-3 text-sm text-slate-600">
            {upcomingEvents.length ? (
              upcomingEvents.map((event) => (
                <div key={event.id} className="rounded-3xl bg-sand p-4">
                  <p className="font-semibold text-ink">{event.title}</p>
                  <p className="mt-2">{event.startsAt.slice(0, 16).replace("T", " ")}</p>
                  <p>{event.description ?? "Aciklama eklenmedi."}</p>
                </div>
              ))
            ) : (
              <p>Yaklasan etkinlik bulunmuyor.</p>
            )}
          </div>
        </SectionShell>
      </div>

      <SectionShell title="Son odemeler" description="En son girilen tahsilat kayitlari">
        {recentPayments.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {recentPayments.map((payment) => (
              <div key={payment.id} className="rounded-3xl border border-brand-100 bg-sand p-5">
                <p className="font-semibold text-ink">{payment.amount.toLocaleString("tr-TR")} TL</p>
                <p className="mt-2 text-sm text-slate-600">{payment.method}</p>
                <p className="text-sm text-slate-500">{payment.paidAt.slice(0, 10)}</p>
                {payment.note ? <p className="mt-2 text-sm text-slate-500">{payment.note}</p> : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Odeme kaydi bulunmuyor.</p>
        )}
      </SectionShell>
    </div>
  );
}
