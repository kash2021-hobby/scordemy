# Contracts

These are the seams between growth and ops (this base) and the learning track. Change them in a pull request that both of you review.

## hasAccess

One server function, `AccessService.assertCourse`. A live grant covers the course when all of these are true:

- `revoked_at` is null
- `now` is less than or equal to `until` (date and time)
- the grant scope is that course, or the batch that owns the course

`GET /courses/:courseId` uses it. The response includes `youtubeId` only after the check passes. Do not filter access in the mobile or web client, and do not return a video id from a new endpoint that skips this guard.

`pass_mark` on a mock is null in this base. A locked timeline item means the mock was submitted. A required percentage is an open product decision. See `docs/decisions.md`.

## Doubt answered

When a teacher marks a cluster answered, the push payload is:

```json
{ "userId": "...", "clusterId": "...", "sessionId": "...", "t": 1452 }
```

`t` is seconds on the session recording. Notification dispatch is not built yet. Keep this shape when it is.

## Journey config

The plan generator reads the latest `journey_configs` row. It does not invent weights on the client. The seeded fixture is [apps/api/prisma/fixtures/journey-config.json](../apps/api/prisma/fixtures/journey-config.json): `gate.mode`, `weights`, `earn`, `replanCfg`, `nudge`, `threshold`. Bump `version` when the shape changes. Screens that render the plan are the learning track's work.

## Events

Write through `EventsService.emit`. Names that exist today:

`watch`, `doubt`, `mock`, `journey`, `lead`, `call`, `payment`, `access`

The table is partitioned by month. Inserts land in the current partition or `events_default`. Do not add a second events table.

## Schedule rows

`schedule.course_id` and `schedule.teacher_id` are required. The teacher app filters on those columns. Do not add a schedule row without both.

## Auth

- `POST /auth/otp/send` and `POST /auth/otp/verify` take `{ phone, deviceFingerprint }` and verify also takes `otp`.
- Access token lives 15 minutes. Refresh token lives 30 days.
- A new student login revokes older refresh tokens. Staff keep their other sessions.
- Unknown numbers become free students. A number that is not already staff can never become staff.
- In development the API logs the OTP. There is no fixed code.
