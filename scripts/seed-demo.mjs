import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL ?? "http://127.0.0.1:54321";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.DEMO_EMAIL ?? "demo@beaconly.local";
const password = process.env.DEMO_PASSWORD ?? "BeaconlyDemo2025!";

if (!serviceRoleKey) {
  throw new Error(
    "SUPABASE_SERVICE_ROLE_KEY est requis. Lancez `supabase status -o env` pour le récupérer.",
  );
}

const admin = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const { data: users, error: listError } = await admin.auth.admin.listUsers();
if (listError) throw listError;

let user = users.users.find((candidate) => candidate.email === email);
if (!user) {
  const result = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (result.error) throw result.error;
  user = result.data.user;
} else {
  const result = await admin.auth.admin.updateUserById(user.id, { password, email_confirm: true });
  if (result.error) throw result.error;
}

const storeId = "00000000-0000-0000-0000-000000000001";
const sensorId = "00000000-0000-0000-0000-000000000002";
const campaignId = "00000000-0000-0000-0000-000000000003";

const store = await admin
  .from("stores")
  .upsert({
    id: storeId,
    name: "Le Marais",
    location: "18 rue Vieille du Temple, Paris",
    owner_id: user.id,
  })
  .select()
  .single();
if (store.error) throw store.error;
const sensor = await admin
  .from("sensors")
  .upsert({
    id: sensorId,
    store_id: storeId,
    beacon_uuid: "beaconly-demo-uuid",
    major: 1,
    minor: 1,
    location_description: "Entrée principale",
    status: "online",
  })
  .select()
  .single();
if (sensor.error) throw sensor.error;
const campaign = await admin
  .from("campaigns")
  .upsert({
    id: campaignId,
    store_id: storeId,
    title: "Happy hour — 20% offert",
    description: "-20% sur votre prochaine commande",
    trigger_distance: "near",
    is_active: true,
  })
  .select()
  .single();
if (campaign.error) throw campaign.error;
const link = await admin
  .from("sensor_campaigns")
  .upsert({ sensor_id: sensorId, campaign_id: campaignId });
if (link.error) throw link.error;

console.log(`Compte démo prêt : ${email} / ${password}`);
