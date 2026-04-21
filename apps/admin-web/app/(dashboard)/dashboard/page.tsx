import { StatCard, SectionShell } from "@myfriendskids/ui";
import { BarChart3, Building2, CircleDollarSign, Users } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { getAdminDashboard, getAdminDatasets } from "@/lib/admin-data";

export default async function DashboardPage() {
  const [data, datasets] = await Promise.all([getAdminDashboard(), getAdminDatasets()]);
  const dataStatusLabel = data.isDemo ? "Yedek gorunum" : "Canli veri";
  const dataStatusTone = data.isDemo ? "warning" : "success";
  const nextEvent = datasets.events[0] ?? null;
  const latestAnnouncement = datasets.announcements[0] ?? null;
  const latestPayment = datasets.payments[0] ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Dashboard"
        title="Genel durum ozeti"
        description="Kritik operasyon gostergeleri, gunluk yoklama ve sinif doluluk bilgilerini tek yerden izleyin."
        action={<StatusBadge label={dataStatusLabel} tone={dataStatusTone} />}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Toplam ogrenci" value={String(data.totals.studentCount)} hint="Aktif kayitli ogrenci" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Sinif sayisi" value={String(data.totals.classroomCount)} hint="Acik sinif" icon={<Building2 className="h-5 w-5" />} />
        <StatCard
          label="Yoklama ozeti"
          value={`${data.attendanceSummary.present}`}
          hint={`${data.attendanceSummary.absent} devamsiz, ${data.attendanceSummary.late} gec giris`}
          icon={<BarChart3 className="h-5 w-5" />}
        />
        <StatCard
          label="Aidat gorunumu"
          value={`${data.financeSummary.paidInvoices}/${data.financeSummary.totalInvoices}`}
          hint={`${data.financeSummary.overdueInvoices} gecikmis kayit`}
          icon={<CircleDollarSign className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <SectionShell title="Sinif doluluklari" description="Kontenjan ve kayit dengesi">
          <div className="space-y-4">
            {data.classroomOccupancy.map((classroom) => {
              const percentage = Math.round((classroom.enrolled / classroom.capacity) * 100);

              return (
                <div key={classroom.classroomId} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">{classroom.classroomName}</span>
                    <span className="text-slate-500">
                      {classroom.enrolled} / {classroom.capacity}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-brand-50">
                    <div className="h-3 rounded-full bg-brand-500" style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionShell>

        <SectionShell title="Operasyon notlari" description="Canli kayitlardan derlenen odaklar">
          <div className="space-y-3 text-sm text-slate-600">
            <div className="rounded-3xl bg-sand p-4">
              <p className="font-semibold text-ink">Son duyuru</p>
              <p className="mt-2">{latestAnnouncement ? latestAnnouncement.title : "Duyuru bulunmuyor."}</p>
            </div>
            <div className="rounded-3xl bg-sand p-4">
              <p className="font-semibold text-ink">Siradaki etkinlik</p>
              <p className="mt-2">
                {nextEvent ? `${nextEvent.title} - ${nextEvent.startsAt.slice(0, 16).replace("T", " ")}` : "Yaklasan etkinlik yok."}
              </p>
            </div>
            <div className="rounded-3xl bg-sand p-4">
              <p className="font-semibold text-ink">Son odeme kaydi</p>
              <p className="mt-2">
                {latestPayment
                  ? `${latestPayment.amount.toLocaleString("tr-TR")} TL / ${latestPayment.method} / ${latestPayment.paidAt.slice(0, 10)}`
                  : "Odeme kaydi bulunmuyor."}
              </p>
            </div>
          </div>
        </SectionShell>
      </div>
    </div>
  );
}
