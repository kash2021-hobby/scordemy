# Scordemy

Shared base for two developers. The design handoff in `scordemy developer handoff/` stays the reference. This folder is the app.

Growth and ops owns auth, access grants, the admin shell, and schema changes. The learning track owns `apps/mobile` student screens after login and `apps/api/src/learning`.

## Run it

1. Install [Docker](https://docs.docker.com/get-docker/) and start Postgres:

```bash
docker compose up -d
```

2. Each app has its own `package.json` and lockfile. Install inside the folder you are running:

```bash
cd apps/api && pnpm install && pnpm exec prisma migrate deploy && pnpm exec prisma db seed
cd ../web && pnpm install
cd ../mobile && pnpm install
```

3. Start each app from its own folder:

```bash
cd apps/api && pnpm dev
cd apps/web && pnpm dev
cd apps/mobile && pnpm start
```

The API is on port 3001. OpenAPI is at [http://localhost:3001/docs](http://localhost:3001/docs). The web shell is on port 3000.

Copy `.env.example` if `apps/api/.env` is missing. Login codes are meant for WhatsApp Business API. Until those credentials are set, development prints each OTP in the API log. There is no fixed code. Lesson videos stay on YouTube. PDFs and images use 10-minute signed URLs. Razorpay payment links need `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. Until those are set, development opens a local checkout page.

On a physical phone, set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env` to your computer's LAN address. An Android emulator uses `http://10.0.2.2:3001`.

To use the shared Railway API instead of your own, set `NEXT_PUBLIC_API_URL` in `apps/web/.env.local` and `EXPO_PUBLIC_API_URL` in `apps/mobile/.env` to `https://api-production-ba5174bf.up.railway.app`, then restart the app.

## Checks and servers

Every pull request runs `.github/workflows/checks.yml`. To run the same checks yourself, use `pnpm lint`, `pnpm typecheck` and `pnpm test` inside each app; the phone app has no tests yet.

[docs/deploy.md](docs/deploy.md) covers staging, production and phone builds. [docs/phone-test.md](docs/phone-test.md) is the test to run on a slow Android phone.

## Dev phones

| Phone | Who |
| --- | --- |
| 9000000001 | Admin |
| 9000000002 | Kaushik Sir, teacher |
| 9000000003 | Pranjal Das, counselor |
| 9000000004 | Ankita Bora, paid student with a batch grant |
| 9000000005 | Hemanta Boro, free student, no grant |

The paid student can open the seeded General Science course. The free student is refused by `hasAccess`.

## Contracts

Read [docs/contracts.md](docs/contracts.md) before adding a route. Open product questions and the temporary defaults are in [docs/decisions.md](docs/decisions.md).

Schema changes go through Prisma migrations and a pull request. Do not edit an applied migration in place. `events` is partitioned in SQL, and doubt embeddings use `vector(1536)`. Read the generated SQL before applying a later migration so Prisma does not flatten those.
