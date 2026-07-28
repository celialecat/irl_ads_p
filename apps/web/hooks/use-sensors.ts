"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabaseBrowser } from "../lib/supabase";
import type { Sensor } from "../types/database";

export function useSensors() {
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabaseBrowser()
      .from("sensors")
      .select("*, stores(name)")
      .order("created_at");
    if (error) toast.error(error.message);
    setSensors((data as Sensor[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { sensors, loading, refresh };
}
