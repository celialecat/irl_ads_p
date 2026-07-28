"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Target } from "lucide-react";
import { toast } from "sonner";
import { CampaignForm } from "../../../components/dashboard/campaign-form";
import { LoadingRows } from "../../../components/dashboard/loading";
import { PageHeading } from "../../../components/dashboard/page-heading";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Dialog } from "../../../components/ui/dialog";
import { EmptyState } from "../../../components/ui/empty-state";
import { useSensors } from "../../../hooks/use-sensors";
import { useStores } from "../../../hooks/use-stores";
import { supabaseBrowser } from "../../../lib/supabase";
import { formatDate } from "../../../lib/utils";
import type { Campaign } from "../../../types/database";

export default function CampaignsPage() {
  const { stores } = useStores();
  const { sensors } = useSensors();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabaseBrowser()
      .from("campaigns")
      .select("*, stores(name)")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setCampaigns((data as Campaign[]) ?? []);
    setLoading(false);
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function toggleCampaign(campaign: Campaign) {
    const { error } = await supabaseBrowser()
      .from("campaigns")
      .update({ is_active: !campaign.is_active })
      .eq("id", campaign.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(campaign.is_active ? "Campagne désactivée" : "Campagne activée");
    void refresh();
  }

  return (
    <>
      <PageHeading
        eyebrow="Activation"
        title="Campagnes"
        description="Créez des expériences qui se déclenchent au bon moment, dans le bon lieu."
        action={
          <Button onClick={() => setFormOpen(true)}>
            <Plus size={16} /> Nouvelle campagne
          </Button>
        }
      />
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>
            Vos campagnes{" "}
            <span className="ml-2 text-sm font-normal text-slate-400">{campaigns.length}</span>
          </CardTitle>
          <Badge>
            <Target size={13} className="mr-1" /> Mode simulation
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <LoadingRows />
          ) : campaigns.length === 0 ? (
            <EmptyState
              title="Aucune campagne pour le moment"
              description="Créez votre première campagne pour commencer à transformer les passages en visites."
              action={<Button onClick={() => setFormOpen(true)}>Créer une campagne</Button>}
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {campaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{campaign.title}</p>
                      <Badge variant={campaign.is_active ? "success" : "muted"}>
                        {campaign.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-sm text-slate-500">{campaign.description}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      {campaign.stores?.name ?? "Boutique"} · {formatDate(campaign.active_from)} —{" "}
                      {formatDate(campaign.active_until)}
                    </p>
                  </div>
                  <Button variant="outline" onClick={() => void toggleCampaign(campaign)}>
                    {campaign.is_active ? "Désactiver" : "Activer"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} title="Nouvelle campagne">
        <CampaignForm
          stores={stores}
          sensors={sensors}
          onSaved={() => {
            setFormOpen(false);
            void refresh();
          }}
        />
      </Dialog>
    </>
  );
}
