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
