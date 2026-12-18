/* bundled prototype components for capture harness */

/* ===== ui.jsx ===== */
/* Shared UI: icons, i18n, store, primitives */
const { useState, useEffect, useRef, useMemo, useContext, createContext, useCallback } = React;

// ---------- Icons (feather-style strokes) ----------
const IP = {
  home: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14zM20 17v4H6.5A2.5 2.5 0 0 1 4 18.5',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4h3v16H7zM14 4h3v16h-3z',
  bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  clip: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
  msg: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  chevR: 'M9 18l6-6-6-6', chevL: 'M15 18l-6-6 6-6', chevD: 'M6 9l6 6 6-6',
  x: 'M18 6L6 18M6 6l12 12', check: 'M20 6L9 17l-5-5', plus: 'M12 5v14M5 12h14',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  cal: 'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 2v4M8 2v4M3 10h18',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
  down: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  wa: 'M3 21l1.6-4.7A9 9 0 1 1 8 20zM8.5 9.5c.5 2.5 3 5 6 6l1.5-1.5 2 1-.5 2c-4 .5-10-5.5-9.5-9.5l2-.5 1 2z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  spark: 'M12 3l1.9 5.8L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.2zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  chart: 'M3 3v18h18M7 15l4-4 3 3 6-6',
  money: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 12h.01M18 12h.01',
  key: 'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4',
  layers: 'M12 2L2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  flame: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.4 1.3 1.4 2.8 2.5 2.8z',
  thumb: 'M7 10v12M15 5.9L14 10h5.8a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.4 22H7V10l4-8a3 3 0 0 1 4 3.9z',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  live: 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
  drag: 'M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  filter: 'M22 3H2l8 9.5V19l4 2v-8.5z',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  undo: 'M3 7v6h6M21 17a9 9 0 0 0-15-6.7L3 13',
  wifi: 'M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01',
  batt: 'M2 7h17v10H2zM22 11v2',
  monitor: 'M2 4h20v13H2zM8 21h8M12 17v4',
  mobile: 'M6 2h12v20H6zM11 18h2',
  coin: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  route: 'M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 19h8a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8',
  gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  shuffle: 'M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
};
function Icon({ n, s = 20, w = 2, c = 'currentColor', fill = 'none', style }) {
  const d = IP[n] || '';
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', ...style }}>
      {d.split(/(?=M)/).map((p, i) => <path key={i} d={p} />)}
    </svg>
  );
}

// ---------- i18n ----------
const STR = {
  en: {
    hello: 'Good morning', streak: 'day streak', continue: 'Continue watching', upnext: 'Up next', sections: 'Your study space',
    gk: 'GK & Current Affairs', mocks: 'Mock Tests', batches: 'My Batches', doubts: 'My Doubts', home: 'Home', journey: 'Journey', learn: 'Learn', tests: 'Tests', alerts: 'Alerts', me: 'Profile',
    ask: 'Ask a doubt', askAt: 'Ask a doubt at', chapters: 'Chapters', mydoubts: 'My doubts', notes: 'Notes PDF', post: 'Post doubt', metoo: 'Me too',
    similar: 'Others asked nearby', session: 'Doubt session', mockTest: 'Mock test', startTest: 'Start test', submit: 'Submit',
    newCh: 'New chapter', pages: 'pages', read: 'Read', search: 'Search chapters', due: 'Instalment due', pay: 'Pay now',
    login: 'Log in to Scordemy', phone: 'Mobile number', sendOtp: 'Send OTP', verify: 'Verify & continue', otpSent: 'Enter the 6-digit code sent to',
    tagline: 'The exam won\'t wait.', tag2: 'Learn, ask, practise: all in one place.', watchAns: 'Watch answer', pending: 'Pending', answered: 'Answered',
  },
  as: {
    hello: 'সুপ্ৰভাত', streak: 'দিনৰ ধাৰা', continue: 'চাই থকা আগবঢ়াওক', upnext: 'পৰৱৰ্তী', sections: 'আপোনাৰ অধ্যয়ন',
    gk: 'সাধাৰণ জ্ঞান আৰু সাম্প্ৰতিক', mocks: 'মক টেষ্ট', batches: 'মোৰ বেচ', doubts: 'মোৰ সন্দেহ', home: 'ঘৰ', journey: 'যাত্ৰা', learn: 'শিকক', tests: 'টেষ্ট', alerts: 'জাননী', me: 'প্ৰফাইল',
    ask: 'প্ৰশ্ন সোধক', askAt: 'প্ৰশ্ন সোধক', chapters: 'অধ্যায়', mydoubts: 'মোৰ প্ৰশ্ন', notes: 'নোটছ PDF', post: 'প্ৰশ্ন পঠিয়াওক', metoo: 'মোৰো',
    similar: 'ওচৰতে আনে সোধা', session: 'সন্দেহ নিৰসন', mockTest: 'মক টেষ্ট', startTest: 'আৰম্ভ কৰক', submit: 'জমা দিয়ক',
    newCh: 'নতুন অধ্যায়', pages: 'পৃষ্ঠা', read: 'পঢ়ক', search: 'অধ্যায় বিচাৰক', due: 'কিস্তি বাকী', pay: 'পৰিশোধ কৰক',
    login: 'স্কৰডেমিত লগ ইন কৰক', phone: 'মোবাইল নম্বৰ', sendOtp: 'OTP পঠিয়াওক', verify: 'সত্যাপন কৰক', otpSent: '৬ অংকৰ ক\'ড দিয়ক',
    tagline: 'পৰীক্ষাই অপেক্ষা নকৰে।', tag2: 'শিকক, সোধক, অনুশীলন কৰক — এঠাইতে।', watchAns: 'উত্তৰ চাওক', pending: 'বাকী', answered: 'উত্তৰ দিয়া হ\'ল',
  },
};

// ---------- Store (cross-role live state) ----------
const Store = createContext(null);
function useStore() { return useContext(Store); }

function initState() {
  return {
    doubts: SD.DOUBTS.map((d) => ({ ...d })),
    notifs: [
      { id: 'n1', to: 'S1', kind: 'mock', title: 'Weekly General Test #7 opens Sunday 9:00 AM', body: '50 questions · 45 min · All-Assam rank', at: '2026-11-27T08:00', read: false, link: 'mock' },
      { id: 'n2', to: 'S1', kind: 'gk', title: 'New CA chapter: Orunodoi 3.0 expansion', body: '27 Nov · 8 pages', at: '2026-11-27T06:00', read: false, link: 'gk' },
      { id: 'n3', to: 'S1', kind: 'pay', title: 'Instalment of ₹1,999 due on 2 Dec', body: 'Target ADRE 3.0 · Batch II', at: '2026-11-25T10:00', read: true, link: 'profile' },
      { id: 'n4', to: 'S1', kind: 'session', title: 'Doubt session for Laws of Motion on Sat 29 Nov, 6 PM', body: 'Kaushik Sir · YouTube Live in app', at: '2026-11-24T10:00', read: true, link: 'batch' },
      { id: 'jn1', to: 'S1', kind: 'journey', title: '1 h 50 m left today · Video 2 is a good next step', body: 'Guided journey · evening block ends 9 PM', at: '2026-11-27T09:30', read: false, link: 'journey' },
      { id: 'jn2', to: 'S1', kind: 'journey', title: 'We re-planned your week', body: '4 tasks moved after 2 missed days. No streak lost.', at: '2026-11-27T02:00', read: false, link: 'journey' },
      { id: 'tn1', to: 'T1', kind: 'schedule', title: 'Admin scheduled: Video 4 · Light — Reflection', body: 'Mon 1 Dec, 5:00 PM', at: '2026-11-26T12:00', read: false },
    ],
    leads: { S6: 'C1', S8: 'C1', S4: 'C1' },
    followups: [
      { id: 'f1', student: 'S8', at: '2026-11-27T12:00', note: 'Share ADRE batch offer: offer ends 30 Nov', done: false },
      { id: 'f2', student: 'S3', at: '2026-11-27T17:30', note: 'Overdue instalment ₹2,999 — talk to parent', done: false },
      { id: 'f3', student: 'S4', at: '2026-11-28T11:00', note: 'Ask about exam target (ADRE vs Police)', done: false },
    ],
    journey: { ...SD.J.initState(), style: 'calm', viewAs: 'full' },
    gk: SD.GK.map((g) => ({ ...g })),
    gkRead: { g2: true, g3: true, g5: true, g8: true },
    schedule: SD.SCHEDULE.map((s) => ({ ...s })),
    timeline: SD.TIMELINE.map((t, i) => ({ ...t, id: 'tl' + i })),
    access: Object.fromEntries(SD.STUDENTS.filter((s) => s.access).map((s) => [s.id, s.access.map((a) => ({ ...a }))])),
    progress: { ...SD.STUDENTS[0].progress },
    mockDone: {},
    home: {
      offer: { headline: '30% off ADRE 3.0', code: 'ADRE30', ends: '2026-11-30', note: 'applies to the next instalment', live: true },
      promos: [
        { id: 'p1', kicker: 'New batch · live demo', title: 'ADRE 3.0 Fast Track', sub: 'Full syllabus in 90 days · bilingual', meta: 'Starts 4 Dec · 120 hrs · Kaushik Sir', seats: '38 seats left', cta: 'Watch live demo', link: 'https://www.youtube.com/live/xYz123Fast', theme: 'blue', img: null, live: true, teacher: 'Kaushik Sir', topic: 'Laws of Motion — the 3 traps in ADRE' },
        { id: 'p2', kicker: 'Pre-foundation', title: 'Assam Police SI 2027', sub: 'Start early, finish the basics before everyone', meta: "Starts 12 Dec · 80 hrs · Luni Ma'am", seats: 'Free demo open', cta: 'Join the demo', link: 'https://www.youtube.com/live/xYz123SI', theme: 'indigo', img: null, live: true, teacher: "Luni Ma'am", topic: 'Polity basics — how the Constitution is built' },
        { id: 'p3', kicker: 'Limited seats', title: 'APSC CCE Foundation', sub: 'Four faculty, one timetable, zero confusion', meta: 'Starts 20 Dec · 150 hrs · 4 faculty', seats: 'Early-bird ends 30 Nov', cta: 'Watch live demo', link: '', theme: 'mint', img: null, live: true, teacher: 'Bhaskar Sir', topic: 'Assam economy — 5 graphs you must know' },
      ],
      trending: [
        { id: 't1', title: 'Modern History crash course', meta: '14 lessons · 6 h', learners: '2.1k learners', theme: 'blue', promoId: 'p1', live: true },
        { id: 't2', title: 'Assam GK sprint', meta: '20 lessons · 4 h', learners: '1.7k learners', theme: 'mint', promoId: 'p2', live: true },
        { id: 't3', title: 'Maths for ADRE', meta: '32 lessons · 11 h', learners: '1.4k learners', theme: 'sky', promoId: 'p3', live: true },
        { id: 't4', title: 'Constitution in 10 days', meta: '10 lessons · 5 h', learners: '980 learners', theme: 'indigo', promoId: 'p1', live: true },
      ],
      events: [
        { id: 'e1', title: 'Free live demo class', sub: 'Fri 28 Nov · 8:00 PM · ADRE 3.0', icon: 'live', c: '#1B60D8', type: 'demo' },
        { id: 'e2', title: 'Doubt session · Laws of Motion', sub: 'Sat 29 Nov · 6:00 PM · Kaushik Sir', icon: 'cal', c: '#0F7F4B', type: 'session' },
        { id: 'e3', title: 'Weekly General Test #7', sub: 'Sun 30 Nov · 9:00 AM · 50 Q', icon: 'clip', c: '#5B54C8', type: 'test' },
      ],
    },
  };
}

// ---------- Primitives ----------
function Avatar({ name = '?', s = 36, img, bg }) {
  const ini = name.split(' ').map((x) => x[0]).slice(0, 2).join('');
  const hues = ['#1A75BC', '#7A4FD6', '#C2410C', '#15924A', '#0E7490', '#B4235A'];
  const h = bg || hues[name.length % hues.length];
  return <div className="av" style={{ width: s, height: s, fontSize: s * 0.38, background: img ? `url(${img}) center/cover` : h }}>{img ? '' : ini}</div>;
}

function Ring({ v = 0, s = 56, w = 6, c = 'var(--blue)', track = 'var(--line2)', children, txt = 'var(--ink)' }) {
  const r = (s - w) / 2, C = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: s, height: s, flex: 'none' }}>
      <svg width={s} height={s} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={s / 2} cy={s / 2} r={r} stroke={track} strokeWidth={w} fill="none" />
        <circle cx={s / 2} cy={s / 2} r={r} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(1, v))} style={{ transition: 'stroke-dashoffset .6s' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.24, fontWeight: 800, color: txt }}>
        {children ?? Math.round(v * 100) + '%'}
      </div>
    </div>
  );
}

function Bar({ v, c, h = 6 }) { return <div className="bar" style={{ height: h }}><i style={{ width: Math.round(Math.min(1, v) * 100) + '%', background: c }} /></div>; }

function Sheet({ onClose, children }) {
  return <div className="sheet-bg" onClick={onClose}><div className="sheet" onClick={(e) => e.stopPropagation()}><div className="grab" />{children}</div></div>;
}
function Modal({ onClose, children, w }) {
  return <div className="modal-bg" onClick={onClose}><div className="modal" style={w ? { width: w } : null} onClick={(e) => e.stopPropagation()}>{children}</div></div>;
}

function Toast({ msg }) { return msg ? <div className="toast"><Icon n="check" s={16} />{msg}</div> : null; }
function useToast() {
  const [m, setM] = useState(null);
  const t = useRef();
  const show = useCallback((x) => { setM(x); clearTimeout(t.current); t.current = setTimeout(() => setM(null), 2600); }, []);
  return [m, show];
}

function TierChip({ tier }) {
  const map = { hot: ['hot', 'Hot'], warm: ['amber', 'Warm'], cold: ['blue', 'Cold'] };
  const [c, l] = map[tier];
  return <span className={'chip ' + c}>{tier === 'hot' && <Icon n="flame" s={12} w={2.4} />}{l}</span>;
}

function StatusBar({ dark }) {
  return (
    <div className="sbar" style={{ color: dark ? '#fff' : 'var(--ink)', background: dark ? 'var(--navy)' : 'transparent' }}>
      <span>9:41</span>
      <span className="ic"><Icon n="wifi" s={16} w={2.4} /><Icon n="batt" s={20} w={2} /></span>
    </div>
  );
}

function Empty({ icon = 'check', title, sub }) {
  return <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--mut)' }}><div style={{ width: 52, height: 52, borderRadius: 16, background: 'var(--line2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}><Icon n={icon} /></div><b style={{ color: 'var(--ink)' }}>{title}</b><div className="small" style={{ marginTop: 4 }}>{sub}</div></div>;
}

function Logo({ h = 28, white }) {
  return <img src="assets/scordemy-logo.webp" alt="Scordemy" style={{ height: h, display: 'block', filter: white ? 'brightness(0) invert(1)' : 'none' }} />;
}

Object.assign(window, { Icon, STR, Store, useStore, initState, Avatar, Ring, Bar, Sheet, Modal, Toast, useToast, TierChip, StatusBar, Empty, Logo });


/* ===== login.jsx ===== */
/* Login — phone + OTP, role auto-detected. Works in phone + web layouts. */
const DEMO_NUMS = [
  ['9864012345', 'Student', 'Ankita Bora'],
  ['9864000002', 'Teacher', 'Kaushik Sir'],
  ['9864000003', 'Counselor', 'Pranjal Das'],
  ['9864000004', 'Admin', 'Scordemy Ops'],
];

function LoginForm({ lang, onLogin, preset, web }) {
  const t = STR[lang];
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState(preset || '');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [detected, setDetected] = useState(null);
  const refs = useRef([]);
  const valid = /^[6-9]\d{9}$/.test(phone);

  useEffect(() => { setPhone(preset || ''); setStep('phone'); setOtp(['', '', '', '', '', '']); setDetected(null); }, [preset]);
  useEffect(() => { if (step !== 'otp') return; const i = setInterval(() => setTimer((x) => Math.max(0, x - 1)), 1000); return () => clearInterval(i); }, [step]);

  const send = () => { setStep('otp'); setTimer(30); setTimeout(() => refs.current[0]?.focus(), 50); };
  const setDigit = (i, v) => {
    v = v.replace(/\D/g, '');
    if (v.length > 1) { const arr = v.slice(0, 6).split(''); const n = [...otp]; arr.forEach((d, k) => { if (i + k < 6) n[i + k] = d; }); setOtp(n); refs.current[Math.min(5, i + arr.length)]?.focus(); return; }
    const n = [...otp]; n[i] = v; setOtp(n); if (v && i < 5) refs.current[i + 1]?.focus();
  };
  const autofill = () => setOtp(['4', '8', '2', '9', '1', '6']);
  const verify = () => {
    const acc = SD.ACCOUNTS[phone] || { role: 'student', id: 'S1', isNew: true };
    setDetected(acc.role);
    setTimeout(() => onLogin(acc.role), 900);
  };
  const full = otp.every((d) => d);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {step === 'phone' && <>
        <div>
          <h2 style={{ margin: 0, fontSize: web ? 28 : 24, letterSpacing: '-.02em' }}>{t.login}</h2>
          <p className="mut" style={{ margin: '6px 0 0', fontSize: 14 }}>One login for students, teachers, counselors and admins. We'll open the right space for you.</p>
        </div>
        <div className="field">
          <label>{t.phone}</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="inp" style={{ display: 'flex', alignItems: 'center', width: 70, fontWeight: 700, color: 'var(--mut)' }}>+91</div>
            <input className="inp" style={{ flex: 1, letterSpacing: '.06em', fontWeight: 600 }} inputMode="numeric" maxLength={10} value={phone} placeholder="98640 12345" onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} />
          </div>
        </div>
        <button className="btn block" disabled={!valid} onClick={send}>{t.sendOtp}</button>
        <div>
          <div className="lbl" style={{ marginBottom: 8 }}>Demo accounts · tap to fill</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {DEMO_NUMS.map(([n, r, nm]) => (
              <button key={n} onClick={() => setPhone(n)} style={{ textAlign: 'left', padding: '9px 11px', borderRadius: 12, border: '1px solid ' + (phone === n ? 'var(--blue)' : 'var(--line)'), background: phone === n ? 'var(--blueXL)' : '#fff' }}>
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>{r}</div>
                <div className="mono xs mut">{n.slice(0, 5)} {n.slice(5)}</div>
              </button>
            ))}
          </div>
        </div>
      </>}
      {step === 'otp' && !detected && <>
        <button onClick={() => setStep('phone')} className="row small" style={{ color: 'var(--blue)', fontWeight: 600 }}><Icon n="chevL" s={16} />Change number</button>
        <div>
          <h2 style={{ margin: 0, fontSize: web ? 28 : 24, letterSpacing: '-.02em' }}>Verify OTP</h2>
          <p className="mut" style={{ margin: '6px 0 0', fontSize: 14 }}>{t.otpSent} <b style={{ color: 'var(--ink)' }}>+91 {phone.slice(0, 5)} {phone.slice(5)}</b></p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {otp.map((d, i) => (
            <input key={i} ref={(el) => (refs.current[i] = el)} value={d} inputMode="numeric" maxLength={6}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus(); }}
              className="inp" style={{ width: 0, flex: 1, height: 54, textAlign: 'center', fontSize: 22, fontWeight: 800, padding: 0 }} />
          ))}
        </div>
        <div className="row small" style={{ justifyContent: 'space-between' }}>
          <button onClick={autofill} className="chip blue" style={{ height: 28 }}><Icon n="msg" s={13} />Autofill from SMS</button>
          <span className="mut">{timer > 0 ? `Resend in 0:${String(timer).padStart(2, '0')}` : <button style={{ color: 'var(--blue)', fontWeight: 600 }} onClick={() => setTimer(30)}>Resend OTP</button>}</span>
        </div>
        <button className="btn block" disabled={!full} onClick={verify}>{t.verify}</button>
      </>}
      {detected && (
        <div style={{ textAlign: 'center', padding: '30px 0' }}>
          <div style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--greenL)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}><Icon n="check" s={30} w={2.6} /></div>
          <div className="lbl">Role detected</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4, textTransform: 'capitalize' }}>Signing in as {detected}</div>
          <div className="mut small pulse" style={{ marginTop: 6 }}>Opening your workspace…</div>
        </div>
      )}
    </div>
  );
}

function LoginPhone({ lang, onLogin, preset }) {
  const t = STR[lang];
  return (
    <div className="app" style={{ background: '#fff' }}>
      <div className="hero" style={{ padding: '0 0 26px', flex: 'none' }}>
        <StatusBar dark />
        <div style={{ padding: '18px 24px 0', position: 'relative', zIndex: 1 }}>
          <div style={{ background: '#fff', display: 'inline-block', borderRadius: 10, padding: '6px 10px' }}><Logo h={30} /></div>
          <h1 style={{ margin: '26px 0 6px', fontSize: 30, lineHeight: 1.1, letterSpacing: '-.02em' }}>{t.tagline}</h1>
          <p className="mut" style={{ margin: 0, fontSize: 14 }}>{t.tag2}</p>
          <div className="row" style={{ gap: 18, marginTop: 18, fontSize: 12.5 }}>
            <span><b style={{ fontSize: 15 }}>5 lakh+</b> <span className="mut">learners</span></span>
            <span><b style={{ fontSize: 15 }}>170+</b> <span className="mut">ADRE selections</span></span>
          </div>
        </div>
      </div>
      <div className="scroll" style={{ padding: '22px 22px 30px', marginTop: -14, background: '#fff', borderRadius: '20px 20px 0 0', position: 'relative', zIndex: 2 }}>
        <LoginForm lang={lang} onLogin={onLogin} preset={preset} />
      </div>
    </div>
  );
}

function LoginWeb({ lang, onLogin, preset }) {
  const t = STR[lang];
  return (
    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.1fr 1fr', minHeight: 0 }}>
      <div className="hero" style={{ padding: '48px 56px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: '#fff', alignSelf: 'flex-start', borderRadius: 10, padding: '7px 12px', position: 'relative', zIndex: 1 }}><Logo h={34} /></div>
        <div style={{ marginTop: 'auto', position: 'relative', zIndex: 1 }}>
          <span className="chip amber" style={{ marginBottom: 18 }}>Buy any batch, get 5 courses free · ends 30 Nov</span>
          <h1 style={{ fontSize: 50, lineHeight: 1.04, margin: '0 0 14px', letterSpacing: '-.03em' }}>{t.tagline}<br /><span style={{ color: '#7DB8EA' }}>Start the right batch today.</span></h1>
          <p className="mut" style={{ fontSize: 16, maxWidth: 440, margin: 0 }}>Live and recorded classes, timestamped doubts, weekly mocks with All-Assam rank, and a daily Current Affairs book.</p>
          <div className="row" style={{ gap: 30, marginTop: 34 }}>
            {[['5 lakh+', 'learners in Assam'], ['170+', 'ADRE 1.0 selections'], ['509K', 'YouTube subscribers']].map(([a, b]) => (
              <div key={a}><div style={{ fontSize: 24, fontWeight: 800 }}>{a}</div><div className="mut small">{b}</div></div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, overflow: 'auto' }}>
        <div style={{ width: 400 }}><LoginForm lang={lang} onLogin={onLogin} preset={preset} web /></div>
      </div>
    </div>
  );
}

Object.assign(window, { LoginPhone, LoginWeb });


/* ===== homeExtras.jsx ===== */
/* Student home — promo carousel, trending courses, offers & events (data comes from the admin) */
const {} = React;

const THEMES = {
  blue: ['#2F7BE0', '#5CB3F5'],
  sky: ['#1B60D8', '#63C4E8'],
  mint: ['#0F7F4B', '#3FC994'],
  teal: ['#0E6E7A', '#35BFB6'],
  indigo: ['#4A45B8', '#8A8BF2'],
  green: ['#0C6A42', '#5AC48C'],
};

/* ---------- Live demo sheet ---------- */
function DemoSheet({ promo, onClose }) {
  const [playing, setPlaying] = useState(true);
  const [joined, setJoined] = useState(false);
  const [clock, setClock] = useState(742);
  useEffect(() => { if (!playing) return; const i = setInterval(() => setClock((c) => c + 1), 1000); return () => clearInterval(i); }, [playing]);
  const vid = (promo.link || '').match(/(?:v=|youtu\.be\/|embed\/|live\/)([\w-]{11})/);
  return (
    <Sheet onClose={onClose}>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ borderRadius: 16, overflow: 'hidden', background: '#06182e', position: 'relative' }}>
          <div style={{ aspectRatio: '16/9', position: 'relative', background: `radial-gradient(120% 100% at 30% 0%, ${promo.c2}66, #04101f 72%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6 }}>
              <span className="chip" style={{ background: 'var(--red)', color: '#fff', height: 21 }}><span className="pulse" style={{ width: 6, height: 6, borderRadius: 3, background: '#fff' }} />LIVE</span>
              <span className="chip" style={{ background: 'rgba(255,255,255,.16)', color: '#fff', height: 21 }}>312 watching</span>
            </div>
            <div style={{ textAlign: 'center', color: '#fff' }}>
              <div className="mono" style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-.02em' }}>{SD.fmtT(clock)}</div>
              <div className="xs" style={{ color: 'rgba(255,255,255,.7)', marginTop: 4 }}>{promo.teacher} · {promo.topic}</div>
            </div>
            <button onClick={() => setPlaying((p) => !p)} className="ibtn dark" style={{ position: 'absolute', bottom: 10, right: 10 }}>
              <Icon n={playing ? 'pause' : 'play'} s={16} fill={playing ? 'none' : '#fff'} c="#fff" />
            </button>
          </div>
          <div style={{ padding: '10px 12px 12px' }}>
            <div className="row xs" style={{ justifyContent: 'space-between', color: 'rgba(255,255,255,.72)', marginBottom: 8 }}><span>{promo.topic}</span><span className="mono">{vid ? 'YT · ' + vid[1] : promo.title}</span></div>
            <div style={{ height: 3, borderRadius: 3, background: 'rgba(255,255,255,.16)', position: 'relative' }}>
              <i style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: '42%', borderRadius: 3, background: promo.c2, display: 'block' }} />
              {[26, 58, 78].map((p) => <span key={p} style={{ position: 'absolute', left: p + '%', top: -2, width: 2, height: 7, background: '#06182e' }} />)}
            </div>
          </div>
        </div>

        <div className="row" style={{ marginTop: 14, gap: 8 }}>
          <span className="chip blue">{promo.kicker}</span>
          <span className="chip amber">{promo.seats}</span>
        </div>
        <h3 style={{ margin: '10px 0 4px', fontSize: 20, letterSpacing: '-.02em' }}>{promo.title}</h3>
        <div className="small mut">{promo.sub}</div>
        <div className="small" style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center', color: 'var(--ink2)' }}><Icon n="cal" s={15} c="var(--mut)" />{promo.meta}</div>

        <div className="lbl" style={{ margin: '16px 0 8px' }}>In this demo</div>
        <div className="card" style={{ overflow: 'hidden' }}>
          {['The 3 rulings students mix up', 'One trick to remember dates', 'How the batch timetable works'].map((x, i) => (
            <div key={i} className="row small" style={{ padding: '10px 12px', borderTop: i ? '1px solid var(--line2)' : 0, gap: 8 }}>
              <span className="mono xs" style={{ color: 'var(--blue)' }}>{SD.fmtT(clock + i * 420)}</span><span style={{ flex: 1 }}>{x}</span>
            </div>
          ))}
        </div>

        {joined ? (
          <div className="card" style={{ marginTop: 12, padding: 14, background: 'var(--greenXL)', borderColor: '#C8EBDA' }}>
            <div className="row" style={{ gap: 8, fontWeight: 700, color: 'var(--green)' }}><Icon n="check" s={16} w={2.6} />You're in the demo</div>
            <div className="xs mut" style={{ marginTop: 4 }}>We'll ring you 15 minutes before it starts and drop the link in Alerts.</div>
          </div>
        ) : (
          <button className="btn block" style={{ marginTop: 12 }} onClick={() => setJoined(true)}><Icon n="live" s={17} />Join the demo · free</button>
        )}
        <button className="btn block ghost" style={{ marginTop: 8, height: 40 }} onClick={onClose}>Keep browsing</button>
      </div>
    </Sheet>
  );
}

/* ---------- Promo carousel ---------- */
function PromoCarousel({ items = [], onOpen }) {
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);
  const [hold, setHold] = useState(false);
  const n = Math.max(1, items.length);

  useEffect(() => {
    if (hold || items.length < 2) return;
    const t = setInterval(() => {
      const el = ref.current; if (!el || !el.firstChild) return;
      const w = el.firstChild.getBoundingClientRect().width + 10;
      const next = (Math.round(el.scrollLeft / w) + 1) % items.length;
      el.scrollTo({ left: next * w, behavior: 'smooth' });
    }, 4200);
    return () => clearInterval(t);
  }, [hold, items.length]);

  const jump = (i) => {
    const el = ref.current; if (!el) return;
    const w = el.firstChild.getBoundingClientRect().width + 10;
    el.scrollTo({ left: i * w, behavior: 'smooth' });
  };

  if (!items.length) return null;
  return (
    <div style={{ marginBottom: 4 }}>
      <div ref={ref} className="promo" onPointerDown={() => setHold(true)} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
        onTouchEnd={() => setHold(false)}
        onScroll={(e) => { const el = e.currentTarget; if (!el.firstChild) return; const w = el.firstChild.getBoundingClientRect().width + 10; setIdx(Math.min(n - 1, Math.max(0, Math.round(el.scrollLeft / w)))); }}>
        {items.map((p) => (
          <button key={p.id} onClick={() => onOpen(p)} className="promo-card" style={{ background: `linear-gradient(140deg, ${p.c1} 0%, ${p.c2} 100%)` }}>
            {p.img ? <span className="promo-img" style={{ backgroundImage: `url(${p.img})` }} /> : null}
            <span className="promo-glow" />
            <span className="promo-ring" />
            <span className="promo-body">
              <span className="row" style={{ gap: 6, marginBottom: 10 }}>
                <span className="chip" style={{ background: 'rgba(255,255,255,.9)', color: p.c1, height: 21 }}><span className="pulse" style={{ width: 6, height: 6, borderRadius: 3, background: p.c1, display: 'inline-block' }} />{p.kicker}</span>
                <span className="chip" style={{ background: 'rgba(255,255,255,.18)', color: '#fff', height: 21 }}>{p.seats}</span>
              </span>
              <span style={{ display: 'block', fontSize: 21, fontWeight: 800, letterSpacing: '-.025em', lineHeight: 1.15, color: '#fff' }}>{p.title}</span>
              <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(255,255,255,.82)', marginTop: 4, lineHeight: 1.4 }}>{p.sub}</span>
              <span className="row" style={{ gap: 8, marginTop: 12, justifyContent: 'space-between' }}>
                <span className="xs" style={{ color: 'rgba(255,255,255,.85)', fontWeight: 600 }}>{p.meta}</span>
                <span className="promo-play"><Icon n="play" s={13} fill="#fff" c="#fff" /></span>
              </span>
            </span>
          </button>
        ))}
      </div>
      {items.length > 1 && <div className="row" style={{ justifyContent: 'center', gap: 5, marginTop: 2 }}>
        {items.map((p, i) => (
          <button key={p.id} onClick={() => jump(i)} aria-label={`Banner ${i + 1}`} style={{ width: idx === i ? 18 : 6, height: 6, borderRadius: 4, background: idx === i ? 'var(--blue)' : 'var(--line)', transition: 'width .2s' }} />
        ))}
      </div>}
    </div>
  );
}

/* ---------- Trending courses ---------- */
function TrendingCourses({ items = [], onOpen }) {
  if (!items.length) return null;
  return (
    <div className="tn-row">
      {items.map((t, i) => (
        <button key={t.id} className="tn-card" onClick={() => onOpen(t)}>
          <span className="tn-thumb" style={{ background: `linear-gradient(145deg, ${t.c1}, ${t.c2})` }}>
            <span className="tn-rank">#{i + 1}</span>
            <span className="tn-play"><Icon n="play" s={12} fill="#fff" c="#fff" /></span>
          </span>
          <span className="tn-title">{t.title}</span>
          <span className="xs mut">{t.meta}</span>
          <span className="xs" style={{ color: 'var(--blue)', fontWeight: 700, marginTop: 3 }}>{t.learners}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Offers & upcoming events ---------- */
function OffersEvents({ go, offer, events = [] }) {
  return (
    <>
      {offer && offer.live !== false && <button className="offer" onClick={() => go('profile')}>
        <span className="offer-glow" />
        <span style={{ position: 'relative', zIndex: 1 }}>
          <span className="lbl" style={{ color: 'rgba(255,255,255,.85)' }}>Offer ends {SD.fmtDate(offer.ends, { day: 'numeric', month: 'short' })}</span>
          <span style={{ display: 'block', fontSize: 22, fontWeight: 800, letterSpacing: '-.02em', margin: '4px 0 2px' }}>{offer.headline}</span>
          <span className="xs" style={{ color: 'rgba(255,255,255,.9)' }}>Code <b className="mono" style={{ background: 'rgba(255,255,255,.22)', padding: '2px 6px', borderRadius: 5 }}>{offer.code}</b> · {offer.note}</span>
        </span>
        <span className="offer-cta"><Icon n="chevR" s={16} c="#7A3E00" /></span>
      </button>}
      {events.length > 0 && <div className="card" style={{ overflow: 'hidden', marginTop: 10 }}>
        {events.map((e, i) => (
          <button key={e.id} onClick={() => go(e.type === 'test' ? 'mocks' : e.type === 'demo' ? 'batch' : 'batch')} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '11px 14px', width: '100%', textAlign: 'left', borderTop: i ? '1px solid var(--line2)' : 0 }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: e.c + '18', color: e.c, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n={e.icon} s={16} /></span>
            <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 600, fontSize: 13.5 }}>{e.title}</span><span className="xs mut">{e.sub}</span></span>
            <Icon n="chevR" s={15} c="var(--mut2)" />
          </button>
        ))}
      </div>}
    </>
  );
}

Object.assign(window, { THEMES, DemoSheet, PromoCarousel, TrendingCourses, OffersEvents });


/* ===== student.jsx ===== */
/* Student app — Home, Batch timeline, GK book, Notifications, Profile */
const ME = SD.STUDENTS[0];
const BATCH = SD.BATCHES[0];
const vById = (id) => { for (const c of BATCH.courses) for (const v of c.videos) if (v.id === id) return { v, c }; return {}; };

function StudentHome({ go, lang, web }) {
  const t = STR[lang];
  const { st } = useStore();
  const [demo, onOpenDemo] = useState(null);
  const homeCfg = st.home || { promos: [], trending: [], events: [], offer: null };
  const promos = (homeCfg.promos || []).filter((p) => p.live !== false).map((p) => ({ ...p, ...(THEMES[p.theme] ? { c1: THEMES[p.theme][0], c2: THEMES[p.theme][1] } : { c1: '#0C63C4', c2: '#43B8FF' }) }));
  const trending = (homeCfg.trending || []).filter((x) => x.live !== false).map((x) => {
    const th = THEMES[x.theme] || THEMES.blue;
    const promo = promos.find((p) => p.id === x.promoId) || promos[0];
    return { ...x, c1: th[0], c2: th[1], promo };
  });
  const { v: cur, c: curC } = vById('V2');
  const unread = st.notifs.filter((n) => n.to === 'S1' && !n.read).length;
  const myOpen = st.doubts.filter((d) => d.student === 'S1' && d.status === 'open').length;
  const tiles = [
    ['gk', t.gk, 'book', '#1A75BC', st.gk.filter((g) => !st.gkRead[g.id]).length + ' new'],
    ['mocks', t.mocks, 'clip', '#7A4FD6', '1 this week'],
    ['batch', t.batches, 'layers', '#C2410C', '3 courses'],
    ['doubts', t.doubts, 'help', '#15924A', myOpen + ' open'],
  ];
  const upnext = [
    { icon: 'clip', c: '#7A4FD6', title: 'Weekly General Test #7', sub: 'Sun 29 Nov · 9:00 AM · 50 Q', go: 'mocks' },
    { icon: 'live', c: '#C2410C', title: 'Doubt session · Laws of Motion', sub: 'Sat 29 Nov · 6:00 PM · Kaushik Sir', go: 'batch' },
    { icon: 'live', c: '#7A4FD6', title: 'Doubt session · Making of the Constitution', sub: 'Sun 30 Nov · 5:00 PM · Luni Ma\'am', go: 'batch' },
  ];
  const due = ME.instalments.find((i) => i.status !== 'paid');

  const heroBlock = (
    <div className="hero soft" style={{ padding: web ? '26px 28px 22px' : '2px 16px 18px', borderTopLeftRadius: web ? 20 : 0, borderTopRightRadius: web ? 20 : 0, borderRadius: web ? 22 : 0 }}>
      <div className="hero-bloom b1" /><div className="hero-bloom b2" />
      <div style={{ position: 'relative', zIndex: 1 }}>
        {!web && <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
          <div className="row" style={{ gap: 10 }}><Avatar name={ME.name} s={44} bg="var(--blue)" /><div><div className="mut xs" style={{ fontWeight: 600 }}>{t.hello}</div><div style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-.01em' }}>{ME.name.split(' ')[0]}</div></div></div>
          <button onClick={() => go('notifs')} aria-label="Alerts" style={{ width: 46, height: 46, borderRadius: 15, background: 'rgba(255,255,255,.82)', border: '1px solid rgba(255,255,255,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(23,86,160,.10)', position: 'relative', color: 'var(--ink)' }}><Icon n="bell" s={19} />{unread > 0 && <span style={{ position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: 4, background: 'var(--green)', border: '2px solid #fff' }} />}</button>
        </div>}
        {web && <div style={{ marginBottom: 14 }}><div className="mut small">{t.hello}, {ME.name.split(' ')[0]}</div><div style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-.02em', marginTop: 2 }}>Let's keep the streak going.</div></div>}
        <div className="row" style={{ gap: 7, marginBottom: 16, flexWrap: 'wrap' }}>
          <span className="chip" style={{ height: 30, padding: '0 12px 0 8px', fontSize: 12.5, background: 'var(--greenL)', color: '#0A5C38' }}><span style={{ width: 20, height: 20, borderRadius: 10, background: 'rgba(15,127,75,.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n="flame" s={12} w={2.4} c="var(--green)" /></span>12 {t.streak}</span>
          <span className="chip" style={{ height: 30, padding: '0 12px 0 8px', fontSize: 12.5, background: 'var(--blueL)', color: '#17457F' }}><span style={{ width: 20, height: 20, borderRadius: 10, background: 'rgba(27,96,216,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n="layers" s={12} c="var(--blue)" /></span>ADRE 3.0 · Batch II</span>
        </div>
        <div className="lbl" style={{ color: '#3C5776', marginBottom: 9, fontSize: 11.5, letterSpacing: '.13em' }}>{t.continue}</div>
        <button onClick={() => go('player', { video: 'V2' })} style={{ width: '100%', textAlign: 'left', background: '#fff', border: '1px solid rgba(255,255,255,.95)', borderRadius: 18, padding: 11, display: 'flex', gap: 12, alignItems: 'center', color: 'var(--ink)', boxShadow: '0 10px 26px rgba(23,86,160,.10)' }}>
          <div style={{ width: 78, height: 56, borderRadius: 13, background: 'linear-gradient(140deg,#4E9BF0,#2F7BE0)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n="play" s={17} fill="#fff" c="#fff" /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="xs mut">{curC.name} · Video {cur.n}</div>
            <div style={{ fontWeight: 800, fontSize: 14.5, margin: '2px 0 8px', letterSpacing: '-.01em' }}>{cur.title}</div>
            <Bar v={st.progress.V2 || 0} c="var(--blue)" h={5} />
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--blue)', background: 'var(--blueL)', borderRadius: 999, padding: '3px 8px', marginRight: 2 }}>{Math.round((st.progress.V2 || 0) * 100)}%</div>
        </button>
      </div>
    </div>
  );

  const body = (
    <div style={{ padding: web ? 0 : '0 16px 24px' }}>
      {due && (
        <button onClick={() => go('profile')} className="card" style={{ width: '100%', marginTop: web ? 0 : 12, padding: '12px 13px', display: 'flex', gap: 11, alignItems: 'center', textAlign: 'left', background: 'linear-gradient(120deg,#EAF8F0,#F7FDF9)', borderColor: '#CDEBDC', boxShadow: '0 8px 22px rgba(15,127,75,.08)' }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: '#fff', border: '1px solid #CFEBDC', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n="cal" s={17} c="var(--green)" /></div>
          <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 800, fontSize: 13.5, color: '#0B4A2E' }}>{t.due}: {SD.fmtINR(due.amt)}</div><div className="xs" style={{ color: '#3E6B57' }}>Due {SD.fmtDate(due.date)} · keeps your access active</div></div>
          <span style={{ height: 32, padding: '0 13px', borderRadius: 10, background: 'var(--green)', color: '#fff', fontWeight: 800, fontSize: 12.5, display: 'inline-flex', alignItems: 'center', flex: 'none', boxShadow: '0 4px 12px rgba(15,127,75,.26)' }}>{t.pay}</span>
        </button>
      )}
      <JourneyOptIn go={go} web={web} />
      {promos.length > 0 && <>
        <div className="sec-t" style={{ marginTop: web ? 4 : 18 }}><h3>Starting soon</h3><button onClick={() => onOpenDemo(promos[0])}>Live demos</button></div>
        <PromoCarousel items={promos} onOpen={onOpenDemo} />
      </>}

      {trending.length > 0 && <>
        <div className="sec-t"><h3>Trending this week</h3></div>
        <TrendingCourses items={trending} onOpen={onOpenDemo} />
      </>}

      {((homeCfg.offer && homeCfg.offer.live !== false) || (homeCfg.events || []).length > 0) && <>
        <div className="sec-t"><h3>Offers & events</h3><button onClick={() => go('notifs')}>All</button></div>
        <OffersEvents go={go} offer={homeCfg.offer} events={homeCfg.events} />
      </>}

      <div className="sec-t"><h3>{t.sections}</h3></div>
      <div style={{ display: 'grid', gridTemplateColumns: web ? 'repeat(4,1fr)' : '1fr 1fr', gap: 10 }}>
        {tiles.map(([k, l, ic, c, sub]) => (
          <button key={k} onClick={() => go(k === 'doubts' ? 'player' : k, k === 'doubts' ? { video: 'V1', tab: 'doubts' } : undefined)} className="card" style={{ padding: 14, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 14, minHeight: 112 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: c + '18', color: c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n={ic} s={19} /></div>
            <div><div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.25 }}>{l}</div><div className="xs mut" style={{ marginTop: 3 }}>{sub}</div></div>
          </button>
        ))}
      </div>
      <div className="sec-t"><h3>{t.upnext}</h3><button onClick={() => go('notifs')}>All</button></div>
      <div className="card" style={{ overflow: 'hidden' }}>
        {upnext.map((u, i) => (
          <button key={i} onClick={() => go(u.go)} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 14px', width: '100%', textAlign: 'left', borderTop: i ? '1px solid var(--line2)' : 0 }}>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: u.c + '15', color: u.c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n={u.icon} s={17} /></div>
            <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 13.5 }}>{u.title}</div><div className="xs mut">{u.sub}</div></div>
            <Icon n="chevR" s={16} c="var(--mut2)" />
          </button>
        ))}
      </div>
      <div className="sec-t"><h3>Today's Current Affairs</h3><button onClick={() => go('gk')}>Open book</button></div>
      <button onClick={() => go('gk', { open: 'g1' })} className="card" style={{ width: '100%', padding: 14, display: 'flex', gap: 12, textAlign: 'left', alignItems: 'center' }}>
        <div style={{ width: 46, textAlign: 'center', flex: 'none' }}><div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>27</div><div className="xs mut" style={{ fontWeight: 700 }}>NOV</div></div>
        <div style={{ flex: 1 }}><span className="chip blue" style={{ height: 20, fontSize: 10.5 }}>{t.newCh}</span><div style={{ fontWeight: 700, fontSize: 14, marginTop: 5 }}>{st.gk[0].title}</div><div className="xs mut">{st.gk[0].pages} {t.pages}</div></div>
      </button>
    </div>
  );

  const demoSheet = demo ? <DemoSheet promo={demo} onClose={() => onOpenDemo(null)} /> : null;
  if (web) return <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 18 }}>{heroBlock}{body}{demoSheet}</div>;
  return <div className="scroll" style={{ background: 'var(--grad)' }}><StatusBar />{heroBlock}{body}{demoSheet}</div>;
}

/* ---------- Batch timeline ---------- */
function StudentBatch({ go, lang, web }) {
  const t = STR[lang];
  const { st } = useStore();
  const [ci, setCi] = useState(0);
  const course = BATCH.courses[ci];
  const comp = SD.courseCompletion(course, st.progress);
  const myD = (vid) => st.doubts.filter((d) => d.student === 'S1' && d.video === vid);

  const items = [];
  course.videos.forEach((v, i) => {
    items.push({ type: 'video', v });
    if (v.pdf) items.push({ type: 'pdf', v });
    if (v.mock) items.push({ type: 'mock', v, m: SD.MOCKS.find((m) => m.id === v.mock) });
    if (v.session) items.push({ type: 'session', v });
  });

  return (
    <>
      {!web && <StatusBar />}
      <div className="hdr"><h2>{t.batches}</h2></div>
      <div style={{ padding: web ? '0 0 12px' : '0 16px 12px' }}>
        <div className="card" style={{ padding: 14, display: 'flex', gap: 14, alignItems: 'center' }}>
          <Ring v={comp} s={58} c={course.color} />
          <div style={{ flex: 1 }}>
            <div className="xs mut" style={{ fontWeight: 700 }}>{BATCH.name}</div>
            <div style={{ fontWeight: 800, fontSize: 17, margin: '2px 0' }}>{lang === 'as' ? course.nameAs : course.name}</div>
            <div className="xs mut">{SD.TEACHERS.find((x) => x.id === course.teacher).name} · {course.videos.length} videos</div>
          </div>
        </div>
      </div>
      <div className="pill-tabs" style={web ? { padding: '0 0 12px' } : null}>
        {BATCH.courses.map((c, i) => <button key={c.id} className={i === ci ? 'on' : ''} onClick={() => setCi(i)}>{lang === 'as' ? c.nameAs : c.name}</button>)}
      </div>
      <div className={web ? '' : 'scroll'} style={{ padding: web ? 0 : '4px 16px 24px' }}>
        <div style={{ position: 'relative', paddingLeft: 28 }}>
          <div style={{ position: 'absolute', left: 11, top: 10, bottom: 10, width: 2, background: 'var(--line)' }} />
          {items.map((it, i) => {
            const v = it.v, p = st.progress[v.id] || 0;
            if (it.type === 'video') {
              const done = p >= 0.9;
              return (
                <div key={i} style={{ position: 'relative', marginBottom: 10 }}>
                  <div style={{ position: 'absolute', left: -28, top: 16, width: 24, height: 24, borderRadius: 8, background: v.locked ? 'var(--line2)' : done ? 'var(--green)' : course.color, color: v.locked ? 'var(--mut2)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800 }}>{done ? <Icon n="check" s={13} w={3} /> : v.n}</div>
                  <button disabled={v.locked} onClick={() => go('player', { video: v.id })} className="card" style={{ width: '100%', padding: 14, textAlign: 'left', opacity: v.locked ? 0.6 : 1 }}>
                    <div className="row" style={{ justifyContent: 'space-between' }}>
                      <span className="xs mut" style={{ fontWeight: 700 }}>VIDEO {v.n} · {Math.round(v.dur / 60)} min · {v.chapters.length} chapters</span>
                      {v.locked ? <span className="chip"><Icon n="lock" s={11} />Unlocks 5 Dec</span> : myD(v.id).length > 0 && <span className="chip amber">{myD(v.id).length} doubts</span>}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, margin: '4px 0 10px' }}>{v.title}</div>
                    {!v.locked && <div className="row"><div style={{ flex: 1 }}><Bar v={p} c={done ? 'var(--green)' : course.color} /></div><span className="xs mut">{Math.round(p * 100)}%</span></div>}
                  </button>
                </div>
              );
            }
            const meta = {
              pdf: ['file', '#0E7490', t.notes, v.pdf, 'View'],
              mock: ['clip', '#7A4FD6', t.mockTest + ' · ' + (it.m?.name || ''), it.m ? `${it.m.q} Q · ${it.m.mins} min · opens ${SD.fmtDate(it.m.opens)}` : '', 'Open'],
              session: ['live', '#C2410C', t.session + ' · Video ' + v.n, v.session && SD.fmtDate(v.session.date, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + SD.fmtTime(v.session.date) + ' · YouTube Live', ''],
            }[it.type];
            const sd = myD(v.id);
            return (
              <div key={i} style={{ position: 'relative', marginBottom: 10 }}>
                <div style={{ position: 'absolute', left: -24, top: 12, width: 16, height: 16, transform: it.type === 'session' ? 'rotate(45deg)' : 'none', borderRadius: it.type === 'session' ? 3 : it.type === 'mock' ? 4 : 8, background: '#fff', border: '2.5px solid ' + meta[1] }} />
                <button onClick={() => it.type === 'mock' ? go('mocks') : it.type === 'pdf' ? go('player', { video: v.id, tab: 'pdf' }) : null}
                  style={{ width: '100%', textAlign: 'left', display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', borderRadius: 14, background: meta[1] + '0D', border: '1px dashed ' + meta[1] + '55', opacity: v.locked ? .55 : 1 }}>
                  <Icon n={meta[0]} s={17} c={meta[1]} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{meta[2]}</div>
                    <div className="xs mut">{meta[3]}</div>
                    {it.type === 'session' && sd.length > 0 && <div className="xs" style={{ marginTop: 4, color: meta[1], fontWeight: 600 }}>Your doubts: {sd.filter((d) => d.status === 'open').length} pending · {sd.filter((d) => d.status === 'answered').length} answered</div>}
                  </div>
                  {meta[4] && <Icon n="chevR" s={15} c="var(--mut2)" />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

/* ---------- GK & CA timeline book ---------- */
function StudentGK({ lang, web, params }) {
  const t = STR[lang];
  const { st, set } = useStore();
  const [q, setQ] = useState('');
  const [tag, setTag] = useState('All');
  const [open, setOpen] = useState(params?.open ? st.gk.find((g) => g.id === params.open) : null);
  const [page, setPage] = useState(1);
  const tags = ['All', ...Array.from(new Set(st.gk.flatMap((g) => g.tags)))];
  const list = st.gk.filter((g) => (tag === 'All' || g.tags.includes(tag)) && g.title.toLowerCase().includes(q.toLowerCase()));
  const months = {};
  list.forEach((g) => { const k = new Date(g.date).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }); (months[k] = months[k] || []).push(g); });
  const openCh = (g) => { setOpen(g); setPage(1); set((s) => ({ ...s, gkRead: { ...s.gkRead, [g.id]: true } })); };
  const totalPages = st.gk.reduce((a, g) => a + g.pages, 0);

  return (
    <>
      {!web && <StatusBar />}
      <div className="hdr"><h2>{t.gk}</h2></div>
      <div style={{ padding: web ? '0 0 12px' : '0 16px 12px' }}>
        <div className="hero" style={{ borderRadius: 18, padding: 16 }}>
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 54, height: 68, borderRadius: '4px 10px 10px 4px', background: 'linear-gradient(90deg,#1466B8 0 8px,#3C9EF3 8px)', boxShadow: '4px 4px 0 rgba(255,255,255,.08)', flex: 'none' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>The Scordemy CA Book · 2026</div>
              <div className="mut xs" style={{ marginTop: 3 }}>{st.gk.length} chapters · {totalPages} pages · a new chapter every morning</div>
              <div style={{ marginTop: 8 }}><Bar v={Object.keys(st.gkRead).length / st.gk.length} c="var(--amber)" h={4} /></div>
            </div>
          </div>
        </div>
        <div className="search" style={{ marginTop: 12, minWidth: 0 }}><Icon n="search" s={16} c="var(--mut2)" /><input placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      <div className="pill-tabs" style={web ? { padding: '0 0 12px' } : null}>{tags.map((x) => <button key={x} className={x === tag ? 'on' : ''} onClick={() => setTag(x)}>{x}</button>)}</div>
      <div className={web ? '' : 'scroll'} style={{ padding: web ? 0 : '0 16px 24px' }}>
        {Object.entries(months).map(([m, gs]) => (
          <div key={m} style={{ marginBottom: 18 }}>
            <div className="row" style={{ justifyContent: 'space-between', position: 'sticky', top: 0, background: 'var(--bg)', padding: '6px 0 8px', zIndex: 1 }}>
              <b style={{ fontSize: 14 }}>{m}</b><span className="xs mut">{gs.length} chapters · {gs.reduce((a, g) => a + g.pages, 0)} pages</span>
            </div>
            <div className="card" style={{ overflow: 'hidden' }}>
              {gs.map((g, i) => {
                const d = new Date(g.date), read = st.gkRead[g.id];
                return (
                  <button key={g.id} onClick={() => openCh(g)} style={{ display: 'flex', width: '100%', textAlign: 'left', gap: 12, padding: '12px 14px', borderTop: i ? '1px solid var(--line2)' : 0, alignItems: 'center' }}>
                    <div style={{ width: 44, flex: 'none', textAlign: 'center', borderRight: '1px solid var(--line)', paddingRight: 10 }}>
                      <div style={{ fontSize: 19, fontWeight: 800, lineHeight: 1 }}>{d.getDate()}</div>
                      <div className="xs mut" style={{ fontWeight: 700, fontSize: 10 }}>{d.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase()}</div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: read ? 500 : 700, fontSize: 13.5, lineHeight: 1.3 }}>{g.title}</div>
                      <div className="row" style={{ gap: 6, marginTop: 5 }}>{g.tags.map((x) => <span key={x} className="chip outline" style={{ height: 19, fontSize: 10 }}>{x}</span>)}<span className="xs mut">{g.pages} {t.pages}</span></div>
                    </div>
                    {read ? <Icon n="check" s={16} c="var(--green)" /> : <span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--blue)' }} />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {open && (
        <div className="sheet-bg" style={{ alignItems: 'stretch' }}>
          <div style={{ background: '#2B313B', flex: 1, display: 'flex', flexDirection: 'column', animation: 'up .25s' }}>
            <div className="row" style={{ padding: web ? '14px 18px' : '54px 14px 12px', color: '#fff', background: 'var(--navy)' }}>
              <button className="ibtn dark" onClick={() => setOpen(null)}><Icon n="x" s={18} /></button>
              <div style={{ flex: 1, minWidth: 0 }}><div className="xs" style={{ color: 'var(--onblue)' }}>{SD.fmtDate(open.date, { day: 'numeric', month: 'long', year: 'numeric' })}</div><div style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{open.title}</div></div>
              <button className="ibtn dark"><Icon n="down" s={17} /></button>
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: 18, display: 'flex', justifyContent: 'center' }}>
              <div style={{ background: '#fff', width: '100%', maxWidth: 520, aspectRatio: '1/1.414', borderRadius: 4, padding: '8%', boxShadow: '0 10px 30px rgba(0,0,0,.3)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}><Logo h={18} /><span className="mono xs mut">{SD.fmtDate(open.date)} · p.{page}</span></div>
                <div style={{ height: 2, background: 'var(--navy)', margin: '4px 0 10px' }} />
                {page === 1 && <div style={{ fontWeight: 800, fontSize: 18, lineHeight: 1.2 }}>{open.title}</div>}
                <div style={{ flex: 1, borderRadius: 6, background: 'repeating-linear-gradient(135deg,#F3F5F9 0 10px,#EBEEF3 10px 20px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span className="mono xs mut">admin-uploaded PDF · page {page}</span>
                </div>
              </div>
            </div>
            <div className="row" style={{ padding: '12px 16px 28px', background: 'var(--navy)', color: '#fff', justifyContent: 'space-between' }}>
              <button className="ibtn dark" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}><Icon n="chevL" s={18} /></button>
              <div style={{ flex: 1, margin: '0 14px' }}><Bar v={page / open.pages} c="var(--amber)" h={4} /><div className="xs" style={{ textAlign: 'center', marginTop: 6, color: 'var(--onblue)' }}>Page {page} of {open.pages}</div></div>
              <button className="ibtn dark" onClick={() => setPage((p) => Math.min(open.pages, p + 1))}><Icon n="chevR" s={18} /></button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- Notifications ---------- */
function StudentNotifs({ go, lang, web, who = 'S1' }) {
  const { st, set } = useStore();
  const list = st.notifs.filter((n) => n.to === who).sort((a, b) => new Date(b.at) - new Date(a.at));
  const icon = { mock: ['clip', '#7A4FD6'], gk: ['book', '#1A75BC'], pay: ['money', '#A06200'], session: ['live', '#C2410C'], answer: ['check', '#15924A'], journey: ['route', '#1C88EA'], schedule: ['cal', '#1A75BC'], lead: ['users', '#E3561B'] };
  const open = (n) => {
    set((s) => ({ ...s, notifs: s.notifs.map((x) => (x.id === n.id ? { ...x, read: true } : x)) }));
    if (n.link === 'answer') go('player', { video: n.video, tab: 'doubts' });
    else if (n.link) go(n.link);
  };
  return (
    <>
      {!web && <StatusBar />}
      <div className="hdr"><h2>{STR[lang].alerts}</h2><button className="small" style={{ color: 'var(--blue)', fontWeight: 600 }} onClick={() => set((s) => ({ ...s, notifs: s.notifs.map((x) => (x.to === who ? { ...x, read: true } : x)) }))}>Mark all read</button></div>
      <div className={web ? '' : 'scroll'} style={{ padding: web ? 0 : '0 16px 24px' }}>
        <div className="card" style={{ overflow: 'hidden' }}>
          {list.length === 0 && <Empty icon="bell" title="All caught up" />}
          {list.map((n, i) => {
            const [ic, c] = icon[n.kind] || ['bell', '#1A75BC'];
            return (
              <button key={n.id} onClick={() => open(n)} className={n.fresh ? 'hl' : ''} style={{ display: 'flex', gap: 12, width: '100%', textAlign: 'left', padding: '13px 14px', borderTop: i ? '1px solid var(--line2)' : 0, background: n.read ? '#fff' : 'var(--blueXL)' }}>
                <div style={{ width: 36, height: 36, borderRadius: 11, background: c + '18', color: c, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n={ic} s={17} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: n.read ? 500 : 700, fontSize: 13.5, lineHeight: 1.35 }}>{n.title}</div>
                  <div className="xs mut" style={{ marginTop: 2 }}>{n.body}</div>
                  <div className="xs mut2" style={{ marginTop: 4, color: 'var(--mut2)' }}>{n.fresh ? 'just now' : SD.ago(n.at)}</div>
                </div>
                {!n.read && <span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--blue)', marginTop: 6 }} />}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

/* ---------- Profile ---------- */
function StudentProfile({ lang, web, onLogout }) {
  const { st } = useStore();
  const acc = st.access.S1[0];
  const daysLeft = Math.round((new Date(acc.until) - SD.TODAY) / 864e5);
  const mocks = [...ME.mocks, ...(st.mockDone.M1 ? [] : [])];
  return (
    <>
      {!web && <StatusBar />}
      <div className="hdr"><h2>{STR[lang].me}</h2>{onLogout && <button className="ibtn" onClick={onLogout}><Icon n="logout" s={17} /></button>}</div>
      <div className={web ? '' : 'scroll'} style={{ padding: web ? 0 : '0 16px 24px' }}>
        <div className="card row" style={{ padding: 14, gap: 12 }}>
          <Avatar name={ME.name} s={52} />
          <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 17 }}>{ME.name}</div><div className="xs mut">+91 {ME.phone} · {ME.loc}</div></div>
          <span className="chip green">Paid</span>
        </div>
        <div className="sec-t"><h3>Mock results</h3></div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, height: 120 }}>
            {[...mocks, ...(st.mockDone.G7 ? [{ name: 'Weekly #7', score: st.mockDone.G7.pct, rank: st.mockDone.G7.rank }] : [])].map((m, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                <b style={{ fontSize: 13 }}>{m.score}%</b>
                <div style={{ width: '100%', maxWidth: 46, height: m.score + '%', background: i === mocks.length - 1 ? 'var(--blue)' : 'var(--blueL)', borderRadius: '8px 8px 3px 3px' }} />
                <span className="xs mut" style={{ textAlign: 'center', lineHeight: 1.2 }}>{m.name}</span>
              </div>
            ))}
          </div>
          <div className="divider" style={{ margin: '14px 0 10px' }} />
          <div className="row small" style={{ justifyContent: 'space-between' }}><span className="mut">Latest All-Assam rank</span><b>#{mocks[mocks.length - 1].rank}</b></div>
        </div>
        <div className="sec-t"><h3>Access</h3></div>
        <div className="card" style={{ padding: 14 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontSize: 14 }}>{BATCH.name}</b><span className={'chip ' + (daysLeft < 8 ? 'red' : 'green')}>{daysLeft} days left</span></div>
          <div className="xs mut" style={{ marginTop: 4 }}>Valid till {SD.fmtDate(acc.until, { day: 'numeric', month: 'short', year: 'numeric' })}, {SD.fmtTime(acc.until)} · + 5 free courses</div>
        </div>
        <div className="sec-t"><h3>Payments</h3><span className="small mut">{SD.fmtINR(ME.paid)} of {SD.fmtINR(ME.total)}</span></div>
        <div className="card" style={{ overflow: 'hidden' }}>
          {ME.instalments.map((ins, i) => (
            <div key={i} className="row" style={{ padding: '12px 14px', borderTop: i ? '1px solid var(--line2)' : 0 }}>
              <div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{SD.fmtINR(ins.amt)}</b><div className="xs mut">Instalment {i + 1} · {SD.fmtDate(ins.date, { day: 'numeric', month: 'short', year: 'numeric' })}</div></div>
              {ins.status === 'paid' ? <span className="chip green">Paid</span> : <button className="btn sm amber">Pay now</button>}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

Object.assign(window, { StudentHome, StudentBatch, StudentGK, StudentNotifs, StudentProfile, ME, BATCH, vById });


/* ===== student2.jsx ===== */
/* Student — Video player with timestamped doubts + Mock tests */

function VideoPlayer({ go, lang, web, params }) {
  const t = STR[lang];
  const { st, set } = useStore();
  const vid = params?.video || 'V1';
  const { v, c } = vById(vid);
  const startT = vid === 'V2' ? Math.round((st.progress.V2 || 0) * v.dur) : 455;
  const [time, setTime] = useState(startT);
  const [playing, setPlaying] = useState(false);
  const [tab, setTab] = useState(params?.tab || 'chapters');
  const [ask, setAsk] = useState(false);
  const [text, setText] = useState('');
  const [toast, showToast] = useToast();
  const [voted, setVoted] = useState({});

  useEffect(() => { if (!playing) return; const i = setInterval(() => setTime((x) => Math.min(v.dur, x + 4)), 1000); return () => clearInterval(i); }, [playing, v.dur]);
  useEffect(() => { // persist progress
    const frac = time / v.dur;
    if (frac > (st.progress[vid] || 0)) set((s) => ({ ...s, progress: { ...s.progress, [vid]: Math.min(1, frac) } }));
  }, [Math.floor(time / 30)]);

  const chap = SD.chapterAt(v, time);
  const all = st.doubts.filter((d) => d.video === vid);
  const mine = all.filter((d) => d.student === 'S1');
  const nearby = all.filter((d) => Math.abs(d.t - time) <= 60 && d.student !== 'S1').sort((a, b) => b.votes - a.votes).slice(0, 3);
  const pct = time / v.dur;

  const openAsk = () => { setPlaying(false); setAsk(true); setText(''); };
  const post = () => {
    const d = { id: 'D' + Date.now(), student: 'S1', video: vid, t: Math.round(time), text, votes: 0, status: 'open', at: SD.TODAY.toISOString(), cluster: null, fresh: true };
    set((s) => ({ ...s, doubts: [...s.doubts, d] }));
    setAsk(false); setTab('doubts');
    showToast('Doubt sent to ' + SD.TEACHERS.find((x) => x.id === c.teacher).name + ' · answered in the next session');
  };
  const meToo = (d) => {
    if (voted[d.id]) return;
    setVoted({ ...voted, [d.id]: true });
    set((s) => ({ ...s, doubts: s.doubts.map((x) => (x.id === d.id ? { ...x, votes: x.votes + 1, voters: [...(x.voters || []), 'S1'] } : x)) }));
    setAsk(false);
    showToast('Added your vote. You\'ll be notified when it\'s answered.');
  };
  const seek = (s) => setTime(s);

  const player = (
    <div style={{ background: '#000', position: 'relative', flex: 'none' }}>
      <div style={{ aspectRatio: '16/9', position: 'relative', background: `radial-gradient(120% 90% at 30% 20%, ${c.color}55, #050b17 70%)`, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 8%', color: '#fff' }}>
          <div className="mono xs" style={{ color: 'var(--onblue)', marginBottom: 6 }}>YOUTUBE · UNLISTED · {v.yt || 'videoId'}</div>
          <div style={{ fontSize: web ? 30 : 19, fontWeight: 800, lineHeight: 1.15 }}>{chap.title}</div>
          <div className="small" style={{ color: 'var(--onblue)', marginTop: 4 }}>{c.name} · Video {v.n} · {SD.TEACHERS.find((x) => x.id === c.teacher).name}</div>
        </div>
        <button onClick={() => setPlaying(!playing)} style={{ position: 'absolute', inset: 0 }} aria-label="play/pause" />
        {!playing && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(5,11,23,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, pointerEvents: 'none' }}>
            <button onClick={() => setPlaying(true)} style={{ pointerEvents: 'auto', width: 54, height: 54, borderRadius: 27, background: 'rgba(255,255,255,.18)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n="play" s={22} c="#fff" fill="#fff" /></button>
            <button onClick={openAsk} className="btn amber" style={{ pointerEvents: 'auto', height: 42, fontSize: 13.5, boxShadow: '0 6px 20px rgba(245,165,36,.4)' }}><Icon n="help" s={17} w={2.4} />{t.askAt} {SD.fmtT(time)}</button>
          </div>
        )}
      </div>
      {/* custom scrubber w/ chapter ticks + doubt markers */}
      <div style={{ padding: '10px 14px 12px', background: '#050b17' }}>
        <div style={{ position: 'relative', height: 18, cursor: 'pointer' }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(Math.round(((e.clientX - r.left) / r.width) * v.dur)); }}>
          <div style={{ position: 'absolute', top: 7, left: 0, right: 0, height: 4, borderRadius: 2, background: 'rgba(255,255,255,.18)' }} />
          <div style={{ position: 'absolute', top: 7, left: 0, width: pct * 100 + '%', height: 4, borderRadius: 2, background: 'var(--red)' }} />
          {v.chapters.map((x) => <div key={x.id} style={{ position: 'absolute', top: 5, left: (x.t / v.dur) * 100 + '%', width: 2, height: 8, background: '#050b17' }} />)}
          {mine.map((d) => <div key={d.id} title={d.text} style={{ position: 'absolute', top: -2, left: `calc(${(d.t / v.dur) * 100}% - 4px)`, width: 8, height: 8, borderRadius: 4, background: d.status === 'answered' ? 'var(--green)' : 'var(--amber)', border: '1.5px solid #050b17' }} />)}
          <div style={{ position: 'absolute', top: 3, left: `calc(${pct * 100}% - 6px)`, width: 12, height: 12, borderRadius: 6, background: '#fff' }} />
        </div>
        <div className="row xs" style={{ justifyContent: 'space-between', color: 'var(--onblue)', marginTop: 4 }}>
          <span className="mono">{SD.fmtT(time)} / {SD.fmtT(v.dur)}</span>
          <span>Ch {chap.n} · {chap.title}</span>
          <span className="row" style={{ gap: 10 }}><span className="row" style={{ gap: 4 }}><i style={{ width: 7, height: 7, borderRadius: 4, background: 'var(--amber)' }} />pending</span><span className="row" style={{ gap: 4 }}><i style={{ width: 7, height: 7, borderRadius: 4, background: 'var(--green)' }} />answered</span></span>
        </div>
      </div>
    </div>
  );

  const tabs = (
    <>
      <div className="row" style={{ padding: '12px 16px 8px', gap: 6 }}>
        {[['chapters', t.chapters], ['doubts', t.mydoubts + ' · ' + mine.length], ['pdf', t.notes]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ flex: 1, height: 36, borderRadius: 10, fontSize: 12.5, fontWeight: 700, background: tab === k ? 'var(--navy)' : '#fff', color: tab === k ? '#fff' : 'var(--ink2)', border: '1px solid ' + (tab === k ? 'var(--navy)' : 'var(--line)') }}>{l}</button>
        ))}
      </div>
      <div className="scroll" style={{ padding: '4px 16px 24px' }}>
        {tab === 'chapters' && (
          <div className="card" style={{ overflow: 'hidden' }}>
            {v.chapters.map((x, i) => {
              const on = x.id === chap.id;
              const cnt = all.filter((d) => SD.chapterAt(v, d.t).id === x.id).length;
              return (
                <button key={x.id} onClick={() => seek(x.t)} className="row" style={{ width: '100%', padding: '11px 14px', borderTop: i ? '1px solid var(--line2)' : 0, textAlign: 'left', background: on ? 'var(--blueXL)' : '#fff' }}>
                  <span className="mono xs" style={{ width: 42, color: on ? 'var(--blue)' : 'var(--mut)', fontWeight: 600 }}>{SD.fmtT(x.t)}</span>
                  <span style={{ flex: 1, fontSize: 13.5, fontWeight: on ? 700 : 500 }}>{x.n}. {x.title}</span>
                  {cnt > 0 && <span className="chip" style={{ height: 20, fontSize: 10.5 }}><Icon n="help" s={11} />{cnt}</span>}
                </button>
              );
            })}
          </div>
        )}
        {tab === 'doubts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {mine.length === 0 && <Empty icon="help" title="No doubts yet" sub="Pause the video and tap 'Ask a doubt'." />}
            {mine.sort((a, b) => a.t - b.t).map((d) => (
              <div key={d.id} className={'card' + (d.fresh ? ' hl' : '')} style={{ padding: 14 }}>
                <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                  <button onClick={() => seek(d.t)} className="chip blue mono"><Icon n="play" s={10} fill="currentColor" />{SD.fmtT(d.t)} · Ch {SD.chapterAt(v, d.t).n}</button>
                  <span className={'chip ' + (d.status === 'answered' ? 'green' : 'amber')}>{d.status === 'answered' ? t.answered : t.pending}</span>
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>{d.text}</div>
                <div className="row xs mut" style={{ marginTop: 8, justifyContent: 'space-between' }}>
                  <span className="row" style={{ gap: 4 }}><Icon n="thumb" s={12} />{d.votes} others have the same doubt</span>
                  {d.status === 'answered'
                    ? <button className="btn sm green" style={{ height: 30 }}><Icon n="play" s={12} fill="#fff" />{t.watchAns} · {SD.fmtT(d.answer.t)}</button>
                    : <span>Session: {v.session ? SD.fmtDate(v.session.date, { weekday: 'short', day: 'numeric', month: 'short' }) : 'next general'}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
        {tab === 'pdf' && (
          v.pdf ? (
            <div className="card" style={{ padding: 14 }}>
              <div className="row">
                <div style={{ width: 44, height: 54, borderRadius: 6, background: 'var(--redL)', color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 11 }}>PDF</div>
                <div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{v.pdf.replace(/_/g, ' ')}</b><div className="xs mut">Uploaded by admin · 18 pages · 2.4 MB</div></div>
              </div>
              <div className="row" style={{ marginTop: 12, gap: 8 }}>
                <button className="btn sm ghost" style={{ flex: 1 }}><Icon n="book" s={15} />Read in app</button>
                <button className="btn sm" style={{ flex: 1 }} onClick={() => showToast('Downloaded · watermarked with your number')}><Icon n="down" s={15} />Download</button>
              </div>
              <div className="xs mut" style={{ marginTop: 10, display: 'flex', gap: 6 }}><Icon n="info" s={13} />Downloads are watermarked with your phone number.</div>
            </div>
          ) : <Empty icon="file" title="No notes for this video yet" />
        )}
        {v.mock && (
          <button onClick={() => go('mocks')} className="card" style={{ marginTop: 12, width: '100%', padding: 14, display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', borderColor: '#D9CFF7', background: '#F6F3FE' }}>
            <Icon n="clip" c="#7A4FD6" />
            <div style={{ flex: 1 }}><b style={{ fontSize: 13.5 }}>End-of-video mock test</b><div className="xs mut">Unlocks at 90% watched · {Math.round(pct * 100)}% now</div></div>
            <Icon n="chevR" s={16} c="var(--mut2)" />
          </button>
        )}
      </div>
    </>
  );

  const askSheet = ask && (
    <Sheet onClose={() => setAsk(false)}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0, fontSize: 18 }}>{t.ask}</h3>
        <button className="ibtn" onClick={() => setAsk(false)}><Icon n="x" s={16} /></button>
      </div>
      <div className="row" style={{ gap: 6, margin: '10px 0 14px', flexWrap: 'wrap' }}>
        <span className="chip navy mono"><Icon n="clock" s={12} />{SD.fmtT(time)}</span>
        <span className="chip blue">Ch {chap.n} · {chap.title}</span>
        <span className="chip">Video {v.n}</span>
      </div>
      {nearby.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div className="lbl" style={{ marginBottom: 8 }}>{t.similar}</div>
          {nearby.map((d) => (
            <div key={d.id} className="row" style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 12, marginBottom: 6, alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}><div style={{ fontSize: 13, lineHeight: 1.4 }}>{d.text}</div><div className="xs mut mono" style={{ marginTop: 3 }}>{SD.fmtT(d.t)} · {d.votes} votes</div></div>
              <button onClick={() => meToo(d)} className="btn sm ghost" style={{ height: 30 }}><Icon n="thumb" s={13} />{t.metoo}</button>
            </div>
          ))}
        </div>
      )}
      <textarea className="inp" rows={4} style={{ width: '100%' }} placeholder="Type your doubt… e.g. Why does the ball stop if no force acts?" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
      <div className="row xs mut" style={{ justifyContent: 'space-between', margin: '6px 0 14px' }}><span>Goes to {SD.TEACHERS.find((x) => x.id === c.teacher).name} for the Video {v.n} doubt session</span><span>{text.length}/500</span></div>
      <button className="btn block" disabled={text.trim().length < 8} onClick={post}><Icon n="send" s={16} />{t.post}</button>
    </Sheet>
  );

  if (web) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 18, height: '100%', minHeight: 0, position: 'relative' }}>
        <div><div style={{ borderRadius: 16, overflow: 'hidden' }}>{player}</div>
          <div style={{ marginTop: 14 }}><div className="xs mut" style={{ fontWeight: 700 }}>{BATCH.name} · {c.name}</div><h2 style={{ margin: '4px 0', fontSize: 22 }}>Video {v.n} · {v.title}</h2></div>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', minHeight: 0, background: 'var(--bg)' }}>{tabs}</div>
        {askSheet && <div style={{ position: 'absolute', inset: 0 }}>{askSheet}</div>}
        <Toast msg={toast} />
      </div>
    );
  }
  return (
    <>
      <div style={{ background: '#000' }}><StatusBar dark /></div>
      <div className="row" style={{ background: '#050b17', color: '#fff', padding: '0 12px 10px' }}>
        <button className="ibtn dark" onClick={() => go('batch')}><Icon n="chevL" s={18} /></button>
        <div style={{ flex: 1, minWidth: 0 }}><div className="xs" style={{ color: 'var(--onblue)' }}>{c.name} · Video {v.n}</div><div style={{ fontWeight: 700, fontSize: 14 }}>{v.title}</div></div>
      </div>
      {player}
      {tabs}
      {askSheet}
      <Toast msg={toast} />
    </>
  );
}

/* ---------- Mock tests ---------- */
function StudentMocks({ go, lang, web }) {
  const t = STR[lang];
  const { st, set } = useStore();
  const [mode, setMode] = useState('list'); // list | intro | test | result
  const [cur, setCur] = useState(null);
  const [ans, setAns] = useState({});
  const [mark, setMark] = useState({});
  const [qi, setQi] = useState(0);
  const [left, setLeft] = useState(0);
  const Q = SD.MOCK_QUESTIONS;

  useEffect(() => { if (mode !== 'test') return; const i = setInterval(() => setLeft((x) => (x <= 1 ? (finish(), 0) : x - 1)), 1000); return () => clearInterval(i); }, [mode]);
  const begin = () => { setAns({}); setMark({}); setQi(0); setLeft(cur.mins * 60); setMode('test'); };
  const finish = () => setMode('result');
  const correct = Object.entries(ans).filter(([i, a]) => Q[i].a === a).length;
  const wrong = Object.keys(ans).length - correct;
  const score = SD.mockScore(correct, wrong, cur?.neg || 0.25);
  useEffect(() => { if (mode === 'result' && cur) { const pct = Math.round((score / Q.length) * 100); set((s) => SD.J.onMock({ ...s, mockDone: { ...s.mockDone, [cur.id]: { score, pct, rank: 640 } } }, 'S1', cur, pct)); } }, [mode]);

  const pad = web ? 0 : '0 16px 24px';

  if (mode === 'list') {
    const up = SD.MOCKS.filter((m) => m.status === 'upcoming');
    const done = SD.MOCKS.filter((m) => m.status === 'done');
    return (
      <>
        {!web && <StatusBar />}
        <div className="hdr"><h2>{t.mocks}</h2></div>
        <div className={web ? '' : 'scroll'} style={{ padding: pad }}>
          <div className="hero" style={{ borderRadius: 18, padding: 18, marginBottom: 14 }}>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <span className="chip amber">Weekly General Test · every Sunday</span>
              <div style={{ fontWeight: 800, fontSize: 19, margin: '10px 0 4px' }}>Weekly General Test #7</div>
              <div className="mut small">50 questions · 45 min · −0.25 negative · All-Assam rank</div>
              <div className="row" style={{ gap: 8, marginTop: 14 }}>
                {[['01', 'day'], ['23', 'hrs'], ['00', 'min']].map(([a, b]) => <div key={b} style={{ background: 'rgba(255,255,255,.08)', borderRadius: 10, padding: '6px 10px', textAlign: 'center', minWidth: 52 }}><div style={{ fontWeight: 800, fontSize: 18 }}>{a}</div><div className="xs mut">{b}</div></div>)}
                <div style={{ flex: 1 }} />
                <button className="btn sm ghost" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', border: 0 }}><Icon n="bell" s={14} />Reminder on</button>
              </div>
            </div>
          </div>
          <div className="lbl" style={{ margin: '6px 0 8px' }}>Available now · practice</div>
          {up.map((m) => (
            <button key={m.id} onClick={() => { setCur(m); setMode('intro'); }} className="card" style={{ width: '100%', padding: 14, display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', marginBottom: 10 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: m.general ? 'var(--blueL)' : '#F1ECFD', color: m.general ? 'var(--blue)' : '#7A4FD6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n="clip" s={19} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{m.name}</div>
                <div className="xs mut">{m.general ? 'General · all students' : 'General Science · after Video 2'} · {m.q} Q · {m.mins} min</div>
                {st.mockDone[m.id] && <div className="xs" style={{ color: 'var(--green)', fontWeight: 700, marginTop: 3 }}>Attempted · {st.mockDone[m.id].pct}%</div>}
              </div>
              <span className="chip blue">Demo</span>
            </button>
          ))}
          <div className="lbl" style={{ margin: '14px 0 8px' }}>Completed</div>
          {done.map((m) => (
            <div key={m.id} className="card row" style={{ padding: 14, gap: 12 }}>
              <Ring v={m.score / m.q} s={46} w={5} c="var(--green)" />
              <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{m.name}</div><div className="xs mut">Score {m.score}/{m.q} · Rank #{m.rank} of {m.of.toLocaleString('en-IN')}</div></div>
              <button className="btn sm ghost">Solutions</button>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (mode === 'intro') return (
    <>
      {!web && <StatusBar />}
      <div className="hdr"><button className="ibtn" onClick={() => setMode('list')}><Icon n="chevL" s={18} /></button><h2 style={{ fontSize: 17 }}>{cur.name}</h2></div>
      <div className={web ? '' : 'scroll'} style={{ padding: pad }}>
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, textAlign: 'center' }}>
            {[[Q.length + ' (demo)', 'Questions'], [cur.mins + ' min', 'Duration'], ['−' + cur.neg, 'Per wrong']].map(([a, b]) => <div key={b} style={{ background: 'var(--bg)', borderRadius: 12, padding: '12px 4px' }}><div style={{ fontWeight: 800, fontSize: 16 }}>{a}</div><div className="xs mut">{b}</div></div>)}
          </div>
          <div className="lbl" style={{ margin: '18px 0 8px' }}>Instructions</div>
          <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.7, color: 'var(--ink2)' }}>
            <li>The timer runs on the server. Leaving the app does not pause it.</li>
            <li>+1 for a correct answer, −{cur.neg} for a wrong one, 0 if you skip.</li>
            <li>Use "Mark for review" to come back to a question later.</li>
            <li>The test is submitted automatically when time runs out.</li>
          </ol>
        </div>
        <button className="btn block" style={{ marginTop: 16 }} onClick={begin}>{t.startTest}</button>
      </div>
    </>
  );

  if (mode === 'test') {
    const q = Q[qi];
    return (
      <>
        {!web && <div style={{ background: 'var(--navy)' }}><StatusBar dark /></div>}
        <div className="row" style={{ background: 'var(--navy)', color: '#fff', padding: '8px 16px 14px', borderRadius: web ? 14 : 0 }}>
          <div style={{ flex: 1 }}><div className="xs" style={{ color: 'var(--onblue)' }}>{cur.name}</div><b>Question {qi + 1} of {Q.length}</b></div>
          <div className="chip" style={{ background: left < 60 ? 'var(--red)' : 'rgba(255,255,255,.12)', color: '#fff', height: 30, fontSize: 13 }}><Icon n="clock" s={14} /><span className="mono">{SD.fmtT(left)}</span></div>
        </div>
        <div className={web ? '' : 'scroll'} style={{ padding: web ? '14px 0' : 16 }}>
          <div className="row" style={{ gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
            {Q.map((_, i) => <button key={i} onClick={() => setQi(i)} style={{ width: 34, height: 34, borderRadius: 10, fontWeight: 700, fontSize: 13, border: '1.5px solid ' + (i === qi ? 'var(--navy)' : 'var(--line)'), background: mark[i] ? '#F1ECFD' : ans[i] !== undefined ? 'var(--greenL)' : '#fff', color: mark[i] ? '#7A4FD6' : ans[i] !== undefined ? 'var(--green)' : 'var(--ink2)' }}>{i + 1}</button>)}
          </div>
          <div className="card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 15.5, lineHeight: 1.5 }}>{q.q}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
              {q.o.map((o, i) => (
                <button key={i} onClick={() => setAns({ ...ans, [qi]: i })} className="row" style={{ padding: '12px 14px', borderRadius: 12, border: '1.5px solid ' + (ans[qi] === i ? 'var(--blue)' : 'var(--line)'), background: ans[qi] === i ? 'var(--blueXL)' : '#fff', textAlign: 'left', fontSize: 14 }}>
                  <span style={{ width: 24, height: 24, borderRadius: 12, border: '1.5px solid ' + (ans[qi] === i ? 'var(--blue)' : 'var(--line)'), background: ans[qi] === i ? 'var(--blue)' : '#fff', color: ans[qi] === i ? '#fff' : 'var(--mut)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11.5, fontWeight: 700 }}>{'ABCD'[i]}</span>{o}
                </button>
              ))}
            </div>
          </div>
          <div className="row" style={{ marginTop: 14, gap: 8 }}>
            <button className="btn sm ghost" onClick={() => setMark({ ...mark, [qi]: !mark[qi] })}>{mark[qi] ? 'Unmark' : 'Mark for review'}</button>
            <button className="btn sm ghost" onClick={() => { const a = { ...ans }; delete a[qi]; setAns(a); }}>Clear</button>
            <div style={{ flex: 1 }} />
            {qi < Q.length - 1 ? <button className="btn sm" onClick={() => setQi(qi + 1)}>Next<Icon n="chevR" s={15} /></button> : <button className="btn sm amber" onClick={finish}>{t.submit}</button>}
          </div>
        </div>
      </>
    );
  }

  // result
  const pctile = Math.round(SD.clamp(score / Q.length) * 92 + 4);
  return (
    <>
      {!web && <div style={{ background: 'var(--navy)' }}><StatusBar dark /></div>}
      <div className={web ? '' : 'scroll'}>
        <div className="hero" style={{ padding: '10px 18px 26px', textAlign: 'center', borderRadius: web ? 18 : 0 }}>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="lbl" style={{ color: 'var(--onblue)' }}>Your score</div>
            <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: '-.03em' }}>{score}<span style={{ fontSize: 20, color: 'var(--onblue)' }}>/{Q.length}</span></div>
            <div className="row" style={{ justifyContent: 'center', gap: 20, marginTop: 6, fontSize: 13 }}>
              <span><b>{correct}</b> <span className="mut">correct</span></span><span><b>{wrong}</b> <span className="mut">wrong</span></span><span><b>{Q.length - correct - wrong}</b> <span className="mut">skipped</span></span>
            </div>
          </div>
        </div>
        <div style={{ padding: web ? '14px 0' : 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="card" style={{ padding: 14 }}><div className="lbl">All-Assam rank</div><div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>#640</div><div className="xs mut">of 8,410 (live)</div></div>
            <div className="card" style={{ padding: 14 }}><div className="lbl">Percentile</div><div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{pctile}</div><div className="xs mut">better than {pctile}% of students</div></div>
          </div>
          <div className="card" style={{ padding: 14, marginTop: 10 }}>
            <div className="lbl" style={{ marginBottom: 8 }}>Revise these</div>
            {Q.map((q, i) => ans[i] !== q.a && (
              <button key={i} onClick={() => go('player', { video: 'V1' })} className="row" style={{ width: '100%', padding: '8px 0', borderTop: '1px solid var(--line2)', textAlign: 'left' }}>
                <Icon n="play" s={13} c="var(--blue)" fill="var(--blue)" /><span className="small" style={{ flex: 1 }}>Q{i + 1} → Laws of Motion, Ch {[2, 4, 3, 5, 2][i]}</span><Icon n="chevR" s={14} c="var(--mut2)" />
              </button>
            ))}
          </div>
          {SD.J.enabledFor(st.journey, 'S1') && <div className="card row" style={{ padding: '12px 14px', marginTop: 10, gap: 10, background: 'var(--amberL)', borderColor: '#F7D9A0' }}><span className="coin" /><div style={{ flex: 1 }}><b className="small">+{st.journey.earn.mock} coins for finishing</b><div className="xs mut">{Math.round((score / Q.length) * 100) < st.journey.threshold ? 'Tough one. Your counselor will check in to see what would help.' : 'Your next practice sets will adjust to this score.'}</div></div></div>}
          <div className="xs mut" style={{ display: 'flex', gap: 6, margin: '12px 2px' }}><Icon n="info" s={13} />Results are shared with the admin and your counselor.</div>
          <button className="btn block ghost" onClick={() => setMode('list')}>Back to tests</button>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { VideoPlayer, StudentMocks });


/* ===== teacher.jsx ===== */
/* Teacher app — Schedule, Doubt inbox + heatmap, AI brief, Live session */
const ME_T = SD.TEACHERS[0];
const T_COURSE = SD.BATCHES[0].courses[0];

function Heatmap({ video, doubts, h = 54, onPick }) {
  const B = Math.ceil(video.dur / 30);
  const heat = Array(B).fill(0);
  doubts.forEach((d) => { heat[Math.floor(d.t / 30)] += 1 + d.votes; });
  const max = Math.max(1, ...heat);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 1, height: h }}>
        {heat.map((x, i) => (
          <div key={i} onClick={() => x && onPick && onPick(i * 30)} title={SD.fmtT(i * 30) + ' · heat ' + x}
            style={{ flex: 1, height: Math.max(2, (x / max) * h), borderRadius: 2, background: x === 0 ? 'var(--line2)' : `color-mix(in oklch, var(--hot) ${30 + (x / max) * 70}%, var(--amber))`, cursor: x ? 'pointer' : 'default' }} />
        ))}
      </div>
      <div style={{ position: 'relative', height: 16, marginTop: 4 }}>
        {video.chapters.map((c) => <span key={c.id} className="mono" style={{ position: 'absolute', left: (c.t / video.dur) * 100 + '%', fontSize: 9.5, color: 'var(--mut)', borderLeft: '1px solid var(--line)', paddingLeft: 3 }}>Ch{c.n}</span>)}
      </div>
    </div>
  );
}

function clustersFor(doubts, video) {
  const g = {};
  doubts.filter((d) => d.video === video.id).forEach((d) => {
    const k = d.cluster || 'new-' + d.id;
    (g[k] = g[k] || []).push(d);
  });
  return Object.entries(g).map(([k, ds]) => {
    const meta = SD.CLUSTERS[k] || { title: 'New doubt (not clustered yet)', summary: 'The AI will add this to a cluster on the next refresh (nightly, and 2 h before the session).', explain: '', chapter: SD.chapterAt(video, ds[0].t).id };
    const impact = ds.reduce((a, d) => a + 1 + d.votes, 0);
    const ch = video.chapters.find((c) => c.id === meta.chapter) || SD.chapterAt(video, ds[0].t);
    return { k, ...meta, ds, impact, ch, open: ds.some((d) => d.status === 'open') };
  }).sort((a, b) => b.open - a.open || b.impact - a.impact);
}

function TeacherHome({ go, web }) {
  const { st } = useStore();
  const mine = st.schedule.filter((s) => s.teacher === 'T1').sort((a, b) => new Date(a.date) - new Date(b.date));
  const next = mine[0];
  const open = st.doubts.filter((d) => d.status === 'open').length;
  const newSched = st.notifs.filter((n) => n.to === 'T1' && !n.read).length;
  const mins = Math.round((new Date(next.date) - SD.TODAY) / 6e4);
  return (
    <div className={web ? '' : 'scroll'}>
      {!web && <div style={{ background: 'var(--navy)' }}><StatusBar dark /></div>}
      <div className="hero" style={{ padding: web ? 24 : '4px 18px 22px', borderRadius: web ? 18 : 0 }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 18 }}>
            <div className="row"><Avatar name={ME_T.name} img={ME_T.img} s={42} /><div><div className="mut xs">Teacher · {ME_T.subj}</div><div style={{ fontWeight: 700 }}>{ME_T.name}</div></div></div>
            <button className="ibtn dark" onClick={() => go('t_notifs')}><Icon n="bell" s={18} />{newSched > 0 && <span className="dot" />}</button>
          </div>
          <div className="lbl" style={{ color: 'var(--onblue)' }}>Next class · in {Math.floor(mins / 60)}h {mins % 60}m</div>
          <div style={{ fontSize: 20, fontWeight: 800, margin: '6px 0 4px', lineHeight: 1.25 }}>{next.title}</div>
          <div className="mut small">{SD.fmtDate(next.date, { weekday: 'long', day: 'numeric', month: 'short' })} · {SD.fmtTime(next.date)} · General Science</div>
          <div style={{ marginTop: 14, background: 'rgba(255,255,255,.06)', borderRadius: 14, padding: 12 }}>
            <div className="xs" style={{ color: 'var(--onblue)', fontWeight: 700, marginBottom: 6 }}>SYLLABUS TOPICS (set by admin)</div>
            {next.topics.map((x) => <div key={x} className="row small" style={{ gap: 8, padding: '3px 0' }}><Icon n="check" s={14} c="var(--amber)" />{x}</div>)}
          </div>
        </div>
      </div>
      <div style={{ padding: web ? '16px 0' : 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button onClick={() => go('t_doubts')} className="card" style={{ padding: 14, textAlign: 'left' }}><div className="lbl">Open doubts</div><div style={{ fontSize: 28, fontWeight: 800, color: 'var(--hot)' }}>{open}</div><div className="xs mut">across 2 videos</div></button>
          <button onClick={() => go('t_brief')} className="card" style={{ padding: 14, textAlign: 'left', background: 'var(--navy)', color: '#fff', borderColor: 'var(--navy)' }}><div className="lbl" style={{ color: 'var(--onblue)' }}>AI brief ready</div><div className="row" style={{ marginTop: 6, gap: 6 }}><Icon n="spark" c="var(--amber)" /><b style={{ fontSize: 15 }}>Video 1</b></div><div className="xs" style={{ color: 'var(--onblue)', marginTop: 4 }}>4 confusion clusters</div></button>
        </div>
        <div className="sec-t"><h3>This week</h3></div>
        <div className="card" style={{ overflow: 'hidden' }}>
          {mine.map((s, i) => (
            <button key={s.id} onClick={() => s.type === 'session' && go('t_session')} className="row" style={{ width: '100%', textAlign: 'left', padding: '12px 14px', borderTop: i ? '1px solid var(--line2)' : 0, gap: 12, background: s.fresh ? 'var(--amberL)' : '#fff' }}>
              <div style={{ width: 44, textAlign: 'center', flex: 'none' }}><div style={{ fontWeight: 800, fontSize: 17, lineHeight: 1 }}>{new Date(s.date).getDate()}</div><div className="xs mut" style={{ fontWeight: 700, fontSize: 10 }}>{SD.fmtDate(s.date, { weekday: 'short' }).toUpperCase()}</div></div>
              <div style={{ width: 3, alignSelf: 'stretch', borderRadius: 2, background: s.type === 'session' ? 'var(--hot)' : 'var(--blue)' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{s.title}</div>
                <div className="xs mut">{SD.fmtTime(s.date)} · {s.type === 'session' ? 'Doubt session · YouTube Live' : 'Class'}{s.fresh ? ' · NEW from admin' : ''}</div>
              </div>
              {s.type === 'session' && <Icon n="chevR" s={15} c="var(--mut2)" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function TeacherDoubts({ go, web }) {
  const { st } = useStore();
  const [vid, setVid] = useState('V1');
  const [status, setStatus] = useState('open');
  const [toT, setToT] = useState(null);
  const video = T_COURSE.videos.find((v) => v.id === vid);
  const all = st.doubts.filter((d) => d.video === vid);
  const list = all.filter((d) => status === 'all' || d.status === status);
  const byCh = {};
  list.sort((a, b) => a.t - b.t).forEach((d) => { const c = SD.chapterAt(video, d.t); (byCh[c.id] = byCh[c.id] || { c, ds: [] }).ds.push(d); });
  return (
    <>
      {!web && <StatusBar />}
      <div className="hdr"><h2>Doubt inbox</h2><button className="btn sm navy" onClick={() => go('t_brief')}><Icon n="spark" s={14} c="var(--amber)" />AI brief</button></div>
      <div className="pill-tabs" style={web ? { padding: '0 0 12px' } : null}>
        {T_COURSE.videos.slice(0, 2).map((v) => <button key={v.id} className={v.id === vid ? 'on' : ''} onClick={() => setVid(v.id)}>Video {v.n} · {v.title} ({st.doubts.filter((d) => d.video === v.id && d.status === 'open').length})</button>)}
      </div>
      <div className={web ? '' : 'scroll'} style={{ padding: web ? 0 : '0 16px 24px' }}>
        <div className="card" style={{ padding: 14 }}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}><b style={{ fontSize: 13.5 }}>Confusion heatmap</b><span className="xs mut">30 s buckets · height = askers + votes</span></div>
          <Heatmap video={video} doubts={all.filter((d) => d.status === 'open')} onPick={setToT} />
          {toT !== null && <div className="xs" style={{ marginTop: 6, color: 'var(--hot)', fontWeight: 600 }}>Spike at {SD.fmtT(toT)} · Ch {SD.chapterAt(video, toT).n} {SD.chapterAt(video, toT).title}</div>}
        </div>
        <div className="seg light" style={{ margin: '12px 0' }}>
          {[['open', 'Open'], ['answered', 'Answered'], ['all', 'All']].map(([k, l]) => <button key={k} className={status === k ? 'on' : ''} onClick={() => setStatus(k)} style={{ flex: 1 }}>{l}</button>)}
        </div>
        {Object.values(byCh).length === 0 && <Empty title="Inbox zero" sub="No doubts in this filter." />}
        {Object.values(byCh).map(({ c, ds }) => (
          <div key={c.id} style={{ marginBottom: 14 }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}><b style={{ fontSize: 13 }}>Ch {c.n} · {c.title}</b><span className="xs mut">{ds.length} doubts · {ds.reduce((a, d) => a + 1 + d.votes, 0)} students</span></div>
            <div className="card" style={{ overflow: 'hidden' }}>
              {ds.map((d, i) => {
                const s = SD.STUDENTS.find((x) => x.id === d.student);
                return (
                  <div key={d.id} className={d.fresh ? 'hl' : ''} style={{ padding: '11px 14px', borderTop: i ? '1px solid var(--line2)' : 0 }}>
                    <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                      <span className="chip blue mono" style={{ height: 21 }}>{SD.fmtT(d.t)}</span>
                      <span className="xs mut">{s.name} · {d.fresh ? 'just now' : SD.ago(d.at)}</span>
                    </div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>{d.text}</div>
                    <div className="row xs" style={{ marginTop: 6, gap: 10 }}>
                      <span className="row" style={{ gap: 4, color: 'var(--mut)' }}><Icon n="thumb" s={12} />+{d.votes} same doubt</span>
                      {d.status === 'answered' && <span className="chip green" style={{ height: 20 }}>Answered · {SD.fmtT(d.answer.t)}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function TeacherBrief({ go, web }) {
  const { st } = useStore();
  const video = T_COURSE.videos[0];
  const cl = clustersFor(st.doubts, video).filter((c) => c.open);
  const [exp, setExp] = useState(cl[0]?.k);
  const [loading, setLoading] = useState(false);
  const refresh = () => { setLoading(true); setTimeout(() => setLoading(false), 1200); };
  return (
    <>
      {!web && <StatusBar />}
      <div className="hdr">{!web && <button className="ibtn" onClick={() => go('t_doubts')}><Icon n="chevL" s={18} /></button>}<h2 style={{ fontSize: 18 }}>AI doubt brief</h2><button className="ibtn" onClick={refresh}><Icon n="undo" s={16} /></button></div>
      <div className={web ? '' : 'scroll'} style={{ padding: web ? 0 : '0 16px 24px' }}>
        <div className="hero" style={{ borderRadius: 18, padding: 16, marginBottom: 12 }}>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="row" style={{ gap: 8 }}><Icon n="spark" c="var(--amber)" /><b>Video 1 · Laws of Motion</b></div>
            <div className="mut small" style={{ marginTop: 6, lineHeight: 1.5 }}>{st.doubts.filter((d) => d.video === 'V1' && d.status === 'open').length} doubts from {new Set(st.doubts.filter((d) => d.video === 'V1').map((d) => d.student)).size} students, grouped into <b style={{ color: '#fff' }}>{cl.length} topics</b>. Start with the top one: it affects the most students.</div>
            <div className="xs" style={{ color: 'var(--onblue)', marginTop: 8 }}>{loading ? 'Re-clustering…' : 'Updated 2 h before session · Sat 29 Nov, 6 PM'}</div>
          </div>
        </div>
        {cl.map((c, i) => (
          <div key={c.k} className="card" style={{ marginBottom: 10, overflow: 'hidden', opacity: loading ? .5 : 1 }}>
            <button onClick={() => setExp(exp === c.k ? null : c.k)} style={{ width: '100%', textAlign: 'left', padding: 14 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="chip">{'#' + (i + 1)} · Ch {c.ch.n}</span>
                <span className="chip hot"><Icon n="users" s={11} />{c.impact} students</span>
              </div>
              <div style={{ fontWeight: 800, fontSize: 15.5, margin: '8px 0 4px' }}>{c.title}</div>
              <div className="small mut" style={{ lineHeight: 1.5 }}>{c.summary}</div>
            </button>
            {exp === c.k && (
              <div style={{ padding: '0 14px 14px' }}>
                {c.explain && <div style={{ background: 'var(--amberL)', borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 1.5 }}><div className="lbl" style={{ color: '#A06200', marginBottom: 4 }}>Suggested explanation</div>{c.explain}</div>}
                <div className="lbl" style={{ margin: '12px 0 6px' }}>Original doubts ({c.ds.length})</div>
                {c.ds.map((d) => <div key={d.id} className="small" style={{ padding: '7px 0', borderTop: '1px solid var(--line2)', display: 'flex', gap: 8 }}><span className="mono xs" style={{ color: 'var(--blue)', paddingTop: 2 }}>{SD.fmtT(d.t)}</span><span style={{ flex: 1 }}>{d.text}</span></div>)}
              </div>
            )}
          </div>
        ))}
        <button className="btn block" style={{ marginTop: 6 }} onClick={() => go('t_session')}><Icon n="live" s={17} />Start doubt session</button>
      </div>
    </>
  );
}

function TeacherSession({ go, web }) {
  const { st, set } = useStore();
  const video = T_COURSE.videos[0];
  const [live, setLive] = useState(false);
  const [clock, setClock] = useState(0);
  const [exp, setExp] = useState(null);
  const [toast, showToast] = useToast();
  const [log, setLog] = useState([]);
  useEffect(() => { if (!live) return; const i = setInterval(() => setClock((x) => x + 7), 1000); return () => clearInterval(i); }, [live]);
  const cl = clustersFor(st.doubts, video);

  const answer = (c) => {
    const t = Math.max(clock, 60);
    const ids = c.ds.filter((d) => d.status === 'open').map((d) => d.id);
    const users = new Set(); c.ds.forEach((d) => { users.add(d.student); (d.voters || []).forEach((u) => users.add(u)); });
    set((s) => ({
      ...s,
      doubts: s.doubts.map((d) => (ids.includes(d.id) ? { ...d, status: 'answered', answer: { session: 'Live session · 29 Nov', t } } : d)),
      notifs: [
        ...[...users].map((u, k) => ({ id: 'na' + Date.now() + k, to: u, kind: 'answer', link: 'answer', video: video.id, fresh: true, read: false, at: SD.TODAY.toISOString(),
          title: `Your doubt on ${video.title} was answered`, body: `${c.title} · watch at ${SD.fmtT(t)} in the session recording` })),
        ...s.notifs,
      ],
    }));
    setLog([{ k: c.k, title: c.title, t, n: users.size, ids }, ...log]);
    showToast(`Marked answered at ${SD.fmtT(t)} · ${users.size} students notified`);
  };
  const undo = (l) => {
    set((s) => ({ ...s, doubts: s.doubts.map((d) => (l.ids.includes(d.id) ? { ...d, status: 'open', answer: null } : d)) }));
    setLog(log.filter((x) => x !== l));
  };

  return (
    <>
      {!web && <div style={{ background: 'var(--navy)' }}><StatusBar dark /></div>}
      <div style={{ background: 'var(--navy)', color: '#fff', padding: web ? 18 : '4px 16px 16px', borderRadius: web ? 16 : 0 }}>
        <div className="row">
          {!web && <button className="ibtn dark" onClick={() => go('t_home')}><Icon n="chevL" s={18} /></button>}
          <div style={{ flex: 1 }}><div className="xs" style={{ color: 'var(--onblue)' }}>Doubt session · General Science</div><b>Video 1 · Laws of Motion</b></div>
          {live && <span className="chip" style={{ background: 'var(--red)', color: '#fff' }}><span className="pulse" style={{ width: 7, height: 7, borderRadius: 4, background: '#fff' }} />LIVE</span>}
        </div>
        <div style={{ marginTop: 14, borderRadius: 14, aspectRatio: web ? '21/9' : '16/9', background: 'radial-gradient(100% 100% at 30% 20%, #3a1d14, #050b17)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {live ? <div style={{ textAlign: 'center' }}><div className="mono" style={{ fontSize: 34, fontWeight: 700 }}>{SD.fmtT(clock)}</div><div className="xs" style={{ color: 'var(--onblue)' }}>YouTube Live · 1,284 watching</div></div>
            : <button className="btn amber" onClick={() => setLive(true)}><Icon n="live" s={17} />Go live on YouTube</button>}
        </div>
      </div>
      <div className={web ? '' : 'scroll'} style={{ padding: web ? '14px 0' : 16 }}>
        <div className="xs mut" style={{ display: 'flex', gap: 6, marginBottom: 10, lineHeight: 1.45 }}><Icon n="info" s={14} />Tap a topic to read the summary and the original doubts, then tap <b>Answered now</b>. Every student who asked or voted gets a link to this exact second of the recording.</div>
        {cl.map((c) => {
          const openC = exp === c.k;
          const openDs = c.ds.filter((d) => d.status === 'open');
          return (
          <div key={c.k} className="card" style={{ marginBottom: 8, overflow: 'hidden', opacity: c.open ? 1 : .55 }}>
            <div className="row" style={{ padding: 12, gap: 10 }}>
              <div role="button" tabIndex={0} onClick={() => setExp(openC ? null : c.k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExp(openC ? null : c.k); } }} aria-expanded={openC}
                style={{ flex: 1, minWidth: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>{c.title}</div>
                  <div className="xs mut">Ch {c.ch.n} · {c.ds.length} doubts · {c.impact} students{openC ? '' : ' · tap to expand'}</div>
                </div>
                <Icon n="chevD" s={16} c="var(--mut)" style={{ transform: openC ? 'rotate(180deg)' : 'none', transition: 'transform .18s' }} />
              </div>
              {c.open ? <button className="btn sm green" onClick={() => answer(c)}><Icon n="check" s={14} w={2.6} />Answered now</button> : <span className="chip green">Done</span>}
            </div>
            {openC && (
              <div style={{ padding: '0 12px 12px', borderTop: '1px solid var(--line2)', paddingTop: 12 }}>
                <div className="small mut" style={{ lineHeight: 1.55 }}>{c.summary}</div>
                {c.explain && <div style={{ background: 'var(--amberL)', borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 1.5, marginTop: 10 }}><div className="lbl" style={{ color: '#A06200', marginBottom: 4 }}>Suggested explanation</div>{c.explain}</div>}
                {openDs.length > 0 && <>
                  <div className="lbl" style={{ margin: '12px 0 2px' }}>Original doubts ({openDs.length})</div>
                  {openDs.map((d) => {
                    const stu = SD.STUDENTS.find((x) => x.id === d.student);
                    return (
                      <div key={d.id} className="small" style={{ padding: '8px 0', borderTop: '1px solid var(--line2)', display: 'flex', gap: 8 }}>
                        <span className="mono xs" style={{ color: 'var(--blue)', paddingTop: 2 }}>{SD.fmtT(d.t)}</span>
                        <span style={{ flex: 1 }}>{d.text}<span className="xs mut" style={{ display: 'block', marginTop: 2 }}>{stu.name} · +{d.votes} same doubt</span></span>
                      </div>
                    );
                  })}
                </>}
                <div className="row" style={{ marginTop: 12, gap: 8 }}>
                  <button className="btn green" style={{ flex: 1 }} onClick={() => answer(c)}><Icon n="check" s={16} w={2.6} />Answer now</button>
                  <button className="btn ghost" onClick={() => setExp(null)}>Close</button>
                </div>
                <div className="xs mut" style={{ marginTop: 8, lineHeight: 1.45 }}>{live ? 'Marks the topic answered at the current session time.' : 'Not live yet — it will be marked at 1:00. Go live above to stamp the real time.'} Every asker and voter gets a link to that second.</div>
              </div>
            )}
          </div>
          );
        })}
        {log.length > 0 && <>
          <div className="lbl" style={{ margin: '14px 0 8px' }}>Answered this session</div>
          {log.map((l, i) => (
            <div key={i} className="row small" style={{ padding: '8px 0', borderTop: '1px solid var(--line)' }}>
              <span className="mono xs chip green">{SD.fmtT(l.t)}</span><span style={{ flex: 1 }}>{l.title} · {l.n} notified</span>
              <button className="xs" style={{ color: 'var(--blue)', fontWeight: 600 }} onClick={() => undo(l)}>Undo</button>
            </div>
          ))}
        </>}
        {live && <button className="btn block ghost" style={{ marginTop: 14 }} onClick={() => { setLive(false); showToast('Session ended · recording attached to Video 1'); }}>End session</button>}
      </div>
      <Toast msg={toast} />
    </>
  );
}

Object.assign(window, { TeacherHome, TeacherDoubts, TeacherBrief, TeacherSession, Heatmap, clustersFor });


/* ===== counselor.jsx ===== */
/* Counselor app — Leads, Student 360, Follow-ups */
const ME_C = SD.COUNSELORS[0];
const stu = (id) => SD.STUDENTS.find((s) => s.id === id);

function FactorBars({ e }) {
  const rows = [['Coverage', e.C, '30%'], ['Hours', e.H, '25%'], ['Visit frequency', e.F, '20%'], ['Notification response', e.N, '15%'], ['Recency', e.R, '10%']];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      {rows.map(([l, v, w]) => (
        <div key={l}>
          <div className="row xs" style={{ justifyContent: 'space-between', marginBottom: 4 }}><span style={{ fontWeight: 600 }}>{l} <span className="mut">· weight {w}</span></span><b>{Math.round(v * 100)}</b></div>
          <Bar v={v} c={v > .66 ? 'var(--green)' : v > .33 ? 'var(--amber)' : 'var(--red)'} />
        </div>
      ))}
    </div>
  );
}

function CounselorLeads({ go, web }) {
  const { st } = useStore();
  const [tier, setTier] = useState('all');
  const mine = Object.entries(st.leads).filter(([, c]) => c === 'C1').map(([id]) => stu(id));
  const paid = SD.STUDENTS.filter((s) => s.counselor === 'C1' && s.plan === 'paid');
  const scored = mine.map((s) => ({ s, e: SD.engagement(s) })).sort((a, b) => b.e.E - a.e.E);
  const list = scored.filter((x) => tier === 'all' || x.e.tier === tier);
  const dueToday = st.followups.filter((f) => !f.done && new Date(f.at).toDateString() === SD.TODAY.toDateString()).length;
  return (
    <div className={web ? '' : 'scroll'}>
      {!web && <div style={{ background: 'var(--navy)' }}><StatusBar dark /></div>}
      <div className="hero" style={{ padding: web ? 22 : '4px 18px 20px', borderRadius: web ? 18 : 0 }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
            <div className="row"><Avatar name={ME_C.name} s={42} /><div><div className="mut xs">Counselor</div><div style={{ fontWeight: 700 }}>{ME_C.name}</div></div></div>
            <button className="ibtn dark" onClick={() => go('c_follow')}><Icon n="bell" s={18} />{dueToday > 0 && <span className="dot" />}</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
            {[[scored.filter((x) => x.e.tier === 'hot').length, 'Hot leads', 'var(--hot)'], [paid.length, 'Paid students', '#7DB8EA'], [dueToday, 'Calls today', 'var(--amber)']].map(([v, l, c]) => (
              <div key={l} style={{ background: 'rgba(255,255,255,.06)', borderRadius: 12, padding: '10px 12px' }}><div style={{ fontSize: 22, fontWeight: 800, color: c }}>{v}</div><div className="xs mut">{l}</div></div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ padding: web ? '14px 0' : 16 }}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}><h3 style={{ margin: 0, fontSize: 16 }}>Leads from admin</h3><span className="xs mut">sorted by engagement</span></div>
        <div className="seg light" style={{ marginBottom: 12 }}>
          {[['all', 'All'], ['hot', 'Hot'], ['warm', 'Warm'], ['cold', 'Cold']].map(([k, l]) => <button key={k} className={tier === k ? 'on' : ''} onClick={() => setTier(k)} style={{ flex: 1 }}>{l}</button>)}
        </div>
        {list.map(({ s, e }) => {
          const fs = SD.freeStats(s);
          return (
            <div key={s.id} className={'card' + (st.freshLead === s.id ? ' hl' : '')} style={{ padding: 14, marginBottom: 10 }}>
              <button onClick={() => go('c_student', { id: s.id })} className="row" style={{ width: '100%', textAlign: 'left', gap: 12 }}>
                <Ring v={e.E / 100} s={50} w={5} c={e.tier === 'hot' ? 'var(--hot)' : e.tier === 'warm' ? 'var(--amber)' : 'var(--blue)'}>{e.E}</Ring>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="row" style={{ gap: 6 }}><b style={{ fontSize: 14.5 }}>{s.name}</b><TierChip tier={e.tier} /></div>
                  <div className="xs mut" style={{ marginTop: 2 }}>{s.loc} · free user · last seen {SD.ago(s.lastLogin)}</div>
                  <div className="xs" style={{ marginTop: 5, color: 'var(--ink2)' }}><b>{fs.started}</b> of 10 free courses · <b>{s.hours}</b> h · <b>{s.visits30}</b> visits/30 d</div>
                </div>
              </button>
              <div className="row" style={{ gap: 8, marginTop: 12 }}>
                <a href={'tel:+91' + s.phone.replace(/\s/g, '')} onClick={(ev) => ev.preventDefault()} className="btn sm ghost" style={{ flex: 1, textDecoration: 'none' }}><Icon n="phone" s={14} />Call</a>
                <button className="btn sm ghost" style={{ flex: 1, color: '#128C4B' }}><Icon n="wa" s={14} />WhatsApp</button>
                <button className="btn sm ghost" style={{ flex: 1 }} onClick={() => go('c_follow', { add: s.id })}><Icon n="clock" s={14} />Follow-up</button>
              </div>
            </div>
          );
        })}
        <div className="row" style={{ justifyContent: 'space-between', margin: '18px 0 10px' }}><h3 style={{ margin: 0, fontSize: 16 }}>My paid students</h3></div>
        <div className="card" style={{ overflow: 'hidden' }}>
          {paid.map((s, i) => {
            const last = s.mocks[s.mocks.length - 1];
            const out = s.total - s.paid;
            return (
              <button key={s.id} onClick={() => go('c_student', { id: s.id })} className="row" style={{ width: '100%', textAlign: 'left', padding: '12px 14px', borderTop: i ? '1px solid var(--line2)' : 0, gap: 12 }}>
                <Avatar name={s.name} s={38} />
                <div style={{ flex: 1 }}><b style={{ fontSize: 13.5 }}>{s.name}</b><div className="xs mut">Last mock {last.score}% · rank #{last.rank}</div></div>
                {out > 0 ? <span className={'chip ' + (s.instalments.some((x) => x.status === 'overdue') ? 'red' : 'amber')}>{SD.fmtINR(out)} due</span> : <span className="chip green">Paid</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CounselorStudent({ go, web, params }) {
  const s = stu(params?.id || 'S8');
  const free = s.plan === 'free';
  const e = free ? SD.engagement(s) : null;
  const ns = SD.notifStats(s);
  return (
    <>
      {!web && <StatusBar />}
      <div className="hdr"><button className="ibtn" onClick={() => go('c_leads')}><Icon n="chevL" s={18} /></button><h2 style={{ fontSize: 17 }}>Student 360</h2></div>
      <div className={web ? '' : 'scroll'} style={{ padding: web ? 0 : '0 16px 24px' }}>
        <div className="card" style={{ padding: 16 }}>
          <div className="row" style={{ gap: 12 }}>
            <Avatar name={s.name} s={52} />
            <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 17 }}>{s.name}</div><div className="xs mut">+91 {s.phone} · {s.loc} · joined {SD.fmtDate(s.joined)}</div></div>
            {free ? <TierChip tier={e.tier} /> : <span className="chip green">Paid</span>}
          </div>
          <div className="row" style={{ gap: 8, marginTop: 14 }}>
            <button className="btn sm" style={{ flex: 1 }}><Icon n="phone" s={14} />Call</button>
            <button className="btn sm" style={{ flex: 1, background: '#128C4B' }}><Icon n="wa" s={14} />WhatsApp</button>
            <button className="btn sm ghost" onClick={() => go('c_follow', { add: s.id })}><Icon n="clock" s={14} /></button>
          </div>
        </div>
        {free && <>
          <div className="sec-t"><h3>Engagement score</h3><span className="small"><b style={{ fontSize: 18 }}>{e.E}</b>/100</span></div>
          <div className="card" style={{ padding: 16 }}><FactorBars e={e} /></div>
          <div className="sec-t"><h3>Free courses watched</h3><span className="small mut">{SD.freeStats(s).started} of 10</span></div>
          <div className="card" style={{ padding: 14 }}>
            {SD.FREE_COURSES.map((f) => {
              const w = (s.free || {})[f.id] || 0;
              return (
                <div key={f.id} style={{ padding: '6px 0', opacity: w ? 1 : .45 }}>
                  <div className="row xs" style={{ justifyContent: 'space-between', marginBottom: 4 }}><span style={{ fontWeight: 600 }}>{f.name}</span><span className="mut">{w}/{f.lessons}</span></div>
                  <Bar v={w / f.lessons} c={w >= f.lessons ? 'var(--green)' : 'var(--blue)'} h={5} />
                </div>
              );
            })}
          </div>
          <div className="card" style={{ padding: 14, marginTop: 12, background: 'var(--amberL)', borderColor: '#F7D9A0' }}>
            <div className="lbl" style={{ color: '#A06200', marginBottom: 6 }}>Talking points</div>
            <div className="small" style={{ lineHeight: 1.55 }}>
              {s.free.F1 >= 20 && <div>• Very strong on GK & CA: pitch <b>ADRE 3.0 Batch II</b> (GK course included free).</div>}
              {ns.rate > .8 && <div>• Opens notifications fast ({ns.mins} min): send the offer link by push.</div>}
              <div>• Offer ends 30 Nov: 5 bonus courses worth ₹4,495.</div>
            </div>
          </div>
        </>}
        {!free && <>
          <div className="sec-t"><h3>Mock results</h3></div>
          <div className="card" style={{ overflow: 'hidden' }}>
            {s.mocks.map((m, i) => <div key={m.id} className="row" style={{ padding: '11px 14px', borderTop: i ? '1px solid var(--line2)' : 0 }}><span style={{ flex: 1, fontSize: 13.5 }}>{m.name}</span><b>{m.score}%</b><span className="xs mut" style={{ width: 70, textAlign: 'right' }}>#{m.rank}</span></div>)}
          </div>
          <div className="sec-t"><h3>Progress</h3></div>
          <div className="card" style={{ padding: 14 }}>
            {SD.BATCHES[0].courses.map((c) => { const v = SD.courseCompletion(c, s.progress || {}); return <div key={c.id} style={{ padding: '6px 0' }}><div className="row xs" style={{ justifyContent: 'space-between', marginBottom: 4 }}><b>{c.name}</b><span>{Math.round(v * 100)}%</span></div><Bar v={v} c={c.color} /></div>; })}
          </div>
          <div className="sec-t"><h3>Payments</h3></div>
          <div className="card" style={{ padding: 14 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}><span className="small mut">Paid</span><b>{SD.fmtINR(s.paid)} / {SD.fmtINR(s.total)}</b></div>
            <div style={{ margin: '8px 0' }}><Bar v={s.paid / s.total} c="var(--green)" /></div>
            {s.instalments.filter((x) => x.status !== 'paid').map((x, i) => <div key={i} className="row small" style={{ justifyContent: 'space-between' }}><span>{SD.fmtINR(x.amt)} · {SD.fmtDate(x.date)}</span><span className={'chip ' + (x.status === 'overdue' ? 'red' : 'amber')}>{x.status}</span></div>)}
          </div>
        </>}
        <div className="sec-t"><h3>Behaviour</h3></div>
        <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', overflow: 'hidden' }}>
          {[[SD.ago(s.lastLogin), 'Last login'], [(s.visits30 || s.loginDays30) + '/30', 'Active days'], [Math.round(ns.rate * 100) + '%', 'Opens notifications'], [ns.mins < 60 ? ns.mins + ' min' : Math.round(ns.mins / 60) + ' h', 'Median time to open']].map(([v, l], i) => (
            <div key={l} style={{ padding: 14, borderTop: i > 1 ? '1px solid var(--line2)' : 0, borderLeft: i % 2 ? '1px solid var(--line2)' : 0 }}><div style={{ fontWeight: 800, fontSize: 17 }}>{v}</div><div className="xs mut">{l}</div></div>
          ))}
        </div>
      </div>
    </>
  );
}

function CounselorFollow({ go, web, params }) {
  const { st, set } = useStore();
  const [add, setAdd] = useState(params?.add || null);
  const [note, setNote] = useState('');
  const [when, setWhen] = useState('2026-11-28T11:00');
  const [toast, showToast] = useToast();
  const groups = { Today: [], Upcoming: [], Done: [] };
  st.followups.forEach((f) => { if (f.done) groups.Done.push(f); else if (new Date(f.at).toDateString() === SD.TODAY.toDateString()) groups.Today.push(f); else groups.Upcoming.push(f); });
  const save = () => { set((s) => ({ ...s, followups: [...s.followups, { id: 'f' + Date.now(), student: add, at: when, note, done: false }] })); setAdd(null); setNote(''); showToast('Reminder set · you\'ll get a push at ' + SD.fmtTime(when)); };
  return (
    <>
      {!web && <StatusBar />}
      <div className="hdr"><h2>Follow-ups</h2><button className="btn sm" onClick={() => setAdd('S8')}><Icon n="plus" s={15} />Add</button></div>
      <div className={web ? '' : 'scroll'} style={{ padding: web ? 0 : '0 16px 24px' }}>
        {Object.entries(groups).map(([g, fs]) => fs.length > 0 && (
          <div key={g} style={{ marginBottom: 16 }}>
            <div className="lbl" style={{ marginBottom: 8 }}>{g} · {fs.length}</div>
            <div className="card" style={{ overflow: 'hidden' }}>
              {fs.map((f, i) => {
                const s = stu(f.student);
                return (
                  <div key={f.id} className="row" style={{ padding: '12px 14px', borderTop: i ? '1px solid var(--line2)' : 0, gap: 12, alignItems: 'flex-start', opacity: f.done ? .5 : 1 }}>
                    <button onClick={() => set((x) => ({ ...x, followups: x.followups.map((y) => (y.id === f.id ? { ...y, done: !y.done } : y)) }))} style={{ width: 22, height: 22, borderRadius: 7, border: '2px solid ' + (f.done ? 'var(--green)' : 'var(--line)'), background: f.done ? 'var(--green)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>{f.done && <Icon n="check" s={13} c="#fff" w={3} />}</button>
                    <div style={{ flex: 1 }}>
                      <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontSize: 13.5, textDecoration: f.done ? 'line-through' : 'none' }}>{s.name}</b><span className="xs mono mut">{SD.fmtDate(f.at, { weekday: 'short', day: 'numeric' })} · {SD.fmtTime(f.at)}</span></div>
                      {f.esc && <span className="chip red" style={{ height: 20, fontSize: 10.5, marginTop: 4 }}><Icon n="target" s={11} />From admin · mock below threshold</span>}
                      <div className={'small mut' + (f.fresh ? ' hl' : '')} style={{ marginTop: 2 }}>{f.note}</div>
                      {!f.done && <div className="row" style={{ gap: 6, marginTop: 8 }}><button className="chip blue"><Icon n="phone" s={11} />Call</button><button className="chip green"><Icon n="wa" s={11} />WhatsApp</button><button className="chip" onClick={() => go('c_student', { id: s.id })}>Profile</button></div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {add && (
        <Sheet onClose={() => setAdd(null)}>
          <h3 style={{ margin: '0 0 14px', fontSize: 18 }}>New follow-up</h3>
          <div className="field" style={{ marginBottom: 12 }}><label>Student</label>
            <select className="inp" value={add} onChange={(e) => setAdd(e.target.value)}>{SD.STUDENTS.filter((s) => st.leads[s.id] === 'C1' || s.counselor === 'C1').map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          </div>
          <div className="field" style={{ marginBottom: 12 }}><label>Remind me at</label><input type="datetime-local" className="inp" value={when} onChange={(e) => setWhen(e.target.value)} /></div>
          <div className="field" style={{ marginBottom: 16 }}><label>Note</label><textarea className="inp" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Share batch offer, ask about exam target" /></div>
          <button className="btn block" disabled={!note.trim()} onClick={save}>Save reminder</button>
        </Sheet>
      )}
      <Toast msg={toast} />
    </>
  );
}

Object.assign(window, { CounselorLeads, CounselorStudent, CounselorFollow, FactorBars });


/* ===== admin.jsx ===== */
/* Admin console (desktop) — Dashboard, Free users, Paid users, Student profile */

function AdminDash({ go }) {
  const { st } = useStore();
  const paid = SD.STUDENTS.filter((s) => s.plan === 'paid');
  const free = SD.STUDENTS.filter((s) => s.plan === 'free');
  const collected = paid.reduce((a, s) => a + s.paid, 0);
  const outstanding = paid.reduce((a, s) => a + (s.total - s.paid), 0);
  const hotUn = free.filter((s) => SD.engagement(s).tier === 'hot' && !st.leads[s.id]).length;
  const kpis = [
    ['Paid students', '1,842', '+38 this week', 'users', 'var(--blue)'],
    ['Free users', '68,410', '+1,120 this week', 'user', '#7A4FD6'],
    ['Collected (Nov)', '₹42.6 L', 'demo: ' + SD.fmtINR(collected), 'money', 'var(--green)'],
    ['Outstanding', '₹6.1 L', 'demo: ' + SD.fmtINR(outstanding), 'clock', 'var(--amber)'],
    ['Hot leads unassigned', hotUn, 'push to counselors', 'flame', 'var(--hot)'],
  ];
  const act = [42, 48, 51, 46, 58, 62, 55, 49, 61, 66, 72, 69, 74, 78];
  const attention = [
    ['red', 'Overdue instalment', 'Priyanka Saikia · ₹2,999 · 2 days overdue', () => go('a_profile', { id: 'S3' })],
    ['amber', 'Access expiring in 8 days', 'Priyanka Saikia · Target ADRE 3.0', () => go('a_access', { id: 'S3' })],
    ['amber', 'Doubt session Sat 6 PM', 'Video 1 · 7 open doubts · Kaushik Sir confirmed', () => go('a_schedule')],
    ['blue', 'Mock M1 has no questions approved yet', 'Motion & Energy · opens 30 Nov', () => go('a_mock')],
  ];
  return (
    <div className="grid" style={{ gap: 18 }}>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(5,1fr)' }}>
        {kpis.map(([l, v, sub, ic, c]) => (
          <button key={l} onClick={() => l.includes('Hot') ? go('a_free') : l.includes('Paid') ? go('a_paid') : null} className="card kpi" style={{ textAlign: 'left' }}>
            <div className="row" style={{ justifyContent: 'space-between' }}><span className="lbl">{l}</span><Icon n={ic} s={17} c={c} /></div>
            <div className="v" style={{ color: l.includes('Hot') ? c : 'var(--ink)' }}>{v}</div>
            <div className="xs mut">{sub}</div>
          </button>
        ))}
      </div>
      <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr' }}>
        <div className="card" style={{ padding: 18 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}><b>Daily active learners · 14 days</b><span className="xs mut">thousands</span></div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 170, marginTop: 16 }}>
            {act.map((v, i) => <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}><div style={{ width: '100%', height: v + '%', background: i === act.length - 1 ? 'var(--blue)' : 'var(--blueL)', borderRadius: '6px 6px 2px 2px' }} /><span className="xs mut" style={{ fontSize: 10 }}>{14 + i}</span></div>)}
          </div>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <b>Needs attention</b>
          <div style={{ marginTop: 10 }}>
            {attention.map(([c, t, s, fn], i) => (
              <button key={i} onClick={fn} className="row" style={{ width: '100%', textAlign: 'left', padding: '10px 0', borderTop: i ? '1px solid var(--line2)' : 0, gap: 10 }}>
                <span style={{ width: 8, height: 8, borderRadius: 4, background: `var(--${c === 'blue' ? 'blue' : c})` }} />
                <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 13 }}>{t}</div><div className="xs mut">{s}</div></div>
                <Icon n="chevR" s={15} c="var(--mut2)" />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        <div className="card" style={{ padding: 18 }}>
          <b>Free → Paid funnel · Nov</b>
          {[['Signed up', 1, '4,210'], ['Watched ≥ 1 free course', .71, '2,990'], ['Engagement ≥ 40', .34, '1,431'], ['Pushed to counselor', .19, '800'], ['Converted to paid', .062, '261']].map(([l, v, n]) => (
            <div key={l} style={{ marginTop: 10 }}><div className="row xs" style={{ justifyContent: 'space-between', marginBottom: 4 }}><span>{l}</span><b>{n}</b></div><Bar v={v} h={8} /></div>
          ))}
        </div>
        <div className="card" style={{ padding: 18 }}>
          <b>Doubts this week</b>
          <div style={{ fontSize: 30, fontWeight: 800, margin: '10px 0 2px' }}>{st.doubts.length * 37}</div>
          <div className="xs mut">{Math.round(st.doubts.filter((d) => d.status === 'answered').length / st.doubts.length * 100)}% answered · median 2.4 days</div>
          <div className="divider" style={{ margin: '14px 0' }} />
          <div className="xs mut" style={{ marginBottom: 6 }}>Most confusing video</div>
          <div style={{ fontWeight: 700, fontSize: 13.5 }}>Laws of Motion · Ch 3 Mass vs inertia</div>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <b>Last weekly test</b>
          <div style={{ fontSize: 30, fontWeight: 800, margin: '10px 0 2px' }}>8,410</div>
          <div className="xs mut">attempts · avg 27.4 / 50 · top score 47.25</div>
          <div className="divider" style={{ margin: '14px 0' }} />
          <div className="xs mut" style={{ marginBottom: 6 }}>Next</div>
          <div style={{ fontWeight: 700, fontSize: 13.5 }}>Weekly General Test #7 · Sun 9 AM</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Free users ---------- */
function AdminFree({ go }) {
  const { st, set } = useStore();
  const [sel, setSel] = useState({});
  const [exp, setExp] = useState('S8');
  const [tier, setTier] = useState('all');
  const [assign, setAssign] = useState(null);
  const [toast, showToast] = useToast();
  const rows = SD.STUDENTS.filter((s) => s.plan === 'free').map((s) => ({ s, e: SD.engagement(s), f: SD.freeStats(s), n: SD.notifStats(s) })).sort((a, b) => b.e.E - a.e.E).filter((r) => tier === 'all' || r.e.tier === tier);
  const ids = Object.keys(sel).filter((k) => sel[k]);
  const push = (cid) => {
    const list = assign;
    set((s) => ({ ...s, leads: { ...s.leads, ...Object.fromEntries(list.map((id) => [id, cid])) }, freshLead: list[0] }));
    setAssign(null); setSel({});
    showToast(`${list.length} lead${list.length > 1 ? 's' : ''} pushed to ${SD.COUNSELORS.find((c) => c.id === cid).name} · notified in app`);
  };
  return (
    <div style={{ position: 'relative' }}>
      <div className="row" style={{ marginBottom: 14, gap: 10 }}>
        <div className="seg light">{[['all', 'All'], ['hot', 'Hot ≥70'], ['warm', 'Warm 40–69'], ['cold', 'Cold <40']].map(([k, l]) => <button key={k} className={tier === k ? 'on' : ''} onClick={() => setTier(k)}>{l}</button>)}</div>
        <div style={{ flex: 1 }} />
        <span className="small mut">{ids.length} selected</span>
        <button className="btn sm" disabled={!ids.length} onClick={() => setAssign(ids)}><Icon n="send" s={14} />Push to counselor</button>
      </div>
      <div className="card" style={{ overflow: 'hidden' }}>
        <table className="tbl">
          <thead><tr><th style={{ width: 30 }} /><th>Student</th><th>Free courses</th><th>Coverage</th><th>Hours</th><th>Visits / 30 d</th><th>Notif. open</th><th>Last seen</th><th>Score</th><th>Counselor</th><th /></tr></thead>
          <tbody>
            {rows.map(({ s, e, f, n }) => {
              const lead = st.leads[s.id];
              return (
                <React.Fragment key={s.id}>
                  <tr className={'click' + (exp === s.id ? ' sel' : '')} onClick={() => setExp(exp === s.id ? null : s.id)}>
                    <td onClick={(ev) => ev.stopPropagation()}><input type="checkbox" checked={!!sel[s.id]} onChange={(ev) => setSel({ ...sel, [s.id]: ev.target.checked })} /></td>
                    <td><div className="row" style={{ gap: 10 }}><Avatar name={s.name} s={30} /><div><b>{s.name}</b><div className="xs mut">{s.loc} · {s.phone}</div></div></div></td>
                    <td><b>{f.started}</b><span className="mut"> / {f.of}</span> <span className="xs mut">({f.completed} done)</span></td>
                    <td style={{ width: 120 }}><div className="row" style={{ gap: 6 }}><div style={{ flex: 1 }}><Bar v={f.pct} /></div><span className="xs">{Math.round(f.pct * 100)}%</span></div></td>
                    <td>{s.hours} h</td>
                    <td>{s.visits30}</td>
                    <td>{Math.round(n.rate * 100)}% <span className="xs mut">· {n.mins < 60 ? n.mins + 'm' : Math.round(n.mins / 60) + 'h'}</span></td>
                    <td className="xs">{SD.ago(s.lastLogin)}</td>
                    <td><div className="row" style={{ gap: 6 }}><b>{e.E}</b><TierChip tier={e.tier} /></div></td>
                    <td>{lead ? <span className="chip blue">{SD.COUNSELORS.find((c) => c.id === lead).name.split(' ')[0]}</span> : <span className="xs mut">—</span>}</td>
                    <td onClick={(ev) => ev.stopPropagation()}>{!lead && <button className="btn sm ghost" style={{ height: 28 }} onClick={() => setAssign([s.id])}>Push</button>}</td>
                  </tr>
                  {exp === s.id && (
                    <tr><td colSpan={11} style={{ background: 'var(--blueXL)', padding: 18 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 18 }}>
                        <div>
                          <div className="lbl" style={{ marginBottom: 10 }}>Per-course viewing · {f.lessonsDone} of {f.lessonsAll} lessons</div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 18px' }}>
                            {SD.FREE_COURSES.map((fc) => { const w = (s.free || {})[fc.id] || 0; return (
                              <div key={fc.id} style={{ opacity: w ? 1 : .4 }}><div className="row xs" style={{ justifyContent: 'space-between', marginBottom: 3 }}><span>{fc.name}</span><span className="mut">{w}/{fc.lessons}</span></div><Bar v={w / fc.lessons} c={w >= fc.lessons ? 'var(--green)' : 'var(--blue)'} h={5} /></div>
                            ); })}
                          </div>
                        </div>
                        <div className="card" style={{ padding: 14 }}>
                          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}><b className="small">Score breakdown</b><span className="mono xs mut">E = 100·Σ wᵢ·xᵢ</span></div>
                          <FactorBars e={e} />
                        </div>
                      </div>
                    </td></tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {assign && (
        <Modal onClose={() => setAssign(null)}>
          <h3 style={{ margin: '0 0 4px' }}>Push {assign.length} lead{assign.length > 1 ? 's' : ''} to a counselor</h3>
          <p className="small mut" style={{ margin: '0 0 16px' }}>The counselor gets a push notification. The lead appears in their app with full free-course data and the engagement score.</p>
          {SD.COUNSELORS.map((c) => {
            const load = Object.values(st.leads).filter((x) => x === c.id).length;
            return (
              <button key={c.id} onClick={() => push(c.id)} className="row card" style={{ width: '100%', padding: 12, marginBottom: 8, textAlign: 'left', gap: 12 }}>
                <Avatar name={c.name} s={38} />
                <div style={{ flex: 1 }}><b>{c.name}</b><div className="xs mut">{load} active leads · {c.phone}</div></div>
                <Icon n="send" s={16} c="var(--blue)" />
              </button>
            );
          })}
        </Modal>
      )}
      <Toast msg={toast} />
    </div>
  );
}

/* ---------- Paid users ---------- */
function AdminPaid({ go }) {
  const { st } = useStore();
  const rows = SD.STUDENTS.filter((s) => s.plan === 'paid');
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <table className="tbl">
        <thead><tr><th>Student</th><th>Batch</th><th>Payment</th><th>Outstanding</th><th>Access till</th><th>Completion</th><th>Last mock</th><th>Last login</th><th>Counselor</th></tr></thead>
        <tbody>
          {rows.map((s) => {
            const out = s.total - s.paid;
            const acc = st.access[s.id][0];
            const dl = Math.round((new Date(acc.until) - SD.TODAY) / 864e5);
            const comp = SD.BATCHES[0].courses.reduce((a, c) => a + SD.courseCompletion(c, s.progress || {}), 0) / 3;
            const m = s.mocks[s.mocks.length - 1];
            return (
              <tr key={s.id} className="click" onClick={() => go('a_profile', { id: s.id })}>
                <td><div className="row" style={{ gap: 10 }}><Avatar name={s.name} s={30} /><div><b>{s.name}</b><div className="xs mut">{s.loc}</div></div></div></td>
                <td className="small">Target ADRE 3.0 · B-II</td>
                <td style={{ width: 150 }}><div className="xs" style={{ marginBottom: 4 }}>{SD.fmtINR(s.paid)} / {SD.fmtINR(s.total)}</div><Bar v={s.paid / s.total} c="var(--green)" /></td>
                <td>{out ? <span className={'chip ' + (s.instalments.some((x) => x.status === 'overdue') ? 'red' : 'amber')}>{SD.fmtINR(out)}</span> : <span className="chip green">Cleared</span>}</td>
                <td className="small">{SD.fmtDate(acc.until, { day: 'numeric', month: 'short', year: '2-digit' })} {dl < 14 && <span className="chip red" style={{ height: 19, fontSize: 10 }}>{dl}d</span>}</td>
                <td><Ring v={comp} s={34} w={4} /></td>
                <td>{m.score}% <span className="xs mut">#{m.rank}</span></td>
                <td className="xs">{SD.ago(s.lastLogin)}</td>
                <td className="small">{s.soldBy}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Paid student profile ---------- */
function AdminProfile({ go, params }) {
  const { st } = useStore();
  const s = SD.STUDENTS.find((x) => x.id === (params?.id || 'S1'));
  const ns = SD.notifStats(s);
  const out = s.total - s.paid;
  const acc = st.access[s.id][0];
  const prog = s.id === 'S1' ? st.progress : s.progress;
  const myDoubts = st.doubts.filter((d) => d.student === s.id);
  return (
    <div className="grid" style={{ gridTemplateColumns: '320px 1fr', alignItems: 'start' }}>
      <div className="grid">
        <div className="card" style={{ padding: 18 }}>
          <div className="row" style={{ gap: 12 }}><Avatar name={s.name} s={56} /><div><div style={{ fontWeight: 800, fontSize: 18 }}>{s.name}</div><span className="chip green">Paid · ADRE 3.0 B-II</span></div></div>
          {[['phone', '+91 ' + s.phone], ['globe', s.loc + ', Assam'], ['cal', 'Joined ' + SD.fmtDate(s.joined, { day: 'numeric', month: 'short', year: 'numeric' })]].map(([ic, v]) => <div key={v} className="row small" style={{ marginTop: 10, gap: 10 }}><Icon n={ic} s={15} c="var(--mut)" />{v}</div>)}
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div className="lbl">Payments</div>
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 10 }}><span className="small mut">Paid</span><b style={{ fontSize: 18, color: 'var(--green)' }}>{SD.fmtINR(s.paid)}</b></div>
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 4 }}><span className="small mut">Outstanding</span><b style={{ fontSize: 18, color: out ? 'var(--red)' : 'var(--ink)' }}>{SD.fmtINR(out)}</b></div>
          <div style={{ margin: '10px 0' }}><Bar v={s.paid / s.total} c="var(--green)" h={8} /></div>
          {s.instalments.map((x, i) => <div key={i} className="row xs" style={{ justifyContent: 'space-between', padding: '5px 0', borderTop: '1px solid var(--line2)' }}><span>#{i + 1} · {SD.fmtDate(x.date)}</span><span>{SD.fmtINR(x.amt)}</span><span className={'chip ' + (x.status === 'paid' ? 'green' : x.status === 'overdue' ? 'red' : 'amber')} style={{ height: 19, fontSize: 10 }}>{x.status}</span></div>)}
          <div className="divider" style={{ margin: '10px 0' }} />
          <div className="row small" style={{ justifyContent: 'space-between' }}><span className="mut">Sold by</span><b>{s.soldBy}</b></div>
          <div className="row small" style={{ justifyContent: 'space-between', marginTop: 4 }}><span className="mut">Counselor</span><b>{SD.COUNSELORS.find((c) => c.id === s.counselor).name}</b></div>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}><span className="lbl">Access</span><button className="small" style={{ color: 'var(--blue)', fontWeight: 600 }} onClick={() => go('a_access', { id: s.id })}>Manage</button></div>
          <div style={{ fontWeight: 700, marginTop: 8 }}>Target ADRE 3.0 · Batch II</div>
          <div className="xs mut">Valid till {SD.fmtDate(acc.until, { day: 'numeric', month: 'short', year: 'numeric' })}, {SD.fmtTime(acc.until)}</div>
        </div>
      </div>
      <div className="grid">
        <div className="grid" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
          {[[SD.ago(s.lastLogin), 'Last login'], [s.loginDays30 + ' / 30', 'Login days'], [Math.round(ns.rate * 100) + '%', 'Notification open rate'], [ns.mins < 60 ? ns.mins + ' min' : Math.round(ns.mins / 60) + ' h', 'Median response to push']].map(([v, l]) => (
            <div key={l} className="card kpi"><div className="lbl">{l}</div><div className="v" style={{ fontSize: 22 }}>{v}</div></div>
          ))}
        </div>
        <div className="card" style={{ padding: 18 }}>
          <b>Course completion</b>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginTop: 14 }}>
            {SD.BATCHES[0].courses.map((c) => { const v = SD.courseCompletion(c, prog || {}); return (
              <div key={c.id} className="row" style={{ gap: 12 }}><Ring v={v} s={60} c={c.color} /><div><b className="small">{c.name}</b><div className="xs mut">{c.videos.filter((x) => (prog || {})[x.id] >= .9).length} of {c.videos.length} videos</div></div></div>
            ); })}
          </div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: '1.2fr 1fr' }}>
          <div className="card" style={{ padding: 18 }}>
            <b>Mock results</b>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18, height: 140, marginTop: 14 }}>
              {s.mocks.map((m) => <div key={m.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}><b className="small">{m.score}%</b><div style={{ width: '100%', maxWidth: 60, height: m.score + '%', background: 'var(--blue)', borderRadius: '6px 6px 2px 2px' }} /><span className="xs mut">{m.name}</span><span className="xs mono">#{m.rank}</span></div>)}
            </div>
          </div>
          <div className="card" style={{ padding: 18 }}>
            <b>Doubts asked</b>
            <div style={{ fontSize: 28, fontWeight: 800, margin: '8px 0 2px' }}>{myDoubts.length}</div>
            <div className="xs mut">{myDoubts.filter((d) => d.status === 'answered').length} answered</div>
            {myDoubts.slice(0, 3).map((d) => <div key={d.id} className="xs" style={{ padding: '7px 0', borderTop: '1px solid var(--line2)', marginTop: 6 }}><span className="mono" style={{ color: 'var(--blue)' }}>{d.video} {SD.fmtT(d.t)}</span> · {d.text}</div>)}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AdminDash, AdminFree, AdminPaid, AdminProfile });


/* ===== admin2.jsx ===== */
/* Admin console — Access, Course builder, Scheduler, GK publish, Mock creator */

function AdminAccess({ params }) {
  const { st, set } = useStore();
  const [sid, setSid] = useState(params?.id || 'S3');
  const [course, setCourse] = useState('B1');
  const [until, setUntil] = useState('2027-01-05T23:59');
  const [reason, setReason] = useState('Instalment extension: parent call');
  const [amt, setAmt] = useState('');
  const [toast, showToast] = useToast();
  const [audit, setAudit] = useState([
    { at: '2026-11-25 10:12', who: 'Ops · Riya', what: 'Recorded ₹2,000 (UPI) for Priyanka Saikia' },
    { at: '2026-11-20 16:40', who: 'Ops · Riya', what: 'Granted Assam TET (free trial) to Bikash Deka till 27 Nov 23:59' },
  ]);
  const s = SD.STUDENTS.find((x) => x.id === sid);
  const cur = (st.access[sid] || [])[0];
  const grant = () => {
    set((x) => ({ ...x, access: { ...x.access, [sid]: [{ course, until }] } }));
    setAudit([{ at: '2026-11-27 10:0' + audit.length, who: 'You', what: `Set ${course === 'B1' ? 'Target ADRE 3.0 B-II' : course} access for ${s.name} till ${until.replace('T', ' ')} · "${reason}"` }, ...audit]);
    showToast('Access updated · student notified');
  };
  const record = () => { setAudit([{ at: '2026-11-27 10:1' + audit.length, who: 'You', what: `Recorded ₹${amt} (UPI) for ${s.name}` }, ...audit]); setAmt(''); showToast('Payment recorded'); };
  return (
    <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start', position: 'relative' }}>
      <div className="card" style={{ padding: 20 }}>
        <b>Grant / extend access</b>
        <p className="xs mut" style={{ margin: '4px 0 16px' }}>Works for any user, paid or free. Access ends automatically at the exact date and time.</p>
        <div className="grid" style={{ gap: 12 }}>
          <div className="field"><label>Student</label><select className="inp" value={sid} onChange={(e) => setSid(e.target.value)}>{SD.STUDENTS.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.plan}</option>)}</select></div>
          <div className="field"><label>Course / batch</label><select className="inp" value={course} onChange={(e) => setCourse(e.target.value)}><option value="B1">Target ADRE 3.0 · Batch II (3 courses)</option><option value="CR1">General Science only</option><option value="TET">Assam TET GT & PGT</option></select></div>
          <div className="field"><label>Valid until (date + time)</label><input type="datetime-local" className="inp" value={until} onChange={(e) => setUntil(e.target.value)} /></div>
          <div className="row" style={{ gap: 6 }}>{[['+7 d', 7], ['+30 d', 30], ['+1 yr', 365]].map(([l, d]) => <button key={l} className="chip outline" style={{ height: 28 }} onClick={() => { const b = new Date(cur ? cur.until : SD.TODAY); b.setDate(b.getDate() + d); setUntil(b.toISOString().slice(0, 16)); }}>{l}</button>)}</div>
          <div className="field"><label>Reason (audit log)</label><input className="inp" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
          <div className="row" style={{ gap: 8 }}><button className="btn" style={{ flex: 1 }} onClick={grant}><Icon n="key" s={16} />Save access</button><button className="btn ghost" style={{ color: 'var(--red)' }}>Revoke</button></div>
        </div>
        {cur && <div className="small" style={{ marginTop: 14, padding: 12, background: 'var(--bg)', borderRadius: 12 }}>Current: <b>{cur.course === 'B1' ? 'Target ADRE 3.0 B-II' : cur.course}</b> till <b>{SD.fmtDate(cur.until, { day: 'numeric', month: 'short', year: 'numeric' })}, {SD.fmtTime(cur.until)}</b></div>}
      </div>
      <div className="grid">
        <div className="card" style={{ padding: 20 }}>
          <b>Record payment</b>
          {s.total && <div className="row small" style={{ justifyContent: 'space-between', margin: '10px 0' }}><span className="mut">{s.name}</span><span>Paid <b>{SD.fmtINR(s.paid)}</b> · Outstanding <b style={{ color: 'var(--red)' }}>{SD.fmtINR(s.total - s.paid)}</b></span></div>}
          <div className="row" style={{ gap: 8, marginTop: 8 }}>
            <input className="inp" style={{ flex: 1 }} placeholder="Amount ₹" value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, ''))} />
            <select className="inp" style={{ width: 120 }}><option>UPI</option><option>Razorpay</option><option>Cash</option></select>
            <button className="btn" disabled={!amt} onClick={record}>Record</button>
          </div>
          <div className="xs mut" style={{ marginTop: 10 }}>Instalment reminders: T-7 d, T-1 d and on the due day (push + SMS), with a copy to the counselor.</div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <b>Audit log</b>
          {audit.map((a, i) => <div key={i} className="small" style={{ padding: '9px 0', borderTop: i ? '1px solid var(--line2)' : 0, marginTop: i ? 0 : 8 }}><div className="xs mono mut">{a.at} · {a.who}</div>{a.what}</div>)}
        </div>
      </div>
      <Toast msg={toast} />
    </div>
  );
}

function AdminBuilder() {
  const { st, set } = useStore();
  const [adding, setAdding] = useState(null);
  const [drag, setDrag] = useState(null);
  const [chText, setChText] = useState('0:00 Universal law\n11:40 g and its variation\n25:00 Satellites');
  const meta = { video: ['play', '#1A75BC', 'Video'], pdf: ['file', '#0E7490', 'PDF'], session: ['live', '#C2410C', 'Doubt session'], mock: ['clip', '#7A4FD6', 'Mock test'] };
  const parsed = chText.split('\n').map((l) => l.match(/^(\d+):(\d{2})\s+(.+)$/)).filter(Boolean);
  const move = (from, to) => { if (from === to) return; set((s) => { const a = [...s.timeline]; const [x] = a.splice(from, 1); a.splice(to, 0, x); return { ...s, timeline: a }; }); };
  const add = (type, label, date) => { set((s) => ({ ...s, timeline: [...s.timeline, { id: 'tl' + Date.now(), type, label, date, fresh: true }] })); setAdding(null); };
  return (
    <div className="grid" style={{ gridTemplateColumns: '1fr 340px', alignItems: 'start' }}>
      <div className="card" style={{ padding: 20 }}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
          <div><div className="xs mut" style={{ fontWeight: 700 }}>TARGET ADRE 3.0 · BATCH II</div><b style={{ fontSize: 17 }}>General Science: timeline</b></div>
          <div className="row" style={{ gap: 6 }}>{Object.entries(meta).map(([k, [ic, c, l]]) => <button key={k} className="btn sm ghost" onClick={() => setAdding(k)}><Icon n={ic} s={14} c={c} />{l}</button>)}</div>
        </div>
        <div style={{ position: 'relative' }}>
          {st.timeline.map((it, i) => {
            const [ic, c, l] = meta[it.type];
            return (
              <div key={it.id} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { move(drag, i); setDrag(null); }}
                className={'row' + (it.fresh ? ' hl' : '')} style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 12, marginBottom: 8, gap: 12, background: drag === i ? 'var(--blueXL)' : '#fff', cursor: 'grab' }}>
                <Icon n="drag" s={16} c="var(--mut2)" />
                <div style={{ width: 32, height: 32, borderRadius: 9, background: c + '15', color: c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n={ic} s={16} /></div>
                <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 13.5 }}>{it.label}</div><div className="xs mut">{l} · {it.type === 'session' ? 'scheduled' : 'releases'} {SD.fmtDate(it.date, { weekday: 'short', day: 'numeric', month: 'short' })}</div></div>
                <span className="chip outline mono" style={{ fontSize: 10.5 }}>#{i + 1}</span>
                <button className="ibtn" style={{ width: 30, height: 30 }}><Icon n="edit" s={14} /></button>
              </div>
            );
          })}
        </div>
        <div className="xs mut" style={{ marginTop: 6 }}>Drag to reorder. Students see this exact order in My Batches.</div>
      </div>
      <div className="card" style={{ padding: 20 }}>
        {!adding && <><b>How it works</b><ol className="small" style={{ paddingLeft: 18, lineHeight: 1.65, color: 'var(--ink2)' }}><li>Add a <b>Video</b>: paste the unlisted YouTube link and chapter timestamps.</li><li>Attach a <b>PDF</b> of the notes; students can view and download it.</li><li>Place a <b>Doubt session</b> after each video with a fixed date.</li><li>Insert a <b>Mock test</b> anywhere; questions come from the Mock creator.</li></ol></>}
        {adding === 'video' && <>
          <b>Add video</b>
          <div className="grid" style={{ gap: 10, marginTop: 12 }}>
            <div className="field"><label>YouTube URL (unlisted)</label><input className="inp" defaultValue="https://youtu.be/xYz123Grav" /></div>
            <div className="field"><label>Title</label><input className="inp" defaultValue="Video 3 · Gravitation" id="vt" /></div>
            <div className="field"><label>Chapters: one per line, "mm:ss Title"</label><textarea className="inp mono" style={{ fontSize: 12.5 }} rows={4} value={chText} onChange={(e) => setChText(e.target.value)} /></div>
            <div className="xs" style={{ color: 'var(--green)' }}>✓ Parsed {parsed.length} chapters: {parsed.map((p) => p[3]).join(' · ')}</div>
            <div className="field"><label>Release date</label><input type="date" className="inp" defaultValue="2026-12-05" /></div>
            <button className="btn" onClick={() => add('video', 'Video 3 · Gravitation', '2026-12-05')}>Add to timeline</button>
          </div>
        </>}
        {adding && adding !== 'video' && <>
          <b>Add {meta[adding][2].toLowerCase()}</b>
          <div className="grid" style={{ gap: 10, marginTop: 12 }}>
            {adding === 'pdf' && <div style={{ border: '2px dashed var(--line)', borderRadius: 12, padding: 22, textAlign: 'center' }} className="small mut"><Icon n="upload" style={{ margin: '0 auto 6px', display: 'block' }} />Drop PDF here<div className="xs">Linked to: Video 3 · Gravitation</div></div>}
            {adding === 'session' && <><div className="field"><label>For video</label><select className="inp"><option>Video 3 · Gravitation</option></select></div><div className="field"><label>Date & time</label><input type="datetime-local" className="inp" defaultValue="2026-12-07T18:00" /></div></>}
            {adding === 'mock' && <><div className="field"><label>Mock paper</label><select className="inp"><option>Gravitation quick test (AI draft · 20 Q)</option></select></div><div className="field"><label>Opens</label><input type="datetime-local" className="inp" defaultValue="2026-12-08T10:00" /></div><label className="row small"><input type="checkbox" defaultChecked />Must pass to unlock the next video</label></>}
            <button className="btn" onClick={() => add(adding, { pdf: 'Notes PDF · Gravitation', session: 'Doubt session · Video 3', mock: 'Mock test · Gravitation (20 Q)' }[adding], { pdf: '2026-12-05', session: '2026-12-07', mock: '2026-12-08' }[adding])}>Add to timeline</button>
          </div>
        </>}
      </div>
    </div>
  );
}

function AdminSchedule() {
  const { st, set } = useStore();
  const [form, setForm] = useState(false);
  const [toast, showToast] = useToast();
  const [f, setF] = useState({ teacher: 'T1', type: 'class', title: 'Video 5 · Human Body Systems', date: '2026-12-02T17:00', topics: 'Digestive system, Circulatory system' });
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date('2026-11-27'); d.setDate(d.getDate() + i); return d; });
  const clash = st.schedule.some((s) => s.teacher === f.teacher && Math.abs(new Date(s.date) - new Date(f.date)) < 90 * 6e4);
  const save = () => {
    const ev = { id: 'sc' + Date.now(), teacher: f.teacher, course: 'CR1', type: f.type, title: f.title, date: f.date, topics: f.topics.split(',').map((x) => x.trim()), fresh: true };
    set((s) => ({ ...s, schedule: [...s.schedule, ev], notifs: [{ id: 'tn' + Date.now(), to: f.teacher, kind: 'schedule', title: 'Admin scheduled: ' + f.title, body: SD.fmtDate(f.date, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + SD.fmtTime(f.date), at: SD.TODAY.toISOString(), read: false, fresh: true }, ...s.notifs] }));
    setForm(false); showToast('Scheduled · ' + SD.TEACHERS.find((t) => t.id === f.teacher).name + ' notified');
  };
  return (
    <div style={{ position: 'relative' }}>
      <div className="row" style={{ marginBottom: 14 }}><b style={{ flex: 1 }}>Week of 27 Nov – 3 Dec</b><button className="btn sm" onClick={() => setForm(true)}><Icon n="plus" s={15} />Schedule class / session</button></div>
      <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', overflow: 'hidden' }}>
        {days.map((d, i) => {
          const evs = st.schedule.filter((s) => new Date(s.date).toDateString() === d.toDateString());
          return (
            <div key={i} style={{ borderLeft: i ? '1px solid var(--line2)' : 0, minHeight: 300, padding: 10, background: i === 0 ? 'var(--blueXL)' : '#fff' }}>
              <div className="xs mut" style={{ fontWeight: 700 }}>{d.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase()}</div>
              <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 10 }}>{d.getDate()}</div>
              {evs.map((e) => (
                <div key={e.id} className={e.fresh ? 'hl' : ''} style={{ borderRadius: 10, padding: 8, marginBottom: 6, background: e.type === 'session' ? 'var(--hotL)' : 'var(--blueL)', borderLeft: '3px solid ' + (e.type === 'session' ? 'var(--hot)' : 'var(--blue)') }}>
                  <div className="xs mono" style={{ fontWeight: 600 }}>{SD.fmtTime(e.date)}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.3, margin: '2px 0' }}>{e.title}</div>
                  <div className="xs mut">{SD.TEACHERS.find((t) => t.id === e.teacher).name}</div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      {form && (
        <Modal onClose={() => setForm(false)}>
          <h3 style={{ margin: '0 0 14px' }}>Schedule</h3>
          <div className="grid" style={{ gap: 10 }}>
            <div className="seg light">{[['class', 'Class'], ['session', 'Doubt session']].map(([k, l]) => <button key={k} className={f.type === k ? 'on' : ''} onClick={() => setF({ ...f, type: k })} style={{ flex: 1 }}>{l}</button>)}</div>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field"><label>Course</label><select className="inp"><option>General Science</option><option>Indian Polity</option></select></div>
              <div className="field"><label>Teacher</label><select className="inp" value={f.teacher} onChange={(e) => setF({ ...f, teacher: e.target.value })}>{SD.TEACHERS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
            </div>
            <div className="field"><label>Title</label><input className="inp" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
            <div className="field"><label>Date & time</label><input type="datetime-local" className="inp" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
            <div className="field"><label>Syllabus topics (comma-separated)</label><input className="inp" value={f.topics} onChange={(e) => setF({ ...f, topics: e.target.value })} /></div>
            {clash && <div className="small" style={{ color: 'var(--red)', display: 'flex', gap: 6 }}><Icon n="info" s={15} />This teacher already has an event within 90 min.</div>}
            <button className="btn" disabled={clash} onClick={save}>Save & notify teacher</button>
          </div>
        </Modal>
      )}
      <Toast msg={toast} />
    </div>
  );
}

function AdminGK() {
  const { st, set } = useStore();
  const [title, setTitle] = useState('Assam Police SI notification: key facts');
  const [tags, setTags] = useState('Assam, Exams');
  const [file, setFile] = useState(false);
  const [toast, showToast] = useToast();
  const publish = () => {
    const g = { id: 'g' + Date.now(), date: '2026-11-27', title, pages: 6, tags: tags.split(',').map((x) => x.trim()), isNew: true };
    set((s) => ({ ...s, gk: [g, ...s.gk], notifs: [{ id: 'ng' + Date.now(), to: 'S1', kind: 'gk', link: 'gk', title: 'New CA chapter: ' + title, body: '27 Nov · 6 pages', at: SD.TODAY.toISOString(), read: false, fresh: true }, ...s.notifs] }));
    setFile(false); showToast('Published to all 70,252 users · push sent');
  };
  return (
    <div className="grid" style={{ gridTemplateColumns: '380px 1fr', alignItems: 'start', position: 'relative' }}>
      <div className="card" style={{ padding: 20 }}>
        <b>Publish new chapter</b>
        <div className="grid" style={{ gap: 12, marginTop: 14 }}>
          <button onClick={() => setFile(true)} style={{ border: '2px dashed ' + (file ? 'var(--green)' : 'var(--line)'), borderRadius: 14, padding: 22, textAlign: 'center', background: file ? 'var(--greenL)' : '#fff' }}>
            {file ? <><Icon n="check" c="var(--green)" style={{ margin: '0 auto' }} /><div className="small" style={{ fontWeight: 700, marginTop: 4 }}>police_si_facts.pdf</div><div className="xs mut">6 pages · 1.1 MB</div></> : <><Icon n="upload" c="var(--mut)" style={{ margin: '0 auto' }} /><div className="small mut" style={{ marginTop: 4 }}>Click to choose a PDF</div></>}
          </button>
          <div className="field"><label>Title</label><input className="inp" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="field"><label>Chapter date</label><input type="date" className="inp" defaultValue="2026-11-27" /></div>
            <div className="field"><label>Tags</label><input className="inp" value={tags} onChange={(e) => setTags(e.target.value)} /></div>
          </div>
          <div className="field"><label>Audience</label><select className="inp"><option>All users (free + paid)</option><option>Paid only</option></select></div>
          <div className="row" style={{ gap: 8 }}><button className="btn" style={{ flex: 1 }} disabled={!file} onClick={publish}><Icon n="send" s={15} />Publish now</button><button className="btn ghost">Schedule 6 AM</button></div>
        </div>
      </div>
      <div className="card" style={{ overflow: 'hidden' }}>
        <table className="tbl">
          <thead><tr><th>Date</th><th>Chapter</th><th>Tags</th><th>Pages</th><th>Reads</th></tr></thead>
          <tbody>{st.gk.map((g, i) => <tr key={g.id} className={g.id.length > 4 ? 'hl' : ''}><td className="mono xs">{SD.fmtDate(g.date)}</td><td><b className="small">{g.title}</b></td><td>{g.tags.map((t) => <span key={t} className="chip outline" style={{ marginRight: 4, height: 20, fontSize: 10.5 }}>{t}</span>)}</td><td>{g.pages}</td><td className="small">{i === 0 && g.id.length > 4 ? '—' : (41200 - i * 3100).toLocaleString('en-IN')}</td></tr>)}</tbody>
        </table>
      </div>
      <Toast msg={toast} />
    </div>
  );
}

function AdminMock() {
  const [stage, setStage] = useState('idle');
  const [n, setN] = useState(10);
  const [qs, setQs] = useState([]);
  const [toast, showToast] = useToast();
  const draft = [
    ['Which law explains why passengers jerk forward when a bus brakes suddenly?', ['First law', 'Second law', 'Third law', 'Law of gravitation'], 0, 'Easy', 'p.3'],
    ['A force of 10 N acts on a 2 kg body. Its acceleration is:', ['20 m/s²', '5 m/s²', '12 m/s²', '0.2 m/s²'], 1, 'Easy', 'p.6'],
    ['Inertia of a body is measured by its:', ['Weight', 'Volume', 'Mass', 'Density'], 2, 'Easy', 'p.4'],
    ['Momentum of a 0.5 kg ball moving at 4 m/s is:', ['2 kg·m/s', '8 kg·m/s', '4.5 kg·m/s', '0.125 kg·m/s'], 0, 'Medium', 'p.9'],
    ['Recoil velocity of a gun is less than the bullet\'s velocity because:', ['Gun has more mass', 'Bullet has more force', 'Air resistance', 'Gun is fixed'], 0, 'Medium', 'p.12'],
    ['Which is NOT a contact force?', ['Friction', 'Tension', 'Gravitational force', 'Normal force'], 2, 'Medium', 'p.2'],
  ];
  const gen = () => { setStage('loading'); setTimeout(() => { setQs(draft.map((d, i) => ({ id: i, q: d[0], o: d[1], a: d[2], diff: d[3], src: d[4], ok: null }))); setStage('review'); }, 1600); };
  const approved = qs.filter((q) => q.ok).length;
  return (
    <div className="grid" style={{ gridTemplateColumns: '340px 1fr', alignItems: 'start', position: 'relative' }}>
      <div className="card" style={{ padding: 20 }}>
        <b>Create mock from PDF</b>
        <div className="grid" style={{ gap: 12, marginTop: 14 }}>
          <div className="field"><label>Source PDF</label><select className="inp"><option>Laws_of_Motion_Notes.pdf · Video 1</option><option>Work_Energy_Notes.pdf · Video 2</option></select></div>
          <div className="field"><label>Number of questions: {n}</label><input type="range" min={5} max={50} value={n} onChange={(e) => setN(+e.target.value)} /></div>
          <div className="field"><label>Difficulty mix</label><div className="seg light"><button className="on" style={{ flex: 1 }}>Exam-like</button><button style={{ flex: 1 }}>Easy</button><button style={{ flex: 1 }}>Hard</button></div></div>
          <button className="btn navy" onClick={gen} disabled={stage === 'loading'}><Icon n="spark" s={16} c="var(--amber)" />{stage === 'loading' ? 'Reading PDF & drafting…' : 'Generate with AI'}</button>
          <div className="divider" />
          <div className="field"><label>Placement</label><select className="inp"><option>General Science timeline · after Video 2</option><option>Weekly General Test (all students)</option></select></div>
          <div className="field"><label>Opens</label><input type="datetime-local" className="inp" defaultValue="2026-11-30T10:00" /></div>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}><div className="field"><label>Minutes</label><input className="inp" defaultValue="30" /></div><div className="field"><label>Negative</label><input className="inp" defaultValue="0.25" /></div></div>
          <button className="btn" disabled={!approved} onClick={() => showToast(`Published ${approved} questions · students notified 24 h before`)}>Publish {approved || ''} approved</button>
        </div>
      </div>
      <div>
        {stage === 'idle' && <div className="card"><Empty icon="spark" title="No draft yet" sub="Pick a PDF and generate. Every question needs your approval before students see it." /></div>}
        {stage === 'loading' && <div className="card" style={{ padding: 30 }}>{[0, 1, 2].map((i) => <div key={i} className="pulse" style={{ height: 70, borderRadius: 12, background: 'var(--line2)', marginBottom: 10 }} />)}</div>}
        {stage === 'review' && <>
          <div className="row" style={{ marginBottom: 10 }}><b style={{ flex: 1 }}>AI draft · {qs.length} of {n} shown</b><span className="small mut">{approved} approved</span><button className="btn sm ghost" style={{ marginLeft: 10 }} onClick={() => setQs(qs.map((q) => ({ ...q, ok: true })))}>Approve all</button></div>
          {qs.map((q, i) => (
            <div key={q.id} className="card" style={{ padding: 16, marginBottom: 10, borderColor: q.ok ? 'var(--green)' : q.ok === false ? 'var(--red)' : 'var(--line)', opacity: q.ok === false ? .5 : 1 }}>
              <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}><span className="xs mut" style={{ fontWeight: 700 }}>Q{i + 1} · {q.diff} · source {q.src}</span>
                <div className="row" style={{ gap: 6 }}><button className="btn sm ghost" style={{ height: 28 }}><Icon n="edit" s={13} /></button><button className="btn sm ghost" style={{ height: 28, color: 'var(--red)' }} onClick={() => setQs(qs.map((x) => (x.id === q.id ? { ...x, ok: false } : x)))}><Icon n="x" s={13} /></button><button className="btn sm green" style={{ height: 28 }} onClick={() => setQs(qs.map((x) => (x.id === q.id ? { ...x, ok: true } : x)))}><Icon n="check" s={13} />Approve</button></div>
              </div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{q.q}</div>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 10 }}>{q.o.map((o, k) => <div key={k} className="small" style={{ padding: '7px 10px', borderRadius: 9, background: k === q.a ? 'var(--greenL)' : 'var(--bg)', fontWeight: k === q.a ? 700 : 400 }}>{'ABCD'[k]}. {o}</div>)}</div>
            </div>
          ))}
        </>}
      </div>
      <Toast msg={toast} />
    </div>
  );
}

Object.assign(window, { AdminAccess, AdminBuilder, AdminSchedule, AdminGK, AdminMock });


/* ===== adminHome.jsx ===== */
/* Admin — Home screen content manager: banners, trending, offer, events */

const THEME_OPTS = [
  ['blue', 'Sky blue', '#0C63C4'],
  ['violet', 'Violet', '#5030C8'],
  ['amber', 'Amber', '#B4530C'],
  ['teal', 'Teal', '#0E7C86'],
  ['rose', 'Rose', '#A8225F'],
];

const TABS = [['banners', 'Course banners', 'play'], ['trending', 'Trending', 'chart'], ['offer', 'Offer strip', 'money'], ['events', 'Events list', 'cal']];

function ThemePick({ value, onChange }) {
  return (
    <div className="row" style={{ gap: 6 }}>
      {THEME_OPTS.map(([k, l, c]) => (
        <button key={k} onClick={() => onChange(k)} title={l}
          style={{ width: 26, height: 26, borderRadius: 8, background: c, outline: value === k ? '2px solid var(--ink)' : '1px solid var(--line)', outlineOffset: 2 }} />
      ))}
    </div>
  );
}

function ImageDrop({ value, onChange, label = 'Banner image' }) {
  const ref = useRef(null);
  const pick = (f) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => onChange(r.result);
    r.readAsDataURL(f);
  };
  return (
    <div className="field">
      <label>{label}</label>
      <div className="row" style={{ gap: 8 }}>
        <div style={{ width: 74, height: 46, borderRadius: 9, flex: 'none', overflow: 'hidden', border: '1px solid var(--line)', background: value ? `#EEF6FF center/cover url(${value})` : 'repeating-linear-gradient(45deg,#F1F5FA 0 6px,#E7EEF7 6px 12px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {!value && <Icon n="upload" s={15} c="var(--mut2)" />}
        </div>
        <div style={{ flex: 1 }}>
          <button className="btn sm ghost" onClick={() => ref.current && ref.current.click()}><Icon n="upload" s={13} />{value ? 'Replace' : 'Upload JPG / PNG'}</button>
          <input ref={ref} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => pick(e.target.files[0])} />
          {value && <button className="xs" style={{ color: 'var(--red)', fontWeight: 600, marginLeft: 8 }} onClick={() => onChange(null)}>Remove</button>}
          <div className="xs mut" style={{ marginTop: 4 }}>1600 × 700 px, under 300 KB. Optional — the gradient shows if empty.</div>
        </div>
      </div>
    </div>
  );
}

/* Which field lands where on the student card */
function FieldMap({ promo }) {
  const rows = [
    ['kicker', 'White pill, top-left of the banner', promo?.kicker],
    ['seats', 'Translucent pill, next to the kicker', promo?.seats],
    ['title', 'Large headline (24 px, bold)', promo?.title],
    ['sub', 'One line under the headline', promo?.sub],
    ['meta', 'Bottom-left small line (date · hours · faculty)', promo?.meta],
    ['cta', 'Play disc, bottom-right — opens the demo sheet', promo?.cta],
    ['link', 'YouTube live link played inside the demo sheet', promo?.link ? 'unlisted/live URL set' : 'not set — demo plays a placeholder'],
    ['img', 'Background photo behind the gradient tint', promo?.img ? 'uploaded' : 'none — gradient only'],
  ];
  return (
    <div className="card" style={{ padding: 16 }}>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}><b style={{ fontSize: 14 }}>Where each field appears</b><span className="chip blue">Student home</span></div>
      <div className="xs mut" style={{ marginBottom: 12 }}>Same order on every banner, so the card never jumps around.</div>
      <div style={{ borderTop: '1px solid var(--line2)' }}>
        {rows.map(([k, where, val]) => (
          <div key={k} style={{ display: 'grid', gridTemplateColumns: '96px 1fr', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--line2)' }}>
            <code className="mono xs" style={{ color: 'var(--blue)', fontWeight: 600 }}>{k}</code>
            <div>
              <div className="xs" style={{ color: 'var(--ink2)' }}>{where}</div>
              <div className="xs" style={{ color: val ? 'var(--ink)' : 'var(--mut2)', fontWeight: 600, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{val || '—'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Live device preview of the banner */
function BannerPreview({ promo }) {
  const th = THEMES[promo.theme] || THEMES.blue;
  return (
    <div className="card" style={{ padding: 14, background: 'var(--blueXL)' }}>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}><span className="lbl">Preview</span><span className="xs mut">392 px phone</span></div>
      <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 20, padding: 16, minHeight: 152, display: 'flex', alignItems: 'flex-end', background: `linear-gradient(140deg, ${th[0]}, ${th[1]})`, color: '#fff', boxShadow: '0 10px 26px rgba(16,84,160,.22)' }}>
        {promo.img && <span style={{ position: 'absolute', inset: 0, backgroundImage: `url(${promo.img})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: .55 }} />}
        <span className="promo-glow" /><span className="promo-ring" />
        <span className="promo-body">
          <span className="row" style={{ gap: 6, marginBottom: 10 }}>
            <span className="chip" style={{ background: 'rgba(255,255,255,.9)', color: th[0], height: 21 }}><span className="pulse" style={{ width: 6, height: 6, borderRadius: 3, background: th[0], display: 'inline-block' }} />{promo.kicker || 'Kicker'}</span>
            {promo.seats && <span className="chip" style={{ background: 'rgba(255,255,255,.18)', color: '#fff', height: 21 }}>{promo.seats}</span>}
          </span>
          <span style={{ display: 'block', fontSize: 21, fontWeight: 800, letterSpacing: '-.025em', lineHeight: 1.15 }}>{promo.title || 'Banner title'}</span>
          <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(255,255,255,.82)', marginTop: 4, lineHeight: 1.4 }}>{promo.sub}</span>
          <span className="row" style={{ gap: 8, marginTop: 12, justifyContent: 'space-between' }}>
            <span className="xs" style={{ color: 'rgba(255,255,255,.85)', fontWeight: 600 }}>{promo.meta}</span>
            <span className="promo-play"><Icon n="play" s={13} fill="#fff" c="#fff" /></span>
          </span>
        </span>
      </div>
      {!promo.live && <div className="xs" style={{ color: 'var(--red)', fontWeight: 700, marginTop: 8, display: 'flex', gap: 5 }}><Icon n="info" s={13} />Hidden from students while switched off.</div>}
    </div>
  );
}

function AdminHome({ params }) {
  const { st, set } = useStore();
  const home = st.home || { promos: [], trending: [], events: [], offer: { headline: '', code: '', ends: '2026-11-30', note: '', live: true } };
  const [tab, setTab] = useState('banners');
  const [sel, setSel] = useState(home.promos[0]?.id);
  const [toast, showToast] = useToast();

  const patchHome = (fn) => set((s) => ({ ...s, home: fn(s.home) }));
  const patchPromo = (id, k) => patchHome((h) => ({ ...h, promos: h.promos.map((p) => (p.id === id ? { ...p, ...k } : p)) }));
  const patchTrending = (id, k) => patchHome((h) => ({ ...h, trending: h.trending.map((p) => (p.id === id ? { ...p, ...k } : p)) }));
  const patchEvent = (id, k) => patchHome((h) => ({ ...h, events: h.events.map((p) => (p.id === id ? { ...p, ...k } : p)) }));
  const moveArr = (arr, from, to) => { const a = [...arr]; const [x] = a.splice(from, 1); a.splice(to, 0, x); return a; };
  const cur = home.promos.find((p) => p.id === sel) || home.promos[0];
  const linkOk = !cur?.link || /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(cur.link);

  const addPromo = () => {
    const id = 'p' + Date.now();
    patchHome((h) => ({ ...h, promos: [...h.promos, { id, kicker: 'New course', title: 'Untitled banner', sub: '', meta: '', seats: '', cta: 'Watch live demo', link: '', theme: 'blue', img: null, live: false, teacher: '', topic: '' }] }));
    setSel(id); setTab('banners');
  };

  const banner = (
    <div className="grid" style={{ gridTemplateColumns: '272px 1fr 296px', gap: 14, alignItems: 'start' }}>
      <div className="card" style={{ padding: 8 }}>
        <div className="row" style={{ padding: '4px 6px 8px' }}><b style={{ flex: 1, fontSize: 13 }}>Banners ({home.promos.length})</b><button className="btn sm" onClick={addPromo}><Icon n="plus" s={13} />New</button></div>
        {home.promos.map((p, i) => (
          <div key={p.id} draggable onDragStart={(e) => e.dataTransfer.setData('t', i)} onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { const from = +e.dataTransfer.getData('t'); patchHome((h) => ({ ...h, promos: moveArr(h.promos, from, i) })); }}
            onClick={() => setSel(p.id)}
            className="row" style={{ gap: 8, padding: 8, borderRadius: 10, cursor: 'pointer', background: p.id === cur?.id ? 'var(--blueL)' : 'transparent' }}>
            <Icon n="drag" s={14} c="var(--mut2)" />
            <span style={{ width: 26, height: 26, borderRadius: 7, flex: 'none', background: `linear-gradient(140deg,${(THEMES[p.theme] || THEMES.blue)[0]},${(THEMES[p.theme] || THEMES.blue)[1]})` }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="xs" style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.title}</div>
              <div className="xs mut">{p.live ? 'Live on app' : 'Draft'}{p.link ? ' · has demo link' : ''}</div>
            </div>
          </div>
        ))}
        <div className="xs mut" style={{ padding: '8px 8px 2px', borderTop: '1px solid var(--line2)', marginTop: 6 }}>Drag to change the order students swipe through.</div>
      </div>

      {cur && (
        <div className="card" style={{ padding: 18 }}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
            <div><div className="xs mut" style={{ fontWeight: 700 }}>STUDENT HOME · CAROUSEL</div><b style={{ fontSize: 16 }}>{cur.title}</b></div>
            <div className="row" style={{ gap: 8 }}>
              <button className="btn sm ghost" onClick={() => patchPromo(cur.id, { live: !cur.live })}><Icon n={cur.live ? 'check' : 'x'} s={13} c={cur.live ? 'var(--green)' : 'var(--mut)'} />{cur.live ? 'Published' : 'Draft'}</button>
              <button className="btn sm" onClick={() => showToast('Banner saved · students see it on next open')}>Save</button>
            </div>
          </div>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field"><label>Kicker (top-left pill)</label><input className="inp" value={cur.kicker} onChange={(e) => patchPromo(cur.id, { kicker: e.target.value })} /></div>
            <div className="field"><label>Seats / urgency chip</label><input className="inp" value={cur.seats} onChange={(e) => patchPromo(cur.id, { seats: e.target.value })} placeholder="38 seats left" /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>Headline</label><input className="inp" value={cur.title} onChange={(e) => patchPromo(cur.id, { title: e.target.value })} /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>Sub-line</label><input className="inp" value={cur.sub} onChange={(e) => patchPromo(cur.id, { sub: e.target.value })} placeholder="Full syllabus in 90 days · bilingual" /></div>
            <div className="field"><label>Meta line (bottom-left)</label><input className="inp" value={cur.meta} onChange={(e) => patchPromo(cur.id, { meta: e.target.value })} placeholder="Starts 4 Dec · 120 hrs · Kaushik Sir" /></div>
            <div className="field"><label>Button label</label><input className="inp" value={cur.cta} onChange={(e) => patchPromo(cur.id, { cta: e.target.value })} /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>Live demo video link (YouTube)</label>
              <input className={'inp mono'} style={{ fontSize: 12.5, borderColor: linkOk ? undefined : 'var(--red)' }} value={cur.link} onChange={(e) => patchPromo(cur.id, { link: e.target.value })} placeholder="https://www.youtube.com/live/…" />
              <div className="xs" style={{ color: linkOk ? 'var(--mut)' : 'var(--red)', fontWeight: linkOk ? 400 : 700 }}>
                {linkOk ? 'Opens inside the demo sheet when a student taps the banner. Unlisted or live links only.' : 'That does not look like a YouTube link.'}
              </div>
            </div>
            <div className="field"><label>Colour theme</label><ThemePick value={cur.theme} onChange={(v) => patchPromo(cur.id, { theme: v })} /></div>
            <div className="field"><label>Teacher & topic (demo caption)</label><input className="inp" value={cur.teacher} onChange={(e) => patchPromo(cur.id, { teacher: e.target.value })} placeholder="Kaushik Sir" /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>What the demo covers</label><input className="inp" value={cur.topic} onChange={(e) => patchPromo(cur.id, { topic: e.target.value })} placeholder="Laws of Motion — the 3 traps in ADRE" /></div>
            <div style={{ gridColumn: '1 / -1' }}><ImageDrop value={cur.img} onChange={(v) => patchPromo(cur.id, { img: v })} /></div>
          </div>
          <div className="row" style={{ gap: 8, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--line2)' }}>
            <button className="btn sm ghost" onClick={() => { patchHome((h) => ({ ...h, promos: h.promos.filter((p) => p.id !== cur.id) })); setSel(home.promos.find((p) => p.id !== cur.id)?.id); }}><Icon n="trash" s={13} />Delete banner</button>
            <div style={{ flex: 1 }} />
            <span className="xs mut">{home.promos.filter((p) => p.live).length} of {home.promos.length} published</span>
          </div>
        </div>
      )}
      {cur && <div className="grid" style={{ gap: 12 }}>
        <BannerPreview promo={cur} />
        <FieldMap promo={cur} />
      </div>}
    </div>
  );

  return (
    <div style={{ position: 'relative' }}>
      <div className="seg light" style={{ marginBottom: 14, display: 'inline-flex' }}>
        {TABS.map(([k, l, ic]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><Icon n={ic} s={13} c={tab === k ? 'var(--ink)' : 'var(--mut)'} style={{ marginRight: 5, verticalAlign: '-2px' }} />{l}</button>)}
      </div>

      {tab === 'banners' && banner}

      {tab === 'trending' && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 340px', gap: 14, alignItems: 'start' }}>
          <div className="card" style={{ padding: 18 }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}><div><b style={{ fontSize: 15 }}>Trending this week</b><div className="xs mut">Horizontal row under the banners. Rank is automatic from the order below.</div></div><button className="btn sm" onClick={() => patchHome((h) => ({ ...h, trending: [...h.trending, { id: 't' + Date.now(), title: 'New course', meta: '0 lessons', learners: '0 learners', theme: 'blue', promoId: home.promos[0]?.id, live: true }] }))}><Icon n="plus" s={13} />Add</button></div>
            {home.trending.map((t, i) => (
              <div key={t.id} style={{ padding: '12px 0', borderTop: '1px solid var(--line2)' }}>
                <div className="row" style={{ gap: 8, marginBottom: 8 }}>
                  <span className="chip outline mono" style={{ height: 22, flex: 'none' }}>#{i + 1}</span>
                  <span style={{ width: 22, height: 22, borderRadius: 6, flex: 'none', background: `linear-gradient(140deg,${(THEMES[t.theme] || THEMES.blue)[0]},${(THEMES[t.theme] || THEMES.blue)[1]})` }} />
                  <input className="inp" style={{ height: 34, flex: 1, minWidth: 0, fontWeight: 600 }} value={t.title} onChange={(e) => patchTrending(t.id, { title: e.target.value })} placeholder="Course title" />
                  <div className="row" style={{ gap: 4, flex: 'none' }}>
                    <button className="ibtn" style={{ width: 28, height: 28 }} title="Move up" onClick={() => patchHome((h) => ({ ...h, trending: moveArr(h.trending, i, Math.max(0, i - 1)) }))}><Icon n="chevD" s={13} style={{ transform: 'rotate(180deg)' }} /></button>
                    <button className="ibtn" style={{ width: 28, height: 28 }} title="Move down" onClick={() => patchHome((h) => ({ ...h, trending: moveArr(h.trending, i, Math.min(h.trending.length - 1, i + 1)) }))}><Icon n="chevD" s={13} /></button>
                    <button className="ibtn" style={{ width: 28, height: 28 }} title={t.live ? 'Hide from students' : 'Publish'} onClick={() => patchTrending(t.id, { live: !t.live })}><Icon n={t.live ? 'check' : 'x'} s={13} c={t.live ? 'var(--green)' : 'var(--mut2)'} /></button>
                    <button className="ibtn" style={{ width: 28, height: 28 }} title="Delete" onClick={() => patchHome((h) => ({ ...h, trending: h.trending.filter((x) => x.id !== t.id) }))}><Icon n="trash" s={13} c="var(--red)" /></button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'center', paddingLeft: 30 }}>
                  <input className="inp" style={{ height: 32, fontSize: 12.5, minWidth: 0 }} value={t.meta} onChange={(e) => patchTrending(t.id, { meta: e.target.value })} placeholder="14 lessons · 6 h" />
                  <input className="inp" style={{ height: 32, fontSize: 12.5, minWidth: 0 }} value={t.learners} onChange={(e) => patchTrending(t.id, { learners: e.target.value })} placeholder="2.1k learners" />
                  <ThemePick value={t.theme} onChange={(v) => patchTrending(t.id, { theme: v })} />
                  <select className="inp" style={{ height: 32, fontSize: 12.5, gridColumn: '1 / 3', minWidth: 0 }} value={t.promoId || ''} onChange={(e) => patchTrending(t.id, { promoId: e.target.value })}>
                    <option value="">Opens… nothing</option>
                    {home.promos.map((p) => <option key={p.id} value={p.id}>Opens demo: {p.title}</option>)}
                  </select>
                  <span className="xs mut" style={{ textAlign: 'right' }}>{t.live ? 'Live' : 'Hidden'}</span>
                </div>
              </div>
            ))}
            <div className="xs mut" style={{ marginTop: 10 }}>Each card plays the banner's demo when tapped. The card colour is what students see in the thumbnail.</div>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <b style={{ fontSize: 14 }}>What students see</b>
            <div className="xs mut" style={{ margin: '4px 0 12px' }}>Four cards in a swipe row.</div>
            <TrendingCourses items={home.trending.filter((t) => t.live !== false).map((x) => { const th = THEMES[x.theme] || THEMES.blue; return { ...x, c1: th[0], c2: th[1] }; })} onOpen={() => {}} />
          </div>
        </div>
      )}

      {tab === 'offer' && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 360px', gap: 14, alignItems: 'start' }}>
          <div className="card" style={{ padding: 18 }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
              <div><b style={{ fontSize: 15 }}>Offer strip</b><div className="xs mut">The amber banner above the events list.</div></div>
              <button className="btn sm ghost" onClick={() => patchHome((h) => ({ ...h, offer: { ...(h.offer || {}), live: !(h.offer && h.offer.live !== false) } }))}><Icon n={home.offer.live !== false ? 'check' : 'x'} s={13} c={home.offer.live !== false ? 'var(--green)' : 'var(--mut)'} />{home.offer.live !== false ? 'Showing' : 'Hidden'}</button>
            </div>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="field" style={{ gridColumn: '1 / -1' }}><label>Headline</label><input className="inp" value={home.offer.headline} onChange={(e) => patchHome((h) => ({ ...h, offer: { ...h.offer, headline: e.target.value } }))} /></div>
              <div className="field"><label>Coupon code</label><input className="inp mono" value={home.offer.code} onChange={(e) => patchHome((h) => ({ ...h, offer: { ...h.offer, code: e.target.value.toUpperCase() } }))} /></div>
              <div className="field"><label>Ends on</label><input type="date" className="inp" value={home.offer.ends} onChange={(e) => patchHome((h) => ({ ...h, offer: { ...h.offer, ends: e.target.value } }))} /></div>
              <div className="field" style={{ gridColumn: '1 / -1' }}><label>Fine print</label><input className="inp" value={home.offer.note} onChange={(e) => patchHome((h) => ({ ...h, offer: { ...h.offer, note: e.target.value } }))} placeholder="applies to the next instalment" /></div>
            </div>
            <div className="xs mut" style={{ marginTop: 10, display: 'flex', gap: 6 }}><Icon n="info" s={13} />The strip hides itself automatically the day after the end date.</div>
          </div>
          <div className="card" style={{ padding: 14, background: 'var(--blueXL)' }}>
            <span className="lbl">Preview</span>
            <div style={{ marginTop: 10 }}><OffersEvents go={() => {}} offer={home.offer} events={[]} /></div>
          </div>
        </div>
      )}

      {tab === 'events' && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 340px', gap: 14, alignItems: 'start' }}>
          <div className="card" style={{ padding: 18 }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
              <div><b style={{ fontSize: 15 }}>Events list</b><div className="xs mut">Demo classes, doubt sessions, tests — shown under the offer.</div></div>
              <button className="btn sm" onClick={() => patchHome((h) => ({ ...h, events: [...h.events, { id: 'e' + Date.now(), title: 'New event', sub: '', icon: 'live', c: '#1A75BC', type: 'demo' }] }))}><Icon n="plus" s={13} />Add</button>
            </div>
            {home.events.map((e, i) => (
              <div key={e.id} className="row" style={{ gap: 8, padding: '10px 0', borderTop: '1px solid var(--line2)' }}>
                <span style={{ width: 30, height: 30, borderRadius: 9, flex: 'none', background: e.c + '18', color: e.c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n={e.icon} s={15} /></span>
                <div style={{ flex: 1, minWidth: 0, display: 'grid', gap: 6 }}>
                  <input className="inp" style={{ height: 32, fontSize: 13, fontWeight: 600, minWidth: 0 }} value={e.title} onChange={(ev) => patchEvent(e.id, { title: ev.target.value })} placeholder="Event title" />
                  <input className="inp" style={{ height: 30, fontSize: 12.5, minWidth: 0 }} value={e.sub} onChange={(ev) => patchEvent(e.id, { sub: ev.target.value })} placeholder="Sat 29 Nov · 6:00 PM · Kaushik Sir" />
                </div>
                <select className="inp" style={{ height: 32, width: 120, flex: 'none', fontSize: 12.5 }} value={e.type} onChange={(ev) => patchEvent(e.id, { type: ev.target.value, icon: ev.target.value === 'test' ? 'clip' : ev.target.value === 'session' ? 'cal' : 'live', c: ev.target.value === 'test' ? '#6D4FD3' : ev.target.value === 'session' ? '#1A75BC' : '#C2410C' })}>
                  <option value="demo">Demo class</option><option value="session">Doubt session</option><option value="test">Test</option>
                </select>
                <button className="ibtn" style={{ width: 28, height: 28, flex: 'none' }} onClick={() => patchHome((h) => ({ ...h, events: h.events.filter((x) => x.id !== e.id) }))}><Icon n="trash" s={13} c="var(--red)" /></button>
              </div>
            ))}
            <div className="xs mut" style={{ marginTop: 10 }}>Rows open My Batch (demo, session) or Mock tests (test) when tapped.</div>
          </div>
          <div className="card" style={{ padding: 14, background: 'var(--blueXL)' }}>
            <span className="lbl">Preview</span>
            <div style={{ marginTop: 10 }}><OffersEvents go={() => {}} offer={home.offer} events={home.events} /></div>
          </div>
        </div>
      )}

      <Toast msg={toast} />
    </div>
  );
}

Object.assign(window, { AdminHome, ThemePick, ImageDrop, THEME_OPTS });


/* ===== journey.jsx ===== */
/* Student — Guided Journey (3 style variants · full + trial plan) */

function useJ() {
  const { st, set } = useStore();
  const j = st.journey;
  const trial = j.viewAs === 'trial';
  const key = trial ? 'trialMe' : 'me';
  const m = j[key];
  const setM = (fn) => set((s) => ({ ...s, journey: { ...s.journey, [key]: fn(s.journey[key]) } }));
  const setJ = (fn) => set((s) => ({ ...s, journey: fn(s.journey) }));
  const stages = trial ? SD.J.STAGES_TRIAL : SD.J.STAGES_FULL;
  const co = trial ? SD.J.COHORT_TRIAL : SD.J.COHORT_FULL;
  const behind = co.counts.slice(0, m.stage - 1).reduce((a, b) => a + b, 0) / co.total;
  const mins = SD.J.todayMin(m);
  const win = SD.J.INTAKE.windows.find((w) => w[0] === m.intake.window) || SD.J.INTAKE.windows[1];
  return { st, set, j, m, setM, setJ, trial, stages, co, behind, here: co.counts[m.stage - 1], stuck: co.stuck[m.stage - 1], mins, win };
}

function useTaskDone() {
  const J = useJ();
  const [toast, show] = useToast();
  const done = (t) => {
    if (t.done) return;
    J.setM((m) => {
      const tasks = m.tasks.map((x) => (x.id === t.id ? { ...x, done: true, fresh: true } : x));
      const before = SD.J.todayMin(m), after = before + t.mins;
      const bonus = !m.bonusToday && before < m.target && after >= m.target ? J.j.earn.daily : 0;
      const hist = [{ t: t.title, c: t.coins, at: 'just now' }, ...(bonus ? [{ t: 'Daily target met', c: bonus, at: 'just now' }] : []), ...m.history];
      return { ...m, tasks, coins: m.coins + t.coins + bonus, bonusToday: m.bonusToday || !!bonus, stagePct: Math.min(0.98, m.stagePct + 0.04), history: hist };
    });
    show(`+${t.coins} coins · ${t.title.split('·')[0].trim()} done`);
  };
  return [done, toast];
}

/* ---------- small shared pieces ---------- */
const TASK_IC = { video: ['play', '#1A75BC'], practice: ['clip', '#7A4FD6'], boost: ['target', '#C2410C'], read: ['book', '#0E7490'], quiz: ['spark', '#15924A'] };

function CoinPill({ n, onClick, dark }) {
  return <button onClick={onClick} className="row" style={{ gap: 6, height: 32, padding: '0 11px 0 7px', borderRadius: 16, background: dark ? 'rgba(255,255,255,.16)' : 'var(--amberL)', color: dark ? '#fff' : '#8A5300', fontWeight: 800, fontSize: 13.5 }}><span className="coin" />{n}</button>;
}

function CheckBtn({ done, onClick, c = 'var(--green)' }) {
  return <button onClick={onClick} aria-label="mark done" style={{ width: 26, height: 26, borderRadius: 13, flex: 'none', border: '2px solid ' + (done ? c : 'var(--line)'), background: done ? c : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{done && <Icon n="check" s={14} w={3} c="#fff" />}</button>;
}

function TaskRow({ t, go, onDone, first, showTime }) {
  const [ic, c] = TASK_IC[t.kind] || TASK_IC.video;
  return (
    <div className={'row' + (t.fresh ? ' hl' : '')} style={{ padding: '12px 14px', borderTop: first ? 0 : '1px solid var(--line2)', gap: 12, opacity: t.done ? 0.62 : 1 }}>
      <CheckBtn done={t.done} onClick={() => onDone(t)} />
      <button onClick={() => t.go && !t.done && go(t.go[0], t.go[1])} style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
        <div className="row" style={{ gap: 6 }}><Icon n={ic} s={13} c={c} w={2.4} /><span className="xs" style={{ color: c, fontWeight: 700 }}>{showTime ? t.at : ({ video: 'Video', practice: 'Practice', boost: 'Weak-subject booster', read: 'Read', quiz: 'Quiz' })[t.kind]}</span>{t.moved && !t.done && <span className="xs mut">· moved from {t.moved}</span>}</div>
        <div style={{ fontWeight: 700, fontSize: 13.5, lineHeight: 1.3, marginTop: 2, textDecoration: t.done ? 'line-through' : 'none' }}>{t.title}</div>
        <div className="xs mut">{t.meta}</div>
      </button>
      <span className="row xs" style={{ gap: 4, fontWeight: 800, color: t.done ? 'var(--mut2)' : '#8A5300' }}><span className="coin sm" />+{t.coins}</span>
    </div>
  );
}

function ReplanBanner({ m, onOpen, tone = 'light' }) {
  if (!m.replan || !m.replan.pending) return null;
  return (
    <button onClick={onOpen} className="card" style={{ width: '100%', textAlign: 'left', padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'center', background: 'var(--greenXL)', borderColor: '#C8EBDA' }}>
      <div style={{ width: 36, height: 36, borderRadius: 11, background: 'var(--greenL)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n="shuffle" s={17} /></div>
      <div style={{ flex: 1 }}><b style={{ fontSize: 13.5 }}>Week re-planned</b><div className="xs mut">{m.replan.changes.length} tasks moved, nothing lost.</div></div>
      <Icon n="chevR" s={16} c="var(--mut2)" />
    </button>
  );
}

/*
 * ReplanAction — the student's own "we're re-planning your week" control.
 * Renders nothing while the week is on plan. Two intensities, driven by SD.J.planState:
 *   review → a quiet dashed row (the week is slipping a little)
 *   alert  → an amber, highlighted call to action (2+ missed days, or heavy drift)
 */
function ReplanAction({ m, j, onOpen }) {
  const s = SD.J.planState(m, j);
  const justRepaired = !!(m.replan && m.replan.activated && !m.replan.dismissed);
  if (justRepaired && (s.mode === 'quiet' || s.mode === 'done')) return null;
  if (s.mode === 'quiet' || s.mode === 'done') {
    /* On plan, or already repaired for this week: no prompt — a green line instead.
       This is the "appears only when you are moving out of the plan" rule. */
    return (
      <div className="row" style={{ margin: '0 13px', padding: '9px 11px', borderRadius: 13, background: 'var(--greenXL)', border: '1px solid #D6EEE1', gap: 8 }}>
        <Icon n="check" s={13} w={3} c="var(--green)" />
        <span className="xs" style={{ color: '#2C6249', fontWeight: 600 }}>{s.mode === 'done' ? 'Week repaired · re-planning is off until you slip again' : 'On plan · re-planning stays off until you slip'}</span>
      </div>
    );
  }
  const alert = s.mode === 'alert';
  return (
    <div style={{ padding: '11px 13px 0' }}>
      <div className={'replan ' + s.mode} style={{ display: 'block', marginTop: 0 }}>
        <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
          <div className="ico"><Icon n="shuffle" s={16} c={alert ? '#8A5A00' : 'var(--blue)'} /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 13.5, letterSpacing: '-.01em', lineHeight: 1.25 }}>{alert ? (s.flagged ? 'We re-planned your week' : 'Re-plan your week?') : 'Week is slipping'}</div>
            <div className="xs" style={{ color: alert ? '#7A5A16' : 'var(--mut)', marginTop: 3, lineHeight: 1.4 }}>
              {s.flagged ? 'Your auto re-plan is ready to look at · nothing is locked' : <>{s.missedDays ? `${s.missedDays} missed day${s.missedDays > 1 ? 's' : ''}` : 'Behind target today'}
              {s.movedOpen ? ` · ${s.movedOpen} task${s.movedOpen > 1 ? 's' : ''} already pushed` : ''} · spread it out, lose nothing.</>}
            </div>
          </div>
        </div>
        <button className="go" style={{ width: '100%', justifyContent: 'center', marginTop: 9, height: 34 }} onClick={onOpen}>
          <Icon n="shuffle" s={12} c="#fff" />{s.flagged ? 'Review the new week' : alert ? 'Re-plan my week' : 'Fix the rest of the week'}
        </button>
      </div>
    </div>
  );
}

/* confirmation strip after a student-activated re-plan */
function ReplanDone({ m, onUndo, onOpen }) {
  const r = m.replan || {};
  if (!r.activated || r.dismissed) return null;
  return (
    <div className="row" style={{ marginTop: 10, padding: '10px 12px', borderRadius: 16, background: 'var(--greenXL)', border: '1px solid #C8EBDA', gap: 10 }}>
      <div style={{ width: 30, height: 30, borderRadius: 10, background: 'var(--greenL)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n="check" s={15} w={2.8} /></div>
      <button onClick={onOpen} style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
        <b style={{ fontSize: 13 }}>Week re-planned just now</b>
        <div className="xs mut">{(r.changes || []).length} tasks spread over the next few days</div>
      </button>
      <button className="xs" style={{ fontWeight: 800, color: 'var(--green)' }} onClick={onUndo}>Undo</button>
    </div>
  );
}

/*
 * PlanCard — "Today's plan" is the spine of the Journey screen: it carries the day's
 * target, the task list, the re-plan action and the way out ("can't study today").
 */
function PlanCard({ m, j, go, onDone, onReplan, onReason, onUndo, showTime, children, win }) {
  const done = m.tasks.filter((t) => t.done).length, total = m.tasks.length;
  const mins = SD.J.todayMin(m), left = Math.max(0, m.target - mins), pct = Math.min(1, mins / m.target);
  const hit = mins >= m.target;
  return (
    <div className="plan" style={{ marginTop: 12 }}>
      <div className="plan-head">
        <div className="bloom" />
        <div className="row" style={{ position: 'relative', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="plan-eyebrow">Today’s plan</div>
            <div className="plan-title">{hit ? 'Target reached' : SD.J.fmtH(left) + ' left today'}</div>
            <div className="xs mut" style={{ marginTop: 3 }}>{done} of {total} tasks{win ? ' · ' + win[1].toLowerCase() + ' block' : ''}</div>
          </div>
          <Ring v={pct} s={62} w={6} c={hit ? 'var(--green)' : 'var(--blue)'}>{(pct * 100).toFixed(0) + '%'}</Ring>
        </div>
        <div style={{ position: 'relative', marginTop: 11 }}><Bar v={pct} c={hit ? 'var(--green)' : 'var(--blue)'} h={6} /></div>
        <div className="row xs mut" style={{ position: 'relative', justifyContent: 'space-between', marginTop: 5 }}><span>{SD.J.fmtH(mins)} of {SD.J.fmtH(m.target)}</span><span>{hit ? 'bonus time' : Math.round(pct * 100) + '% of target'}</span></div>
      </div>
      <ReplanAction m={m} j={j} onOpen={onReplan} />
      <ReplanDone m={m} onOpen={onReplan} onUndo={onUndo} />
      <div style={{ padding: children ? '10px 12px 12px' : 0 }}>{children}</div>
      <div className="plan-foot">
        <span className="xs" style={{ fontWeight: 700, color: 'var(--ink2)' }}>{done}/{total} done · <span style={{ color: '#8A5A00' }}>+{m.tasks.filter((t) => t.done).reduce((a, t) => a + t.coins, 0)} coins</span></span>
        <button className="plan-link" onClick={onReason}><Icon n="msg" s={13} />Can’t study today?</button>
      </div>
    </div>
  );
}

function CohortBar({ co, stage, stages }) {
  const max = Math.max(...co.counts);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${stages.length},1fr)`, gap: 6, alignItems: 'end', height: 92 }}>
      {co.counts.map((c, i) => {
        const me = i + 1 === stage;
        return (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
            {me && <span className="xs" style={{ fontWeight: 800, color: 'var(--blue)' }}>You</span>}
            <div style={{ width: '100%', height: Math.max(6, (c / max) * 62), borderRadius: '6px 6px 2px 2px', background: me ? 'var(--blue)' : i + 1 < stage ? 'var(--blueL)' : 'var(--line2)', position: 'relative' }}>
              {co.stuck[i] > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: Math.max(3, (co.stuck[i] / max) * 62), background: me ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.06)', borderRadius: '6px 6px 0 0' }} />}
            </div>
            <span className="xs mut mono" style={{ fontSize: 10 }}>S{i + 1}</span>
          </div>
        );
      })}
    </div>
  );
}

function WeekBars({ week, target, compact }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', height: compact ? 64 : 84, position: 'relative' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 16 + (compact ? 48 : 68) * Math.min(1, target / (target * 1.3)), borderTop: '1.5px dashed var(--mut2)', opacity: 0.6 }} />
      {week.map(([d, v], i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
          <div style={{ width: '100%', maxWidth: 30, height: v == null ? 4 : Math.max(4, (compact ? 48 : 68) * Math.min(1.3, v / target) / 1.3), borderRadius: '5px 5px 2px 2px', background: v == null ? 'var(--line)' : v === 0 ? 'var(--line)' : v >= target ? 'var(--green)' : 'var(--blue2)', border: v == null ? '1px dashed var(--mut2)' : 0 }} />
          <span className="xs mut" style={{ fontSize: 10 }}>{d}</span>
        </div>
      ))}
    </div>
  );
}

function TrialUpgrade({ m }) {
  return (
    <div className="card" style={{ padding: 16, marginTop: 14, background: 'linear-gradient(135deg,#FFF6E4,#FFFFFF)', borderColor: '#F7D9A0' }}>
      <div className="row" style={{ gap: 8 }}><span className="chip amber">Free trial · day {m.day} of 7</span></div>
      <div style={{ fontWeight: 800, fontSize: 16, margin: '8px 0 4px' }}>Your full plan is ready: 6 stages to APSC CCE</div>
      <div className="small mut tw">Paid batches unlock the full journey: daily targets, tuned mock tests, coins for 1:1 doubt slots and a counselor who checks in on your scores.</div>
      <button className="btn amber block sm" style={{ marginTop: 12 }}>See ADRE 3.0 · Batch II</button>
    </div>
  );
}

/* ---------- Variant A · Calm dashboard ---------- */
function JourneyCalm({ go, web, J, onDone, openReplan, openReason, onUndo }) {
  const { m, stages, behind, here, stuck, mins, win, co, trial, j } = J;
  const s = stages[m.stage - 1];
  const hero = (
    <div className="hero" style={{ padding: web ? '22px 24px' : '4px 18px 20px', borderRadius: web ? 20 : 0 }}>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ flex: 1, minWidth: 0, paddingRight: 10 }}><div className="mut xs">{trial ? 'Trial journey · 7 days' : 'Your journey · APSC CCE 2027'}</div><div style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-.015em', lineHeight: 1.25, marginTop: 2 }}>Stage {m.stage} · {s.title}</div></div>
          <CoinPill n={m.coins} dark onClick={() => go('coins')} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${stages.length},1fr)`, gap: 4 }}>
          {stages.map((x) => <div key={x.n} style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,.22)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', width: x.n < m.stage ? '100%' : x.n === m.stage ? m.stagePct * 100 + '%' : 0, background: x.n < m.stage ? '#fff' : 'var(--amber)' }} /></div>)}
        </div>
        <div className="row xs" style={{ justifyContent: 'space-between', marginTop: 6, color: 'var(--onblue)' }}><span>{s.sub}</span><span>{Math.round(m.stagePct * 100)}% of stage</span></div>
        <div style={{ marginTop: 14, background: 'rgba(255,255,255,.13)', borderRadius: 12, padding: '10px 12px', fontSize: 13.5, fontWeight: 600 }}>
          You're at Stage {m.stage} of {stages.length} · <b style={{ color: '#D8F5E6' }}>{Math.round(behind * 100)}% of the batch is behind you</b>
        </div>
      </div>
    </div>
  );
  const body = (
    <div style={{ padding: web ? 0 : '16px 16px 24px', display: 'flex', flexDirection: 'column', gap: 0 }}>
      <PlanCard m={m} j={j} go={go} onDone={onDone} onReplan={openReplan} onReason={openReason} onUndo={onUndo} win={win}>
        <div className="card" style={{ overflow: 'hidden', boxShadow: 'none', borderColor: 'var(--line2)' }}>{m.tasks.map((t, i) => <TaskRow key={t.id} t={t} go={go} onDone={onDone} first={!i} />)}</div>
      </PlanCard>
      <div className="sec-t"><h3>Where the batch is</h3><span className="small mut">{co.total.toLocaleString('en-IN')} students</span></div>
      <div className="card" style={{ padding: 16 }}>
        <CohortBar co={co} stage={m.stage} stages={stages} />
        <div className="divider" style={{ margin: '12px 0' }} />
        <div className="row small" style={{ justifyContent: 'space-between' }}><span className="mut">On your stage now</span><b>{here.toLocaleString('en-IN')}</b></div>
        {stuck > 0 && <div className="row small" style={{ justifyContent: 'space-between', marginTop: 4 }}><span className="mut">Stuck here 5+ days</span><b>{stuck}</b></div>}
      </div>
      <div className="sec-t"><h3>This week</h3><span className="small mut">dashed line = target</span></div>
      <div className="card" style={{ padding: '14px 16px' }}><WeekBars week={m.week.map(([d, v], i) => (i === m.week.length - 1 ? [d, mins] : [d, v]))} target={m.target} /></div>
      {trial && <TrialUpgrade m={m} />}
    </div>
  );
  return web ? <div style={{ display: 'grid', gap: 16 }}>{hero}{body}</div> : <div className="scroll"><StatusBar />{hero}{body}</div>;
}

/* ---------- Variant B · Game ladder ---------- */
function JourneyLadder({ go, web, J, onDone, openReplan, openReason, onUndo }) {
  const { m, stages, behind, co, mins, trial, j } = J;
  const open = m.tasks.filter((t) => !t.done);
  const bonusLeft = Math.max(0, m.target - mins);
  const hero = (
    <div style={{ background: 'linear-gradient(165deg,#0F3A66 0%,#1F87E5 100%)', color: '#fff', padding: web ? '22px 24px' : '4px 18px 22px', borderRadius: web ? 20 : 0, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', right: -40, bottom: -60, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle,rgba(245,165,36,.35),transparent 70%)' }} />
      <div style={{ position: 'relative' }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="chip" style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}><Icon n="trophy" s={12} />Ahead of {Math.round(behind * 100)}%</span>
          <button className="ibtn dark" onClick={openReason} title="Can't study today?"><Icon n="msg" s={16} /></button>
        </div>
        <button onClick={() => go('coins')} className="row" style={{ gap: 12, marginTop: 14, color: '#fff' }}>
          <span className="coin xl" />
          <div style={{ textAlign: 'left' }}><div style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1 }}>{m.coins}</div><div className="xs" style={{ color: 'var(--onblue)' }}>coins · tap to spend</div></div>
        </button>
        <div style={{ marginTop: 16, background: 'rgba(255,255,255,.1)', borderRadius: 14, padding: '10px 12px' }}>
          <div className="row xs" style={{ justifyContent: 'space-between', marginBottom: 6 }}><span style={{ fontWeight: 700 }}><Icon n="gift" s={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />Daily chest · +{J.j.earn.daily}</span><span style={{ color: 'var(--onblue)' }}>{bonusLeft ? SD.J.fmtH(bonusLeft) + ' to open' : 'Opened!'}</span></div>
          <Bar v={mins / m.target} c="var(--amber)" h={7} />
        </div>
      </div>
    </div>
  );
  const quests = (
    <>
      <PlanCard m={m} j={j} go={go} onDone={onDone} onReplan={openReplan} onReason={openReason} onUndo={onUndo}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
          {m.tasks.map((t) => {
            const [ic, c] = TASK_IC[t.kind];
            return (
              <div key={t.id} className={'card' + (t.fresh ? ' hl' : '')} style={{ padding: 11, display: 'flex', flexDirection: 'column', gap: 7, opacity: t.done ? 0.58 : 1, borderColor: t.done ? 'var(--line2)' : c + '33', boxShadow: 'none' }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <div style={{ width: 30, height: 30, borderRadius: 10, background: c + '14', color: c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n={t.done ? 'check' : ic} s={15} w={2.4} /></div>
                  <span className="row xs" style={{ gap: 3, fontWeight: 800, color: '#8A5A00' }}><span className="coin sm" />{t.coins}</span>
                </div>
                <button onClick={() => t.go && !t.done && go(t.go[0], t.go[1])} style={{ textAlign: 'left', flex: 1 }}><div style={{ fontWeight: 700, fontSize: 12.5, lineHeight: 1.3 }}>{t.title}</div><div className="xs mut" style={{ marginTop: 2 }}>{t.meta}</div></button>
                <button onClick={() => onDone(t)} disabled={t.done} className="btn sm" style={{ height: 28, fontSize: 12, background: t.done ? 'var(--line2)' : c, color: t.done ? 'var(--mut)' : '#fff', boxShadow: 'none' }}>{t.done ? 'Collected' : 'Mark done'}</button>
              </div>
            );
          })}
        </div>
      </PlanCard>
    </>
  );
  const ladder = (
    <>
      <div className="sec-t"><h3>The climb</h3><span className="small mut">{co.total.toLocaleString('en-IN')} climbing</span></div>
      <div className="card" style={{ padding: '14px 16px' }}>
        {[...stages].reverse().map((x, i, arr) => {
          const done = x.n < m.stage, cur = x.n === m.stage;
          return (
            <div key={x.n} className="row" style={{ alignItems: 'stretch', gap: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 46 }}>
                <div style={{ width: 2, flex: 1, background: i === 0 ? 'transparent' : done || cur ? 'var(--blue)' : 'var(--line)' }} />
                {cur ? <Ring v={m.stagePct} s={46} w={5} c="var(--amber)"><Avatar name="Ankita Bora" s={30} /></Ring>
                  : <div style={{ width: 30, height: 30, borderRadius: 15, background: done ? 'var(--blue)' : '#fff', border: done ? 0 : '2px solid var(--line)', color: done ? '#fff' : 'var(--mut2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12, margin: '8px 0' }}>{done ? <Icon n="check" s={14} w={3} /> : x.n === arr[0].n ? <Icon n="trophy" s={14} /> : x.n}</div>}
                <div style={{ width: 2, flex: 1, background: i === arr.length - 1 ? 'transparent' : done || cur ? 'var(--blue)' : 'var(--line)' }} />
              </div>
              <div style={{ flex: 1, padding: '10px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1 }}><div style={{ fontWeight: cur ? 800 : 600, fontSize: cur ? 14.5 : 13, color: x.n > m.stage ? 'var(--mut)' : 'var(--ink)' }}>{x.title}</div><div className="xs mut">{cur ? Math.round(m.stagePct * 100) + '% · ' + x.sub : x.len}</div></div>
                <span className={'chip' + (cur ? ' blue' : '')} style={{ height: 22, fontSize: 10.5 }}><Icon n="users" s={11} />{co.counts[x.n - 1].toLocaleString('en-IN')}</span>
              </div>
            </div>
          );
        })}
      </div>
      {trial && <TrialUpgrade m={m} />}
    </>
  );
  const body = <div style={{ padding: web ? 0 : '16px 16px 24px' }}>{quests}{ladder}</div>;
  return web ? <div style={{ display: 'grid', gap: 16 }}>{hero}{body}</div> : <div className="scroll"><StatusBar />{hero}{body}</div>;
}

/* ---------- Variant C · Strict coach ---------- */
function JourneyCoach({ go, web, J, onDone, openReplan, openReason, onUndo }) {
  const { m, stages, behind, here, stuck, mins, win, trial, j } = J;
  const left = Math.max(0, m.target - mins);
  const hero = (
    <div style={{ background: 'var(--deep)', color: '#fff', padding: web ? '22px 24px' : '4px 18px 20px', borderRadius: web ? 20 : 0 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="mono xs" style={{ letterSpacing: '.1em', color: '#8FC6F5' }}>TONIGHT · {win[2]}</span>
        <CoinPill n={m.coins} dark onClick={() => go('coins')} />
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1, marginTop: 14 }}>{left ? SD.J.fmtH(left) : 'Done'}</div>
      <div className="small" style={{ color: '#B9DBF7', marginTop: 4 }}>{left ? `left to reach your ${SD.J.fmtH(m.target)} target` : 'Target reached. Anything more is a bonus.'}</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.ceil(m.target / 15)},1fr)`, gap: 2, marginTop: 14 }}>
        {Array.from({ length: Math.ceil(m.target / 15) }).map((_, i) => <i key={i} style={{ height: 10, borderRadius: 2, background: i * 15 < mins ? 'var(--amber)' : 'rgba(255,255,255,.14)' }} />)}
      </div>
      <div className="row xs" style={{ justifyContent: 'space-between', marginTop: 6, color: '#8FC6F5' }}><span>{SD.J.fmtH(mins)} done</span><span>Stage {m.stage}/{stages.length} · ahead of {Math.round(behind * 100)}%</span></div>
    </div>
  );
  const body = (
    <div style={{ padding: web ? 0 : '16px 16px 24px' }}>
      <PlanCard m={m} j={j} go={go} onDone={onDone} onReplan={openReplan} onReason={openReason} onUndo={onUndo} showTime win={win}>
        <div className="card" style={{ overflow: 'hidden', boxShadow: 'none', borderColor: 'var(--line2)' }}>{m.tasks.map((t, i) => <TaskRow key={t.id} t={t} go={go} onDone={onDone} first={!i} showTime />)}</div>
      </PlanCard>
      <div className="lbl" style={{ margin: '18px 0 8px' }}>From your coach</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {m.nudges.map((n, i) => (
          <div key={i} className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 9, background: 'var(--blueL)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n="bell" s={14} /></div>
            <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: '4px 14px 14px 14px', padding: '8px 11px', fontSize: 13, lineHeight: 1.4, flex: 1 }}>{n.text}<div className="xs mut" style={{ marginTop: 3 }}>{n.at}</div></div>
          </div>
        ))}
        {m.paused && <div className="xs mut" style={{ textAlign: 'center', padding: 6 }}>Reminders paused for today — reason received.</div>}
      </div>
      <div className="sec-t"><h3>Last 7 days</h3><span className="small mut">{m.week.filter(([, v]) => v != null && v >= m.target).length} on target</span></div>
      <div className="card" style={{ padding: '14px 16px' }}>
        <WeekBars compact week={m.week.map(([d, v], i) => (i === m.week.length - 1 ? [d, mins] : [d, v]))} target={m.target} />
        <div className="divider" style={{ margin: '12px 0' }} />
        <div className="small tw" style={{ lineHeight: 1.5 }}><b>{Math.round(behind * 100)}%</b> of the batch is behind you. <b>{here.toLocaleString('en-IN')}</b> are on Stage {m.stage}{stuck ? <>, and <b>{stuck}</b> of them haven't moved in 5 days</> : ''}.</div>
      </div>
      {trial && <TrialUpgrade m={m} />}
    </div>
  );
  return web ? <div style={{ display: 'grid', gap: 16 }}>{hero}{body}</div> : <div className="scroll"><StatusBar />{hero}{body}</div>;
}

/* ---------- Journey screen (router for variants + sheets) ---------- */
function StudentJourney({ go, web }) {
  const J = useJ();
  const [onDone, toast] = useTaskDone();
  const [sheet, setSheet] = useState(null);
  const [toast2, show2] = useToast();
  /* Undo a student-activated re-plan: restores the pre-re-plan plan and clears the flag. */
  const undoReplan = () => {
    J.setM((m) => ({ ...m, tasks: m.tasks.map((t) => ({ ...t, moved: undefined })), replan: { ...m.replan, activated: false, pending: false, dismissed: true } }));
    show2('Re-plan undone · your week is back to how it was');
  };
  if (!SD.J.enabledFor(J.j, 'S1') && !J.trial) return (
    <>{!web && <StatusBar />}<div className="hdr"><h2>Journey</h2></div>
      <Empty icon="route" title="The guided journey isn't on for you yet" sub={J.j.gate.mode === 'anyone' ? 'Start it from the card on Home.' : 'Your admin turns it on per student. Home is your landing screen until then.'} />
      <div style={{ textAlign: 'center' }}><button className="btn sm ghost" onClick={() => go('home')}>Go to Home</button></div></>
  );
  if (!J.m.intake || J.m.needsIntake) return <JourneyIntake go={go} web={web} />;
  const V = { calm: JourneyCalm, ladder: JourneyLadder, coach: JourneyCoach }[J.j.style] || JourneyCalm;
  return (
    <>
      <V go={go} web={web} J={J} onDone={onDone} onUndo={undoReplan} openReplan={() => setSheet('replan')} openReason={() => setSheet('reason')} />
      {sheet === 'replan' && <ReplanSheet J={J} onClose={() => setSheet(null)} />}
      {sheet === 'reason' && <ReasonSheet J={J} onClose={(msg) => { setSheet(null); if (msg) show2(msg); }} />}
      <Toast msg={toast || toast2} />
    </>
  );
}

/* Home card when access mode = "Anyone" and the student hasn't joined yet */
function JourneyOptIn({ go, web }) {
  const { st, set } = useStore();
  const j = st.journey;
  if (!j.live || j.gate.mode !== 'anyone' || SD.J.enabledFor(j, 'S1')) return null;
  const join = () => { set((s) => ({ ...s, journey: { ...s.journey, optedIn: [...s.journey.optedIn, 'S1'], me: { ...s.journey.me, needsIntake: true } } })); go('journey'); };
  return (
    <button onClick={join} className="card" style={{ width: '100%', marginTop: web ? 0 : 14, padding: 14, display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', borderColor: '#CFE5FB', background: 'linear-gradient(120deg,#EAF5FF,#fff)' }}>
      <div style={{ width: 42, height: 42, borderRadius: 13, background: 'var(--blue)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n="route" s={20} /></div>
      <div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>Start your guided journey</b><div className="xs mut">7 questions → a daily plan built for you. Earn coins as you go.</div></div>
      <span className="chip navy">Start</span>
    </button>
  );
}

Object.assign(window, { useJ, StudentJourney, JourneyOptIn, CoinPill, TASK_IC, CheckBtn, PlanCard, ReplanAction });


/* ===== journey2.jsx ===== */
/* Student — Journey intake, re-plan sheet, reason sheet, coins wallet */

function OptCard({ on, onClick, title, sub, right }) {
  return (
    <button onClick={onClick} className="row" style={{ width: '100%', textAlign: 'left', padding: '13px 14px', borderRadius: 14, border: '1.5px solid ' + (on ? 'var(--blue)' : 'var(--line)'), background: on ? 'var(--blueXL)' : '#fff', gap: 12 }}>
      <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{title}</div>{sub && <div className="xs mut">{sub}</div>}</div>
      {right}
      <span style={{ width: 20, height: 20, borderRadius: 10, border: '2px solid ' + (on ? 'var(--blue)' : 'var(--line)'), background: on ? 'var(--blue)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{on && <Icon n="check" s={11} w={3.4} c="#fff" />}</span>
    </button>
  );
}

function JourneyIntake({ go, web }) {
  const J = useJ();
  const I = SD.J.INTAKE;
  const [step, setStep] = useState(0);
  const [a, setA] = useState({ motive: null, exam: 'APSC CCE', attempt: null, examDate: '2027-03-15', hours: 3, window: null, prior: { hslc: '', hs: '', grad: '', outcome: null }, weak: [] });
  const up = (k, v) => setA((x) => ({ ...x, [k]: v }));
  const upP = (k, v) => setA((x) => ({ ...x, prior: { ...x.prior, [k]: v } }));
  const steps = [
    { q: 'What are you preparing for?', h: 'Your goal decides which mocks and courses we put in your plan.', ok: !!a.motive, body: <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{I.motive.map(([k, t, s]) => <OptCard key={k} on={a.motive === k} onClick={() => up('motive', k)} title={t} sub={s} />)}</div> },
    { q: 'Which exam, and which attempt?', h: 'Repeaters get more practice and fewer basics.', ok: !!a.attempt, body: (
      <>
        <div className="lbl" style={{ marginBottom: 8 }}>Target exam</div>
        <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>{I.exams.map((e) => <button key={e} onClick={() => up('exam', e)} className="chip" style={{ height: 34, padding: '0 13px', fontSize: 13, background: a.exam === e ? 'var(--navy)' : '#fff', color: a.exam === e ? '#fff' : 'var(--ink2)', border: '1px solid ' + (a.exam === e ? 'var(--navy)' : 'var(--line)') }}>{e}</button>)}</div>
        <div className="lbl" style={{ marginBottom: 8 }}>This will be my</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 16 }}>{I.attempts.map(([k, t]) => <button key={k} onClick={() => up('attempt', k)} style={{ padding: '12px 6px', borderRadius: 12, border: '1.5px solid ' + (a.attempt === k ? 'var(--blue)' : 'var(--line)'), background: a.attempt === k ? 'var(--blueXL)' : '#fff' }}><div style={{ fontWeight: 800, fontSize: 17 }}>{k}</div><div className="xs mut">{t.split(' ')[0] === 'Third' ? 'or more' : 'attempt'}</div></button>)}</div>
        <div className="field"><label>Expected exam date</label><input type="date" className="inp" value={a.examDate} onChange={(e) => up('examDate', e.target.value)} /></div>
      </>) },
    { q: 'How many hours can you study each day?', h: 'Be honest — we\'d rather plan 2 real hours than 6 imaginary ones.', ok: true, body: (
      <div className="card" style={{ padding: 20, textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1 }}>{a.hours}<span style={{ fontSize: 20, color: 'var(--mut)' }}> h / day</span></div>
        <input type="range" min={1} max={8} step={0.5} value={a.hours} onChange={(e) => up('hours', +e.target.value)} style={{ width: '100%', marginTop: 18, accentColor: 'var(--blue)' }} />
        <div className="row xs mut" style={{ justifyContent: 'space-between' }}><span>1 h</span><span>8 h</span></div>
        <div className="small mut tw" style={{ marginTop: 14 }}>{J.trial ? 'On the free trial this is a suggestion — we\'ll remind you, never push.' : 'This becomes your daily target. Gentle reminders if you fall behind — nothing gets locked.'}</div>
      </div>) },
    { q: 'When do you usually study?', h: 'Reminders only arrive in this window.', ok: !!a.window, body: <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{I.windows.map(([k, t, s]) => <OptCard key={k} on={a.window === k} onClick={() => up('window', k)} title={t} sub={s} />)}</div> },
    { q: 'Your previous results', h: 'Helps us pitch questions at the right level. Leave blank what doesn\'t apply.', ok: !!a.prior.outcome, body: (
      <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 16 }}>
          {[['hslc', 'HSLC %'], ['hs', 'HS %'], ['grad', 'Graduation %']].map(([k, l]) => <div key={k} className="field"><label>{l}</label><input className="inp" inputMode="numeric" placeholder="—" value={a.prior[k]} onChange={(e) => upP(k, e.target.value.replace(/\D/g, '').slice(0, 3))} style={{ textAlign: 'center', fontWeight: 700 }} /></div>)}
        </div>
        <div className="lbl" style={{ marginBottom: 8 }}>Last competitive exam</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{I.outcome.map(([k, t]) => <OptCard key={k} on={a.prior.outcome === k} onClick={() => upP('outcome', k)} title={t} />)}</div>
      </>) },
    { q: 'Pick 2 subjects you find hardest', h: 'You\'ll get a short booster for each, three times a week.', ok: a.weak.length === 2, body: (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {I.subjects.map((s) => { const on = a.weak.includes(s); const full = a.weak.length >= 2 && !on; return <button key={s} disabled={full} onClick={() => up('weak', on ? a.weak.filter((x) => x !== s) : [...a.weak, s])} style={{ padding: '14px 10px', borderRadius: 12, fontWeight: 700, fontSize: 13.5, border: '1.5px solid ' + (on ? 'var(--hot)' : 'var(--line)'), background: on ? 'var(--hotL)' : '#fff', color: on ? 'var(--hot)' : 'var(--ink2)', opacity: full ? 0.4 : 1 }}>{s}</button>; })}
      </div>) },
  ];
  const finish = () => {
    const intake = { ...a, prior: { ...a.prior } };
    J.setM((m) => ({ ...m, intake, needsIntake: false, target: Math.round(a.hours * 60), stage: 1, stagePct: 0.05, replan: { pending: false } }));
    go('journey');
  };
  const reveal = step === steps.length;
  const stages = J.stages;
  const S = steps[step];
  const motiveT = (I.motive.find((x) => x[0] === a.motive) || [])[1];
  return (
    <>
      {!web && <StatusBar />}
      <div className="row" style={{ padding: '6px 16px 10px', gap: 10 }}>
        {step > 0 ? <button className="ibtn" onClick={() => setStep(step - 1)}><Icon n="chevL" s={18} /></button> : <div style={{ width: 38 }} />}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: `repeat(${steps.length + 1},1fr)`, gap: 4 }}>{[...steps, 0].map((_, i) => <i key={i} style={{ height: 5, borderRadius: 3, background: i <= step ? 'var(--blue)' : 'var(--line)' }} />)}</div>
        <span className="xs mut mono" style={{ width: 38, textAlign: 'right' }}>{Math.min(step + 1, steps.length + 1)}/{steps.length + 1}</span>
      </div>
      <div className={web ? '' : 'scroll'} style={{ padding: web ? '0 0 20px' : '6px 18px 20px' }}>
        {!reveal ? (
          <>
            <h2 style={{ margin: '4px 0 6px', fontSize: 22, letterSpacing: '-.01em', lineHeight: 1.2 }} className="tw">{S.q}</h2>
            <p className="small mut tw" style={{ margin: '0 0 18px' }}>{S.h}</p>
            {S.body}
          </>
        ) : (
          <>
            <div className="hero" style={{ borderRadius: 20, padding: 18 }}>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <span className="chip amber"><Icon n="spark" s={12} />Your plan is ready</span>
                <div style={{ fontWeight: 800, fontSize: 21, margin: '10px 0 4px', lineHeight: 1.2 }}>{a.exam} · {a.attempt} attempt</div>
                <div className="small mut">{motiveT} · {a.hours} h a day · {(I.windows.find((x) => x[0] === a.window) || [])[1]?.toLowerCase()} study</div>
                <div className="row" style={{ gap: 8, marginTop: 14 }}>
                  {[[stages.length, 'stages'], [J.trial ? '7 days' : SD.fmtDate('2027-02-20', { day: 'numeric', month: 'short' }), J.trial ? 'trial' : 'plan ends'], [SD.fmtDate(a.examDate, { day: 'numeric', month: 'short' }), 'exam']].map(([v, l]) => <div key={l} style={{ flex: 1, background: 'rgba(255,255,255,.12)', borderRadius: 12, padding: '8px 10px' }}><div style={{ fontWeight: 800, fontSize: 16 }}>{v}</div><div className="xs mut">{l}</div></div>)}
                </div>
              </div>
            </div>
            <div className="card" style={{ marginTop: 12, overflow: 'hidden' }}>
              {stages.map((s, i) => <div key={s.n} className="row" style={{ padding: '11px 14px', borderTop: i ? '1px solid var(--line2)' : 0 }}><span style={{ width: 24, height: 24, borderRadius: 8, background: i ? 'var(--line2)' : 'var(--blue)', color: i ? 'var(--mut)' : '#fff', fontWeight: 800, fontSize: 11.5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.n}</span><div style={{ flex: 1 }}><b style={{ fontSize: 13.5 }}>{s.title}</b><div className="xs mut">{s.sub}</div></div><span className="xs mut">{s.len}</span></div>)}
            </div>
            <div className="card" style={{ marginTop: 12, padding: 14 }}>
              <div className="lbl" style={{ marginBottom: 6 }}>Built around you</div>
              <div className="small" style={{ lineHeight: 1.6 }}>
                <div>• Boosters 3× a week for <b>{a.weak.join(' & ')}</b></div>
                <div>• Practice questions pitched to your level — they adjust after every mock</div>
                <div>• Miss a day? Your plan re-arranges itself. No streak shame.</div>
              </div>
            </div>
          </>
        )}
      </div>
      <div style={{ padding: web ? 0 : '10px 18px 26px', background: web ? 'transparent' : '#fff', borderTop: web ? 0 : '1px solid var(--line)' }}>
        {!reveal ? <button className="btn block" disabled={!S.ok} onClick={() => setStep(step + 1)}>{step === steps.length - 1 ? 'Build my plan' : 'Continue'}</button>
          : <button className="btn block amber" onClick={finish}><Icon n="route" s={17} />Start Stage 1</button>}
      </div>
    </>
  );
}

function ReplanSheet({ J, onClose }) {
  const r = J.m.replan || {};
  const s = SD.J.planState(J.m, J.j);
  const live = !r.pending && !!r.activated;
  const [toast, show] = useToast();
  const activate = () => {
    /* the student activates it: mark the plan repaired, then apply the new order */
    J.setM((m) => ({ ...m, replan: { ...m.replan, pending: false, activated: true, dismissed: false, at: 'just now' }, tasks: m.tasks.map((t) => (t.moved ? t : t)) }));
    onClose('Week re-planned · ' + (r.changes || []).length + ' tasks spread over ' + ((J.j.replanCfg || {}).spread || 5) + ' days');
  };
  const ack = () => { J.setM((m) => ({ ...m, replan: { ...m.replan, pending: false } })); onClose(); };
  return (
    <Sheet onClose={() => onClose()}>
      <div style={{ width: 48, height: 48, borderRadius: 15, background: live ? 'var(--greenL)' : 'var(--blueL)', color: live ? 'var(--green)' : 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n={live ? 'check' : 'shuffle'} s={22} w={live ? 2.6 : 2} /></div>
      <h3 style={{ margin: '12px 0 4px', fontSize: 19 }}>{live ? 'Your week is re-planned' : 'We’re re-planning your week'}</h3>
      <p className="small mut tw" style={{ margin: '0 0 12px' }}>
        {s.missedDays ? `You were away on ${(r.missed || []).join(' and ') || s.missedDays + ' days'}.` : 'Today is behind target.'} That happens. We spread the missed work over the next {((J.j.replanCfg || {}).spread || 5)} days so no evening gets more than ~{((J.j.replanCfg || {}).load || 20)} minutes heavier.
      </p>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        <span className="chip blue">{s.missedDays} missed days</span>
        <span className="chip amber">{s.movedOpen} tasks pushed</span>
        <span className="chip green">no streak lost</span>
      </div>
      <div className="card" style={{ overflow: 'hidden' }}>
        {(r.changes || []).map(([t, c], i) => <div key={t} className="row" style={{ padding: '10px 14px', borderTop: i ? '1px solid var(--line2)' : 0 }}><span className="small" style={{ flex: 1, fontWeight: 600 }}>{t}</span><span className="chip blue mono" style={{ fontSize: 10.5 }}>{c}</span></div>)}
      </div>
      <div className="row small" style={{ justifyContent: 'space-between', margin: '12px 2px 16px' }}><span className="mut">Stage 4 finish date</span><span><span className="strike">{r.from}</span> → <b>{r.to}</b></span></div>
      {live
        ? <button className="btn block green" onClick={() => onClose()}><Icon n="check" s={17} w={2.6} />Back to today’s plan</button>
        : <><button className="btn block" onClick={activate}><Icon n="shuffle" s={17} />Re-plan my week</button>
          <button className="btn block ghost" style={{ marginTop: 8, height: 40 }} onClick={() => onClose()}>Not now</button></>}
      <Toast msg={toast} />
    </Sheet>
  );
}

function ReasonSheet({ J, onClose }) {
  const [r, setR] = useState(null);
  const [note, setNote] = useState('');
  const reasons = [['sick', 'Unwell'], ['family', 'Family / function'], ['travel', 'Travelling'], ['exam', 'College exam / work'], ['power', 'No power / internet'], ['other', 'Something else']];
  const send = () => {
    J.setM((m) => ({ ...m, paused: true, reasons: [...m.reasons, { r, note, at: 'today' }], nudges: [...m.nudges, { at: 'now', text: 'Thanks for telling us. Reminders are off for today — tomorrow\'s plan is a little lighter.' }] }));
    onClose('Reason saved · reminders paused for today');
  };
  return (
    <Sheet onClose={() => onClose()}>
      <h3 style={{ margin: '0 0 4px', fontSize: 19 }}>Can't study today?</h3>
      <p className="small mut tw" style={{ margin: '0 0 14px' }}>No problem. Pick a reason and we'll stop reminding you today. Your counselor can see it, so nobody needs to call to ask.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {reasons.map(([k, l]) => <button key={k} onClick={() => setR(k)} style={{ padding: '12px 10px', borderRadius: 12, fontWeight: 700, fontSize: 13, border: '1.5px solid ' + (r === k ? 'var(--blue)' : 'var(--line)'), background: r === k ? 'var(--blueXL)' : '#fff' }}>{l}</button>)}
      </div>
      <textarea className="inp" rows={2} style={{ width: '100%', marginTop: 10 }} placeholder="Add a note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="card row" style={{ padding: '10px 12px', margin: '12px 0 14px', gap: 10, background: 'var(--bg)' }}>
        <Icon n="clock" s={16} c="var(--mut)" />
        <span className="xs" style={{ flex: 1 }}>Or do a <b>10-minute micro task</b> instead — it keeps the week on track.</span>
        <button className="chip blue" onClick={() => { J.setM((m) => ({ ...m, extraMin: (m.extraMin || 0) + 10 })); onClose('Micro task added · +10 min'); }}>Do 10 min</button>
      </div>
      <button className="btn block" disabled={!r} onClick={send}>Send reason</button>
    </Sheet>
  );
}

function StudentCoins({ go, web }) {
  const J = useJ();
  const { m, j, trial } = J;
  const [toast, show] = useToast();
  const [conf, setConf] = useState(null);
  const redeem = (it) => {
    J.setM((x) => ({ ...x, coins: x.coins - it.c, history: [{ t: 'Redeemed · ' + it.t, c: -it.c, at: 'just now' }, ...x.history] }));
    setConf(null); show(it.t + ' unlocked');
  };
  const earn = [['Finish a video', j.earn.video], ['Practice set', j.earn.practice], ['Mock test', j.earn.mock], ['Personal best in a mock', '+' + j.earn.pb], ['Read the day\'s CA', j.earn.ca], ['Hit daily target', j.earn.daily], ['Target 5 of 7 days', j.earn.week]];
  return (
    <>
      {!web && <StatusBar />}
      <div className={web ? '' : 'scroll'}>
        <div className="hero" style={{ padding: web ? 22 : '4px 18px 22px', borderRadius: web ? 20 : 0 }}>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="row" style={{ marginBottom: 14 }}>
              <button className="ibtn dark" onClick={() => go('journey')}><Icon n="chevL" s={18} /></button>
              <b style={{ flex: 1, fontSize: 16 }}>Coins</b>
            </div>
            <div className="row" style={{ gap: 12 }}><span className="coin xl" /><div><div style={{ fontSize: 38, fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1 }}>{m.coins}</div><div className="small mut">earned by finishing your plan</div></div></div>
          </div>
        </div>
        <div style={{ padding: web ? '14px 0' : 16 }}>
          <div className="sec-t" style={{ marginTop: 0 }}><h3>Spend</h3>{trial && <span className="xs mut">Trial: notes only</span>}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {j.store.map((it) => {
              const lock = trial && it.id !== 'pdf';
              const can = m.coins >= it.c && !lock;
              return (
                <div key={it.id} className="card row" style={{ padding: 14, gap: 12, opacity: lock ? 0.55 : 1 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--amberL)', color: '#A06200', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n={it.icon} s={19} /></div>
                  <div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{it.t}</b><div className="xs mut">{lock ? 'Paid batches only' : it.sub}</div></div>
                  <button className="btn sm" disabled={!can} onClick={() => setConf(it)} style={{ background: can ? 'var(--amber)' : undefined, color: can ? 'var(--deep)' : undefined, gap: 5 }}><span className="coin sm" />{it.c}</button>
                </div>
              );
            })}
          </div>
          <div className="sec-t"><h3>How to earn</h3></div>
          <div className="card" style={{ overflow: 'hidden' }}>{earn.map(([l, c], i) => <div key={l} className="row" style={{ padding: '10px 14px', borderTop: i ? '1px solid var(--line2)' : 0 }}><span className="small" style={{ flex: 1 }}>{l}</span><span className="row xs" style={{ gap: 4, fontWeight: 800, color: '#8A5300' }}><span className="coin sm" />{c}</span></div>)}</div>
          <div className="sec-t"><h3>History</h3></div>
          <div className="card" style={{ overflow: 'hidden' }}>{m.history.map((h, i) => <div key={i} className="row" style={{ padding: '10px 14px', borderTop: i ? '1px solid var(--line2)' : 0 }}><div style={{ flex: 1 }}><div className="small" style={{ fontWeight: 600 }}>{h.t}</div><div className="xs mut">{h.at}</div></div><b style={{ color: h.c > 0 ? 'var(--green)' : 'var(--ink2)' }}>{h.c > 0 ? '+' : ''}{h.c}</b></div>)}</div>
        </div>
      </div>
      {conf && (
        <Sheet onClose={() => setConf(null)}>
          <h3 style={{ margin: '0 0 4px', fontSize: 18 }}>Redeem {conf.t}?</h3>
          <p className="small mut" style={{ margin: '0 0 14px' }}>{conf.sub}. {conf.c} coins will be used — you'll have {m.coins - conf.c} left.</p>
          <button className="btn block amber" onClick={() => redeem(conf)}>Redeem for {conf.c} coins</button>
        </Sheet>
      )}
      <Toast msg={toast} />
    </>
  );
}

Object.assign(window, { JourneyIntake, ReplanSheet, ReasonSheet, StudentCoins, OptCard });


/* ===== adminJourney.jsx ===== */
/* Admin — Journey control centre + tracker/escalations */

function JSection({ n, title, sub, children, right }) {
  return (
    <div className="card" style={{ padding: 20 }}>
      <div className="row" style={{ alignItems: 'flex-start', marginBottom: 14 }}>
        <span className="mono xs" style={{ color: 'var(--blue)', fontWeight: 700, marginTop: 3 }}>{n}</span>
        <div style={{ flex: 1 }}><b style={{ fontSize: 15 }}>{title}</b>{sub && <div className="xs mut tw" style={{ marginTop: 2 }}>{sub}</div>}</div>
        {right}
      </div>
      {children}
    </div>
  );
}
function Toggle({ on, onClick }) {
  return <button onClick={onClick} style={{ width: 40, height: 23, borderRadius: 12, background: on ? 'var(--green)' : 'var(--line)', position: 'relative', flex: 'none', transition: 'background .15s' }}><i style={{ position: 'absolute', top: 3, left: on ? 20 : 3, width: 17, height: 17, borderRadius: 9, background: '#fff', transition: 'left .15s', boxShadow: '0 1px 2px rgba(0,0,0,.2)' }} /></button>;
}
function NumIn({ v, on, w = 64, suffix }) {
  return <span className="row" style={{ gap: 4 }}><input className="inp" value={v} onChange={(e) => on(+e.target.value.replace(/\D/g, '') || 0)} style={{ height: 34, width: w, textAlign: 'center', fontWeight: 700, fontSize: 13.5, padding: '0 6px' }} />{suffix && <span className="xs mut">{suffix}</span>}</span>;
}

function AdminJourney({ go }) {
  const { st, set } = useStore();
  const j = st.journey;
  const [toast, show] = useToast();
  const [pick, setPick] = useState(false);
  const setJ = (fn) => set((s) => ({ ...s, journey: fn(s.journey) }));
  const setGate = (patch) => setJ((x) => ({ ...x, gate: { ...x.gate, ...patch } }));
  const all = SD.STUDENTS;
  const enabled = all.filter((s) => SD.J.enabledFor(j, s.id));
  const modes = [
    ['global', 'Everyone', 'All paid students get the full journey. Free users get the trial if it\'s on.', 'globe'],
    ['selected', 'Selected students', 'Bulk by plan and/or hand-pick individual students.', 'users'],
    ['anyone', 'Anyone (opt-in)', 'Not pushed. Any student can join from the Home card or a public link — no approval.', 'link'],
  ];
  const sample = SD.J.complexity(j.me.intake, [62, 74], j.weights);
  const w = j.weights;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 330px', gap: 18, alignItems: 'start', position: 'relative' }}>
      <div className="grid" style={{ gap: 14 }}>
        <JSection n="01" title="Who gets the journey" sub="Changing this never deletes anyone's progress — the Journey tab just appears or disappears." right={<div className="row" style={{ gap: 8 }}><span className="xs mut">{j.live ? 'Live' : 'Paused'}</span><Toggle on={j.live} onClick={() => setJ((x) => ({ ...x, live: !x.live }))} /></div>}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, opacity: j.live ? 1 : 0.5 }}>
            {modes.map(([k, t, s, ic]) => {
              const on = j.gate.mode === k;
              return (
                <button key={k} onClick={() => { setGate({ mode: k }); show('Access mode: ' + t); }} style={{ textAlign: 'left', padding: 14, borderRadius: 14, border: '1.5px solid ' + (on ? 'var(--blue)' : 'var(--line)'), background: on ? 'var(--blueXL)' : '#fff', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="row" style={{ justifyContent: 'space-between' }}><div style={{ width: 34, height: 34, borderRadius: 10, background: on ? 'var(--blue)' : 'var(--line2)', color: on ? '#fff' : 'var(--mut)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n={ic} s={16} /></div><span style={{ width: 18, height: 18, borderRadius: 9, border: '2px solid ' + (on ? 'var(--blue)' : 'var(--line)'), background: on ? 'var(--blue)' : '#fff', boxShadow: on ? 'inset 0 0 0 3px #fff' : 'none' }} /></div>
                  <b style={{ fontSize: 14 }}>{t}</b><span className="xs mut tw" style={{ lineHeight: 1.45 }}>{s}</span>
                </button>
              );
            })}
          </div>
          {j.gate.mode === 'selected' && (
            <div style={{ marginTop: 14, padding: 14, borderRadius: 12, background: 'var(--bg)' }}>
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <span className="xs mut" style={{ fontWeight: 700 }}>BULK</span>
                {[['paid', 'All paid students · 1,842'], ['free', 'All free users · 68,410']].map(([k, l]) => { const on = j.gate.bulk.includes(k); return <button key={k} onClick={() => setGate({ bulk: on ? j.gate.bulk.filter((x) => x !== k) : [...j.gate.bulk, k] })} className="chip" style={{ height: 30, padding: '0 12px', background: on ? 'var(--navy)' : '#fff', color: on ? '#fff' : 'var(--ink2)', border: '1px solid ' + (on ? 'var(--navy)' : 'var(--line)') }}>{on && <Icon n="check" s={12} w={3} />}{l}</button>; })}
              </div>
              <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                <span className="xs mut" style={{ fontWeight: 700 }}>PLUS</span>
                {j.gate.selected.map((id) => { const s = all.find((x) => x.id === id); return <span key={id} className="chip outline" style={{ height: 30, background: '#fff' }}><Avatar name={s.name} s={18} />{s.name}<span className="xs mut">· {s.plan}</span><button onClick={() => setGate({ selected: j.gate.selected.filter((x) => x !== id) })}><Icon n="x" s={12} /></button></span>; })}
                <button className="chip blue" style={{ height: 30 }} onClick={() => setPick(true)}><Icon n="plus" s={12} />Add students</button>
              </div>
            </div>
          )}
          {j.gate.mode === 'anyone' && (
            <div className="row" style={{ marginTop: 14, padding: 12, borderRadius: 12, background: 'var(--bg)', gap: 10 }}>
              <Icon n="link" s={16} c="var(--blue)" /><span className="mono small" style={{ flex: 1 }}>{j.gate.link}</span>
              <button className="btn sm ghost" onClick={() => show('Link copied')}><Icon n="copy" s={14} />Copy link</button>
              <span className="xs mut">{j.optedIn.length} joined so far</span>
            </div>
          )}
          <div className="row" style={{ marginTop: 14, padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)', gap: 12 }}>
            <div style={{ flex: 1 }}><b className="small">Free trial journey for free users</b><div className="xs mut">3 stages · 7 days · 1 reminder a day · target is advisory · coins for notes only</div></div>
            <Toggle on={j.freeTrial} onClick={() => setJ((x) => ({ ...x, freeTrial: !x.freeTrial }))} />
          </div>
        </JSection>

        <JSection n="02" title="Plan templates" sub="Built in the backend workflow. Stages unlock in order; each ends with a checkpoint mock.">
          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 12 }}>
            {[['Full journey · paid', SD.J.STAGES_FULL, 'blue'], ['Trial journey · free', SD.J.STAGES_TRIAL, 'amber']].map(([t, ss, c]) => (
              <div key={t} style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 12 }}>
                <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}><b className="small">{t}</b><span className={'chip ' + c}>{ss.length} stages</span></div>
                {ss.map((s) => <div key={s.n} className="row xs" style={{ padding: '5px 0', borderTop: '1px solid var(--line2)' }}><span className="mono mut" style={{ width: 16 }}>{s.n}</span><span style={{ flex: 1, fontWeight: 600 }}>{s.title}</span><span className="mut">{s.len}</span></div>)}
              </div>
            ))}
          </div>
          <div className="row xs mut" style={{ marginTop: 10, gap: 6 }}><Icon n="info" s={13} />Intake: goal · exam & attempt · hours/day · study window · previous results · 2 weak subjects</div>
        </JSection>

        <JSection n="03" title="Complexity parameter" sub="Admin-only. Students never see the band — they just get easier or harder question mixes. Recomputed after every mock.">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <div>
              {[['P', 'Previous marks'], ['A', 'Attempt & prior outcome'], ['H', 'Hours per day'], ['M', 'Last 3 mock scores']].map(([k, l]) => (
                <div key={k} style={{ marginBottom: 10 }}>
                  <div className="row xs" style={{ justifyContent: 'space-between', marginBottom: 3 }}><span style={{ fontWeight: 600 }}>{l}</span><b className="mono">{w[k].toFixed(2)}</b></div>
                  <input type="range" min={0} max={0.6} step={0.05} value={w[k]} onChange={(e) => setJ((x) => ({ ...x, weights: { ...x.weights, [k]: +e.target.value } }))} style={{ width: '100%', accentColor: 'var(--blue)' }} />
                </div>
              ))}
            </div>
            <div>
              <div className="lbl" style={{ marginBottom: 8 }}>Question mix by band · easy / medium / hard</div>
              {SD.J.BANDS.map((b) => (
                <div key={b.b} className="row" style={{ gap: 8, marginBottom: 6 }}>
                  <span className="xs" style={{ width: 82, fontWeight: b.b === sample.band.b ? 800 : 500, color: b.b === sample.band.b ? 'var(--blue)' : 'var(--ink2)' }}>{b.b}. {b.label}</span>
                  <div style={{ flex: 1, display: 'flex', height: 12, borderRadius: 4, overflow: 'hidden', outline: b.b === sample.band.b ? '2px solid var(--blue)' : 0, outlineOffset: 1 }}>
                    <i style={{ width: b.mix[0] + '%', background: '#A7D3F7' }} /><i style={{ width: b.mix[1] + '%', background: '#3C9EF3' }} /><i style={{ width: b.mix[2] + '%', background: '#0F3A66' }} />
                  </div>
                </div>
              ))}
              <div className="dev-formula" style={{ marginTop: 10, fontSize: 11 }}>Ankita Bora → K = {sample.K.toFixed(2)} → band {sample.band.b} · {sample.band.label}</div>
            </div>
          </div>
        </JSection>

        <JSection n="04" title="Daily-hours reminders" sub="Gentle only. Nothing is ever locked. A valid reason stops reminders for the day.">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[['start', 'At window start', '"Your evening block starts now: 3 h planned."'], ['mid', 'Mid-window if under 50 %', '"1 h 50 m left. Video 2 is 28 min — a good next step."'], ['late', '30 min before window ends', '"Still 40 min to go. Want a 10-min micro task instead?"']].map(([k, t, s]) => (
              <div key={k} className="row" style={{ padding: 12, borderRadius: 12, border: '1px solid var(--line)', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}><b className="small">{t}</b><div className="xs mut tw" style={{ marginTop: 2 }}>{s}</div></div>
                <Toggle on={j.nudge[k]} onClick={() => setJ((x) => ({ ...x, nudge: { ...x.nudge, [k]: !x.nudge[k] } }))} />
              </div>
            ))}
            <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="row small" style={{ justifyContent: 'space-between' }}><span>Max reminders / day</span><NumIn v={j.nudge.max} w={48} on={(v) => setJ((x) => ({ ...x, nudge: { ...x.nudge, max: Math.min(5, v) } }))} /></div>
              <div className="row small" style={{ justifyContent: 'space-between' }}><span>Quiet hours</span><span className="mono xs">{j.nudge.quiet}</span></div>
            </div>
          </div>
        </JSection>

        <JSection n="05" title="Coins" sub="Earned per task. Spent in the student's wallet.">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <div>
              <div className="lbl" style={{ marginBottom: 6 }}>Earn</div>
              {[['video', 'Finish a video'], ['practice', 'Practice set'], ['mock', 'Mock test'], ['pb', 'Mock personal best'], ['ca', 'Daily CA read'], ['daily', 'Daily target met'], ['week', 'Target 5 of 7 days']].map(([k, l]) => (
                <div key={k} className="row small" style={{ justifyContent: 'space-between', padding: '4px 0' }}><span>{l}</span><NumIn v={j.earn[k]} w={56} on={(v) => setJ((x) => ({ ...x, earn: { ...x.earn, [k]: v } }))} /></div>
              ))}
            </div>
            <div>
              <div className="lbl" style={{ marginBottom: 6 }}>Store</div>
              {j.store.map((it, i) => (
                <div key={it.id} className="row" style={{ padding: '8px 0', borderTop: i ? '1px solid var(--line2)' : 0, gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--amberL)', color: '#A06200', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n={it.icon} s={15} /></div>
                  <div style={{ flex: 1 }}><b className="small">{it.t}</b><div className="xs mut">{it.sub}</div></div>
                  <NumIn v={it.c} w={56} on={(v) => setJ((x) => ({ ...x, store: x.store.map((y) => (y.id === it.id ? { ...y, c: v } : y)) }))} />
                </div>
              ))}
            </div>
          </div>
        </JSection>

        <JSection n="06" title="Mock threshold & counselor hand-off" sub="Below the threshold, admin is alerted. Forwarding creates a follow-up for the student's counselor with weak chapters and an offer attached.">
          <div className="row" style={{ gap: 18, flexWrap: 'wrap' }}>
            <div className="row small" style={{ gap: 10 }}><span>Alert when a mock is below</span><NumIn v={j.threshold} w={56} suffix="%" on={(v) => setJ((x) => ({ ...x, threshold: Math.min(100, v) }))} /></div>
            <div className="row small" style={{ gap: 10 }}><Toggle on={j.autoForward} onClick={() => setJ((x) => ({ ...x, autoForward: !x.autoForward }))} /><span>Auto-forward to counselor (skip admin review)</span></div>
          </div>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
            <span className="xs mut" style={{ fontWeight: 700 }}>OFFERS COUNSELORS CAN ATTACH</span>
            {SD.J.UPSELLS.map(([k, l, p]) => <span key={k} className="chip outline">{l}{p && <b> · {p}</b>}</span>)}
          </div>
        </JSection>

        <JSection n="07" title="Auto re-plan" sub="When a student falls behind, the plan repairs itself. No shame copy, no streak loss.">
          <div className="row small" style={{ gap: 22, flexWrap: 'wrap' }}>
            <span className="row" style={{ gap: 8 }}>Trigger after <NumIn v={j.replanCfg.after} w={44} on={(v) => setJ((x) => ({ ...x, replanCfg: { ...x.replanCfg, after: v } }))} /> missed days</span>
            <span className="row" style={{ gap: 8 }}>Spread over <NumIn v={j.replanCfg.spread} w={44} on={(v) => setJ((x) => ({ ...x, replanCfg: { ...x.replanCfg, spread: v } }))} /> days</span>
            <span className="row" style={{ gap: 8 }}>Max extra load <NumIn v={j.replanCfg.load} w={44} suffix="min / day" on={(v) => setJ((x) => ({ ...x, replanCfg: { ...x.replanCfg, load: v } }))} /></span>
          </div>
        </JSection>
      </div>

      <div className="grid" style={{ gap: 14, position: 'sticky', top: 0 }}>
        <div className="card" style={{ padding: 18 }}>
          <div className="lbl">Enabled right now</div>
          <div style={{ fontSize: 30, fontWeight: 800, margin: '6px 0 2px' }}>{j.live ? (j.gate.mode === 'global' ? '1,842' + (j.freeTrial ? ' + 68k' : '') : j.gate.mode === 'selected' ? (j.gate.bulk.includes('paid') ? 1842 : 0) + (j.gate.bulk.includes('free') ? 68410 : 0) + j.gate.selected.filter((id) => !j.gate.bulk.includes(all.find((s) => s.id === id).plan)).length : j.optedIn.length) : 0}</div>
          <div className="xs mut">students · demo list below</div>
          <div style={{ marginTop: 12 }}>
            {all.map((s) => { const on = SD.J.enabledFor(j, s.id); return (
              <div key={s.id} className="row" style={{ padding: '6px 0', gap: 8, opacity: on ? 1 : 0.45 }}>
                <Avatar name={s.name} s={24} /><span className="small" style={{ flex: 1 }}>{s.name}</span>
                {on ? <span className={'chip ' + (s.plan === 'paid' ? 'blue' : 'amber')} style={{ height: 20, fontSize: 10 }}>{s.plan === 'paid' ? 'Full' : 'Trial'}</span> : <span className="xs mut">off</span>}
              </div>
            ); })}
          </div>
        </div>
        <button onClick={() => go('a_jtrack')} className="card" style={{ padding: 16, textAlign: 'left', display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: 'var(--redL)', color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n="target" s={18} /></div>
          <div style={{ flex: 1 }}><b className="small">{j.escalations.filter((e) => e.status === 'new').length} below-threshold mocks</b><div className="xs mut">waiting for review</div></div>
          <Icon n="chevR" s={16} c="var(--mut2)" />
        </button>
      </div>

      {pick && (
        <Modal onClose={() => setPick(false)}>
          <h3 style={{ margin: '0 0 12px' }}>Add students to the journey</h3>
          {all.map((s) => { const on = j.gate.selected.includes(s.id); return (
            <button key={s.id} onClick={() => setGate({ selected: on ? j.gate.selected.filter((x) => x !== s.id) : [...j.gate.selected, s.id] })} className="row" style={{ width: '100%', padding: '9px 4px', borderTop: '1px solid var(--line2)', gap: 10, textAlign: 'left' }}>
              <input type="checkbox" readOnly checked={on} /><Avatar name={s.name} s={28} /><div style={{ flex: 1 }}><b className="small">{s.name}</b><div className="xs mut">{s.loc} · {s.plan}</div></div>
              <span className={'chip ' + (s.plan === 'paid' ? 'blue' : 'amber')}>{s.plan === 'paid' ? 'Full journey' : 'Trial journey'}</span>
            </button>
          ); })}
          <button className="btn block" style={{ marginTop: 12 }} onClick={() => setPick(false)}>Done</button>
        </Modal>
      )}
      <Toast msg={toast} />
    </div>
  );
}

/* ---------- Tracker + escalations ---------- */
function AdminJourneyTrack({ go }) {
  const { st, set } = useStore();
  const j = st.journey;
  const [fwd, setFwd] = useState(null);
  const [toast, show] = useToast();
  const [filter, setFilter] = useState('all');
  const me = j.me;
  const rows = [
    { s: SD.STUDENTS[0], plan: 'full', stage: me.stage, today: SD.J.todayMin(me), target: me.target, week: me.week.map(([, v]) => v), coins: me.coins, reason: me.reasons.length ? me.reasons[me.reasons.length - 1].r : null, nudges: me.nudges.length, intake: me.intake, mocks: [62, 74], replanned: !!me.replan?.changes },
    ...Object.entries(j.track).map(([id, t]) => ({ s: SD.STUDENTS.find((x) => x.id === id), ...t })),
  ].filter((r) => SD.J.enabledFor(j, r.s.id) || r.s.id === 'S2' || r.s.id === 'S3');
  const status = (r) => r.reason ? 'reason' : r.today >= r.target ? 'done' : r.today >= r.target * 0.5 ? 'on' : 'behind';
  const ST = { done: ['green', 'Target met'], on: ['blue', 'On track'], behind: ['amber', 'Behind today'], reason: ['navy', 'Reason given'] };
  const list = rows.filter((r) => filter === 'all' || status(r) === filter);
  const send = (e, cid, up, notes) => {
    const s = SD.STUDENTS.find((x) => x.id === e.student);
    const upl = SD.J.UPSELLS.find((u) => u[0] === up);
    set((x) => ({ ...x,
      journey: { ...x.journey, escalations: x.journey.escalations.map((y) => (y.id === e.id ? { ...y, status: 'sent', counselor: cid, upsell: up } : y)) },
      followups: [...x.followups, { id: 'f' + Date.now(), student: e.student, at: '2026-11-28T11:00', note: `Mock below ${j.threshold}%: ${e.mock} ${e.score}%. Weak: ${e.weak.join('; ')}.${up !== 'none' ? ' Offer: ' + upl[1] + ' (' + upl[2] + ').' : ''}${notes ? ' Note: ' + notes : ''}`, done: false, fresh: true, esc: true }],
    }));
    setFwd(null); show(`Sent to ${SD.COUNSELORS.find((c) => c.id === cid).name} · follow-up created for ${s.name.split(' ')[0]}`);
  };
  const counts = { done: 0, on: 0, behind: 0, reason: 0 }; rows.forEach((r) => counts[status(r)]++);

  return (
    <div className="grid" style={{ gap: 18, position: 'relative' }}>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(5,1fr)' }}>
        {[['On journey', rows.length + ' demo', 'users', 'var(--blue)'], ['Target met today', counts.done, 'check', 'var(--green)'], ['Behind today', counts.behind, 'clock', 'var(--amber)'], ['Gave a reason', counts.reason, 'msg', 'var(--navy)'], ['Below-threshold mocks', j.escalations.filter((e) => e.status === 'new').length, 'target', 'var(--red)']].map(([l, v, ic, c]) => (
          <div key={l} className="card kpi"><div className="row" style={{ justifyContent: 'space-between' }}><span className="lbl">{l}</span><Icon n={ic} s={16} c={c} /></div><div className="v">{v}</div></div>
        ))}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="row" style={{ padding: '14px 18px', borderBottom: '1px solid var(--line)' }}>
          <b style={{ flex: 1 }}>Mock results below {j.threshold}%</b>
          <span className="xs mut">{j.autoForward ? 'Auto-forward is ON' : 'Review, then forward to the counselor'}</span>
        </div>
        {j.escalations.map((e, i) => {
          const s = SD.STUDENTS.find((x) => x.id === e.student);
          const c = e.counselor && SD.COUNSELORS.find((x) => x.id === e.counselor);
          const up = e.upsell && SD.J.UPSELLS.find((u) => u[0] === e.upsell);
          return (
            <div key={e.id} className={'row' + (e.fresh ? ' hl' : '')} style={{ padding: '14px 18px', borderTop: i ? '1px solid var(--line2)' : 0, gap: 14, alignItems: 'flex-start' }}>
              <div style={{ width: 52, textAlign: 'center' }}><div style={{ fontSize: 22, fontWeight: 800, color: 'var(--red)' }}>{e.score}%</div><div className="xs mut">vs {j.threshold}</div></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 8 }}><Avatar name={s.name} s={24} /><b className="small">{s.name}</b><span className="xs mut">· {e.mock} · {SD.ago(e.at)}</span></div>
                <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{e.weak.map((w) => <span key={w} className="chip outline" style={{ height: 22, fontSize: 10.5 }}><Icon n="play" s={9} fill="currentColor" />{w}</span>)}</div>
              </div>
              {e.status === 'new'
                ? <button className="btn sm" onClick={() => setFwd(e)}><Icon n="send" s={14} />Send to counselor</button>
                : <div style={{ textAlign: 'right' }}><span className="chip green"><Icon n="check" s={11} w={3} />Sent to {c?.name.split(' ')[0]}</span><div className="xs mut" style={{ marginTop: 4 }}>{up && up[0] !== 'none' ? 'Offer: ' + up[1].split('·')[0] : 'Support call'}</div></div>}
            </div>
          );
        })}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="row" style={{ padding: '12px 18px', borderBottom: '1px solid var(--line)' }}>
          <b style={{ flex: 1 }}>Students on the journey · today</b>
          <div className="seg light">{[['all', 'All'], ['behind', 'Behind'], ['reason', 'Reason'], ['done', 'Met']].map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}</div>
        </div>
        <table className="tbl">
          <thead><tr><th>Student</th><th>Plan</th><th>Stage</th><th>Today</th><th>Last 7 days</th><th>Band <span style={{ textTransform: 'none', fontWeight: 500 }}>(admin only)</span></th><th>Coins</th><th>Reminders / reason</th><th>Status</th></tr></thead>
          <tbody>
            {list.map((r) => {
              const k = SD.J.complexity({ ...r.intake, hours: r.intake.hours }, r.mocks, j.weights);
              const [sc, sl] = ST[status(r)];
              const stages = r.plan === 'trial' ? 3 : 6;
              return (
                <tr key={r.s.id} className="click" onClick={() => r.s.plan === 'paid' && go('a_profile', { id: r.s.id })}>
                  <td><div className="row" style={{ gap: 10 }}><Avatar name={r.s.name} s={28} /><div><b>{r.s.name}</b><div className="xs mut">{r.s.loc}</div></div></div></td>
                  <td><span className={'chip ' + (r.plan === 'trial' ? 'amber' : 'blue')}>{r.plan === 'trial' ? 'Trial · day ' + r.day : 'Full'}</span></td>
                  <td><div className="row" style={{ gap: 3 }}>{Array.from({ length: stages }).map((_, i) => <i key={i} style={{ width: 12, height: 6, borderRadius: 2, background: i < r.stage - 1 ? 'var(--blue)' : i === r.stage - 1 ? 'var(--amber)' : 'var(--line)' }} />)}<span className="xs mut" style={{ marginLeft: 4 }}>{r.stage}/{stages}</span></div></td>
                  <td style={{ width: 130 }}><div className="xs" style={{ marginBottom: 3 }}>{SD.J.fmtH(r.today)} / {SD.J.fmtH(r.target)}</div><Bar v={r.today / r.target} c={r.today >= r.target ? 'var(--green)' : 'var(--blue)'} h={5} /></td>
                  <td><div style={{ display: 'flex', gap: 2, alignItems: 'flex-end', height: 22 }}>{r.week.map((v, i) => <i key={i} style={{ width: 7, height: v == null ? 2 : Math.max(2, Math.min(22, (v / r.target) * 16)), background: v == null ? 'var(--line)' : v >= r.target ? 'var(--green)' : v === 0 ? 'var(--red)' : 'var(--blue2)', borderRadius: 1 }} />)}</div></td>
                  <td><span className="small">{k.band.b} · {k.band.label}</span></td>
                  <td><span className="row" style={{ gap: 4, fontWeight: 700 }}><span className="coin sm" />{r.coins}</span></td>
                  <td className="xs" style={{ maxWidth: 170 }}>{r.reason ? <span style={{ color: 'var(--navy)', fontWeight: 600 }}>"{r.reason}"</span> : <span className="mut">{r.nudges} sent today{r.replanned ? ' · re-planned' : ''}</span>}</td>
                  <td><span className={'chip ' + sc}>{sl}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {fwd && <ForwardModal e={fwd} onClose={() => setFwd(null)} onSend={send} />}
      <Toast msg={toast} />
    </div>
  );
}

function ForwardModal({ e, onClose, onSend }) {
  const s = SD.STUDENTS.find((x) => x.id === e.student);
  const [cid, setCid] = useState(s.counselor || 'C1');
  const [up, setUp] = useState('doubt');
  const [note, setNote] = useState('');
  return (
    <Modal onClose={onClose} w={560}>
      <h3 style={{ margin: '0 0 4px' }}>Send {s.name} to a counselor</h3>
      <p className="small mut" style={{ margin: '0 0 14px' }}>{e.mock}: <b style={{ color: 'var(--red)' }}>{e.score}%</b>. The counselor gets a follow-up task for tomorrow 11 AM with everything below attached.</p>
      <div className="lbl" style={{ marginBottom: 6 }}>Weak chapters (attached)</div>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>{e.weak.map((w) => <span key={w} className="chip blue">{w}</span>)}</div>
      <div className="lbl" style={{ marginBottom: 6 }}>Counselor</div>
      <div className="row" style={{ gap: 8, marginBottom: 14 }}>{SD.COUNSELORS.map((c) => <button key={c.id} onClick={() => setCid(c.id)} className="row" style={{ flex: 1, padding: 10, borderRadius: 12, gap: 8, border: '1.5px solid ' + (cid === c.id ? 'var(--blue)' : 'var(--line)'), background: cid === c.id ? 'var(--blueXL)' : '#fff' }}><Avatar name={c.name} s={28} /><b className="small">{c.name}</b>{s.counselor === c.id && <span className="xs mut">· assigned</span>}</button>)}</div>
      <div className="lbl" style={{ marginBottom: 6 }}>Offer to bring up in the call</div>
      <div style={{ display: 'grid', gap: 6, marginBottom: 12 }}>{SD.J.UPSELLS.map(([k, l, p]) => <OptCard key={k} on={up === k} onClick={() => setUp(k)} title={l} right={p ? <b className="small">{p}</b> : null} />)}</div>
      <textarea className="inp" rows={2} style={{ width: '100%' }} placeholder="Note for the counselor (optional)" value={note} onChange={(ev) => setNote(ev.target.value)} />
      <button className="btn block" style={{ marginTop: 14 }} onClick={() => onSend(e, cid, up, note)}><Icon n="send" s={15} />Create follow-up</button>
    </Modal>
  );
}

Object.assign(window, { AdminJourney, AdminJourneyTrack });

