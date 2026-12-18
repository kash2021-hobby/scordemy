/* Developer specs per screen — shown in prototype "Dev notes" drawer and in the Developer Handbook. */
window.SPECS = {
  login: {
    role: 'All roles', title: 'Login · Phone + OTP with role detection',
    purpose: 'One app and one login for students, teachers, counselors and admins. The server works out the role from the phone number, so nobody has to pick a role and staff can\'t be confused with students.',
    elements: [
      ['Phone field (+91 fixed)', 'Indian mobile, 10 digits, validated with /^[6-9]\\d{9}$/ before the Send OTP button turns on.'],
      ['Send OTP', 'POST /auth/otp/send. Rate-limited to 3 per 10 min per number, plus a device fingerprint check.'],
      ['6-box OTP input', 'Auto-advances, supports paste and Android SMS Retriever / iOS one-time-code autofill. Resend unlocks after 30 s.'],
      ['Role badge after verify', 'Shows "Signing in as Teacher" for about 600 ms so staff can tell they are in the right workspace.'],
      ['EN / অসমীয়া toggle', 'Saved in the user profile and in local storage. All copy comes from i18n keys.'],
    ],
    logic: [
      'POST /auth/otp/verify {phone, otp} → {accessToken (15 min JWT), refreshToken (30 d), user:{id, role, name}}.',
      'Unknown number → create a FREE student (lead source = "app_signup") and ask for name + district on the next screen.',
      'The role claim in the JWT decides the shell: student → Student app; teacher → Teacher app; counselor → Counselor app; admin → Admin console (web). Admins on mobile get a read-only companion view.',
      'Single active session per student account (prevents account sharing). A new login revokes old refresh tokens and pushes "Logged in on another device".',
      'Web login uses the same API. The token is stored in an httpOnly cookie on web and in secure storage (Keychain / Keystore) on mobile.',
    ],
    api: ['POST /auth/otp/send', 'POST /auth/otp/verify', 'POST /auth/refresh', 'POST /auth/logout'],
    edge: ['Wrong OTP 5× → lock for 15 min.', 'Staff numbers are whitelisted by an admin; an unknown number can never become staff.'],
  },

  s_home: {
    role: 'Student', title: 'Student · Home',
    purpose: 'The daily landing screen. It answers "what should I do now?": continue watching, the next live or doubt session, the upcoming mock, and today\'s Current Affairs.',
    elements: [
      ['Greeting + streak', 'Daily-visit streak (consecutive days with ≥ 5 min of watch time). Streaks are proven to lift visit frequency, which feeds the engagement score.'],
      ['Continue watching card', 'The last video with progress < 95 %. Tapping it resumes at the last position (saved every 10 s).'],
      ['Up next strip', 'Merged, sorted list of: doubt sessions, live classes, mock tests in the next 7 days.'],
      ['Mock countdown', 'Opens at a fixed time pushed by the admin. A countdown builds urgency; notifications go out at T-24 h and T-15 min.'],
      ['Four section tiles', 'GK & CA · Mock Tests · My Batches · Doubts. These are the 4 pillars from the brief.'],
      ['Instalment banner', 'Shown only if an instalment is due within 7 days or overdue. Links to the payment link.'],
    ],
    logic: [
      'GET /me/home returns everything in one call (keeps the first paint fast on 3G).',
      'Free users see the same layout. Paid tiles show a lock and an "Unlock with a batch" upsell.',
    ],
    api: ['GET /me/home'],
  },

  s_batch: {
    role: 'Student', title: 'Student · My Batch → Course → Video timeline',
    purpose: 'Structured paid content. Hierarchy: Batch (e.g. Target ADRE 3.0) → Course (General Science) → Video (Laws of Motion) → Chapters (timestamps inside a video). Doubt sessions and mock tests sit between videos on the same timeline.',
    elements: [
      ['Course switcher chips', 'Each batch contains several courses; the chips switch between them without leaving the screen.'],
      ['Completion ring', 'Course completion % (formula below).'],
      ['Timeline nodes', 'Video ● → PDF ▤ → Doubt session ◆ → Mock ■. The order comes from the admin\'s Course Builder.'],
      ['Session date chip', 'Shows the pre-set doubt-session date for each video, plus how many of your doubts are pending or answered.'],
      ['Locked videos', 'Locked by release date (drip) or access expiry. Shows "Unlocks 5 Dec".'],
    ],
    formula: 'Course completion = Σ (watchedFraction_v × duration_v) ÷ Σ duration_v\nwatchedFraction_v = unique seconds watched ÷ duration (merged intervals, so re-watching the same part doesn\'t count twice). A video counts as "complete" at ≥ 90 %.',
    logic: ['Watch intervals are sent as [start, end] pairs every 10 s → the server merges them per (user, video).', 'Drip release: a video unlocks when now ≥ releaseAt AND access.until ≥ now.'],
    api: ['GET /batches/:id/courses/:cid/timeline', 'POST /progress {videoId, intervals[]}'],
  },

  s_player: {
    role: 'Student', title: 'Student · Video player + timestamped doubts',
    purpose: 'The core learning screen. A YouTube video (unlisted) plays inside the app with a Scordemy layer on top. When the student pauses, an "Ask a doubt" button appears that captures the exact timestamp and chapter.',
    elements: [
      ['YouTube IFrame player', 'YouTube IFrame Player API (react-native-youtube-iframe on mobile). Controls are hidden; we draw our own scrubber so the doubt markers can sit on it.'],
      ['Chapter ticks on scrubber', 'From video.chapters[].t. Tapping a tick seeks to that chapter.'],
      ['Doubt markers on scrubber', 'Small dots where the student\'s own doubts were asked. Amber = pending, green = answered.'],
      ['"Ask a doubt at 7:35" button', 'Appears on pause. Opens a sheet with the timestamp and chapter pre-filled. Text only (as decided).'],
      ['Similar doubts ("Me too")', 'Before posting, it shows existing doubts within ±60 s in the same video. Tapping "Me too" adds a vote instead of a duplicate post, which shrinks the teacher\'s inbox.'],
      ['Chapters tab', 'The list of chapters with their timestamps.'],
      ['My doubts tab', 'Status of each doubt. Answered ones have a "Watch answer" button that jumps to the session recording at the exact second.'],
      ['Notes PDF', 'The admin-uploaded PDF for this video. View in-app, plus download (paid only, watermarked with the student\'s phone number).'],
      ['End-of-video mock CTA', 'At ≥ 90 % watched, shows "Take the mock test for this video" if the admin attached one.'],
    ],
    formula: 'chapter = last c in video.chapters where c.t ≤ pauseTime\nSimilar doubts = doubts where |d.t − pauseTime| ≤ 60 s, ranked by votes, top 3',
    logic: [
      'POST /doubts {videoId, t, chapterId, text}. The server also stores courseId and batchId (denormalised for the teacher inbox).',
      'Doubts are routed to the session belonging to their video: every video has a doubt session (videoId → sessionId). A student on Video 5 can still ask about Video 1; it goes to Video 1\'s next session, or the next general session if Video 1\'s is already over.',
      'Embedding: the doubt text is embedded (e.g. text-embedding-3-small) on insert, for clustering and Me-too matching.',
    ],
    api: ['POST /doubts', 'POST /doubts/:id/vote', 'GET /videos/:id/doubts?near=t', 'GET /videos/:id/pdf (signed URL, 10 min)'],
    edge: ['YouTube embed blocked/unavailable → fallback message + retry.', 'Rate limit: 10 doubts per student per video per day.'],
  },

  s_mock: {
    role: 'Student', title: 'Student · Mock test (in-app exam)',
    purpose: 'Two kinds: (1) chapter/course mocks placed on the course timeline by the admin, (2) weekly general tests pushed to everyone at fixed intervals. Both are taken in the app with a timer and negative marking.',
    elements: [
      ['Instructions screen', 'Number of questions, time, negative marking, number of attempts. "Start" is only enabled inside the open window.'],
      ['Timer', 'Counts down from the server\'s start time (the client clock is not trusted). Auto-submits at 0.'],
      ['Question palette', 'Answered / not answered / marked for review, like the real ADRE / APSC CBT interface, so students build exam habits.'],
      ['Result screen', 'Score, accuracy, All-Assam rank, percentile, plus weak chapters (links back to the video timestamps).'],
    ],
    formula: 'Score = correct − 0.25 × wrong (unattempted = 0)\nAccuracy = correct ÷ attempted\nPercentile = (students with score < yours) ÷ total × 100\nRank = 1 + count(score > yours)',
    logic: ['Questions are served one section at a time; answers autosave every change (PUT /attempts/:id).', 'Results go to the admin dashboard and to the student\'s counselor feed.'],
    api: ['GET /mocks/:id', 'POST /mocks/:id/attempts', 'PUT /attempts/:id', 'POST /attempts/:id/submit'],
  },

  s_gk: {
    role: 'Student', title: 'Student · GK & Current Affairs (timeline book)',
    purpose: 'A growing "book". Each time the admin publishes a PDF it is added as a new dated chapter. It is grouped Month → Day so students can revise a whole month before an exam.',
    elements: [
      ['Month rail', 'Sticky month headers (Nov 2026, Oct 2026…) with the chapter count and total pages.'],
      ['Dated chapter rows', 'Date block · title · tags · page count · read state (unread dot / read tick).'],
      ['Search + tag filter', 'Assam, Economy, Awards etc. Tags are set by the admin on upload.'],
      ['Reader', 'In-app PDF reader with page counter. The last page read is remembered per chapter.'],
      ['"Monthly compilation"', 'The admin can also publish a merged monthly PDF.'],
    ],
    logic: ['Push "📰 New CA chapter: <title>" goes to ALL users (free + paid) on publish.', 'Read = opened and ≥ 50 % of pages viewed. This counts toward free-user engagement (coverage).'],
    api: ['GET /gk?month=2026-11', 'GET /gk/:id/pdf', 'POST /gk/:id/read {page}'],
  },

  s_notifs: {
    role: 'Student', title: 'Student · Notifications',
    purpose: 'One inbox for: doubt answered (with a deep link to the timestamp), upcoming mock, session reminder, new CA chapter, instalment due, access expiring.',
    elements: [['Grouped by Today / Earlier', 'Unread state.'], ['Deep links', 'Each item opens the exact screen (scordemy://video/V1?t=1520).']],
    logic: ['Open time is logged (notification_sent_at → opened_at) and feeds "Notification response speed" in the admin profile and the engagement score.'],
    formula: 'Response time = opened_at − sent_at (median over the last 30 days)\nOpen rate = opened ÷ sent',
    api: ['GET /me/notifications', 'POST /notifications/:id/opened'],
  },

  s_profile: {
    role: 'Student', title: 'Student · Profile, results & payments',
    purpose: 'The student sees their own mock trend, access validity and instalment schedule.',
    elements: [['Mock trend chart', 'Score per mock, so they can see they are improving.'], ['Access card', 'Course, valid till date and time, days left.'], ['Instalments', 'Paid / due / overdue, with a Pay-now link (Razorpay).']],
    logic: ['Reminders: T-7 d, T-1 d and the due day for instalments; T-7 d and T-1 d for access expiry.'],
    api: ['GET /me/results', 'GET /me/payments'],
  },

  t_home: {
    role: 'Teacher', title: 'Teacher · Schedule',
    purpose: 'Teachers see what the admin has scheduled: the next class with its syllabus topics, upcoming doubt sessions, and how many doubts are waiting.',
    elements: [['Next class hero', 'Countdown, topics from the syllabus (entered by the admin).'], ['Week agenda', 'Classes and sessions, type-coded.'], ['Doubt counter', 'Open doubts across their courses.']],
    logic: ['Notifications: on schedule create/change, T-24 h and T-30 min.'],
    api: ['GET /teacher/schedule', 'GET /teacher/doubts/summary'],
  },

  t_doubts: {
    role: 'Teacher', title: 'Teacher · Doubt inbox',
    purpose: 'Every doubt in one place, grouped Course → Video → Chapter, with timestamps and vote counts.',
    elements: [['Filters', 'Course, video, status (open / answered).'], ['Confusion heatmap', 'Bar strip over the video timeline: height = votes in that 30 s bucket. Shows exactly where students got lost.'], ['Doubt row', 'Timestamp (tap → preview the video at t), text, number of students, chapter.']],
    formula: 'Heat(bucket b) = Σ (1 + votes_d) for doubts d with ⌊d.t / 30⌋ = b\nBar height = Heat(b) ÷ max(Heat)',
    api: ['GET /teacher/doubts?video=V1&status=open'],
  },

  t_cluster: {
    role: 'Teacher', title: 'Teacher · AI doubt brief',
    purpose: 'The AI groups similar doubts, summarises what students are actually confused about, and suggests a simple way to explain it. The teacher prepares in 5 minutes instead of reading 60 messages.',
    elements: [['Cluster cards', 'Title, number of students, chapter, summary, suggested explanation, the original doubts (expandable).'], ['Order', 'Sorted by student impact (Σ votes + askers).']],
    logic: [
      '1. Embed each doubt (1536-d vector).',
      '2. Cluster per video: agglomerative clustering with cosine distance threshold 0.25 (or HDBSCAN with min_cluster_size = 2). Singletons stay as their own cluster.',
      '3. For each cluster → LLM prompt: "Here are N student questions about <chapter> of <video>. Give a 6-word title, a 1–2 line summary of the misconception, and a simple explanation with an everyday example suitable for Assam govt-exam aspirants."',
      '4. Re-run nightly and 2 h before each session. Cache results in the doubt_clusters table.',
    ],
    formula: 'cosine(a,b) = a·b ÷ (|a||b|)\nImpact(cluster) = Σ_d (1 + votes_d)',
    api: ['GET /teacher/sessions/:id/brief', 'POST /teacher/sessions/:id/brief/refresh'],
  },

  t_session: {
    role: 'Teacher', title: 'Teacher · Live doubt session + mark answered',
    purpose: 'During the YouTube Live session the teacher works through the clusters. Tapping "Answered now" stamps the live-stream time, so every student who asked or voted gets a notification that jumps them to that exact second in the recording.',
    elements: [['Go live / session timer', 'Starts the session clock (tied to the YouTube Live start time).'], ['Cluster list with "Mark answered"', 'Marks all doubts in the cluster as answered at the current timestamp.'], ['Answered log', 'An undo-able list.']],
    logic: [
      'PATCH /doubts/bulk {ids, status:"answered", sessionId, t: sessionClock}.',
      'Notify every user in (askers ∪ voters): "Your doubt on Laws of Motion · 7:35 was answered. Watch at 25:20."',
      'After the stream ends the YouTube Live VOD id is attached to the session → deep links resolve to the VOD.',
      'Doubts from later videos (e.g. a Video 5 student asking about Video 1) are included automatically, because routing is by the doubt\'s videoId, not the student\'s progress.',
    ],
    api: ['POST /sessions/:id/start', 'PATCH /doubts/bulk', 'POST /sessions/:id/end {vodId}'],
  },

  c_leads: {
    role: 'Counselor', title: 'Counselor · Leads (Hot / Warm / Cold)',
    purpose: 'Free users that the admin pushed to this counselor, sorted by engagement score, so the counselor calls the most promising students first.',
    elements: [['Tier tabs', 'Hot ≥ 70, Warm 40–69, Cold < 40.'], ['Lead card', 'Name, district, score, the coverage line ("3 of 10 free courses"), last seen.'], ['Quick actions', 'Call · WhatsApp (wa.me deep link with a prefilled message).']],
    formula: 'See Engagement score in the Handbook § Formulas.',
    api: ['GET /counselor/leads?tier=hot'],
  },
  c_student: {
    role: 'Counselor', title: 'Counselor · Student 360',
    purpose: 'Everything needed to motivate or guide the student: free-course coverage, hours, visit frequency, mock results (paid), payment status.',
    elements: [['Score breakdown', 'The 5 factor bars, so the counselor knows what to talk about (e.g. "high coverage but slow to respond").'], ['Mock trend', 'For paid students.'], ['Call / WhatsApp / Follow-up', 'Every call is logged with its outcome.']],
    api: ['GET /counselor/students/:id', 'POST /counselor/calls'],
  },
  c_follow: {
    role: 'Counselor', title: 'Counselor · Follow-up reminders',
    purpose: 'Scheduled reminders so no lead is forgotten. Push notification at the reminder time.',
    elements: [['Today / upcoming', 'Ticks off when done.'], ['Add reminder sheet', 'Date + time + note.']],
    api: ['GET /counselor/followups', 'POST /counselor/followups'],
  },

  a_dash: {
    role: 'Admin', title: 'Admin · Dashboard',
    purpose: 'A top-level view: users (free vs paid), revenue collected vs outstanding, hot leads waiting to be assigned, open doubts, upcoming sessions.',
    elements: [['KPI row', 'Paid students · Free users · Collected · Outstanding · Hot leads unassigned.'], ['Activity', 'Signups / logins over the last 14 days.'], ['Needs attention', 'Overdue instalments, expiring access, sessions without a teacher confirmation.']],
    api: ['GET /admin/dashboard'],
  },
  a_free: {
    role: 'Admin', title: 'Admin · Free users analytics + push to counselor',
    purpose: 'The detailed funnel data for free users: which free courses each user watched (x of 10), lessons, hours, visit frequency, notification responsiveness, so the admin can pick leads and push them to a counselor.',
    elements: [['Table', 'Name · district · courses x/10 · coverage % · hours · visits/30 d · notif open % · score · tier.'], ['Row expand', 'Per-course bars (lessons watched ÷ lessons).'], ['Push to counselor', 'Bulk or single. The counselor gets a push notification and the lead appears in their app.']],
    formula: 'Coverage = Σ lessons watched ÷ Σ lessons in all free courses\nCourses started = count(course with ≥ 1 lesson)\nCourses completed = count(lessons watched = lessons)\nVisit frequency = distinct active days in the last 30 days',
    api: ['GET /admin/users?plan=free&sort=score', 'POST /admin/leads/assign {userIds, counselorId}'],
  },
  a_paid: {
    role: 'Admin', title: 'Admin · Paid students',
    purpose: 'All paid students with batch, payment status, access validity and completion.',
    elements: [['Table', 'Payment progress bar, outstanding, access till, completion, last login.'], ['Row → profile', 'Opens the Student profile.']],
    api: ['GET /admin/users?plan=paid'],
  },
  a_profile: {
    role: 'Admin', title: 'Admin · Paid student profile',
    purpose: 'One page that answers everything from the brief: payments, outstanding amount, who sold it, counselors, contact details, login frequency, notification response speed, mock results, course completion.',
    elements: [
      ['Identity', 'Name, phone, location, joined date.'],
      ['Money', 'Paid, outstanding, instalments, sold by, counselor.'],
      ['Behaviour', 'Last login, login days per 30, average session, notification open rate + median response time.'],
      ['Per-course completion', 'Completion ring per course.'],
      ['Mock results', 'Score + rank trend.'],
      ['Access control', 'Course → valid until (date + time). Extend / revoke.'],
    ],
    formula: 'Outstanding = total fee − Σ paid instalments\nLogin frequency = distinct login days ÷ 30\nNotification response = median(opened_at − sent_at)',
    api: ['GET /admin/students/:id', 'PATCH /admin/students/:id/access'],
  },
  a_access: {
    role: 'Admin', title: 'Admin · Access & payments',
    purpose: 'Grant or extend access to any course for any student (paid or free) until a specific date and time, and record payments and instalments.',
    elements: [['Grant form', 'Student · Course/Batch · Valid until date + time · Reason.'], ['Record payment', 'Amount, mode (UPI / cash / Razorpay), reference.'], ['Audit log', 'Who changed what and when.']],
    logic: ['access(user, course) = exists grant where now ≤ until AND not revoked.', 'Cron every 15 min: expire grants, send T-7 d / T-1 d reminders.', 'All changes are written to audit_log.'],
    api: ['POST /admin/access', 'POST /admin/payments', 'GET /admin/audit'],
  },
  a_builder: {
    role: 'Admin', title: 'Admin · Course timeline builder',
    purpose: 'The admin builds each course as an ordered timeline: Video (YouTube id + chapter timestamps) → PDF → Doubt session (date) → Mock test (inserted anywhere). This drives what students see.',
    elements: [['Timeline list', 'Drag to reorder. Each item has a type, a release date and visibility.'], ['Add item menu', 'Video · PDF · Doubt session · Mock test.'], ['Video form', 'YouTube URL, chapters as "mm:ss Title" lines (parsed), release date.']],
    logic: ['Chapters are parsed with /^(\\d+):(\\d{2})\\s+(.+)$/ per line.', 'Timeline order is stored as a float position (easy reordering without renumbering).'],
    api: ['GET/PUT /admin/courses/:id/timeline'],
  },
  a_schedule: {
    role: 'Admin', title: 'Admin · Class & session scheduler',
    purpose: 'The admin schedules classes and doubt sessions per course and teacher, with syllabus topics. The teacher is notified immediately.',
    elements: [['Week calendar', 'Colour-coded by type.'], ['New event form', 'Course, teacher, type, date/time, topics.']],
    logic: ['Clash check: the same teacher can\'t have overlapping events.', 'Notify the teacher on create/update; notify students 24 h before the doubt session.'],
    api: ['POST /admin/schedule'],
  },
  a_gk: {
    role: 'Admin', title: 'Admin · Publish GK / CA chapter',
    purpose: 'Upload a PDF; it becomes the next dated chapter in every student\'s GK book, and a push goes to all users.',
    elements: [['Upload', 'PDF → S3. Page count is extracted server-side.'], ['Title, date, tags', 'The date defaults to today.'], ['Publish now / schedule', 'Scheduled publish at a set time (e.g. 6 AM daily).']],
    api: ['POST /admin/gk'],
  },
  a_homecfg: {
    role: 'Admin', title: 'Admin · Home screen manager',
    purpose: 'The admin owns everything a student sees above the study tiles on Home: the scrolling course banners with their live demo links, the trending row, the offer strip and the events list. No dev needed for a new batch launch.',
    elements: [['Banners list', 'Drag to reorder. Each banner publishes or stays a draft; the student carousel only shows published banners.'], ['Banner form', 'Kicker, urgency chip, headline, sub-line, meta line, button label, YouTube live link, colour theme, teacher/topic caption and an optional uploaded image.'], ['Field map', 'Each field is labelled with the exact spot it lands on the student card, so copy never gets dropped somewhere unexpected.'], ['Trending', 'Order = rank. Each card points at a banner, so tapping it opens that demo.'], ['Offer strip', 'Headline, code, end date, fine print. Hides itself the day after it ends.'], ['Events', 'Demo / doubt session / test rows with date line; each opens the matching student screen.']],
    logic: ['Links are validated as YouTube (youtu.be, youtube.com/watch, /live, /embed); a non-YouTube URL is flagged before save.', 'Images are uploaded and stored with the banner; the gradient shows if none is set.', 'Publish flag drives visibility, so a draft can be prepared days early.', 'Offer end date is compared with today at render time: expired offers are not shown.'],
    api: ['GET/PUT /admin/home', 'POST /admin/home/banners/:id/image', 'POST /admin/uploads (image)'],
  },
  a_mock: {
    role: 'Admin', title: 'Admin · Mock test creator (AI-assisted)',
    purpose: 'Create a mock from the video\'s PDF: the AI drafts MCQs, and the admin reviews, edits and publishes them to a timeline position or as a weekly general test.',
    elements: [['Source PDF picker', 'Any PDF attached to course videos.'], ['Generate', 'AI creates N MCQs with 4 options, the answer, an explanation and a difficulty.'], ['Review list', 'Approve / edit / delete each question. Only approved questions are published.'], ['Placement', 'After Video X on the timeline, or Weekly General with an open date/time.']],
    logic: ['PDF → text (pdf-parse) → chunk 1,500 tokens → LLM prompt per chunk → dedupe questions by embedding similarity > 0.9.', 'Questions are always human-approved before students see them.'],
    api: ['POST /admin/mocks/generate {pdfId, n}', 'POST /admin/mocks'],
  },
};
