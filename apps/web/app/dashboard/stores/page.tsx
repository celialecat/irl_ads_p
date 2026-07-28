"use client";

import { useState } from "react";
import { MapPin, Pencil, Plus, Store as StoreIcon, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { LoadingRows } from "../../../components/dashboard/loading";
import { PageHeading } from "../../../components/dashboard/page-heading";
import { StoreForm } from "../../../components/dashboard/store-form";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Dialog } from "../../../components/ui/dialog";
import { EmptyState } from "../../../components/ui/empty-state";
import { useStores } from "../../../hooks/use-stores";
import { supabaseBrowser } from "../../../lib/supabase";
import type { Store } from "../../../types/database";

export default function StoresPage() {
  const { stores, loading, refresh } = useStores();
  const [selected, setSelected] = useState<Store>();
  const [formOpen, setFormOpen] = useState(false);

  async function remove(store: Store) {
    if (!window.confirm(`Supprimer « ${store.name} » et ses données ?`)) return;
    const { error } = await supabaseBrowser().from("stores").delete().eq("id", store.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Boutique supprimée");
      void refresh();
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Réseau"
        title="Boutiques"
        description="Les lieux connectés à votre compte et leurs points de contact."
        action={
          <Button
            onClick={() => {
              setSelected(undefined);
              setFormOpen(true);
            }}
          >
            <Plus size={16} /> Ajouter une boutique
          </Button>
        }
      />
      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <Card className="md:col-span-2 xl:col-span-3">
            <LoadingRows count={3} />
          </Card>
        ) : stores.length === 0 ? (
          <Card className="md:col-span-2 xl:col-span-3">
            <EmptyState
              title="Votre réseau est vide"
              description="Ajoutez votre première boutique pour organiser vos capteurs et campagnes."
              action={<Button onClick={() => setFormOpen(true)}>Ajouter une boutique</Button>}
            />
          </Card>
        ) : (
          stores.map((store) => (
            <Card key={store.id}>
              <CardHeader>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint">
                  <StoreIcon size={19} />
                </div>
                <div className="ml-auto flex gap-1">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSelected(store);
                      setFormOpen(true);
                    }}
                    aria-label="Modifier"
                  >
                    <Pencil size={16} />
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => void remove(store)}
                    aria-label="Supprimer"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <CardTitle>{store.name}</CardTitle>
                <p className="mt-2 flex items-start gap-2 text-sm text-slate-500">
                  <MapPin size={15} className="mt-0.5 shrink-0" />
                  {store.location || "Adresse non renseignée"}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={selected ? "Modifier la boutique" : "Ajouter une boutique"}
      >
        <StoreForm
          store={selected}
          onSaved={() => {
            setFormOpen(false);
            void refresh();
          }}
        />
      </Dialog>
    </>
  );
}
