"use client";

import { useState } from "react";
import { Pencil, Plus, Radio, Trash2, Zap } from "lucide-react";
import { toast } from "sonner";
import { LoadingRows } from "../../../components/dashboard/loading";
import { PageHeading } from "../../../components/dashboard/page-heading";
import { SensorForm } from "../../../components/dashboard/sensor-form";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Dialog } from "../../../components/ui/dialog";
import { EmptyState } from "../../../components/ui/empty-state";
import { useSensors } from "../../../hooks/use-sensors";
import { useStores } from "../../../hooks/use-stores";
import { supabaseBrowser } from "../../../lib/supabase";
import type { Sensor } from "../../../types/database";

export default function SensorsPage() {
  const { stores } = useStores();
  const { sensors, loading, refresh } = useSensors();
  const [selected, setSelected] = useState<Sensor>();
  const [formOpen, setFormOpen] = useState(false);
  const [simulationLoading, setSimulationLoading] = useState<string>();

  async function remove(sensor: Sensor) {
    if (
      !window.confirm(
        `Supprimer le capteur « ${sensor.location_description || sensor.beacon_uuid} » ?`,
      )
    )
      return;
    const { error } = await supabaseBrowser().from("sensors").delete().eq("id", sensor.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Capteur supprimé");
      void refresh();
    }
  }

  async function simulate(sensor: Sensor) {
    setSimulationLoading(sensor.id);
    const channel = supabaseBrowser().channel("simulated_beacon_events");
    await channel.subscribe();
    const result = await channel.send({
      type: "broadcast",
      event: "beacon_event",
      payload: { sensor_id: sensor.id, triggered_at: new Date().toISOString() },
    });
    await supabaseBrowser().removeChannel(channel);
    if (result === "ok") toast.success("Passage simulé envoyé à l'application mobile.");
    else toast.error("Impossible d'envoyer l'événement.");
    setSimulationLoading(undefined);
  }

  return (
    <>
      <PageHeading
        eyebrow="Infrastructure"
        title="Capteurs"
        description="Gérez vos beacons et testez le parcours client sans matériel physique."
        action={
          <Button
            onClick={() => {
              setSelected(undefined);
              setFormOpen(true);
            }}
          >
            <Plus size={16} /> Ajouter un capteur
          </Button>
        }
      />
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>
            Vos capteurs{" "}
            <span className="ml-2 text-sm font-normal text-slate-400">{sensors.length}</span>
          </CardTitle>
          <Badge variant="success">
            <Radio size={13} className="mr-1" />{" "}
            {sensors.filter((sensor) => sensor.status === "online").length} en ligne
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <LoadingRows />
          ) : sensors.length === 0 ? (
            <EmptyState
              title="Aucun capteur connecté"
              description="Ajoutez un capteur pour commencer à tester vos campagnes."
              action={<Button onClick={() => setFormOpen(true)}>Ajouter un capteur</Button>}
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {sensors.map((sensor) => (
                <div
                  key={sensor.id}
                  className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">
                        {sensor.location_description || "Capteur sans nom"}
                      </p>
                      <Badge
                        variant={
                          sensor.status === "online"
                            ? "success"
                            : sensor.status === "maintenance"
                              ? "warning"
                              : "muted"
                        }
                      >
                        {sensor.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {sensor.stores?.name ?? "Boutique"} ·{" "}
                      <span className="font-mono text-xs">{sensor.beacon_uuid}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      disabled={simulationLoading === sensor.id}
                      onClick={() => void simulate(sensor)}
                    >
                      <Zap size={15} />{" "}
                      {simulationLoading === sensor.id ? "Envoi..." : "Simuler un passage"}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setSelected(sensor);
                        setFormOpen(true);
                      }}
                      aria-label="Modifier"
                    >
                      <Pencil size={16} />
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => void remove(sensor)}
                      aria-label="Supprimer"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={selected ? "Modifier le capteur" : "Ajouter un capteur"}
      >
        <SensorForm
          stores={stores}
          sensor={selected}
          onSaved={() => {
            setFormOpen(false);
            void refresh();
          }}
        />
      </Dialog>
    </>
  );
}
