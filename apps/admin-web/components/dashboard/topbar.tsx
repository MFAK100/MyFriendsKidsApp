import { Search, ShieldCheck } from "lucide-react";

export function DashboardTopbar() {
  return (
    <div
      className="flex flex-col gap-4 rounded-4xl p-5 shadow-soft md:flex-row md:items-center md:justify-between"
      style={{
        border: "1px solid #D4DDCF",
        background: "linear-gradient(135deg, #FFFDF7 0%, #EDF4E8 100%)"
      }}
    >
      <div>
        <p className="text-sm text-[#55715B]">MyFriendsKids</p>
        <h1 className="font-display text-3xl font-semibold text-ink">Gunluk operasyon merkezi</h1>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div
          className="flex items-center gap-2 rounded-full px-4 py-2 text-sm text-[#6C7C70]"
          style={{ border: "1px solid #D6DECF", backgroundColor: "#F7F4EA" }}
        >
          <Search className="h-4 w-4" />
          <span>Ogrenci, veli veya aidat ara</span>
        </div>
        <div className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[#3F5646]" style={{ backgroundColor: "#DFE8DA" }}>
          <ShieldCheck className="h-4 w-4" />
          <span>Rol tabanli erisim aktif</span>
        </div>
      </div>
    </div>
  );
}
