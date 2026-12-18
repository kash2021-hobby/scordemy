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
