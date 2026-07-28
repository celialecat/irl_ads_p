"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabaseBrowser } from "../../lib/supabase";
import type { Store } from "../../types/database";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

export function StoreForm({ store, onSaved }: { store?: Store; onSaved: () => void }) {
  const [name, setName] = useState(store?.name ?? "");
  const [location, setLocation] = useState(store?.location ?? "");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setName(store?.name ?? "");
    setLocation(store?.location ?? "");
  }, [store]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    const supabase = supabaseBrowser();
    let error;
    if (store)
      ({ error } = await supabase.from("stores").update({ name, location }).eq("id", store.id));
    else {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Votre session a expiré.");
        setSaving(false);
        return;
      }
      ({ error } = await supabase.from("stores").insert({ name, location, owner_id: user.id }));
    }
    if (error) toast.error(error.message);
    else {
      toast.success(store ? "Boutique mise à jour" : "Boutique créée");
      onSaved();
    }
    setSaving(false);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium">Nom</label>
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Le Marais"
          required
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Adresse</label>
        <Input
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="18 rue Vieille du Temple, Paris"
        />
      </div>
      <Button className="w-full" disabled={saving}>
        {saving ? "Enregistrement..." : store ? "Enregistrer" : "Ajouter la boutique"}
      </Button>
    </form>
  );
}
