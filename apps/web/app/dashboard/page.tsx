"use client";

import { useEffect, useState } from "react";
import { Activity, BarChart3, Radio, Target, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeading } from "../../components/dashboard/page-heading";
import { StatCard } from "../../components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { supabaseBrowser } from "../../lib/supabase";

export default function DashboardPage() {
  const [passages, setPassages] = useState(0);
  const [impressions, setImpressions] = useState(0);
  const [uniqueVisitors, setUniqueVisitors] = useState(0);
  const [campaigns, setCampaigns] = useState(0);
  const [stores, setStores] = useState(0);

  async function loadStats() {
    const supabase = supabaseBrowser();
    const [impressionsResult, campaignsResult, storesResult] = await Promise.all([
      supabase.from("impressions").select("user_id"),
      supabase.from("campaigns").select("id", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("stores").select("id", { count: "exact", head: true }),
    ]);
    const impressionRows = impressionsResult.data ?? [];
    const visitorCount = new Set(impressionRows.map((row) => row.user_id)).size;
    setImpressions(impressionRows.length);
    setPassages(visitorCount);
    setUniqueVisitors(visitorCount);
    setCampaigns(campaignsResult.count ?? 0);
    setStores(storesResult.count ?? 0);
    if (impressionsResult.error) toast.error(impressionsResult.error.message);
  }

  useEffect(() => {
    void loadStats();
    const channel = supabaseBrowser()
      .channel("dashboard-impressions")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "impressions" },
        () => void loadStats(),
      )
      .subscribe();
    return () => {
      void supabaseBrowser().removeChannel(channel);
    };
  }, []);

  return (
    <>
      <PageHeading
        eyebrow="Mardi 24 juin 2025"
        title="Bonjour, équipe 👋"
        description="Voici ce qui se passe dans vos boutiques aujourd'hui."
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Visiteurs uniques"
          value={passages.toLocaleString("fr-FR")}
          trend="+18,4%"
          icon={Activity}
        />
        <StatCard
          label="Impressions"
          value={impressions.toLocaleString("fr-FR")}
          trend="+12,8%"
          icon={Users}
        />
        <StatCard
          label="Campagnes actives"
          value={campaigns.toLocaleString("fr-FR")}
          icon={Target}
        />
        <StatCard
          label="Boutiques connectées"
          value={stores.toLocaleString("fr-FR")}
          icon={Radio}
        />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
            <span className="text-xs text-slate-400">Temps réel</span>
          </CardHeader>
          <CardContent>
            <div className="flex h-52 items-end gap-2">
              {[34, 48, 42, 68, 55, 82, 64, 90, 72, 78, 66, 96].map((height, index) => (
                <div key={index} className="group relative flex-1">
                  <div className="absolute -top-6 hidden w-full text-center text-[10px] text-slate-400 group-hover:block">
                    {height}
                  </div>
                  <div
                    className="h-full rounded-t-lg bg-mint transition group-hover:bg-coral"
                    style={{ transform: `scaleY(${height / 100})`, transformOrigin: "bottom" }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between text-xs text-slate-400">
              <span>09:00</span>
              <span>12:00</span>
              <span>15:00</span>
              <span>18:00</span>
              <span>21:00</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-ink text-white lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-white">Votre meilleur signal</CardTitle>
            <BarChart3 size={19} className="text-mint" />
          </CardHeader>
          <CardContent>
            <p className="mt-8 text-4xl font-semibold">Le Marais</p>
            <p className="mt-2 text-sm text-slate-300">
              Le point de contact qui génère le plus de passages cette semaine.
            </p>
            <div className="mt-8 flex items-end justify-between">
              <span className="text-3xl font-semibold text-mint">
                {uniqueVisitors
                  ? (impressions / uniqueVisitors).toLocaleString("fr-FR", {
                      maximumFractionDigits: 2,
                    })
                  : "0"}
                ×
              </span>
              <span className="text-xs text-slate-400">impressions / visiteur</span>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="mt-5">
        <CardHeader>
          <CardTitle>Prochaines actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold">Ajoutez un capteur</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Activez une nouvelle zone de déclenchement.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold">Lancez une campagne</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Envoyez une offre contextuelle aujourd'hui.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold">Testez le mode simulation</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Vérifiez le parcours mobile sans hardware.
            </p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
