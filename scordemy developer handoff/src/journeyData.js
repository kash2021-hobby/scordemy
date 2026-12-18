/* Guided Journey — config, seed state, formulas, specs */
(function () {
  const SD = window.SD;

  const STAGES_FULL = [
    { n: 1, title: 'Orientation', sub: 'Syllabus map + baseline mock', len: '1 wk' },
    { n: 2, title: 'Foundations', sub: 'Basics in every subject', len: '3 wks' },
    { n: 3, title: 'Core concepts', sub: 'Full video coverage + notes', len: '4 wks' },
    { n: 4, title: 'Applied practice', sub: 'Topic tests tuned to you', len: '3 wks' },
    { n: 5, title: 'Mock sprint', sub: 'Full-length mock every 3 days', len: '2 wks' },
    { n: 6, title: 'Revision & exam-ready', sub: 'PYQs, CA monthly, final mocks', len: '2 wks' },
  ];
  const STAGES_TRIAL = [
    { n: 1, title: 'Orientation', sub: 'Baseline mock + syllabus map', len: '2 days' },
    { n: 2, title: 'Foundations taster', sub: '2 subjects · 6 lessons', len: '3 days' },
    { n: 3, title: 'Trial mock', sub: '25 Q tuned to you + rank', len: '2 days' },
  ];
  // students currently on each stage (paid batch) + how many have been on it 5+ days without progress
  const COHORT_FULL = { total: 1842, counts: [96, 284, 762, 438, 196, 66], stuck: [12, 41, 188, 121, 22, 0] };
  const COHORT_TRIAL = { total: 5210, counts: [1480, 2610, 1120], stuck: [220, 640, 0] };

  const INTAKE = {
    motive: [['officer', 'Become an officer', 'APSC CCE · ACS / APS'], ['adre', 'Government job via ADRE', 'Grade III & IV posts'], ['police', 'Assam Police SI', 'Written + physical'], ['tet', 'Teaching (TET)', 'Lower & upper primary'], ['bank', 'Banking / SSC', 'IBPS · SSC CGL'], ['unsure', 'Not sure yet', 'We\'ll suggest a path']],
    exams: ['ADRE 3.0', 'APSC CCE', 'Assam Police SI', 'Assam TET', 'SSC CGL'],
    attempts: [['1st', 'First attempt'], ['2nd', 'Second attempt'], ['3rd+', 'Third or more']],
    windows: [['morning', 'Morning', '6 – 9 AM'], ['evening', 'Evening', '6 – 9 PM'], ['night', 'Night', '9 PM – 12 AM']],
    subjects: ['General Science', 'Indian Polity', 'Assam History', 'Maths', 'Reasoning', 'English', 'GK & CA', 'Economy'],
    outcome: [['none', 'Didn\'t clear'], ['pre', 'Cleared prelims'], ['mains', 'Reached mains / interview'], ['na', 'Never sat an exam']],
  };

  // Complexity bands: admin-only. Students only feel the question mix.
  const BANDS = [
    { b: 1, label: 'Gentle', mix: [60, 30, 10] },
    { b: 2, label: 'Steady', mix: [45, 40, 15] },
    { b: 3, label: 'Balanced', mix: [30, 45, 25] },
    { b: 4, label: 'Challenging', mix: [20, 45, 35] },
    { b: 5, label: 'Advanced', mix: [10, 40, 50] },
  ];

  /** K = (wP·P + wA·A + wH·H + wM·M) / Σw  → band 1–5 */
  function complexity(intake, mocks, w) {
    w = w || { P: 0.35, A: 0.2, H: 0.15, M: 0.3 };
    const pr = intake.prior || {};
    const vals = [pr.hslc, pr.hs, pr.grad].map(Number).filter((x) => x > 0);
    const P = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length / 100 : 0.5;
    const A = Math.min(1, ({ '1st': 0.3, '2nd': 0.6, '3rd+': 0.8 }[intake.attempt] || 0.3) + ({ pre: 0.15, mains: 0.25 }[pr.outcome] || 0));
    const H = SD.clamp((intake.hours || 2) / 6);
    const ms = (mocks || []).slice(-3);
    const M = ms.length ? ms.reduce((a, m) => a + m, 0) / ms.length / 100 : P;
    const tot = w.P + w.A + w.H + w.M || 1;
    const K = (w.P * P + w.A * A + w.H * H + w.M * M) / tot;
    const b = K < 0.35 ? 1 : K < 0.5 ? 2 : K < 0.65 ? 3 : K < 0.8 ? 4 : 5;
    return { P, A, H, M, K, band: BANDS[b - 1] };
  }

  const UPSELLS = [
    ['doubt', '1:1 doubt session · 30 min', '₹499'],
    ['crash', 'Crash course · weak chapters (12 lessons)', '₹1,499'],
    ['mentor', 'Weekly mentor call · 4 weeks', '₹999'],
    ['none', 'No offer — support call only', ''],
  ];

  const intakeS1 = { motive: 'officer', exam: 'APSC CCE', attempt: '2nd', examDate: '2027-03-15', hours: 3, window: 'evening', prior: { hslc: 82, hs: 78, grad: 71, outcome: 'none' }, weak: ['Maths', 'Indian Polity'] };

  function initState() {
    return {
      live: true,
      gate: { mode: 'selected', bulk: ['paid'], selected: ['S4', 'S8'], link: 'scordemy.in/j/adre3-b2' },
      optedIn: ['S5'],
      freeTrial: true,
      weights: { P: 0.35, A: 0.2, H: 0.15, M: 0.3 },
      nudge: { max: 3, quiet: '10:30 PM – 7:00 AM', freeAdvisory: true, start: true, mid: true, late: true },
      earn: { video: 20, practice: 15, mock: 30, pb: 20, ca: 10, daily: 25, week: 50 },
      store: [
        { id: 'mock', t: 'Extra mock attempt', sub: 'Retake any mock one more time', c: 40, icon: 'clip' },
        { id: 'pdf', t: 'Premium PDF notes', sub: 'Topper notes for one chapter', c: 25, icon: 'file' },
        { id: 'doubt', t: '1:1 doubt slot', sub: '15-min video call with a teacher', c: 120, icon: 'help' },
      ],
      threshold: 60, autoForward: false, upsells: ['doubt', 'crash', 'mentor', 'none'],
      replanCfg: { after: 2, spread: 5, load: 20 },
      me: {
        intake: intakeS1, stage: 4, stagePct: 0.42, coins: 340, extraMin: 0, target: 180,
        tasks: [
          { id: 't0', kind: 'quiz', title: 'Daily CA quiz', meta: '10 Q · 10 min', mins: 10, coins: 10, done: true, at: '7:10 AM' },
          { id: 't1', kind: 'video', title: 'Recap · Laws of Motion, Ch 5–7', meta: 'Video 1 · 60 min', mins: 60, coins: 20, done: true, at: '6:00 PM' },
          { id: 't2', kind: 'video', title: 'Finish Video 2 · Work, Energy & Power', meta: '28 min left', mins: 28, coins: 20, done: false, at: '7:45 PM', go: ['player', { video: 'V2' }] },
          { id: 't3', kind: 'practice', title: 'Practice set · Motion & Energy', meta: '15 Q · 25 min', mins: 25, coins: 15, done: false, at: '8:15 PM', go: ['mocks'], moved: 'Tue' },
          { id: 't4', kind: 'boost', title: 'Polity booster · Preamble', meta: 'Your weak subject · 40 min', mins: 40, coins: 20, done: false, at: '8:40 PM', go: ['player', { video: 'P2' }], moved: 'Wed' },
          { id: 't5', kind: 'read', title: 'Today\'s CA · Orunodoi 3.0', meta: '8 pages · 15 min', mins: 15, coins: 10, done: false, at: '9:20 PM', go: ['gk', { open: 'g1' }] },
        ],
        week: [['Sat', 190], ['Sun', 200], ['Mon', 185], ['Tue', 0], ['Wed', 0], ['Thu', 210], ['Fri', null]],
        history: [
          { t: 'Recap · Laws of Motion', c: 20, at: 'Today, 7:02 PM' },
          { t: 'Daily CA quiz', c: 10, at: 'Today, 7:18 AM' },
          { t: 'Daily target met · Thu', c: 25, at: 'Yesterday' },
          { t: 'Redeemed · Premium notes: Polity', c: -25, at: 'Mon' },
          { t: 'Mock · Motion & Energy (personal best)', c: 50, at: 'Sun' },
        ],
        replan: { pending: false, activated: false, missed: ['Tue 24', 'Wed 25'], from: '4 Dec', to: '6 Dec', changes: [['Practice set · Motion & Energy', 'Tue → today'], ['Polity booster · Preamble', 'Wed → today'], ['Video 3 · Gravitation', 'Wed → Sat'], ['Reasoning set #4', 'Tue → Sun']] },
        nudges: [{ at: '6:00 PM', text: 'Your evening block starts now: 3 h planned tonight.' }, { at: '7:30 PM', text: '1 h 50 m left today. Video 2 is 28 minutes — a good next step.' }],
        reasons: [], paused: false,
      },
      trialMe: {
        intake: { ...intakeS1, hours: 1 }, stage: 2, stagePct: 0.5, day: 4, coins: 60, extraMin: 0, target: 60,
        tasks: [
          { id: 'x1', kind: 'video', title: 'General Science Basics · Lesson 4', meta: 'Free course · 14 min', mins: 14, coins: 10, done: true, at: '6:10 PM' },
          { id: 'x2', kind: 'boost', title: 'Polity in 10 Days · Lesson 2', meta: 'Your weak subject · 18 min', mins: 18, coins: 10, done: false, at: '6:30 PM', go: ['home'] },
          { id: 'x3', kind: 'practice', title: 'Taster quiz · 10 Q', meta: 'Tuned to you · 12 min', mins: 12, coins: 10, done: false, at: '6:50 PM', go: ['mocks'] },
          { id: 'x4', kind: 'read', title: 'Today\'s CA · Orunodoi 3.0', meta: '8 pages · 15 min', mins: 15, coins: 5, done: false, at: '7:05 PM', go: ['gk', { open: 'g1' }] },
        ],
        week: [['Tue', 55], ['Wed', 62], ['Thu', 48], ['Fri', null]],
        history: [{ t: 'Lesson 4 · Science Basics', c: 10, at: 'Today' }, { t: 'Daily target met · Wed', c: 10, at: 'Wed' }],
        replan: { pending: false, activated: false }, nudges: [{ at: '6:00 PM', text: 'One small step tonight: 60 minutes keeps your trial on track.' }], reasons: [], paused: false,
      },
      track: {
        S2: { plan: 'full', stage: 3, today: 20, target: 120, week: [130, 0, 90, 60, 0, 40, 20], coins: 180, reason: 'Unwell — fever since Tue', nudges: 1, intake: { attempt: '1st', hours: 2, prior: { hs: 62, grad: 58 } }, mocks: [48, 55] },
        S3: { plan: 'full', stage: 2, today: 0, target: 150, week: [0, 30, 0, 0, 20, 0, 0], coins: 45, reason: null, nudges: 3, intake: { attempt: '1st', hours: 2.5, prior: { hs: 55 } }, mocks: [41] },
        S4: { plan: 'trial', stage: 2, day: 4, today: 55, target: 60, week: [60, 45, 70, 50, 65, 80, 55], coins: 60, reason: null, nudges: 0, intake: { attempt: '1st', hours: 1, prior: { hs: 74 } }, mocks: [] },
        S5: { plan: 'trial', stage: 1, day: 2, today: 30, target: 60, week: [null, null, null, null, null, 40, 30], coins: 15, reason: null, nudges: 1, intake: { attempt: '1st', hours: 1, prior: { hs: 68 } }, mocks: [] },
        S8: { plan: 'trial', stage: 3, day: 6, today: 75, target: 60, week: [70, 90, 65, 60, 85, 72, 75], coins: 95, reason: null, nudges: 0, intake: { attempt: '2nd', hours: 1.5, prior: { hs: 81, grad: 76, outcome: 'pre' } }, mocks: [] },
      },
      escalations: [
        { id: 'e1', student: 'S2', mock: 'Motion & Energy', score: 55, at: '2026-11-26T20:10', weak: ['Laws of Motion · Ch 3 Mass vs inertia', 'Laws of Motion · Ch 5 Momentum', 'Work & Energy · Ch 4 Conservation'], status: 'new' },
        { id: 'e2', student: 'S3', mock: 'Orientation mock', score: 41, at: '2026-11-21T11:00', weak: ['Laws of Motion · Ch 2 First law', 'Polity · Making of the Constitution'], status: 'sent', counselor: 'C1', upsell: 'crash' },
      ],
    };
  }

  function enabledFor(j, sid) {
    if (!j || !j.live) return false;
    const s = SD.STUDENTS.find((x) => x.id === sid);
    if (j.gate.mode === 'global') return s.plan === 'paid' || j.freeTrial;
    if (j.gate.mode === 'selected') return j.gate.selected.includes(sid) || j.gate.bulk.includes(s.plan);
    return j.optedIn.includes(sid);
  }

  const todayMin = (m) => m.tasks.filter((t) => t.done).reduce((a, t) => a + t.mins, 0) + (m.extraMin || 0);
  const fmtH = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? h + ' h' + (m ? ' ' + m + ' m' : '') : m + ' m'; };

  /**
   * planState — decides whether the student is drifting out of the plan, and so whether
   * the "We're re-planning your week" option is offered to them at all.
   *
   *   missed day   = a day in the last 7 whose minutes < 0.40 × target (null = future, ignored)
   *   R  = missed days in the last 7
   *   S  = shortfall today = clamp(1 − minutes ÷ target − 0.35)  → a grace band: being a little
   *        behind tonight is normal, so only the part past 35 % of the target counts as drift
   *   M  = open tasks carrying a "moved from <day>" tag (already pushed once)
   *   relief = the student activated a re-plan → forgive the days it already absorbed:
   *            R−after, S−0.30, M−spread
   *
   *   drift D = 0.40·clamp((R − rel_R) ÷ after)
   *           + 0.35·clamp(S − rel_S)
   *           + 0.25·clamp((M − rel_M) ÷ 3)
   *
   *   mode = alert  if R ≥ after or D ≥ 0.55   (highlighted; this is the admin's trigger point)
   *        = review if D ≥ 0.25               (calm, dashed — “worth a look”)
   *        = quiet  otherwise                 (nothing is shown; the plan is fine)
   */
  function planState(m, j) {
    const target = Math.max(1, m.target || 1);
    const cfg = (j && j.replanCfg) || { after: 2, spread: 5 };
    const after = Math.max(1, cfg.after || 2), spread = Math.max(1, cfg.spread || 5);
    const tasks = m.tasks || [];
    const week = m.week || [];
    let R = 0, missedMin = 0, worked = 0;
    week.forEach(([, v], i) => {
      if (v == null) return;
      /* the last slot is *today*, and today is still in progress — it never counts as a missed day */
      if (i === week.length - 1) { worked++; return; }
      if (v < target * 0.4) { R++; missedMin += target - v; }
      else worked++;
    });
    /* S = how much of today's target is still unmet, past a 35 % grace band */
    const S = Math.max(0, Math.min(1, 1 - todayMin(m) / target - 0.35));
    /* M = tasks a previous re-plan already pushed, still open */
    const M = tasks.filter((t) => t.moved && !t.done).length;
    const r = m.replan || {};
    /* flag: a re-plan is sitting there, generated but not yet looked at by the student */
    const flag = !!(r.pending && (r.missed || []).length);
    /* relief: the student activated a re-plan — the days it absorbed stop counting as drift */
    const relief = !!(r.activated && !r.pending);
    const D = 0.40 * Math.min(1, Math.max(0, R - (relief ? after : 0)) / after)
      + 0.35 * Math.min(1, Math.max(0, S - (relief ? 0.30 : 0)))
      + 0.25 * Math.min(1, Math.max(0, M - (relief ? spread : 0)) / 3);
    /* a re-plan only stays on offer while there is still untouched work left in the week */
    const spent = !!(relief && D < 0.25);
    const mode = flag ? 'alert' : spent ? 'done' : (R >= after || D >= 0.55) ? 'alert' : D >= 0.25 ? 'review' : 'quiet';
    return { mode, flagged: flag, spent, drift: Math.round(D * 100) / 100, missedDays: R, shortfall: Math.round(S * 100) / 100, movedOpen: M, missedMin, slipDays: Math.max(0, Math.round(missedMin / target)), relief, strongWeek: worked >= 4 && R < after };
  }


  /** Called when the student submits a mock: awards coins, raises a threshold escalation if needed */
  function onMock(s, sid, mock, pct) {
    const j = s.journey; if (!j) return s;
    const me = { ...j.me, coins: j.me.coins + j.earn.mock, history: [{ t: 'Mock · ' + mock.name, c: j.earn.mock, at: 'just now' }, ...j.me.history] };
    let esc = j.escalations, followups = s.followups;
    if (pct < j.threshold) {
      const e = { id: 'e' + Date.now(), student: sid, mock: mock.name, score: pct, at: SD.TODAY.toISOString(), weak: ['Laws of Motion · Ch 3 Mass vs inertia', 'Laws of Motion · Ch 4 F = ma', 'Laws of Motion · Ch 5 Momentum'], status: j.autoForward ? 'sent' : 'new', counselor: j.autoForward ? 'C1' : undefined, upsell: j.autoForward ? 'doubt' : undefined, fresh: true };
      esc = [e, ...esc];
      if (j.autoForward) followups = [...followups, { id: 'f' + Date.now(), student: sid, at: '2026-11-28T11:00', note: `Mock below ${j.threshold}%: ${mock.name} ${pct}%. Weak: ${e.weak.join('; ')}. Offer: 1:1 doubt session (₹499).`, done: false, esc: true, fresh: true }];
    }
    return { ...s, followups, journey: { ...j, me, escalations: esc } };
  }

  SD.J = { STAGES_FULL, STAGES_TRIAL, COHORT_FULL, COHORT_TRIAL, INTAKE, BANDS, UPSELLS, complexity, initState, enabledFor, todayMin, fmtH, planState, onMock };

  // ---------- Specs ----------
  Object.assign(window.SPECS, {
    s_journey: {
      role: 'Student', title: 'Student · Guided Journey (default home when enabled)',
      purpose: 'A personal, stage-based plan built from the intake answers. It replaces "what should I do now?" with a fixed daily list, shows progress through 6 stages (3 for the free trial), rewards every finished task with coins, and shows where the student stands against the batch. It never blocks anything: missed days are absorbed by an automatic re-plan and reminders are gentle.',
      elements: [
        ['Journey tab (first tab)', 'Only appears when the admin has enabled the journey for this student (Global / Selected / Anyone opt-in). When it is on, the app opens here instead of Home.'],
        ['Stage card', 'Stage n of N + progress inside the stage. Stage completes when all its required tasks are done AND its checkpoint mock is attempted.'],
        ['Cohort line', '"You\'re at Stage 4 of 6 · 62% of the batch is behind you". Plus a stage distribution bar, and how many peers have been stuck on this stage 5+ days.'],
        ['Today\'s plan', 'Generated nightly from the stage, the daily hours target and the study window. Each task carries a coin reward. Tasks moved by a re-plan show "moved from Tue".'],
        ['Daily hours meter', 'Minutes studied today vs target (from intake). Counted from watch intervals, mock time and reader time — not just app open time.'],
        ['Today\'s plan card', 'The spine of the screen: tinted header, minutes left, ring, target bar, the re-plan strip, the task rows and a footer with “Can’t study today?”. Everything else sits below it.'],
        ['Re-plan strip (student-initiated)', 'Not a passive banner. Rendered only when the student is drifting out of the plan: quiet dashed row at low drift, amber highlighted call-to-action at 2+ missed days or drift ≥ 0.55, and a green one-liner while on plan. Activating it re-dates the missed work, moves the stage finish date honestly, and shows an Undo. Maths: SD.J.planState (see Handbook 10b).'],
        ['"Can\'t study today?"', 'Opens the reason sheet. Giving a reason pauses today\'s reminders and is visible to admin/counselor.'],
        ['Coins pill', 'Balance → opens the wallet.'],
        ['Style variants (prototype only)', 'Calm dashboard · Game ladder · Strict coach. Same data, different emphasis — pick one for the build.'],
      ],
      formula: 'Behind % = Σ count(stage < mine) ÷ total in batch\nStuck on stage = students with no stage progress for ≥ 5 days\nDaily minutes = merged watch intervals + mock time + reader time (today, local)\nStage % = done required tasks ÷ required tasks in stage',
      logic: [
        'GET /me/journey → { plan:"full"|"trial", stage, stagePct, tasks[], target, minutes, cohort, replan:{pending,activated,changes[]}, coins }.',
        'POST /journey/replan → recomputes the week; the student activates it, the client never invents dates.',
        'Tasks are generated by the backend workflow (cron 2 AM local) from the plan template; the client never builds the plan.',
        'Complexity is applied server-side when a practice set or mock is assembled: question mix by band. The student never sees the band.',
        'Free trial: 3 stages over 7 days, 1 reminder/day, advisory target, coins redeemable for notes only. Day 7 shows the upgrade card.',
      ],
      api: ['GET /me/journey', 'POST /journey/tasks/:id/complete', 'POST /journey/reasons', 'POST /journey/replan/ack'],
      edge: ['Student enrolled in 2 batches → one journey per batch; the tab shows the active batch with a switcher.', 'Journey disabled by admin mid-way → progress is kept, tab disappears, Home returns.', 'Exam date moves → whole plan is re-paced; stage dates shift, tasks are not lost.'],
    },
    s_jintake: {
      role: 'Student', title: 'Student · Journey intake questionnaire',
      purpose: 'Seven short questions on first entry. The answers set the daily target, the study window for reminders, the weak-subject boosters and the starting complexity band.',
      elements: [
        ['Goal / motive', 'Officer, ADRE, Police SI, TET, Banking, Not sure. Used for copy and for which mocks are recommended.'],
        ['Exam + attempt number', 'Repeaters start with more practice and fewer foundation videos.'],
        ['Hours per day', '1–8 h. Becomes the daily target (paid) or an advisory target (trial).'],
        ['Study window', 'Morning / Evening / Night. Reminders are only sent inside or just after this window.'],
        ['Previous results', 'HSLC / HS / Graduation % and outcome of any earlier attempt. Feeds factor P and A of the complexity score.'],
        ['Weak subjects (pick 2)', 'Adds a booster task for each, 3× per week.'],
        ['Plan reveal', 'Shows stages, finish date and focus — never the complexity number.'],
      ],
      formula: 'K = (0.35·P + 0.20·A + 0.15·H + 0.30·M) ÷ Σw\nP = mean(HSLC, HS, Grad %) ÷ 100\nA = 1st 0.3 · 2nd 0.6 · 3rd+ 0.8 (+0.15 cleared prelims, +0.25 reached mains)\nH = min(1, hours ÷ 6)\nM = mean(last 3 mock %) ÷ 100  (falls back to P)\nBand: <.35 Gentle · <.5 Steady · <.65 Balanced · <.8 Challenging · else Advanced',
      logic: ['POST /journey/intake → server computes K, band, target, plan dates and returns the plan preview.', 'K is recomputed after every mock (M updates), so a student who improves gets harder questions automatically.', 'The intake can be retaken once every 30 days (from Journey → menu).'],
      api: ['POST /journey/intake', 'GET /journey/plan-preview'],
    },
    s_coins: {
      role: 'Student', title: 'Student · Coins wallet',
      purpose: 'Every finished task pays coins. Coins buy small, useful things: an extra mock attempt, premium notes, a 1:1 doubt slot. It makes progress tangible and gives a reason to finish the last task of the day.',
      elements: [['Balance', 'Server-side ledger; never trust the client.'], ['How to earn', 'Rates set by admin in Journey control.'], ['Store', 'Items + prices set by admin. Trial users can only redeem notes.'], ['History', 'Earn and spend ledger.']],
      formula: 'balance = Σ ledger.amount (earn > 0, spend < 0)\nDaily target bonus once per day when minutes ≥ target\nWeekly bonus when target met ≥ 5 of 7 days',
      api: ['GET /me/coins', 'POST /coins/redeem {itemId}'],
      edge: ['Coins expire 12 months after earning (FIFO).', 'Refund of a redeemed 1:1 slot if the teacher cancels.'],
    },
    a_journey: {
      role: 'Admin', title: 'Admin · Journey control centre',
      purpose: 'One page to decide who gets the guided journey and how it behaves: access mode, plan templates, intake questions, complexity weights, reminders, coin economy, mock threshold and the counselor hand-off.',
      elements: [
        ['Access mode', 'Everyone (global) · Selected students (bulk by plan and/or hand-picked) · Anyone (opt-in from a public link or the Home card, no approval).'],
        ['Free trial switch', 'Free users get the 3-stage, 7-day trial journey instead of the full one.'],
        ['Complexity weights', 'Change how much prior marks, attempt, hours and recent mocks count. Preview updates live.'],
        ['Reminders', 'Gentle only: window start, mid-window if < 50 %, 30 min before window end if under target. Max per day, quiet hours. Content is never locked.'],
        ['Coins', 'Earn rates and store prices.'],
        ['Threshold & hand-off', 'Mock % below which admin is alerted; optional auto-forward to the student\'s counselor with weak chapters and an upsell slot.'],
        ['Auto re-plan', 'Trigger after N missed days; spread over M days; max extra daily load.'],
      ],
      logic: ['PUT /admin/journey/config — versioned; students pick up the new config on the next nightly plan build.', 'Changing access mode never deletes progress.'],
      api: ['GET /admin/journey/config', 'PUT /admin/journey/config', 'POST /admin/journey/enrol {studentIds[]|plan}'],
    },
    a_jtrack: {
      role: 'Admin', title: 'Admin · Journey tracker & escalations',
      purpose: 'Who is on track today, who was re-planned, who gave a reason, and which mocks fell below the threshold. Escalations are passed to the counselor as a follow-up with the weak chapters and a suggested offer attached.',
      elements: [
        ['Escalation queue', 'One row per below-threshold mock. "Send to counselor" creates a follow-up in that counselor\'s queue (see Counselor → Follow-ups).'],
        ['Upsell slot', 'Extra doubt session, crash course, mentor calls — or support only.'],
        ['Student table', 'Stage, today minutes vs target, last 7 days, complexity band (admin-only), coins, reminders/reason, status.'],
      ],
      formula: 'On track today = minutes ≥ target × (hoursElapsedInWindow ÷ windowLength)\nBelow threshold = mock % < config.threshold',
      api: ['GET /admin/journey/students', 'GET /admin/journey/escalations', 'POST /admin/journey/escalations/:id/forward {counselorId, upsell, chapters[]}'],
    },
  });
})();
