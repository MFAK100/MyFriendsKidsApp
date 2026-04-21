"use client";

import clsx from "clsx";
import { HeartHandshake } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigationItems } from "@/lib/navigation";

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="flex h-full w-full max-w-[280px] flex-col rounded-[2rem] px-5 py-6 text-white shadow-soft"
      style={{ background: "linear-gradient(180deg, #2E4734 0%, #4D6751 54%, #70856C 100%)" }}
    >
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-sm">
          <HeartHandshake className="h-6 w-6" />
        </div>
        <div>
          <p className="font-display text-lg font-semibold">MyFriendsKids</p>
          <p className="text-sm text-white/70">Yonetici Paneli</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                active ? "text-[#24382B]" : "text-white/80 hover:text-white"
              )}
              style={active ? { backgroundColor: "#F6F2E8" } : undefined}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="rounded-3xl border border-white/10 bg-[rgba(255,255,255,0.10)] p-4 text-sm text-white/80 backdrop-blur-sm">
        <p className="font-medium text-white">MVP notu</p>
        <p className="mt-2">RLS ve seed ile gercek veri akis desteklenir. Ortam degiskenleri yoksa yedek gorunum devreye girer.</p>
      </div>
    </aside>
  );
}
