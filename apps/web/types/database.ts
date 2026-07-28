export type TriggerDistance = "immediate" | "near" | "far";
export type SensorStatus = "online" | "offline" | "maintenance";

export type Store = {
  id: string;
  name: string;
  location: string | null;
  owner_id: string;
  created_at: string;
};

export type Sensor = {
  id: string;
  store_id: string;
  beacon_uuid: string;
  major: number;
  minor: number;
  location_description: string | null;
  status: SensorStatus;
  created_at: string;
  stores?: { name: string } | null;
};

export type Campaign = {
  id: string;
  store_id: string;
  title: string;
  description: string;
  trigger_distance: TriggerDistance;
  active_from: string | null;
  active_until: string | null;
  is_active: boolean;
  created_at: string;
  stores?: { name: string } | null;
};

export type Impression = {
  id: string;
  campaign_id: string;
  user_id: string;
  sensor_id: string | null;
  triggered_at: string;
};
