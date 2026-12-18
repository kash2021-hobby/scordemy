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
