"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, Eye, Percent, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeading } from "../../../components/dashboard/page-heading";
import { StatCard } from "../../../components/dashboard/stat-card";
import { Select } from "../../../components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { supabaseBrowser } from "../../../lib/supabase";
import { useStores } from "../../../hooks/use-stores";
import type { Impression } from "../../../types/database";

const weekdays = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

export default function AnalyticsPage() {
  const { stores } = useStores();
  const [storeId, setStoreId] = useState("all");
  const [impressions, setImpressions] = useState<Impression[]>([]);

  useEffect(() => {
    async function load() {
      const supabase = supabaseBrowser();
      let query = supabase
        .from("impressions")
        .select("*")
        .order("triggered_at", { ascending: false })
        .limit(1000);
      if (storeId !== "all") {
        const { data: campaigns } = await supabase
          .from("campaigns")
          .select("id")
          .eq("store_id", storeId);
        const ids = campaigns?.map((campaign) => campaign.id) ?? [];
        query = query.in(
          "campaign_id",
          ids.length ? ids : ["00000000-0000-0000-0000-000000000000"],
        );
      }
      const { data } = await query;
      setImpressions((data as Impression[]) ?? []);
    }
    void load();
  }, [storeId]);

  const dailyData = useMemo(() => {
    const days = new Map<string, number>();
    for (let index = 6; index >= 0; index -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - index);
      days.set(date.toISOString().slice(0, 10), 0);
    }
    impressions.forEach((impression) => {
      const key = impression.triggered_at.slice(0, 10);
      if (days.has(key)) days.set(key, (days.get(key) ?? 0) + 1);
    });
    return Array.from(days, ([date, count]) => ({
      day: weekdays[new Date(date).getDay()],
      passages: count,
    }));
  }, [impressions]);

  const hourlyData = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, hour) => ({ hour: `${hour}h`, passages: 0 }));
    impressions.forEach((impression) => {
      hours[new Date(impression.triggered_at).getHours()].passages += 1;
    });
    return hours;
  }, [impressions]);

  const uniqueVisitors = useMemo(
    () => new Set(impressions.map((impression) => impression.user_id)).size,
    [impressions],
  );
  // This ratio is impressions divided by unique anonymous visitors.
  const impressionsPerVisitor = uniqueVisitors ? impressions.length / uniqueVisitors : 0;

  return (
    <>
      <PageHeading
        eyebrow="Comprendre"
        title="Analytique"
        description="Mesurez les passages, les impressions et les moments où vos clients sont les plus réceptifs."
        action={
          <Select
            value={storeId}
            onChange={(event) => setStoreId(event.target.value)}
            className="w-52"
          >
            <option value="all">Toutes les boutiques</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </Select>
        }
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Impressions suivies"
          value={impressions.length.toLocaleString("fr-FR")}
          icon={Activity}
        />
        <StatCard
          label="Visiteurs uniques"
          value={uniqueVisitors.toLocaleString("fr-FR")}
          icon={Eye}
        />
        <StatCard
          label="Impressions / visiteur"
          value={`${impressionsPerVisitor.toLocaleString("fr-FR", { maximumFractionDigits: 2 })}×`}
          icon={Percent}
        />
        <StatCard
          label="Pic d'affluence"
          value={`${Math.max(...hourlyData.map((item) => item.passages), 0)} passages`}
          icon={Users}
        />
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Passages par jour</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData}>
                  <CartesianGrid vertical={false} stroke="#eef0f3" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="passages"
                    stroke="#ff8066"
                    strokeWidth={3}
                    dot={{ fill: "#ff8066", strokeWidth: 0, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pics d'affluence par heure</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyData}>
                  <CartesianGrid vertical={false} stroke="#eef0f3" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} interval={2} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="passages" fill="#b8f5d1" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
