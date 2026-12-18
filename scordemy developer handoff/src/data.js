/* Scordemy LMS — seed data + core formulas (shared by prototype + handbook) */
(function () {
  const TODAY = new Date('2026-11-27T10:00:00');

  // ---------- Login: phone -> role (role detected on OTP verify) ----------
  const ACCOUNTS = {
    '9864012345': { role: 'student', id: 'S1' },
    '9864000002': { role: 'teacher', id: 'T1' },
    '9864000003': { role: 'counselor', id: 'C1' },
    '9864000004': { role: 'admin', id: 'A1' },
  };

  const TEACHERS = [
    { id: 'T1', name: 'Kaushik Sir', subj: 'General Science', img: 'https://sspark.genspark.ai/i/zLTI2rpgabVUDyfw?width=1024' },
    { id: 'T2', name: 'Luni Ma\'am', subj: 'Polity · Economics' },
    { id: 'T3', name: 'JP Sir', subj: 'Assam History & Geography' },
    { id: 'T4', name: 'Rimjhim Ma\'am', subj: 'GK · Current Affairs' },
  ];
  const COUNSELORS = [
    { id: 'C1', name: 'Pranjal Das', phone: '98640 00003' },
    { id: 'C2', name: 'Moromi Kalita', phone: '98640 00013' },
  ];

  // ---------- Paid batch: Batch -> Course -> Video -> Chapter ----------
  // chapters carry start second so doubts can be mapped from timestamp
  const ch = (arr) => arr.map((c, i) => ({ id: 'ch' + (i + 1), n: i + 1, title: c[0], t: c[1] }));
  const BATCHES = [
    {
      id: 'B1', name: 'Target ADRE 3.0 · Batch II', exam: 'ADRE', price: 4999, mrp: 7000, lang: 'Assamese + English',
      courses: [
        {
          id: 'CR1', name: 'General Science', nameAs: 'সাধাৰণ বিজ্ঞান', teacher: 'T1', color: '#1A75BC',
          videos: [
            { id: 'V1', n: 1, title: 'Laws of Motion', yt: 'dQw4w9WgXcQ', dur: 2880, pdf: 'Laws_of_Motion_Notes.pdf',
              chapters: ch([['Introduction to force', 0], ['Newton\'s first law & inertia', 420], ['Mass vs inertia', 840], ['Second law: F = ma', 1260], ['Momentum', 1680], ['Third law', 2100], ['Solved PYQs', 2460]]),
              session: { date: '2026-11-29T18:00', status: 'scheduled' }, mock: 'M1' },
            { id: 'V2', n: 2, title: 'Work, Energy & Power', dur: 3120, pdf: 'Work_Energy_Notes.pdf',
              chapters: ch([['Work done', 0], ['Kinetic energy', 600], ['Potential energy', 1200], ['Conservation of energy', 1800], ['Power', 2400]]),
              session: { date: '2026-12-03T18:00', status: 'scheduled' }, mock: 'M2' },
            { id: 'V3', n: 3, title: 'Gravitation', dur: 2700, pdf: 'Gravitation_Notes.pdf',
              chapters: ch([['Universal law', 0], ['g and its variation', 700], ['Satellites', 1500], ['Escape velocity', 2100]]),
              session: { date: '2026-12-07T18:00', status: 'scheduled' }, locked: true },
            { id: 'V4', n: 4, title: 'Light — Reflection', dur: 2950, chapters: ch([['Laws of reflection', 0], ['Mirrors', 900], ['Mirror formula', 1800]]), locked: true },
            { id: 'V5', n: 5, title: 'Human Body Systems', dur: 3300, chapters: ch([['Digestive system', 0], ['Circulatory system', 1100], ['Nervous system', 2200]]), locked: true },
          ],
        },
        { id: 'CR2', name: 'Indian Polity', nameAs: 'ভাৰতীয় ৰাজনীতি', teacher: 'T2', color: '#7A4FD6',
          videos: [
            { id: 'P1', n: 1, title: 'Making of the Constitution', dur: 3000, chapters: ch([['Constituent Assembly', 0], ['Key committees', 900], ['Sources', 1800]]), session: { date: '2026-11-30T17:00', status: 'scheduled' } },
            { id: 'P2', n: 2, title: 'Preamble', dur: 2400, chapters: ch([['Text & meaning', 0], ['Amendments', 1200]]) },
          ] },
        { id: 'CR3', name: 'Assam History', nameAs: 'অসমৰ ইতিহাস', teacher: 'T3', color: '#C2410C',
          videos: [
            { id: 'H1', n: 1, title: 'Ahom Kingdom', dur: 3300, chapters: ch([['Sukaphaa', 0], ['Administration', 1100], ['Battle of Saraighat', 2200]]), session: { date: '2026-12-01T17:30', status: 'scheduled' } },
          ] },
      ],
    },
  ];

  // Course timeline items for admin builder (ordered)
  const TIMELINE = [
    { type: 'video', ref: 'V1', label: 'Video 1 · Laws of Motion', date: '2026-11-18' },
    { type: 'pdf', ref: 'V1', label: 'Notes PDF · Laws of Motion', date: '2026-11-18' },
    { type: 'session', ref: 'V1', label: 'Doubt session · Video 1', date: '2026-11-29' },
    { type: 'video', ref: 'V2', label: 'Video 2 · Work, Energy & Power', date: '2026-11-22' },
    { type: 'mock', ref: 'M1', label: 'Mock test · Motion & Energy (25 Q)', date: '2026-11-30' },
    { type: 'session', ref: 'V2', label: 'Doubt session · Video 2', date: '2026-12-03' },
    { type: 'video', ref: 'V3', label: 'Video 3 · Gravitation', date: '2026-12-05' },
  ];

  // ---------- Free courses (10) ----------
  const FREE_COURSES = [
    { id: 'F1', name: 'GK & Current Affairs — Full', lessons: 40 },
    { id: 'F2', name: 'Daily Current Affairs', lessons: 60 },
    { id: 'F3', name: 'Assam Current Affairs', lessons: 30 },
    { id: 'F4', name: 'General Science Basics', lessons: 24 },
    { id: 'F5', name: 'Reasoning Starter', lessons: 20 },
    { id: 'F6', name: 'English Grammar Crash', lessons: 18 },
    { id: 'F7', name: 'Assam History Basics', lessons: 22 },
    { id: 'F8', name: 'Polity in 10 Days', lessons: 10 },
    { id: 'F9', name: 'Maths Shortcuts', lessons: 16 },
    { id: 'F10', name: 'SAAT-26 Orientation', lessons: 6 },
  ];

  // ---------- Students ----------
  // free: per-course lessons watched; sessions: visit days in last 30d; notif: [sent, opened, avgOpenMinutes]
  const STUDENTS = [
    { id: 'S1', name: 'Ankita Bora', phone: '98640 12345', loc: 'Jorhat', plan: 'paid', batch: 'B1', joined: '2026-10-02',
      paid: 3000, total: 4999, seller: 'C1', counselor: 'C1', soldBy: 'Pranjal Das',
      access: [{ course: 'B1', until: '2027-10-02T23:59' }],
      instalments: [{ amt: 3000, date: '2026-10-02', status: 'paid' }, { amt: 1999, date: '2026-12-02', status: 'due' }],
      lastLogin: '2026-11-27T08:12', loginDays30: 24, avgSession: 52, notif: [18, 16, 7], mocks: [{ id: 'M0', name: 'Orientation mock', score: 62, rank: 1840 }, { id: 'M1', name: 'Motion & Energy', score: 74, rank: 912 }], progress: { V1: 1, V2: 0.46 } },
    { id: 'S2', name: 'Rahul Kalita', phone: '70020 55871', loc: 'Nagaon', plan: 'paid', batch: 'B1', joined: '2026-09-14', paid: 4999, total: 4999, counselor: 'C2', soldBy: 'Moromi Kalita',
      access: [{ course: 'B1', until: '2027-09-14T23:59' }], instalments: [{ amt: 4999, date: '2026-09-14', status: 'paid' }],
      lastLogin: '2026-11-26T21:40', loginDays30: 19, avgSession: 38, notif: [18, 11, 42], mocks: [{ id: 'M0', name: 'Orientation mock', score: 48, rank: 4200 }, { id: 'M1', name: 'Motion & Energy', score: 55, rank: 3100 }], progress: { V1: 1, V2: 1 } },
    { id: 'S3', name: 'Priyanka Saikia', phone: '60011 23456', loc: 'Dibrugarh', plan: 'paid', batch: 'B1', joined: '2026-11-01', paid: 2000, total: 4999, counselor: 'C1', soldBy: 'Pranjal Das',
      access: [{ course: 'B1', until: '2026-12-05T23:59' }], instalments: [{ amt: 2000, date: '2026-11-01', status: 'paid' }, { amt: 2999, date: '2026-11-25', status: 'overdue' }],
      lastLogin: '2026-11-20T19:02', loginDays30: 8, avgSession: 21, notif: [14, 4, 310], mocks: [{ id: 'M0', name: 'Orientation mock', score: 41, rank: 5100 }], progress: { V1: 0.6 } },
    // free users
    { id: 'S4', name: 'Bikash Deka', phone: '91010 44521', loc: 'Guwahati', plan: 'free', joined: '2026-10-20', counselor: null,
      free: { F1: 40, F2: 31, F4: 12 }, hours: 26.5, visits30: 22, lastLogin: '2026-11-27T07:30', notif: [20, 17, 9], streak: 9 },
    { id: 'S5', name: 'Mousumi Gogoi', phone: '94350 77801', loc: 'Tezpur', plan: 'free', joined: '2026-11-05', counselor: null,
      free: { F1: 18, F3: 30 }, hours: 14.2, visits30: 15, lastLogin: '2026-11-26T20:15', notif: [15, 10, 35], streak: 4 },
    { id: 'S6', name: 'Arif Hussain', phone: '88760 11290', loc: 'Barpeta', plan: 'free', joined: '2026-09-30', counselor: 'C1',
      free: { F2: 8, F5: 20, F9: 16, F4: 6 }, hours: 18.0, visits30: 11, lastLogin: '2026-11-24T18:00', notif: [22, 9, 120], streak: 0 },
    { id: 'S7', name: 'Dipika Rajbongshi', phone: '97060 33018', loc: 'Goalpara', plan: 'free', joined: '2026-11-15', counselor: null,
      free: { F1: 3 }, hours: 1.1, visits30: 3, lastLogin: '2026-11-18T11:00', notif: [8, 1, 900], streak: 0 },
    { id: 'S8', name: 'Hemanta Boro', phone: '98540 66120', loc: 'Kokrajhar', plan: 'free', joined: '2026-10-11', counselor: null,
      free: { F1: 22, F2: 40, F3: 12, F7: 22, F8: 10 }, hours: 41.3, visits30: 27, lastLogin: '2026-11-27T06:50', notif: [25, 23, 4], streak: 15 },
    { id: 'S9', name: 'Jyotishmita Nath', phone: '70860 90412', loc: 'Silchar', plan: 'free', joined: '2026-11-10', counselor: null,
      free: { F6: 9, F10: 6 }, hours: 6.4, visits30: 7, lastLogin: '2026-11-25T16:20', notif: [12, 6, 60], streak: 1 },
  ];

  // ---------- Doubts ----------
  const DOUBTS = [
    { id: 'D1', student: 'S2', video: 'V1', t: 455, text: 'If no force acts, why does a moving ball on the ground eventually stop?', votes: 9, status: 'open', at: '2026-11-25T20:10', cluster: 'K1' },
    { id: 'D2', student: 'S3', video: 'V1', t: 470, text: 'Ball stops rolling after some time — doesn\'t that break the first law?', votes: 3, status: 'open', at: '2026-11-25T21:44', cluster: 'K1' },
    { id: 'D3', student: 'S1', video: 'V1', t: 880, text: 'Is inertia the same thing as mass? Sir used both words.', votes: 12, status: 'open', at: '2026-11-24T19:02', cluster: 'K2' },
    { id: 'D4', student: 'S2', video: 'V1', t: 905, text: 'Which has more inertia — a bus at rest or a moving bicycle?', votes: 4, status: 'open', at: '2026-11-26T08:15', cluster: 'K2' },
    { id: 'D5', student: 'S3', video: 'V1', t: 1330, text: 'In F = ma, what unit is used for mass in exam questions — g or kg?', votes: 6, status: 'open', at: '2026-11-26T09:40', cluster: 'K3' },
    { id: 'D6', student: 'S1', video: 'V1', t: 1720, text: 'Why does a gun recoil? Is it momentum or third law?', votes: 7, status: 'open', at: '2026-11-26T10:05', cluster: 'K4' },
    { id: 'D7', student: 'S2', video: 'V1', t: 2150, text: 'Recoil of gun — the bullet and gun forces are equal so why does gun move less?', votes: 5, status: 'open', at: '2026-11-26T22:30', cluster: 'K4' },
    { id: 'D8', student: 'S1', video: 'V2', t: 640, text: 'Can kinetic energy ever be negative?', votes: 2, status: 'open', at: '2026-11-27T07:50', cluster: 'K5' },
    { id: 'D9', student: 'S2', video: 'V2', t: 1810, text: 'Pendulum at highest point — is KE zero and PE maximum?', votes: 3, status: 'answered', at: '2026-11-22T18:00', cluster: 'K6', answer: { session: 'Live session · 24 Nov', t: 1520 } },
  ];

  const CLUSTERS = {
    K1: { title: 'Friction is the hidden force', summary: 'Students think a rolling ball stopping contradicts the first law. They miss that friction from the ground is an external force.', explain: 'Roll a ball on carpet, then on glass. Less friction = it goes further. With zero friction it would never stop: that is the first law.', chapter: 'ch2' },
    K2: { title: 'Mass vs inertia confusion', summary: 'Mass and inertia are used as if they mean the same thing. Students need to hear that mass is the measure of inertia.', explain: 'Inertia = resistance to a change in motion. Mass = how much of it. Push an empty trolley and a full one.', chapter: 'ch3' },
    K3: { title: 'SI units in F = ma', summary: 'Students are unsure about units in numerical questions.', explain: 'Always convert to kg, m/s², N before substituting. Show 2 PYQs where g→kg was the trap.', chapter: 'ch4' },
    K4: { title: 'Gun recoil — momentum conservation', summary: 'Students don\'t connect the equal and opposite forces with the difference in mass.', explain: 'm₁v₁ = m₂v₂: the gun is heavy, so its velocity is small. Link momentum (Ch 5) with the third law (Ch 6).', chapter: 'ch5' },
    K5: { title: 'Sign of kinetic energy', summary: 'One student asked whether KE can be negative.', explain: 'KE = ½mv². v² ≥ 0, so KE ≥ 0 always.', chapter: 'ch2' },
    K6: { title: 'Energy at extreme positions', summary: 'Answered in an earlier session.', explain: '', chapter: 'ch4' },
  };

  // ---------- Mock tests ----------
  const MOCKS = [
    { id: 'M1', name: 'Motion & Energy', course: 'CR1', after: 'V2', q: 25, mins: 30, opens: '2026-11-30T10:00', status: 'upcoming', neg: 0.25 },
    { id: 'G7', name: 'Weekly General Test #7', course: 'all', q: 50, mins: 45, opens: '2026-11-29T09:00', status: 'upcoming', neg: 0.25, general: true },
    { id: 'G6', name: 'Weekly General Test #6', course: 'all', q: 50, mins: 45, opens: '2026-11-22T09:00', status: 'done', score: 31.5, rank: 1204, of: 8410, general: true },
  ];
  const MOCK_QUESTIONS = [
    { q: 'A body continues in its state of rest or uniform motion unless acted upon by an external force. This is:', o: ['Newton\'s second law', 'Newton\'s first law', 'Law of gravitation', 'Newton\'s third law'], a: 1 },
    { q: 'The SI unit of force is:', o: ['Joule', 'Watt', 'Newton', 'Pascal'], a: 2 },
    { q: 'Inertia of a body depends on its:', o: ['Velocity', 'Mass', 'Shape', 'Colour'], a: 1 },
    { q: 'A gun recoils when fired. This is explained by conservation of:', o: ['Energy', 'Mass', 'Momentum', 'Charge'], a: 2 },
    { q: 'Kinetic energy of a body of mass 2 kg moving at 3 m/s is:', o: ['6 J', '9 J', '18 J', '3 J'], a: 1 },
  ];

  // ---------- GK & Current Affairs (timeline book) ----------
  const GK = [
    { id: 'g1', date: '2026-11-27', title: 'Assam Cabinet approves Orunodoi 3.0 expansion', pages: 8, tags: ['Assam', 'Schemes'], isNew: true },
    { id: 'g2', date: '2026-11-26', title: 'COP31 outcomes & India\'s climate commitments', pages: 6, tags: ['Environment'] },
    { id: 'g3', date: '2026-11-25', title: 'RBI monetary policy — repo rate explained', pages: 5, tags: ['Economy'] },
    { id: 'g4', date: '2026-11-24', title: 'Lachit Divas special: Battle of Saraighat', pages: 10, tags: ['Assam', 'History'] },
    { id: 'g5', date: '2026-11-22', title: 'Weekly round-up · Week 47', pages: 14, tags: ['Weekly'] },
    { id: 'g6', date: '2026-11-18', title: 'National awards & appointments', pages: 7, tags: ['Awards'] },
    { id: 'g7', date: '2026-11-12', title: 'ISRO missions update', pages: 6, tags: ['Science'] },
    { id: 'g8', date: '2026-10-30', title: 'October monthly compilation', pages: 42, tags: ['Monthly'] },
    { id: 'g9', date: '2026-10-21', title: 'Assam budget mid-year review', pages: 9, tags: ['Assam', 'Economy'] },
    { id: 'g10', date: '2026-10-08', title: 'Nobel Prizes 2026', pages: 8, tags: ['Awards'] },
  ];

  // ---------- Schedule (admin-created; teacher-notified) ----------
  const SCHEDULE = [
    { id: 'sc1', teacher: 'T1', course: 'CR1', type: 'class', title: 'Video 3 · Gravitation (live recording)', date: '2026-11-27T17:00', topics: ['Universal law of gravitation', 'Value of g', 'Free fall'] },
    { id: 'sc2', teacher: 'T1', course: 'CR1', type: 'session', title: 'Doubt session · Video 1 Laws of Motion', date: '2026-11-29T18:00', topics: ['AI brief: 4 clusters · 7 doubts'] },
    { id: 'sc3', teacher: 'T1', course: 'CR1', type: 'class', title: 'Video 4 · Light — Reflection', date: '2026-12-01T17:00', topics: ['Laws of reflection', 'Plane & spherical mirrors'] },
    { id: 'sc4', teacher: 'T1', course: 'CR1', type: 'session', title: 'Doubt session · Video 2 Work & Energy', date: '2026-12-03T18:00', topics: ['Collecting doubts'] },
    { id: 'sc5', teacher: 'T2', course: 'CR2', type: 'class', title: 'Video 3 · Fundamental Rights', date: '2026-11-28T16:00', topics: ['Articles 12–35'] },
  ];

  // ---------- Formulas ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const totalLessons = (fid) => (FREE_COURSES.find((f) => f.id === fid) || {}).lessons || 1;

  /** Free-course coverage */
  function freeStats(s) {
    const f = s.free || {};
    const started = Object.keys(f).length;
    const completed = Object.entries(f).filter(([k, v]) => v >= totalLessons(k)).length;
    const lessonsDone = Object.values(f).reduce((a, b) => a + b, 0);
    const lessonsAll = FREE_COURSES.reduce((a, c) => a + c.lessons, 0);
    return { started, completed, of: FREE_COURSES.length, lessonsDone, lessonsAll, pct: lessonsDone / lessonsAll };
  }

  /** Notification responsiveness: open rate + median time-to-open */
  function notifStats(s) {
    const [sent, opened, mins] = s.notif || [0, 0, 0];
    return { sent, opened, rate: sent ? opened / sent : 0, mins };
  }

  /**
   * Engagement score E (0–100) for free users
   * E = 100 × (0.30·C + 0.25·H + 0.20·F + 0.15·N + 0.10·R)
   *  C = coverage  = lessonsWatched / totalFreeLessons        (normalised: min(1, C/0.25))
   *  H = depth     = min(1, hours30 / 30)
   *  F = frequency = visitDays30 / 30
   *  N = notif     = openRate × speedFactor ; speed = 1 if ≤10 min, decays to 0 at 24 h
   *  R = recency   = max(0, 1 − daysSinceLastLogin / 14)
   * Hot ≥ 70 · Warm 40–69 · Cold < 40
   */
  function engagement(s) {
    const fs = freeStats(s);
    const C = clamp(fs.pct / 0.25);
    const H = clamp((s.hours || 0) / 30);
    const F = clamp((s.visits30 || 0) / 30);
    const ns = notifStats(s);
    const speed = ns.mins <= 10 ? 1 : clamp(1 - Math.log(ns.mins / 10) / Math.log(144));
    const N = ns.rate * speed;
    const days = (TODAY - new Date(s.lastLogin)) / 864e5;
    const R = clamp(1 - days / 14);
    const E = Math.round(100 * (0.3 * C + 0.25 * H + 0.2 * F + 0.15 * N + 0.1 * R));
    return { E, C, H, F, N, R, tier: E >= 70 ? 'hot' : E >= 40 ? 'warm' : 'cold' };
  }

  /** Course completion = Σ(video watched fraction × video duration) / Σ durations */
  function courseCompletion(course, progress) {
    let w = 0, t = 0;
    course.videos.forEach((v) => { t += v.dur; w += (progress[v.id] || 0) * v.dur; });
    return t ? w / t : 0;
  }

  /** Map timestamp -> chapter (last chapter with start ≤ t) */
  function chapterAt(video, t) {
    let c = video.chapters[0];
    video.chapters.forEach((x) => { if (x.t <= t) c = x; });
    return c;
  }

  /** Mock score with negative marking: correct − neg × wrong */
  const mockScore = (correct, wrong, neg = 0.25) => correct - neg * wrong;

  const fmtT = (s) => { const m = Math.floor(s / 60), x = Math.floor(s % 60); return m + ':' + String(x).padStart(2, '0'); };
  const fmtINR = (n) => '₹' + n.toLocaleString('en-IN');
  const fmtDate = (d, o) => new Date(d).toLocaleDateString('en-IN', o || { day: 'numeric', month: 'short' });
  const fmtTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  const ago = (d) => { const m = (TODAY - new Date(d)) / 6e4; if (m < 60) return Math.round(m) + 'm ago'; if (m < 1440) return Math.round(m / 60) + 'h ago'; return Math.round(m / 1440) + 'd ago'; };

  window.SD = { TODAY, ACCOUNTS, TEACHERS, COUNSELORS, BATCHES, TIMELINE, FREE_COURSES, STUDENTS, DOUBTS, CLUSTERS, MOCKS, MOCK_QUESTIONS, GK, SCHEDULE,
    freeStats, notifStats, engagement, courseCompletion, chapterAt, mockScore, fmtT, fmtINR, fmtDate, fmtTime, ago, clamp };
})();
