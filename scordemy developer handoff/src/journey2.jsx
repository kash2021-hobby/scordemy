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
