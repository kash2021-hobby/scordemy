/* App shell: role switcher, device switcher, screen map, dev notes */
const ROLES = {
  student: {
    label: 'Student', defaultDevice: 'mobile',
    screens: [['journey', 'Guided journey', 's_journey', 'route'], ['jintake', 'Journey intake', 's_jintake', 'clip'], ['coins', 'Coins wallet', 's_coins', 'coin'], ['home', 'Home', 's_home', 'home'], ['batch', 'My Batch timeline', 's_batch', 'layers'], ['player', 'Video + doubts', 's_player', 'play'], ['mocks', 'Mock tests', 's_mock', 'clip'], ['gk', 'GK & CA book', 's_gk', 'book'], ['notifs', 'Notifications', 's_notifs', 'bell'], ['profile', 'Profile & payments', 's_profile', 'user']],
    tabs: [['journey', 'route', 'journey'], ['home', 'home', 'home'], ['batch', 'layers', 'learn'], ['mocks', 'clip', 'tests'], ['notifs', 'bell', 'alerts'], ['profile', 'user', 'me']],
  },
  teacher: {
    label: 'Teacher', defaultDevice: 'mobile',
    screens: [['t_home', 'Schedule', 't_home', 'cal'], ['t_doubts', 'Doubt inbox', 't_doubts', 'help'], ['t_brief', 'AI doubt brief', 't_cluster', 'spark'], ['t_session', 'Live session', 't_session', 'live'], ['t_notifs', 'Notifications', 't_home', 'bell']],
    tabs: [['t_home', 'cal', 'Schedule'], ['t_doubts', 'help', 'Doubts'], ['t_brief', 'spark', 'AI brief'], ['t_session', 'live', 'Session'], ['t_notifs', 'bell', 'Alerts']],
  },
  counselor: {
    label: 'Counselor', defaultDevice: 'mobile',
    screens: [['c_leads', 'Leads', 'c_leads', 'flame'], ['c_student', 'Student 360', 'c_student', 'user'], ['c_follow', 'Follow-ups', 'c_follow', 'clock']],
    tabs: [['c_leads', 'flame', 'Leads'], ['c_student', 'user', 'Student'], ['c_follow', 'clock', 'Follow-ups']],
  },
  admin: {
    label: 'Admin', defaultDevice: 'web',
    screens: [['a_dash', 'Dashboard', 'a_dash', 'grid'], ['a_free', 'Free users', 'a_free', 'users'], ['a_paid', 'Paid students', 'a_paid', 'money'], ['a_profile', 'Student profile', 'a_profile', 'user'], ['a_access', 'Access & payments', 'a_access', 'key'], ['a_builder', 'Course builder', 'a_builder', 'layers'], ['a_schedule', 'Scheduler', 'a_schedule', 'cal'], ['a_gk', 'Publish GK / CA', 'a_gk', 'book'], ['a_mock', 'Mock creator (AI)', 'a_mock', 'spark'], ['a_home', 'Home screen manager', 'a_homecfg', 'play'], ['a_journey', 'Journey control', 'a_journey', 'route'], ['a_jtrack', 'Journey tracker', 'a_jtrack', 'target']],
  },
};

function screenComp(key) {
  return ({ journey: StudentJourney, jintake: JourneyIntake, coins: StudentCoins, a_journey: AdminJourney, a_jtrack: AdminJourneyTrack, home: StudentHome, batch: StudentBatch, player: VideoPlayer, mocks: StudentMocks, gk: StudentGK, notifs: StudentNotifs, profile: StudentProfile,
    t_home: TeacherHome, t_doubts: TeacherDoubts, t_brief: TeacherBrief, t_session: TeacherSession, t_notifs: (p) => <StudentNotifs {...p} who="T1" />,
    c_leads: CounselorLeads, c_student: CounselorStudent, c_follow: CounselorFollow,
    a_dash: AdminDash, a_free: AdminFree, a_paid: AdminPaid, a_profile: AdminProfile, a_access: AdminAccess, a_builder: AdminBuilder, a_schedule: AdminSchedule, a_gk: AdminGK, a_mock: AdminMock, a_home: AdminHome })[key];
}

const LS = 'scordemy-proto-v1';
function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }

function App() {
  const saved = load();
  const [st, set] = useState(initState);
  const [role, setRole] = useState(saved.role || 'student');
  const [device, setDevice] = useState(saved.device || 'mobile');
  const [authed, setAuthed] = useState(saved.authed || {});
  const [screen, setScreen] = useState(saved.screen || { student: 'journey', teacher: 't_home', counselor: 'c_leads', admin: 'a_dash' });
  const [params, setParams] = useState({});
  const [lang, setLang] = useState(saved.lang || 'en');
  const [dev, setDev] = useState(saved.dev ?? true);
  const [rail, setRail] = useState(saved.rail ?? true);
  const [zoom, setZoom] = useState(saved.zoom ?? 1);
  const [present, setPresent] = useState(false);
  const [nav, setNav] = useState(0);

  useEffect(() => { localStorage.setItem(LS, JSON.stringify({ role, device, authed, screen, lang, dev, rail, zoom })); }, [role, device, authed, screen, lang, dev, rail, zoom]);
  useEffect(() => { document.body.classList.toggle('as', lang === 'as'); }, [lang]);

  const R = ROLES[role];
  useEffect(() => {
    if (!present) return;
    const onKey = (e) => {
      const list = R.screens.map((x) => x[0]);
      const i = list.indexOf(cur);
      if (e.key === 'Escape') setPresent(false);
      if (e.key === 'ArrowRight' && i > -1 && i < list.length - 1) { setAuthed((a) => ({ ...a, [role]: true })); go(list[i + 1]); }
      if (e.key === 'ArrowLeft' && i > 0) { setAuthed((a) => ({ ...a, [role]: true })); go(list[i - 1]); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [present, cur, role]);
  const cur = authed[role] ? screen[role] : 'login';
  const go = (k, p) => { setScreen((s) => ({ ...s, [role]: k })); setParams(p || {}); setNav((n) => n + 1); };
  const switchRole = (r) => { setRole(r); setDevice(ROLES[r].defaultDevice); setParams({}); };
  const onLogin = (detected) => { setAuthed((a) => ({ ...a, [detected]: true })); if (detected === 'student') setScreen((s) => ({ ...s, student: SD.J.enabledFor(st.journey, 'S1') ? 'journey' : (s.student === 'journey' ? 'home' : s.student) })); if (detected !== role) { setRole(detected); setDevice(ROLES[detected].defaultDevice); } };
  const logout = () => setAuthed((a) => ({ ...a, [role]: false }));
  const specKey = cur === 'login' ? 'login' : (R.screens.find((s) => s[0] === cur) || [])[2];
  const spec = SPECS[specKey];
  const presetPhone = Object.entries(SD.ACCOUNTS).find(([, a]) => a.role === role)[0];

  const unreadS = st.notifs.filter((n) => n.to === 'S1' && !n.read).length;
  const unreadT = st.notifs.filter((n) => n.to === 'T1' && !n.read).length;

  const Comp = cur === 'login' ? null : screenComp(cur);
  const content = Comp && <Comp key={cur + nav} go={go} lang={lang} web={device === 'web'} params={params} onLogout={logout} />;

  // ---------- Device renderers ----------
  let view;
  if (role === 'admin' && cur !== 'login' && device === 'web') {
    view = (
      <div className="browser"><div className="bbar"><div className="dots"><i /><i /><i /></div><div className="url">admin.scordemy.in/{cur.replace('a_', '')}</div></div>
        <div className="bbody"><div className="adm">
          <div className="adm-side">
            <div className="brand"><div style={{ background: '#fff', borderRadius: 7, padding: '3px 6px' }}><Logo h={20} /></div><span className="xs" style={{ color: 'var(--onblue)', fontWeight: 600 }}>Admin</span></div>
            {R.screens.map(([k, l, , ic]) => <button key={k} className={cur === k ? 'on' : ''} onClick={() => go(k)}><Icon n={ic} s={17} />{l}{k === 'a_free' && (() => { const n = SD.STUDENTS.filter((s) => s.plan === 'free' && SD.engagement(s).tier === 'hot' && !st.leads[s.id]).length; return n ? <span className="ct">{n}</span> : null; })()}</button>)}
            <div style={{ flex: 1 }} />
            <button onClick={logout}><Icon n="logout" s={17} />Log out</button>
          </div>
          <div className="adm-main">
            <div className="adm-top"><h1>{R.screens.find((s) => s[0] === cur)[1]}</h1><div className="search"><Icon n="search" s={15} c="var(--mut2)" /><input placeholder="Search students, phone, course…" /></div><Avatar name="Scordemy Ops" s={34} bg="var(--navy)" /></div>
            <div className="adm-body" style={{ position: 'relative' }}>{content}</div>
          </div>
        </div></div>
      </div>
    );
  } else if (device === 'web') {
    const webNav = role === 'admin' ? [] : R.screens.filter((x) => x[0] !== 'jintake' && (x[0] !== 'journey' || SD.J.enabledFor(st.journey, 'S1') || st.journey.viewAs === 'trial'));
    view = (
      <div className="browser"><div className="bbar"><div className="dots"><i /><i /><i /></div><div className="url">{role === 'admin' ? 'admin' : role === 'student' ? 'app' : role}.scordemy.in{cur === 'login' ? '/login' : '/' + cur}</div></div>
        <div className="bbody">
          {cur === 'login' ? <LoginWeb lang={lang} onLogin={onLogin} preset={presetPhone} /> : (
            <div className="adm">
              <div className="adm-side">
                <div className="brand"><div style={{ background: '#fff', borderRadius: 7, padding: '3px 6px' }}><Logo h={20} /></div><span className="xs" style={{ color: 'var(--onblue)', fontWeight: 600 }}>{R.label}</span></div>
                {webNav.map(([k, l, , ic]) => <button key={k} className={cur === k ? 'on' : ''} onClick={() => go(k, k === 'player' ? { video: 'V2' } : undefined)}><Icon n={ic} s={17} />{l}{k === 'notifs' && unreadS > 0 && <span className="ct">{unreadS}</span>}</button>)}
                <div style={{ flex: 1 }} />
                <button onClick={logout}><Icon n="logout" s={17} />Log out</button>
              </div>
              <div className="adm-main"><div className="adm-body" style={{ position: 'relative', background: 'var(--bg)' }}><div style={{ maxWidth: cur === 'player' ? 'none' : 860, margin: '0 auto', height: cur === 'player' ? '100%' : 'auto' }}>{content}</div></div></div>
            </div>
          )}
        </div>
      </div>
    );
  } else {
    const jOn = SD.J.enabledFor(st.journey, 'S1') || st.journey.viewAs === 'trial';
    const tabs = R.tabs && R.tabs.filter((t) => t[0] !== 'journey' || jOn);
    view = (
      <div className="phone"><div className="island" /><div className="scr">
        {cur === 'login' ? <LoginPhone lang={lang} onLogin={onLogin} preset={presetPhone} /> : role === 'admin' ? <AdminCompanion go={go} logout={logout} /> : (
          <>
            <div className="app">{content}</div>
            {tabs && cur !== 'player' && cur !== 't_session' && cur !== 'jintake' && cur !== 'coins' && (
              <div className="tabbar">
                {tabs.map(([k, ic, l]) => (
                  <button key={k} className={cur === k ? 'on' : ''} onClick={() => go(k)}>
                    <Icon n={ic} s={21} w={cur === k ? 2.4 : 2} />{STR[lang][l] || l}
                    {k === 'notifs' && unreadS > 0 && <span className="dot">{unreadS}</span>}
                    {k === 't_notifs' && unreadT > 0 && <span className="dot">{unreadT}</span>}
                    {k === 't_doubts' && <span className="dot">{st.doubts.filter((d) => d.status === 'open').length}</span>}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div></div>
    );
  }

  return (
    <Store.Provider value={{ st, set }}>
      <div className="shell">
        <div className="topbar">
          <div style={{ background: '#fff', borderRadius: 7, padding: '3px 7px' }}><Logo h={22} /></div>
          <span className="small" style={{ color: 'var(--onblue)', fontWeight: 600 }}>LMS prototype</span>
          <div className="seg" style={{ marginLeft: 12 }}>{Object.entries(ROLES).map(([k, r]) => <button key={k} className={role === k ? 'on' : ''} onClick={() => switchRole(k)}>{r.label}{authed[k] && <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: 3, background: 'var(--green)', marginLeft: 6, verticalAlign: 'middle' }} />}</button>)}</div>
          <div className="seg"><button className={device === 'mobile' ? 'on' : ''} onClick={() => setDevice('mobile')}><Icon n="mobile" s={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />App</button><button className={device === 'web' ? 'on' : ''} onClick={() => setDevice('web')}><Icon n="monitor" s={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />Web</button></div>
          <div className="seg"><button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button><button className={lang === 'as' ? 'on' : ''} onClick={() => setLang('as')} style={{ fontFamily: 'var(--fa)' }}>অসমীয়া</button></div>
          <div className="seg"><button onClick={() => setZoom((z) => Math.max(0.5, Math.round((z - 0.1) * 10) / 10))} style={{ padding: '6px 9px' }} title="Smaller"><b style={{ fontSize: 15 }}>−</b></button><button onClick={() => setZoom(1)} title="Reset zoom" style={{ padding: '6px 10px', fontFamily: 'var(--mono)', fontSize: 12 }}>{Math.round(zoom * 100)}%</button><button onClick={() => setZoom((z) => Math.min(2, Math.round((z + 0.1) * 10) / 10))} style={{ padding: '6px 9px' }} title="Bigger"><b style={{ fontSize: 15 }}>+</b></button></div>
          <div className="sp" />
          <button className="tb-btn" onClick={() => setPresent(true)}><Icon n="monitor" s={15} />Present</button>
          <a className="tb-btn" href="Developer Handbook.html" target="_blank" style={{ textDecoration: 'none' }}><Icon n="book" s={15} />Handbook</a>
          <button className={'tb-btn' + (dev ? ' on' : '')} onClick={() => setDev(!dev)} title={dev ? 'Hide spec panel' : 'Show spec panel'}><Icon n="info" s={15} />Spec</button>
        </div>
        <div className="main" style={{ gridTemplateColumns: rail ? (dev ? '220px 1fr 380px' : '220px 1fr') : (dev ? '1fr 380px' : '1fr') }}>
          {rail && <div className="rail">
            <div className="row" style={{ justifyContent: 'space-between', padding: '0 6px 6px' }}><h6 style={{ margin: 0 }}>{R.label} screens</h6><button className="rail-x" title="Hide screen list" onClick={() => setRail(false)}><Icon n="chevL" s={14} /></button></div>
            <button className={cur === 'login' ? 'on' : ''} onClick={logout}><span className="num">00</span>Login (OTP)</button>
            {R.screens.map(([k, l], i) => (
              <button key={k} className={cur === k ? 'on' : ''} onClick={() => { setAuthed((a) => ({ ...a, [role]: true })); go(k, k === 'player' ? { video: 'V1' } : undefined); }}>
                <span className="num">{String(i + 1).padStart(2, '0')}</span>{l}
              </button>
            ))}
            <div className="hint">
              <b>Try the cross-role flow</b><br />
              1. <b>Student</b> → Video + doubts → pause → ask a doubt<br />
              2. <b>Teacher</b> → Doubt inbox shows it live → Live session → Go live → Answered now<br />
              3. <b>Student</b> → Alerts: "Your doubt was answered"<br />
              4. <b>Admin</b> → Free users → Push to counselor → <b>Counselor</b> → Leads<br />
              5. <b>Admin</b> → Publish GK / Scheduler → see it in Student / Teacher
            </div>
          </div>}
          <Fit w={device === 'web' ? 1280 : 392} h={device === 'web' ? 800 : 820} zoom={zoom} pad={rail && dev ? 20 : 34} overlay={role === 'student' && (cur === 'journey' || cur === 'coins') ? <JourneyVariantBar /> : null}>
            {!rail && <button className="rail-open" title="Show screen list" onClick={() => setRail(true)}><Icon n="grid" s={15} /><span>ALL SCREENS</span></button>}
            {view}
          </Fit>
          {dev && spec && <DevNotes spec={spec} k={specKey} onClose={() => setDev(false)} />}
        </div>
        {present && (
          <div className="present">
            <div className="present-bar">
              <div className="row" style={{ gap: 10 }}>
                <span className="present-logo"><Logo h={18} /></span>
                <span className="present-title">{R.label} · {R.screens.find((x) => x[0] === cur)?.[1] || 'Login'}</span>
                <span className="present-count">{Math.max(1, R.screens.findIndex((x) => x[0] === cur) + 1)}<span style={{ opacity: .5 }}>/{R.screens.length}</span></span>
              </div>
              <div className="row" style={{ gap: 8 }}>
                <button className="pz" onClick={() => setZoom((z) => Math.max(0.5, Math.round((z - 0.1) * 10) / 10))}>−</button>
                <button className="pz" style={{ width: 56, fontFamily: 'var(--mono)' }} onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
                <button className="pz" onClick={() => setZoom((z) => Math.min(2, Math.round((z + 0.1) * 10) / 10))}>+</button>
                <button className="pz wide" onClick={() => setDevice(device === 'mobile' ? 'web' : 'mobile')}><Icon n={device === 'mobile' ? 'mobile' : 'monitor'} s={14} />{device === 'mobile' ? 'App' : 'Web'}</button>
                <button className="pz wide" onClick={() => setPresent(false)}><Icon n="x" s={14} />Exit</button>
              </div>
            </div>
            <div className="present-stage"><Fit w={device === 'web' ? 1280 : 392} h={device === 'web' ? 800 : 820} zoom={zoom} pad={18} overlay={role === 'student' && cur === 'journey' ? <JourneyVariantBar /> : null}>{view}</Fit></div>
            <div className="present-foot">
              <button className="pz wide" onClick={() => { const l = R.screens.map((x) => x[0]); const i = l.indexOf(cur); if (i > 0) go(l[i - 1]); }}><Icon n="chevL" s={14} />Prev</button>
              <span className="present-dots">{R.screens.map(([k, l]) => <button key={k} className={cur === k ? 'on' : ''} onClick={() => go(k, k === 'player' ? { video: 'V1' } : undefined)} title={l} />)}</span>
              <button className="pz wide" onClick={() => { const l = R.screens.map((x) => x[0]); const i = l.indexOf(cur); if (i < l.length - 1) go(l[i + 1]); }}>Next<Icon n="chevR" s={14} /></button>
            </div>
          </div>
        )}
      </div>
    </Store.Provider>
  );
}

function Fit({ w, h, zoom = 1, pad = 32, children, overlay }) {
  const ref = useRef();
  const [s, setS] = useState(1);
  useEffect(() => {
    const el = ref.current;
    const fit = () => setS(Math.min((el.clientWidth - pad) / w, (el.clientHeight - pad) / h));
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [w, h, pad]);
  const z = s * zoom;
  return (
    <div ref={ref} className="stage" style={{ overflow: z > 1 ? 'auto' : 'hidden', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
      <div style={{ width: w, height: h, transform: `scale(${z})`, transformOrigin: 'center', flex: 'none', display: 'flex', margin: z > 1 ? `${(h * (z - 1)) / 2}px ${(w * (z - 1)) / 2}px` : 0 }}>{children}</div>
      {overlay}
    </div>
  );
}

function DevNotes({ spec, k, onClose }) {
  return (
    <div className="dev">
      <div className="dev-h"><div className="k">{spec.role} · spec/{k}</div><h3>{spec.title}</h3><button className="dev-x" title="Hide spec panel" onClick={onClose}><Icon n="x" s={15} /></button></div>
      <div className="dev-b">
        <h4>Why this screen exists</h4><p className="tw">{spec.purpose}</p>
        {spec.elements && <><h4>Elements & why they're there</h4>{spec.elements.map(([a, b]) => <div key={a} className="dev-el"><b>{a}</b><span>{b}</span></div>)}</>}
        {spec.formula && <><h4>Math / formula</h4><div className="dev-formula">{spec.formula}</div></>}
        {spec.logic && <><h4>Logic & implementation</h4><ol>{spec.logic.map((x, i) => <li key={i}>{x}</li>)}</ol></>}
        {spec.api && <><h4>API endpoints</h4><div className="dev-api">{spec.api.map((a) => <code key={a}>{a}</code>)}</div></>}
        {spec.edge && <><h4>Edge cases</h4><ul>{spec.edge.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
      </div>
    </div>
  );
}

function AdminCompanion({ go, logout }) {
  const { st } = useStore();
  const hot = SD.STUDENTS.filter((s) => s.plan === 'free').map((s) => ({ s, e: SD.engagement(s) })).filter((x) => x.e.tier === 'hot');
  return (
    <div className="app"><div className="scroll">
      <div style={{ background: 'var(--navy)' }}><StatusBar dark /></div>
      <div className="hero" style={{ padding: '4px 18px 20px' }}><div style={{ position: 'relative', zIndex: 1 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}><div><div className="mut xs">Admin companion</div><b style={{ fontSize: 18 }}>Today at Scordemy</b></div><button className="ibtn dark" onClick={logout}><Icon n="logout" s={17} /></button></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
          {[['₹1.8 L', 'Collected today'], ['38', 'New paid this week'], [hot.length, 'Hot leads'], [st.doubts.filter((d) => d.status === 'open').length, 'Open doubts']].map(([v, l]) => <div key={l} style={{ background: 'rgba(255,255,255,.06)', borderRadius: 12, padding: 12 }}><div style={{ fontWeight: 800, fontSize: 20 }}>{v}</div><div className="xs mut">{l}</div></div>)}
        </div>
      </div></div>
      <div className="pad">
        <div className="lbl" style={{ marginBottom: 8 }}>Hot leads</div>
        <div className="card" style={{ overflow: 'hidden' }}>{hot.map(({ s, e }, i) => <div key={s.id} className="row" style={{ padding: '11px 14px', borderTop: i ? '1px solid var(--line2)' : 0 }}><Avatar name={s.name} s={32} /><div style={{ flex: 1 }}><b className="small">{s.name}</b><div className="xs mut">{SD.freeStats(s).started}/10 free courses · {s.hours} h</div></div><b>{e.E}</b></div>)}</div>
        <div className="xs mut" style={{ marginTop: 14, display: 'flex', gap: 6, lineHeight: 1.5 }}><Icon n="monitor" s={14} />The full admin console is built for the web. Switch to <b>Web</b> in the toolbar above.</div>
      </div>
    </div></div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

function JourneyVariantBar() {
  const { st, set } = useStore();
  const j = st.journey;
  const setJ = (p) => set((s) => ({ ...s, journey: { ...s.journey, ...p } }));
  return (
    <div className="jvar">
      <span className="jvar-l">Style</span>
      <div className="seg light">{[['calm', 'Calm'], ['ladder', 'Ladder'], ['coach', 'Coach']].map(([k, l]) => <button key={k} className={j.style === k ? 'on' : ''} onClick={() => setJ({ style: k })}>{l}</button>)}</div>
      <span className="jvar-l">Plan</span>
      <div className="seg light">{[['full', 'Paid · full'], ['trial', 'Free · trial']].map(([k, l]) => <button key={k} className={j.viewAs === k ? 'on' : ''} onClick={() => setJ({ viewAs: k })}>{l}</button>)}</div>
    </div>
  );
}
