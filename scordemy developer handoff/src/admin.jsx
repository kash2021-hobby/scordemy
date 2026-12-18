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
