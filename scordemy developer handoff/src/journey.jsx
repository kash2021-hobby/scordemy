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
