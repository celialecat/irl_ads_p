import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "./supabase";

export type ImpressionInput = {
  campaign_id: string;
  user_id: string;
  sensor_id: string;
  triggered_at: string;
};
const QUEUE_KEY = "beaconly-impression-queue";

export async function enqueueImpression(impression: ImpressionInput) {
  const queued = await readQueue();
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify([...queued, impression]));
}

export async function saveOrQueueImpression(impression: ImpressionInput) {
  const { error } = await supabase.from("impressions").insert(impression);
  if (error) await enqueueImpression(impression);
}

export async function replayQueuedImpressions() {
  const queued = await readQueue();
  if (queued.length === 0) return 0;
  const { error } = await supabase.from("impressions").insert(queued);
  if (error) return 0;
  await AsyncStorage.removeItem(QUEUE_KEY);
  return queued.length;
}

async function readQueue(): Promise<ImpressionInput[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as ImpressionInput[];
  } catch {
    await AsyncStorage.removeItem(QUEUE_KEY);
    return [];
  }
}
