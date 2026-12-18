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
