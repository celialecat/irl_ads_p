"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabaseBrowser } from "../../lib/supabase";
import type { Sensor, SensorStatus, Store } from "../../types/database";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select } from "../ui/select";

export function SensorForm({
  stores,
  sensor,
  onSaved,
}: {
  stores: Store[];
  sensor?: Sensor;
  onSaved: () => void;
}) {
  const [storeId, setStoreId] = useState(sensor?.store_id ?? "");
  const [beaconUuid, setBeaconUuid] = useState(sensor?.beacon_uuid ?? "");
  const [major, setMajor] = useState(String(sensor?.major ?? 1));
  const [minor, setMinor] = useState(String(sensor?.minor ?? 1));
  const [location, setLocation] = useState(sensor?.location_description ?? "");
  const [status, setStatus] = useState<SensorStatus>(sensor?.status ?? "online");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setStoreId(sensor?.store_id ?? "");
    setBeaconUuid(sensor?.beacon_uuid ?? "");
    setMajor(String(sensor?.major ?? 1));
    setMinor(String(sensor?.minor ?? 1));
    setLocation(sensor?.location_description ?? "");
    setStatus(sensor?.status ?? "online");
  }, [sensor]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    const values = {
      store_id: storeId,
      beacon_uuid: beaconUuid,
      major: Number(major),
      minor: Number(minor),
      location_description: location,
      status,
    };
    const query = sensor
      ? supabaseBrowser().from("sensors").update(values).eq("id", sensor.id)
      : supabaseBrowser().from("sensors").insert(values);
    const { error } = await query;
    if (error) toast.error(error.message);
    else {
      toast.success(sensor ? "Capteur mis à jour" : "Capteur créé");
      onSaved();
    }
    setSaving(false);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium">Boutique</label>
        <Select value={storeId} onChange={(event) => setStoreId(event.target.value)} required>
          <option value="">Choisir une boutique</option>
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">UUID Beacon</label>
        <Input
          value={beaconUuid}
          onChange={(event) => setBeaconUuid(event.target.value)}
          placeholder="beaconly-store-001"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Major</label>
          <Input
            type="number"
            min="0"
            value={major}
            onChange={(event) => setMajor(event.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Minor</label>
          <Input
            type="number"
            min="0"
            value={minor}
            onChange={(event) => setMinor(event.target.value)}
          />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Emplacement</label>
        <Input
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="Entrée principale"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Statut</label>
        <Select value={status} onChange={(event) => setStatus(event.target.value as SensorStatus)}>
          <option value="online">En ligne</option>
          <option value="offline">Hors ligne</option>
          <option value="maintenance">Maintenance</option>
        </Select>
      </div>
      <Button className="w-full" disabled={saving}>
        {saving
          ? "Enregistrement..."
          : sensor
            ? "Enregistrer les modifications"
            : "Ajouter le capteur"}
      </Button>
    </form>
  );
}
