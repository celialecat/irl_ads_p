import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { getAnonymousId } from "../lib/anonymous-id";
import { saveOrQueueImpression } from "../lib/offline-queue";
import { supabase } from "../lib/supabase";

type Campaign = { title: string; description: string };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export function BeaconScanner() {
  useEffect(() => {
    const channel = supabase
      .channel("simulated_beacon_events")
      .on("broadcast", { event: "beacon_event" }, async ({ payload }) => {
        const { data } = await supabase
          .from("sensor_campaigns")
          .select("campaign_id,campaigns(title,description)")
          .eq("sensor_id", payload.sensor_id);
        for (const item of data ?? []) {
          const campaign = item.campaigns as unknown as Campaign;
          await Notifications.scheduleNotificationAsync({
            content: { title: campaign.title, body: campaign.description },
            trigger: null,
          });
          await saveOrQueueImpression({
            campaign_id: item.campaign_id,
            user_id: await getAnonymousId(),
            sensor_id: payload.sensor_id,
            triggered_at: new Date().toISOString(),
          });
        }
      });
    void channel.subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);
  return null;
}
