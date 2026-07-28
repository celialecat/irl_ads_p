"use client";

import { useState } from "react";
import { toast } from "sonner";
import { supabaseBrowser } from "../../lib/supabase";
import type { Sensor, Store, TriggerDistance } from "../../types/database";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";

export function CampaignForm({
  stores,
  sensors,
  onSaved,
}: {
  stores: Store[];
  sensors: Sensor[];
  onSaved: () => void;
}) {
  const [storeId, setStoreId] = useState("");
  const [selectedSensors, setSelectedSensors] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [distance, setDistance] = useState<TriggerDistance>("near");
  const [activeFrom, setActiveFrom] = useState("");
  const [activeUntil, setActiveUntil] = useState("");
  const [saving, setSaving] = useState(false);
  const storeSensors = sensors.filter((sensor) => sensor.store_id === storeId);

  function toggleSensor(sensorId: string) {
    setSelectedSensors((current) =>
      current.includes(sensorId) ? current.filter((id) => id !== sensorId) : [...current, sensorId],
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!storeId) {
      toast.error("Sélectionnez une boutique.");
      return;
    }
    setSaving(true);
    const supabase = supabaseBrowser();
    const { data: campaign, error } = await supabase
      .from("campaigns")
      .insert({
        store_id: storeId,
        title,
        description,
        trigger_distance: distance,
        active_from: activeFrom || null,
        active_until: activeUntil || null,
        is_active: true,
      })
      .select()
      .single();
    if (error || !campaign) {
      toast.error(error?.message ?? "La campagne n'a pas pu être créée.");
      setSaving(false);
      return;
    }
    if (selectedSensors.length > 0) {
      const { error: linkError } = await supabase
        .from("sensor_campaigns")
        .insert(selectedSensors.map((sensor_id) => ({ sensor_id, campaign_id: campaign.id })));
      if (linkError) toast.error(linkError.message);
    }
    toast.success("Campagne créée");
    setTitle("");
    setDescription("");
    setSelectedSensors([]);
    setSaving(false);
    onSaved();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium">Boutique</label>
        <Select
          value={storeId}
          onChange={(event) => {
            setStoreId(event.target.value);
            setSelectedSensors([]);
          }}
          required
        >
          <option value="">Choisir une boutique</option>
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Titre</label>
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Happy hour — 20% offert"
          required
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Promotion</label>
        <Textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Décrivez l'offre envoyée au client..."
          required
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Déclenchement</label>
          <Select
            value={distance}
            onChange={(event) => setDistance(event.target.value as TriggerDistance)}
          >
            <option value="immediate">Immédiat</option>
            <option value="near">À proximité</option>
            <option value="far">Dans le quartier</option>
          </Select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Du</label>
          <Input
            type="datetime-local"
            value={activeFrom}
            onChange={(event) => setActiveFrom(event.target.value)}
          />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Jusqu’au</label>
        <Input
          type="datetime-local"
          value={activeUntil}
          onChange={(event) => setActiveUntil(event.target.value)}
        />
      </div>
      <div>
        <p className="mb-2 text-sm font-medium">Capteurs associés</p>
        {storeSensors.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            Choisissez une boutique pour voir ses capteurs.
          </p>
        ) : (
          <div className="space-y-2">
            {storeSensors.map((sensor) => (
              <label
                key={sensor.id}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={selectedSensors.includes(sensor.id)}
                  onChange={() => toggleSensor(sensor.id)}
                  className="h-4 w-4 accent-slate-900"
                />
                {sensor.location_description || sensor.beacon_uuid}
              </label>
            ))}
          </div>
        )}
      </div>
      <Button type="submit" disabled={saving} className="w-full">
        {saving ? "Création..." : "Créer la campagne"}
      </Button>
    </form>
  );
}
