import Link from "next/link";
import { SectionShell } from "@myfriendskids/ui";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TableCard } from "@/components/dashboard/table-card";
import { DestructiveSubmit } from "@/components/forms/destructive-submit";
import { FeedbackBanner } from "@/components/forms/feedback-banner";
import { createInvoiceAction, createPaymentAction, deleteInvoiceAction, deletePaymentAction, updateInvoiceAction, updatePaymentAction } from "@/app/(dashboard)/actions";
import { getAdminDatasets } from "@/lib/admin-data";

const invoiceTone = {
  paid: "success",
  partial: "warning",
  overdue: "danger",
  pending: "info"
} as const;

const invoiceLabels = {
  paid: "Odendi",
  partial: "Kismi odendi",
  overdue: "Gecikmis",
  pending: "Bekliyor"
} as const;

type FinancePageProps = {
  searchParams?: Promise<{
    status?: string;
    message?: string;
    editInvoice?: string;
    editPayment?: string;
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

export default async function FinancePage({ searchParams }: FinancePageProps) {
  const { invoices, students, payments } = await getAdminDatasets();
  const params = searchParams ? await searchParams : undefined;
  const editingInvoice = invoices.find((invoice) => invoice.id === params?.editInvoice);
  const editingPayment = payments.find((payment) => payment.id === params?.editPayment);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Aidat Kayitlari"
        title="Aidat ve odeme gorunumu"
        description="Bu surumde online odeme alma yoktur; kayit, durum guncelleme ve gecmis izleme vardir."
      />
      <FeedbackBanner status={params?.status} message={params?.message} />

      <SectionShell
        title={editingInvoice ? "Aidat kaydini duzenle" : "Yeni aidat kaydi"}
        description={editingInvoice ? "Secili aidat kaydinda degisiklik yapip kaydedin." : "Veli tarafinda ogrenci bazli gorunecek yeni aylik kayit olusturun."}
      >
        <form action={editingInvoice ? updateInvoiceAction : createInvoiceAction} className="grid gap-4 lg:grid-cols-3">
          {editingInvoice ? <input type="hidden" name="invoiceId" value={editingInvoice.id} /> : null}
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Ogrenci</label>
            <select
              name="studentId"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              defaultValue={editingInvoice?.studentId ?? ""}
            >
              <option value="" disabled>
                Ogrenci secin
              </option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.fullName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Donem</label>
            <input
              name="monthLabel"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="Ornek: Mayis 2026"
              defaultValue={editingInvoice?.monthLabel}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Tutar</label>
            <input type="number" step="0.01" min="0.01" name="amount" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="18500" defaultValue={editingInvoice?.amount} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Vade tarihi</label>
            <input type="date" name="dueDate" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" defaultValue={editingInvoice?.dueDate} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Durum</label>
            <select name="status" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" defaultValue={editingInvoice?.status ?? "pending"}>
              <option value="pending">Bekliyor</option>
              <option value="partial">Kismi odendi</option>
              <option value="paid">Odendi</option>
              <option value="overdue">Gecikmis</option>
            </select>
          </div>
          <div className="lg:col-span-3">
            <label className="mb-2 block text-sm font-medium text-ink">Not</label>
            <textarea
              name="note"
              rows={3}
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              placeholder="Varsa muhasebe notu ekleyin."
              defaultValue={editingInvoice?.note ?? ""}
            />
          </div>
          <div className="lg:col-span-3 flex justify-end gap-3">
            {editingInvoice ? (
              <Link href="/finance" className="rounded-2xl border border-brand-100 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-50">
                Iptal
              </Link>
            ) : null}
            <button type="submit" className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
              {editingInvoice ? "Aidat kaydini guncelle" : "Aidat kaydi ekle"}
            </button>
          </div>
        </form>
      </SectionShell>

      <SectionShell
        title={editingPayment ? "Odeme kaydini duzenle" : "Yeni odeme kaydi"}
        description={editingPayment ? "Secili odeme hareketinde degisiklik yapip kaydedin." : "Mevcut bir aidata ait odeme hareketini sisteme isleyin."}
      >
        <form action={editingPayment ? updatePaymentAction : createPaymentAction} className="grid gap-4 lg:grid-cols-3">
          {editingPayment ? <input type="hidden" name="paymentId" value={editingPayment.id} /> : null}
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Aidat kaydi</label>
            <select
              name="invoiceId"
              className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring"
              defaultValue={editingPayment?.invoiceId ?? ""}
            >
              <option value="" disabled>
                Aidat secin
              </option>
              {invoices.map((invoice) => (
                <option key={invoice.id} value={invoice.id}>
                  {(students.find((student) => student.id === invoice.studentId)?.fullName ?? "Ogrenci")} - {invoice.monthLabel}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Tutar</label>
            <input type="number" step="0.01" min="0.01" name="amount" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="9000" defaultValue={editingPayment?.amount} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Odeme tarihi</label>
            <input type="datetime-local" name="paidAt" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" defaultValue={editingPayment ? toDateTimeLocal(editingPayment.paidAt) : ""} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">Yontem</label>
            <input name="method" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="Nakit, Havale, Kart" defaultValue={editingPayment?.method} required />
          </div>
          <div className="lg:col-span-2">
            <label className="mb-2 block text-sm font-medium text-ink">Not</label>
            <input name="note" className="w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm outline-none ring-brand-200 transition focus:ring" placeholder="Ornek: Ilk taksit" defaultValue={editingPayment?.note ?? ""} />
          </div>
          <div className="lg:col-span-3 flex justify-end gap-3">
            {editingPayment ? (
              <Link href="/finance" className="rounded-2xl border border-brand-100 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-50">
                Iptal
              </Link>
            ) : null}
            <button type="submit" className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
              {editingPayment ? "Odeme kaydini guncelle" : "Odeme kaydi ekle"}
            </button>
          </div>
        </form>
      </SectionShell>

      <SectionShell title="Aidat kayitlari" description="Veli mobil uygulamasinda yalnizca kendi ogrencilerine ait kayitlar gosterilir.">
        <TableCard columns={["Ogrenci", "Donem", "Tutar", "Vade", "Durum", "Islem"]}>
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="border-t border-brand-50">
              <td className="px-5 py-4 font-medium text-ink">{students.find((student) => student.id === invoice.studentId)?.fullName}</td>
              <td className="px-5 py-4 text-sm text-slate-500">{invoice.monthLabel}</td>
              <td className="px-5 py-4 text-sm text-slate-500">{invoice.amount.toLocaleString("tr-TR")} TL</td>
              <td className="px-5 py-4 text-sm text-slate-500">{invoice.dueDate}</td>
              <td className="px-5 py-4 text-sm text-slate-500">
                <StatusBadge label={invoiceLabels[invoice.status]} tone={invoiceTone[invoice.status]} />
              </td>
              <td className="px-5 py-4 text-sm text-slate-500">
                <div className="flex items-center gap-3">
                  <Link href={`/finance?editInvoice=${invoice.id}`} className="rounded-2xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100">
                    Duzenle
                  </Link>
                  <form action={deleteInvoiceAction}>
                    <input type="hidden" name="invoiceId" value={invoice.id} />
                    <DestructiveSubmit label="Sil" confirmMessage={`${invoice.monthLabel} aidat kaydini silmek istediginize emin misiniz?`} />
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </TableCard>
      </SectionShell>

      <SectionShell title="Odeme gecmisi" description="Muhasebe takibi icin son islemler">
        <div className="grid gap-4 md:grid-cols-2">
          {payments.map((payment) => (
            <div key={payment.id} className="rounded-3xl border border-brand-100 bg-sand p-5">
              <p className="font-semibold text-ink">{payment.amount.toLocaleString("tr-TR")} TL</p>
              <p className="mt-2 text-sm text-slate-600">{payment.method}</p>
              <p className="text-sm text-slate-500">{payment.paidAt.slice(0, 10)}</p>
              {payment.note ? <p className="mt-2 text-sm text-slate-500">{payment.note}</p> : null}
              <div className="mt-4 flex items-center gap-3">
                <Link href={`/finance?editPayment=${payment.id}`} className="rounded-2xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100">
                  Duzenle
                </Link>
                <form action={deletePaymentAction}>
                  <input type="hidden" name="paymentId" value={payment.id} />
                  <DestructiveSubmit label="Sil" confirmMessage="Bu odeme kaydini silmek istediginize emin misiniz?" />
                </form>
              </div>
            </div>
          ))}
        </div>
      </SectionShell>
    </div>
  );
}
