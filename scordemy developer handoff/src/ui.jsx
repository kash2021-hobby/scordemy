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
