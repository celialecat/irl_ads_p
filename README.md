# Beaconly — Google Ads IRL

Beaconly est une plateforme SaaS B2B2C multi-tenant : une boutique déploie des beacons BLE, l'application mobile détecte un passage et affiche une offre ciblée. Le hardware n'étant pas encore disponible, le produit démarre avec un **Mode Simulation** basé sur Supabase Realtime Broadcast.

## Pré-requis

- Node.js 20 ou supérieur
- pnpm 9
- Docker Desktop ou Docker Engine actif
- Supabase CLI (`npx supabase --version` fonctionne sans installation globale)
- Expo CLI fourni par le package Expo
- Un simulateur iOS/Android ou Expo Go pour tester l'application mobile

## Démarrage local pas à pas

### 1. Installer les dépendances

```bash
git clone https://github.com/celialecat/irl_ads.git
cd irl_ads
pnpm install
```

### 2. Démarrer Supabase

```bash
npx supabase start
npx supabase db reset
```

`db reset` applique `supabase/migrations/20250101000000_initial.sql` puis le seed SQL de base. Le seed SQL ne crée volontairement pas d'utilisateur Auth : une ligne `auth.users` sans mot de passe n'est pas connectable.

Récupérer les clés locales :

```bash
npx supabase status -o env
```

Copier les valeurs dans :

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
```

Variables web :

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<ANON_KEY de supabase status>
```

Variables mobile :

```env
EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=<ANON_KEY de supabase status>
```

### 3. Créer le compte démo connectable

Le script utilise l'API Admin Auth et doit donc recevoir la `SERVICE_ROLE_KEY`, jamais exposée au navigateur :

```bash
eval "$(npx supabase status -o env | grep -E '^(API_URL|SERVICE_ROLE_KEY)=')"
export SUPABASE_URL="$API_URL"
export SUPABASE_SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY"
pnpm seed:demo
```

Identifiants par défaut :

```text
Email : demo@beaconly.local
Mot de passe : BeaconlyDemo2025!
```

Modifier si nécessaire avec `DEMO_EMAIL` et `DEMO_PASSWORD`. Le script crée ou met à jour l'utilisateur, puis rattache une boutique, un capteur, une campagne et la liaison capteur/campagne.

### 4. Lancer le web

```bash
pnpm --filter web dev
```

Ouvrir [http://localhost:3000](http://localhost:3000), puis se connecter avec le compte démo. Le dashboard est protégé par `apps/web/middleware.ts`.

### 5. Lancer le mobile

Dans un second terminal :

```bash
pnpm --filter mobile start
```

Scanner le QR avec Expo Go, ou lancer un émulateur. L'écran d'accueil demande explicitement la localisation et les notifications. Le Bluetooth est expliqué comme permission future pour le vrai scan BLE.

### 6. Tester un passage

1. Ouvrir l'application mobile et autoriser les permissions.
2. Se connecter au dashboard web.
3. Aller dans **Capteurs**.
4. Cliquer sur **Simuler un passage**.
5. Le dashboard publie un broadcast `beacon_event` sur `simulated_beacon_events`.
6. `BeaconScanner` récupère les campagnes liées au capteur.
7. Une notification locale est affichée.
8. Une ligne est insérée dans `impressions`.
9. En cas d'échec réseau, la ligne est persistée dans AsyncStorage et rejouée au lancement ou toutes les 30 secondes.

## Architecture

```text
                    +----------------------+
                    |      Supabase        |
                    | Auth / Postgres / RLS|
                    | Realtime Broadcast   |
                    +----------+-----------+
                               |
                 +-------------+-------------+
                 |                           |
        +--------v---------+        +--------v---------+
        |    apps/web      |        |   apps/mobile    |
        | Next App Router  |        | Expo React Native|
        | Dashboard        |        | BeaconScanner    |
        | Campaign CRUD    |        | Notifications    |
        | Sensor simulate  |        | Offline queue    |
        +------------------+        +------------------+
                 |
        +--------v---------+
        |   Turborepo      |
        | pnpm workspaces  |
        +------------------+
```

## Arborescence importante

```text
apps/
  web/
    app/
      dashboard/
        campaigns/        # campagne + formulaire multi-capteurs
        sensors/          # CRUD capteurs + simulation
        stores/           # CRUD boutiques
        analytics/        # graphiques Recharts + filtre boutique
    components/
      ui/                 # composants shadcn-style locaux
      dashboard/          # shell, formulaires, cartes KPI
    hooks/                # hooks de lecture stores/capteurs
    lib/                  # client Supabase et helpers
  mobile/
    src/
      screens/            # HomeScreen permission UX
      components/         # BeaconScanner
      hooks/              # permissions et replay offline
      lib/                # Supabase, identité anonyme, queue
supabase/
  migrations/             # schéma et RLS
  seed.sql                # seed SQL non-auth
scripts/
  seed-demo.mjs           # compte Auth connectable + données démo
```

## Schéma SQL

- `stores` : boutique, adresse, `owner_id` FK vers `auth.users`.
- `sensors` : beacon, boutique, UUID, major/minor, emplacement et statut.
- `campaigns` : offre, boutique, dates de validité, distance (`immediate`, `near`, `far`) et activation.
- `sensor_campaigns` : relation plusieurs-à-plusieurs campagnes/capteurs.
- `impressions` : exposition d'une campagne, `user_id` texte anonymisé sans FK Auth, capteur et timestamp.

Les suppressions en cascade retirent les capteurs, campagnes, liaisons et impressions associées à une boutique. `impressions` est publié dans `supabase_realtime` pour rafraîchir les KPI du dashboard.

## RLS et isolation multi-tenant

- Les boutiques sont accessibles uniquement avec `owner_id = auth.uid()`.
- Les capteurs et campagnes vérifient la propriété de leur boutique via la fonction SQL `owns_store`.
- Les liaisons capteur/campagne appliquent la même vérification à travers le capteur.
- Les gérants peuvent lire les impressions liées à leurs campagnes.
- L'application mobile peut insérer une impression si `user_id` est présent, mais ne peut pas lire les impressions des autres utilisateurs.
- Les opérations Admin du script de seed utilisent uniquement la service role key côté terminal local.

## Mode Simulation → vrai scan BLE

Le remplacement est volontairement isolé :

1. Installer la librairie :

   ```bash
   pnpm --filter mobile add react-native-ble-plx
   ```

2. Modifier `apps/mobile/app.json` pour ajouter les permissions Bluetooth iOS/Android et le plugin BLE.

3. Modifier `apps/mobile/src/hooks/use-permissions.ts` pour demander la permission Bluetooth avec le module de permissions choisi par la librairie.

4. Dans `apps/mobile/src/components/BeaconScanner.tsx`, remplacer :

   ```ts
   const channel = supabase
     .channel("simulated_beacon_events")
     .on("broadcast", { event: "beacon_event" }, handler);
   await channel.subscribe();
   ```

   par un manager BLE :

   ```ts
   import { BleManager } from "react-native-ble-plx";

   const manager = new BleManager();
   manager.startDeviceScan(null, null, (error, device) => {
     if (error || !device?.manufacturerData) return;
     const sensor = matchBeacon(device);
     if (sensor) void handleBeacon(sensor.id);
   });
   ```

5. Décoder les manufacturer bytes (UUID, major, minor) et faire correspondre ces valeurs aux colonnes `sensors.beacon_uuid`, `major` et `minor`. La fonction `handleBeacon` peut réutiliser la requête `sensor_campaigns`, `Notifications.scheduleNotificationAsync` et `saveOrQueueImpression` déjà présents dans `BeaconScanner.tsx`.

6. Garder `apps/mobile/src/lib/offline-queue.ts` inchangé : la file est indépendante de la source du déclenchement.

7. Le bouton de simulation dans `apps/web/app/dashboard/sensors/page.tsx` peut être conservé pour les tests QA ou retiré après validation du hardware.

Le vrai scan BLE nécessitera un development build EAS, car Expo Go ne fournit pas les modules natifs arbitraires :

```bash
eas build --profile development --platform android
```

## Qualité et commandes

```bash
pnpm format
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
npx tsc --noEmit --project apps/mobile/tsconfig.json
npx supabase db reset
pnpm seed:demo
```

## Déploiement

### Vercel

Créer un projet Vercel depuis `apps/web` ou le monorepo, puis définir `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Le middleware SSR utilise ces mêmes variables.

### Expo EAS

`apps/mobile/eas.json` contient les profils development, preview et production. Définir les variables `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_ANON_KEY` dans les secrets ou variables EAS.

## Sécurité et limites locales

Les clés générées par `supabase start` sont des clés de développement partagées et ne doivent pas être utilisées en production. Aucun projet Supabase cloud n'est inclus. Les notifications locales et le Mode Simulation sont validés pour le parcours v1 ; le scan BLE réel reste à intégrer avec le hardware.
