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
