"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  LayoutDashboard,
  Radio,
  Settings,
  Sparkles,
  Store,
  Target,
} from "lucide-react";
import { cn } from "../../lib/utils";

const navigation = [
  { label: "Vue d’ensemble", href: "/dashboard", icon: LayoutDashboard },
  { label: "Campagnes", href: "/dashboard/campaigns", icon: Target },
  { label: "Capteurs", href: "/dashboard/sensors", icon: Radio },
  { label: "Analytique", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Boutiques", href: "/dashboard/stores", icon: Store },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white px-4 py-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r md:px-5">
      <Link href="/" className="flex items-center gap-2 px-2 text-xl font-bold tracking-tight">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-sm text-white">
          b
        </span>
        beacon<span className="text-coral">ly</span>
      </Link>

      <div className="mt-10 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-sm font-bold">
          LM
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">Le Marais</p>
          <p className="text-xs text-slate-500">Workspace boutique</p>
        </div>
        <ChevronDown size={15} className="text-slate-400" />
      </div>

      <p className="mb-3 mt-9 px-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
        Workspace
      </p>
      <nav className="space-y-1">
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              href={href}
              key={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active ? "bg-ink text-white shadow-sm" : "text-slate-600 hover:bg-slate-100",
              )}
            >
              <Icon size={17} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <p className="mb-3 mt-9 px-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
        Compte
      </p>
      <nav className="space-y-1">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          <Settings size={17} />
          Réglages
        </Link>
        <Link
          href="/dashboard/notifications"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          <Bell size={17} />
          Notifications
        </Link>
      </nav>

      <div className="mt-auto hidden rounded-2xl bg-mint p-4 md:block">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Sparkles size={15} />
          Mode Simulation
        </div>
        <p className="mt-2 text-xs leading-5 text-slate-600">
          Testez vos campagnes sans matériel. Les événements arrivent en temps réel dans l’app.
        </p>
      </div>

      <div className="mt-4 hidden items-center gap-2 px-2 text-xs text-slate-400 md:flex">
        <Building2 size={14} />
        Beaconly v1.0
      </div>
    </aside>
  );
}
