# Contracts

These are the seams between growth and ops (this base) and the learning track. Change them in a pull request that both of you review.

## hasAccess

One server function, `AccessService.assertCourse`. A live grant covers the course when all of these are true:

- `revoked_at` is null
- `now` is less than or equal to `until` (date and time)
- the grant scope is that course, or the batch that owns the course

`GET /courses/:courseId` uses it. The response includes `youtubeId` only after the check passes.

`GET /courses/:courseId/timeline` uses the same guard. A video after a mock with `unlock_gate` stays locked until that mock is submitted. Locked videos omit `youtubeId`. Items that are not visible, or whose `release_at` is still in the future, are left out.

Admin timeline routes, admin only:

- `GET /admin/courses/:courseId/timeline`
- `POST /admin/courses/:courseId/timeline`
- `PUT /admin/courses/:courseId/timeline` `{ itemIds }`
- `PATCH /admin/timeline/:itemId`

A video item stores a YouTube id. A PDF item stores a file id from `POST /admin/files`.

Admin batch and course routes, admin only:

- `GET /admin/batches` returns every batch with its courses, each with teacher name and video count
- `POST /admin/batches` `{ name, exam, price, mrp, language }`
- `PATCH /admin/batches/:batchId`
- `POST /admin/courses` `{ batchId, name, nameAs, teacherId, color }`
- `PATCH /admin/courses/:courseId`

`price` and `mrp` are whole rupees and `mrp` is not below `price`. `language` is `bilingual`, `assamese`, or `english`. `teacherId` must be a user whose role is teacher. A new price applies to new enrolments only; an existing `total_fee` does not change. A course cannot move to another batch, because that would change who has access. There is no delete. Every write is audit-logged.

Admin grant routes, admin only:

- `POST /admin/access` `{ phone, scopeType, scopeId, until, reason }`
- `POST /admin/access/:grantId/revoke`
- `GET /admin/access`
- `GET /admin/access/summary`

`until` is a date and a time. A 15-minute job queues the 7-day and 1-day reminders. Push delivery waits on the notification service. Do not filter access in the mobile or web client, and do not return a video id from a new endpoint that skips this guard.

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
- Clients renew on a 401 through `POST /auth/refresh` and retry once. Each refresh token works once. A failed renewal signs the user out; a network error does not.
- A new student login revokes older refresh tokens. Staff keep their other sessions.
- Unknown numbers become free students. A number that is not already staff can never become staff.
- In development the API logs the OTP. There is no fixed code.
- Production OTP delivery is WhatsApp Business API. Keep the same send and verify routes.

## Payments

Admin creates per-student `instalments` rows. Checkout does not choose a plan.

- `POST /admin/instalments` `{ phone, batchId, amount, dueDate, totalFee? }`
- `GET /admin/payments/overview`
- `GET /admin/payments/export`
- `GET /me/billing`
- `POST /me/billing/pay` `{ instalmentId? }` returns a Razorpay payment link
- `POST /webhooks/razorpay` records the payment, marks the instalment paid, and grants or keeps batch access

A daily job marks unpaid instalments overdue after the due date in Asia/Kolkata. Outstanding is `total_fee` minus recorded payments.

## Files and video

- Lesson video is a YouTube id on the `videos` row. Do not upload lesson video files.
- PDFs and images are stored by the API. `POST /files/:fileId/url` returns a URL that expires in 10 minutes.
- `GET /files/:fileId/content` serves the bytes only when `uid`, `exp`, and `sig` match. An unsigned or expired link is refused. Storage keys and bucket URLs are never returned.
- A student download is watermarked with that student's phone and the date. Staff downloads are the original file.
- A student can open a course PDF only after `hasAccess` for that course. Timeline notes use the same signed URL, and only after the item is visible and released.
- `GET /gk` lists published chapters the student may read. Audience `all` is open to any signed-in student. Audience `paid` needs a live grant. A GK PDF opens through the same 10-minute signed URL. The student readers send the furthest page to `POST /gk/:chapterId/pages` `{ page }`; the server marks the chapter read at 50% of its pages.

## Audit

Every staff write records `actor`, `action`, `target`, `before`, and `after` in `audit_log`. Creates store `before` as null.

- `GET /admin/audit` is admin only. Optional `action`, `page`, and `pageSize`.
- Students, teachers, and counselors cannot read the log.

## Roles

The phone number decides the role. New sign-ups are students. After the first login both apps ask a student for `name` and `district` and save them with `PATCH /me`; the student reaches Home only when both are set. Staff are never asked. Only an admin can assign `student`, `teacher`, `counselor`, or `admin`.

- `GET /admin/staff` lists users. Optional `role`, `phone`, `page`, and `pageSize`.
- `POST /admin/staff` `{ phone, role, name? }` creates the user if needed and sets the role.
- `PATCH /admin/staff/:userId` `{ role }` changes an existing user.
- An admin cannot change their own role. The last admin cannot be demoted.
- Every role write is audit-logged. Guards read the live role from the database, not from a stale token.

## Schedule

Admin creates `schedule` rows for a class or doubt session, with syllabus topics.

- `GET /admin/schedule` optional `from`, `to`, `teacherId`
- `POST /admin/schedule` `{ courseId, teacherId, type, title, startsAt, topics }`
- `PATCH /admin/schedule/:scheduleId`
- The same teacher cannot have two events whose start times are less than 90 minutes apart.
- A doubt session also writes a `sessions` row for that course and start time.
- Push to the teacher and students waits on the notification service. Phase 1 stores the rows only.

## Student streak and mock status

- `GET /me/streak` returns `{ days }`: consecutive India days with at least 5 minutes of unique watch time. Today adds to the count once it qualifies; until then the count stands at yesterday.
- `GET /mocks/course` and `GET /mocks/general` rows carry `attemptStatus`: `none`, `started`, or `submitted`. A student has one attempt per mock.
- A student's deadline is their own start plus the mock's `minutes`, but never after the mock closes. `POST /mocks/:mockId/start` returns it as `closesAt` and `remainingSeconds`. A mock with no `opens_at` and no `closes_at` can be taken any day.
- An attempt still open at its deadline is scored by the server from the answers saved by then. A job runs every minute, and the student's own mock reads trigger it too. `submittedAt` is the deadline. Saves after the deadline are refused.
- `GET /courses/:courseId/videos/:videoId` also returns `courseName`, `courseNameAs` and `pdfId`.

## Student courses and Home

- `GET /me/courses` returns `{ defaultCourseId, courses: [{ id, name, nameAs, batchId, batchName }] }`. It lists only courses with a live grant. `defaultCourseId` is the course watched last, else the first one, else null. Home and My batch use it. Do not put a fixed course id in a client.
- `GET /me/home` returns `{ promos, trending }`. Each item is `{ id, title, titleAs, sub, kicker, badge, meta, theme, link }`.
- Both lists come from the `home_items` table: `kind` (`promo` or `trending`), `position`, `live`, and optional `starts_at` and `ends_at`. Only live items inside those times are returned. The admin screen that edits them is B11. Until it exists, rows are added by hand.
- `theme` is one of `blue`, `sky`, `mint`, `teal`, `indigo`, `green`.
- `link` is an `https://` address or a student path. Anything else is returned as null.
- Student paths are the same on web and phone: `/student`, `/student/batch?courseId=`, `/student/watch?courseId=&videoId=`, `/student/mocks?mock=`, `/student/gk`, `/student/notes?fileId=&title=&pages=`, `/student/you`. The phone also opens `scordemy://batch?courseId=` and so on. Push messages should carry one of these.
- A link opens a screen only. Access is still checked by the server.

## Admin mocks

Admin mock routes, admin only, every write audit-logged:

- `GET /admin/mocks` and `GET /admin/mocks/:mockId` (questions with the answer key, and how many students started)
- `PATCH /admin/mocks/:mockId` `{ minutes, negMark, opensAt, closesAt }`
- `POST /admin/mocks/:mockId/questions` `{ text, options, answerIdx, explanation, difficulty }`
- `PATCH` and `DELETE /admin/mocks/:mockId/questions/:questionId`

Once a student has started a mock, its settings, answer key, and number of questions are fixed. Wording can still be corrected.

## Paid students

Admin reads paid students. These fields come from grants, payments, and logins.

- `GET /admin/students` lists `plan=paid` students. Optional `q`, `batchId`, `status` (`outstanding`, `cleared`, `expiring`), `page`, and `pageSize`. Each row also includes course completion percent and the latest submitted mock.
- `GET /admin/students/:studentId` returns identity, plan, payments, outstanding, instalments, counselor, access days left, last login, login days in the last 30, average session, course completion, and mock results. A free student is not found on this route.
- Outstanding is total fee minus recorded payments.
- Login frequency is distinct India login days in the last 30.
- Average session is the mean unique watch seconds per session. Watch-interval posts closer than 30 minutes belong to the same session. Null when the student has no watch intervals. Notification response waits on the notification service.

## Dashboard

Admin reads money fields from payments.

- `GET /admin/dashboard` returns collected today, new paid this week, paid-student count, outstanding, and below-threshold mocks.
- Collected today uses the Asia/Kolkata calendar day.
- New paid this week counts students whose first payment falls in the current India week, Monday to Sunday.
- A below-threshold mock is a paid student's latest submitted attempt whose score percent is under that mock's `pass_mark`. A mock with `pass_mark` null is not counted. Hot leads wait on counselor assignment. Open doubts wait on the doubt loop.
