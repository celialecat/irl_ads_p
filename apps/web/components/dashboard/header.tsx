"use client";

import { Bell, Menu, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";

export function DashboardHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="mb-8 flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu"
        >
          <Menu size={18} />
        </Button>
        <div className="relative hidden sm:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="h-10 w-64 rounded-xl bg-slate-100 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-mint"
            placeholder="Rechercher..."
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-coral" />
        </button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
          CL
        </div>
      </div>
      {mobileOpen && (
        <div className="absolute left-5 right-5 top-20 z-20 rounded-xl border bg-white p-4 shadow-xl md:hidden">
          Utilisez la navigation ci-dessous pour changer de vue.
        </div>
      )}
    </header>
  );
}
