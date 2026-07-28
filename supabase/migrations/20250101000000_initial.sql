create type public.trigger_distance as enum ('immediate','near','far');
create type public.sensor_status as enum ('online','offline','maintenance');
create table public.stores (id uuid primary key default gen_random_uuid(), name text not null, location text, owner_id uuid not null references auth.users(id) on delete cascade, created_at timestamptz not null default now());
create table public.sensors (id uuid primary key default gen_random_uuid(), store_id uuid not null references public.stores(id) on delete cascade, beacon_uuid text not null, major int not null default 1, minor int not null default 1, location_description text, status public.sensor_status not null default 'online', created_at timestamptz not null default now());
create table public.campaigns (id uuid primary key default gen_random_uuid(), store_id uuid not null references public.stores(id) on delete cascade, title text not null, description text not null, trigger_distance public.trigger_distance not null default 'near', active_from timestamptz, active_until timestamptz, is_active boolean not null default true, created_at timestamptz not null default now());
create table public.sensor_campaigns (sensor_id uuid references public.sensors(id) on delete cascade, campaign_id uuid references public.campaigns(id) on delete cascade, primary key(sensor_id,campaign_id));
create table public.impressions (id uuid primary key default gen_random_uuid(), campaign_id uuid not null references public.campaigns(id) on delete cascade, user_id text not null, sensor_id uuid references public.sensors(id) on delete set null, triggered_at timestamptz not null default now());
alter table public.stores enable row level security; alter table public.sensors enable row level security; alter table public.campaigns enable row level security; alter table public.sensor_campaigns enable row level security; alter table public.impressions enable row level security;
create or replace function public.owns_store(store uuid) returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from stores where id=store and owner_id=auth.uid())$$;
create policy "owners stores" on stores for all using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy "owners sensors" on sensors for all using(owns_store(store_id)) with check(owns_store(store_id));
create policy "owners campaigns" on campaigns for all using(owns_store(store_id)) with check(owns_store(store_id));
create policy "owners links" on sensor_campaigns for all using((select owns_store(store_id) from sensors where id=sensor_id)) with check((select owns_store(store_id) from sensors where id=sensor_id));
create policy "owners impressions read" on impressions for select using((select owns_store(store_id) from campaigns where id=campaign_id));
create policy "public impressions insert" on impressions for insert with check(user_id is not null);
alter table public.impressions replica identity full;
alter publication supabase_realtime add table public.impressions;
grant usage on schema public to service_role;
grant all on table public.stores, public.sensors, public.campaigns, public.sensor_campaigns, public.impressions to service_role;
grant all on all sequences in schema public to service_role;
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.stores, public.sensors, public.campaigns, public.sensor_campaigns, public.impressions to authenticated;
grant usage on schema public to anon;
grant select on table public.sensor_campaigns to anon;
grant select on table public.campaigns to anon;
grant insert on table public.impressions to anon;
create policy "active campaigns for anonymous users" on campaigns
  for select to anon
  using (
    is_active
    and (active_from is null or active_from <= now())
    and (active_until is null or active_until >= now())
  );
create policy "sensor campaign links for anonymous users" on sensor_campaigns
  for select to anon
  using (true);
