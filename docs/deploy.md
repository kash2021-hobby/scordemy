# Staging and production

Each environment is one Linux server running `deploy/compose.yml`: the database, the API, the web app, and Caddy for HTTPS. Staging and production use the same files with a different `deploy/.env`, on separate servers. Never point both at one database.

The API and web app each have their own `Dockerfile`, so they can also go on a hosting service that accepts one.

## Railway

The current deployment. One project with Postgres and two services from this repository, `api` with root directory `/apps/api` and `web` with `/apps/web`. The API is at `https://api-production-ba5174bf.up.railway.app`.

- The web app sends requests to `/api` on its own address and passes them on to `NEXT_PUBLIC_API_URL`, so login works without a custom domain. Redeploy `web` after changing that variable.
- `WEB_ORIGIN` on `api` is the address of the `web` service.
- `api` needs `NODE_ENV=staging`, three random secrets, and a volume at `/app/.storage` with `RAILWAY_RUN_UID=0`.

The rest of this page is for running on your own server instead.

## Before you start

- A server with Docker, at least 4 GB of memory, and ports 80 and 443 open.
- Two addresses under the same domain, for example `app.example.com` and `api.example.com`, both pointing at the server.

## First setup

1. Clone the repository on the server and create the settings file:

   ```bash
   cp deploy/.env.example deploy/.env
   ```

2. Fill in `deploy/.env`. Make each password and secret with `openssl rand -hex 32`. Set `NODE_ENV` to `staging` or `production`.

3. Start everything:

   ```bash
   docker compose -f deploy/compose.yml up -d --build
   ```

4. Open `https://<API_HOST>/health`. It should show `{"ok":true}`.

If the API does not start, `docker compose -f deploy/compose.yml logs api` names the setting that is wrong.

## What differs between the two

| | Staging | Production |
| --- | --- | --- |
| Login code without WhatsApp | Printed in the API log | Not sent, nobody can sign in |
| Razorpay | Test keys | Live keys |
| Sample data | Allowed | Refused |
| `/docs` | Open | Closed |

The Razorpay webhook address is `https://<API_HOST>/webhooks/razorpay`.

**Staging sample data.** This erases everything in the staging database first:

```bash
docker compose -f deploy/compose.yml exec api ./node_modules/.bin/prisma db seed
```

Sign in with a phone from the README, then read the code:

```bash
docker compose -f deploy/compose.yml logs api | grep OTP | tail -1
```

**First production admin.** The person signs in once, then run this with their number:

```bash
docker compose -f deploy/compose.yml exec postgres psql -U scordemy -c "UPDATE users SET role = 'admin' WHERE phone = '+91XXXXXXXXXX'"
```

They sign out and in again. After that, they can add other staff from the admin screen.

## Updating

Update staging first, test it, then do the same on production:

```bash
git pull
docker compose -f deploy/compose.yml up -d --build
```

To update only one app, add its name at the end: `api` or `web`. The API applies new migrations when it starts.

## Backups

Run this daily with cron and copy the file off the server:

```bash
docker compose -f deploy/compose.yml exec -T postgres pg_dump -U scordemy -Fc scordemy > scordemy-$(date +%F).dump
```

Until `S3_BUCKET` is set, uploaded PDFs are only in the server's `uploads` volume and need their own backup.

## Phone app

Builds run on Expo's servers and need an Expo account. Once, inside `apps/mobile`:

```bash
npx eas-cli login
npx eas-cli init
```

Both builds use the API address in `eas.json`. When production gets its own API, set `EXPO_PUBLIC_API_URL` under the `production` profile there.

Then build:

```bash
npx eas-cli build --platform android --profile preview
npx eas-cli build --platform android --profile production
```

`preview` gives an APK that installs straight from a link. `production` gives the file for the Play Store.

## Protecting `main`

In GitHub, go to Settings, Rules, New branch ruleset. Target `main`, require a pull request, and require these checks: `API`, `Web`, `Mobile`, `Server images`. GitHub lists them after the first run.
