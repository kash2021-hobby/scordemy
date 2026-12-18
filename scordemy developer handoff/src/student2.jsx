/* Student — Video player with timestamped doubts + Mock tests */

function VideoPlayer({ go, lang, web, params }) {
  const t = STR[lang];
  const { st, set } = useStore();
  const vid = params?.video || 'V1';
  const { v, c } = vById(vid);
  const startT = vid === 'V2' ? Math.round((st.progress.V2 || 0) * v.dur) : 455;
  const [time, setTime] = useState(startT);
  const [playing, setPlaying] = useState(false);
  const [tab, setTab] = useState(params?.tab || 'chapters');
  const [ask, setAsk] = useState(false);
  const [text, setText] = useState('');
  const [toast, showToast] = useToast();
  const [voted, setVoted] = useState({});

  useEffect(() => { if (!playing) return; const i = setInterval(() => setTime((x) => Math.min(v.dur, x + 4)), 1000); return () => clearInterval(i); }, [playing, v.dur]);
  useEffect(() => { // persist progress
    const frac = time / v.dur;
    if (frac > (st.progress[vid] || 0)) set((s) => ({ ...s, progress: { ...s.progress, [vid]: Math.min(1, frac) } }));
  }, [Math.floor(time / 30)]);

  const chap = SD.chapterAt(v, time);
  const all = st.doubts.filter((d) => d.video === vid);
  const mine = all.filter((d) => d.student === 'S1');
  const nearby = all.filter((d) => Math.abs(d.t - time) <= 60 && d.student !== 'S1').sort((a, b) => b.votes - a.votes).slice(0, 3);
  const pct = time / v.dur;

  const openAsk = () => { setPlaying(false); setAsk(true); setText(''); };
  const post = () => {
    const d = { id: 'D' + Date.now(), student: 'S1', video: vid, t: Math.round(time), text, votes: 0, status: 'open', at: SD.TODAY.toISOString(), cluster: null, fresh: true };
    set((s) => ({ ...s, doubts: [...s.doubts, d] }));
    setAsk(false); setTab('doubts');
    showToast('Doubt sent to ' + SD.TEACHERS.find((x) => x.id === c.teacher).name + ' · answered in the next session');
  };
  const meToo = (d) => {
    if (voted[d.id]) return;
    setVoted({ ...voted, [d.id]: true });
    set((s) => ({ ...s, doubts: s.doubts.map((x) => (x.id === d.id ? { ...x, votes: x.votes + 1, voters: [...(x.voters || []), 'S1'] } : x)) }));
    setAsk(false);
    showToast('Added your vote. You\'ll be notified when it\'s answered.');
  };
  const seek = (s) => setTime(s);

  const player = (
    <div style={{ background: '#000', position: 'relative', flex: 'none' }}>
      <div style={{ aspectRatio: '16/9', position: 'relative', background: `radial-gradient(120% 90% at 30% 20%, ${c.color}55, #050b17 70%)`, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 8%', color: '#fff' }}>
          <div className="mono xs" style={{ color: 'var(--onblue)', marginBottom: 6 }}>YOUTUBE · UNLISTED · {v.yt || 'videoId'}</div>
          <div style={{ fontSize: web ? 30 : 19, fontWeight: 800, lineHeight: 1.15 }}>{chap.title}</div>
          <div className="small" style={{ color: 'var(--onblue)', marginTop: 4 }}>{c.name} · Video {v.n} · {SD.TEACHERS.find((x) => x.id === c.teacher).name}</div>
        </div>
        <button onClick={() => setPlaying(!playing)} style={{ position: 'absolute', inset: 0 }} aria-label="play/pause" />
        {!playing && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(5,11,23,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, pointerEvents: 'none' }}>
            <button onClick={() => setPlaying(true)} style={{ pointerEvents: 'auto', width: 54, height: 54, borderRadius: 27, background: 'rgba(255,255,255,.18)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n="play" s={22} c="#fff" fill="#fff" /></button>
            <button onClick={openAsk} className="btn amber" style={{ pointerEvents: 'auto', height: 42, fontSize: 13.5, boxShadow: '0 6px 20px rgba(245,165,36,.4)' }}><Icon n="help" s={17} w={2.4} />{t.askAt} {SD.fmtT(time)}</button>
          </div>
        )}
      </div>
      {/* custom scrubber w/ chapter ticks + doubt markers */}
      <div style={{ padding: '10px 14px 12px', background: '#050b17' }}>
        <div style={{ position: 'relative', height: 18, cursor: 'pointer' }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(Math.round(((e.clientX - r.left) / r.width) * v.dur)); }}>
          <div style={{ position: 'absolute', top: 7, left: 0, right: 0, height: 4, borderRadius: 2, background: 'rgba(255,255,255,.18)' }} />
          <div style={{ position: 'absolute', top: 7, left: 0, width: pct * 100 + '%', height: 4, borderRadius: 2, background: 'var(--red)' }} />
          {v.chapters.map((x) => <div key={x.id} style={{ position: 'absolute', top: 5, left: (x.t / v.dur) * 100 + '%', width: 2, height: 8, background: '#050b17' }} />)}
          {mine.map((d) => <div key={d.id} title={d.text} style={{ position: 'absolute', top: -2, left: `calc(${(d.t / v.dur) * 100}% - 4px)`, width: 8, height: 8, borderRadius: 4, background: d.status === 'answered' ? 'var(--green)' : 'var(--amber)', border: '1.5px solid #050b17' }} />)}
          <div style={{ position: 'absolute', top: 3, left: `calc(${pct * 100}% - 6px)`, width: 12, height: 12, borderRadius: 6, background: '#fff' }} />
        </div>
        <div className="row xs" style={{ justifyContent: 'space-between', color: 'var(--onblue)', marginTop: 4 }}>
          <span className="mono">{SD.fmtT(time)} / {SD.fmtT(v.dur)}</span>
          <span>Ch {chap.n} · {chap.title}</span>
          <span className="row" style={{ gap: 10 }}><span className="row" style={{ gap: 4 }}><i style={{ width: 7, height: 7, borderRadius: 4, background: 'var(--amber)' }} />pending</span><span className="row" style={{ gap: 4 }}><i style={{ width: 7, height: 7, borderRadius: 4, background: 'var(--green)' }} />answered</span></span>
        </div>
      </div>
    </div>
  );

  const tabs = (
    <>
      <div className="row" style={{ padding: '12px 16px 8px', gap: 6 }}>
        {[['chapters', t.chapters], ['doubts', t.mydoubts + ' · ' + mine.length], ['pdf', t.notes]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ flex: 1, height: 36, borderRadius: 10, fontSize: 12.5, fontWeight: 700, background: tab === k ? 'var(--navy)' : '#fff', color: tab === k ? '#fff' : 'var(--ink2)', border: '1px solid ' + (tab === k ? 'var(--navy)' : 'var(--line)') }}>{l}</button>
        ))}
      </div>
      <div className="scroll" style={{ padding: '4px 16px 24px' }}>
        {tab === 'chapters' && (
          <div className="card" style={{ overflow: 'hidden' }}>
            {v.chapters.map((x, i) => {
              const on = x.id === chap.id;
              const cnt = all.filter((d) => SD.chapterAt(v, d.t).id === x.id).length;
              return (
                <button key={x.id} onClick={() => seek(x.t)} className="row" style={{ width: '100%', padding: '11px 14px', borderTop: i ? '1px solid var(--line2)' : 0, textAlign: 'left', background: on ? 'var(--blueXL)' : '#fff' }}>
                  <span className="mono xs" style={{ width: 42, color: on ? 'var(--blue)' : 'var(--mut)', fontWeight: 600 }}>{SD.fmtT(x.t)}</span>
                  <span style={{ flex: 1, fontSize: 13.5, fontWeight: on ? 700 : 500 }}>{x.n}. {x.title}</span>
                  {cnt > 0 && <span className="chip" style={{ height: 20, fontSize: 10.5 }}><Icon n="help" s={11} />{cnt}</span>}
                </button>
              );
            })}
          </div>
        )}
        {tab === 'doubts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {mine.length === 0 && <Empty icon="help" title="No doubts yet" sub="Pause the video and tap 'Ask a doubt'." />}
            {mine.sort((a, b) => a.t - b.t).map((d) => (
              <div key={d.id} className={'card' + (d.fresh ? ' hl' : '')} style={{ padding: 14 }}>
                <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                  <button onClick={() => seek(d.t)} className="chip blue mono"><Icon n="play" s={10} fill="currentColor" />{SD.fmtT(d.t)} · Ch {SD.chapterAt(v, d.t).n}</button>
                  <span className={'chip ' + (d.status === 'answered' ? 'green' : 'amber')}>{d.status === 'answered' ? t.answered : t.pending}</span>
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>{d.text}</div>
                <div className="row xs mut" style={{ marginTop: 8, justifyContent: 'space-between' }}>
                  <span className="row" style={{ gap: 4 }}><Icon n="thumb" s={12} />{d.votes} others have the same doubt</span>
                  {d.status === 'answered'
                    ? <button className="btn sm green" style={{ height: 30 }}><Icon n="play" s={12} fill="#fff" />{t.watchAns} · {SD.fmtT(d.answer.t)}</button>
                    : <span>Session: {v.session ? SD.fmtDate(v.session.date, { weekday: 'short', day: 'numeric', month: 'short' }) : 'next general'}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
        {tab === 'pdf' && (
          v.pdf ? (
            <div className="card" style={{ padding: 14 }}>
              <div className="row">
                <div style={{ width: 44, height: 54, borderRadius: 6, background: 'var(--redL)', color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 11 }}>PDF</div>
                <div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{v.pdf.replace(/_/g, ' ')}</b><div className="xs mut">Uploaded by admin · 18 pages · 2.4 MB</div></div>
              </div>
              <div className="row" style={{ marginTop: 12, gap: 8 }}>
                <button className="btn sm ghost" style={{ flex: 1 }}><Icon n="book" s={15} />Read in app</button>
                <button className="btn sm" style={{ flex: 1 }} onClick={() => showToast('Downloaded · watermarked with your number')}><Icon n="down" s={15} />Download</button>
              </div>
              <div className="xs mut" style={{ marginTop: 10, display: 'flex', gap: 6 }}><Icon n="info" s={13} />Downloads are watermarked with your phone number.</div>
            </div>
          ) : <Empty icon="file" title="No notes for this video yet" />
        )}
        {v.mock && (
          <button onClick={() => go('mocks')} className="card" style={{ marginTop: 12, width: '100%', padding: 14, display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', borderColor: '#D9CFF7', background: '#F6F3FE' }}>
            <Icon n="clip" c="#7A4FD6" />
            <div style={{ flex: 1 }}><b style={{ fontSize: 13.5 }}>End-of-video mock test</b><div className="xs mut">Unlocks at 90% watched · {Math.round(pct * 100)}% now</div></div>
            <Icon n="chevR" s={16} c="var(--mut2)" />
          </button>
        )}
      </div>
    </>
  );

  const askSheet = ask && (
    <Sheet onClose={() => setAsk(false)}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0, fontSize: 18 }}>{t.ask}</h3>
        <button className="ibtn" onClick={() => setAsk(false)}><Icon n="x" s={16} /></button>
      </div>
      <div className="row" style={{ gap: 6, margin: '10px 0 14px', flexWrap: 'wrap' }}>
        <span className="chip navy mono"><Icon n="clock" s={12} />{SD.fmtT(time)}</span>
        <span className="chip blue">Ch {chap.n} · {chap.title}</span>
        <span className="chip">Video {v.n}</span>
      </div>
      {nearby.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div className="lbl" style={{ marginBottom: 8 }}>{t.similar}</div>
          {nearby.map((d) => (
            <div key={d.id} className="row" style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 12, marginBottom: 6, alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}><div style={{ fontSize: 13, lineHeight: 1.4 }}>{d.text}</div><div className="xs mut mono" style={{ marginTop: 3 }}>{SD.fmtT(d.t)} · {d.votes} votes</div></div>
              <button onClick={() => meToo(d)} className="btn sm ghost" style={{ height: 30 }}><Icon n="thumb" s={13} />{t.metoo}</button>
            </div>
          ))}
        </div>
      )}
      <textarea className="inp" rows={4} style={{ width: '100%' }} placeholder="Type your doubt… e.g. Why does the ball stop if no force acts?" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
      <div className="row xs mut" style={{ justifyContent: 'space-between', margin: '6px 0 14px' }}><span>Goes to {SD.TEACHERS.find((x) => x.id === c.teacher).name} for the Video {v.n} doubt session</span><span>{text.length}/500</span></div>
      <button className="btn block" disabled={text.trim().length < 8} onClick={post}><Icon n="send" s={16} />{t.post}</button>
    </Sheet>
  );

  if (web) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 18, height: '100%', minHeight: 0, position: 'relative' }}>
        <div><div style={{ borderRadius: 16, overflow: 'hidden' }}>{player}</div>
          <div style={{ marginTop: 14 }}><div className="xs mut" style={{ fontWeight: 700 }}>{BATCH.name} · {c.name}</div><h2 style={{ margin: '4px 0', fontSize: 22 }}>Video {v.n} · {v.title}</h2></div>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', minHeight: 0, background: 'var(--bg)' }}>{tabs}</div>
        {askSheet && <div style={{ position: 'absolute', inset: 0 }}>{askSheet}</div>}
        <Toast msg={toast} />
      </div>
    );
  }
  return (
    <>
      <div style={{ background: '#000' }}><StatusBar dark /></div>
      <div className="row" style={{ background: '#050b17', color: '#fff', padding: '0 12px 10px' }}>
        <button className="ibtn dark" onClick={() => go('batch')}><Icon n="chevL" s={18} /></button>
        <div style={{ flex: 1, minWidth: 0 }}><div className="xs" style={{ color: 'var(--onblue)' }}>{c.name} · Video {v.n}</div><div style={{ fontWeight: 700, fontSize: 14 }}>{v.title}</div></div>
      </div>
      {player}
      {tabs}
      {askSheet}
      <Toast msg={toast} />
    </>
  );
}

/* ---------- Mock tests ---------- */
function StudentMocks({ go, lang, web }) {
  const t = STR[lang];
  const { st, set } = useStore();
  const [mode, setMode] = useState('list'); // list | intro | test | result
  const [cur, setCur] = useState(null);
  const [ans, setAns] = useState({});
  const [mark, setMark] = useState({});
  const [qi, setQi] = useState(0);
  const [left, setLeft] = useState(0);
  const Q = SD.MOCK_QUESTIONS;

  useEffect(() => { if (mode !== 'test') return; const i = setInterval(() => setLeft((x) => (x <= 1 ? (finish(), 0) : x - 1)), 1000); return () => clearInterval(i); }, [mode]);
  const begin = () => { setAns({}); setMark({}); setQi(0); setLeft(cur.mins * 60); setMode('test'); };
  const finish = () => setMode('result');
  const correct = Object.entries(ans).filter(([i, a]) => Q[i].a === a).length;
  const wrong = Object.keys(ans).length - correct;
  const score = SD.mockScore(correct, wrong, cur?.neg || 0.25);
  useEffect(() => { if (mode === 'result' && cur) { const pct = Math.round((score / Q.length) * 100); set((s) => SD.J.onMock({ ...s, mockDone: { ...s.mockDone, [cur.id]: { score, pct, rank: 640 } } }, 'S1', cur, pct)); } }, [mode]);

  const pad = web ? 0 : '0 16px 24px';

  if (mode === 'list') {
    const up = SD.MOCKS.filter((m) => m.status === 'upcoming');
    const done = SD.MOCKS.filter((m) => m.status === 'done');
    return (
      <>
        {!web && <StatusBar />}
        <div className="hdr"><h2>{t.mocks}</h2></div>
        <div className={web ? '' : 'scroll'} style={{ padding: pad }}>
          <div className="hero" style={{ borderRadius: 18, padding: 18, marginBottom: 14 }}>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <span className="chip amber">Weekly General Test · every Sunday</span>
              <div style={{ fontWeight: 800, fontSize: 19, margin: '10px 0 4px' }}>Weekly General Test #7</div>
              <div className="mut small">50 questions · 45 min · −0.25 negative · All-Assam rank</div>
              <div className="row" style={{ gap: 8, marginTop: 14 }}>
                {[['01', 'day'], ['23', 'hrs'], ['00', 'min']].map(([a, b]) => <div key={b} style={{ background: 'rgba(255,255,255,.08)', borderRadius: 10, padding: '6px 10px', textAlign: 'center', minWidth: 52 }}><div style={{ fontWeight: 800, fontSize: 18 }}>{a}</div><div className="xs mut">{b}</div></div>)}
                <div style={{ flex: 1 }} />
                <button className="btn sm ghost" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', border: 0 }}><Icon n="bell" s={14} />Reminder on</button>
              </div>
            </div>
          </div>
          <div className="lbl" style={{ margin: '6px 0 8px' }}>Available now · practice</div>
          {up.map((m) => (
            <button key={m.id} onClick={() => { setCur(m); setMode('intro'); }} className="card" style={{ width: '100%', padding: 14, display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', marginBottom: 10 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: m.general ? 'var(--blueL)' : '#F1ECFD', color: m.general ? 'var(--blue)' : '#7A4FD6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n="clip" s={19} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{m.name}</div>
                <div className="xs mut">{m.general ? 'General · all students' : 'General Science · after Video 2'} · {m.q} Q · {m.mins} min</div>
                {st.mockDone[m.id] && <div className="xs" style={{ color: 'var(--green)', fontWeight: 700, marginTop: 3 }}>Attempted · {st.mockDone[m.id].pct}%</div>}
              </div>
              <span className="chip blue">Demo</span>
            </button>
          ))}
          <div className="lbl" style={{ margin: '14px 0 8px' }}>Completed</div>
          {done.map((m) => (
            <div key={m.id} className="card row" style={{ padding: 14, gap: 12 }}>
              <Ring v={m.score / m.q} s={46} w={5} c="var(--green)" />
              <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{m.name}</div><div className="xs mut">Score {m.score}/{m.q} · Rank #{m.rank} of {m.of.toLocaleString('en-IN')}</div></div>
              <button className="btn sm ghost">Solutions</button>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (mode === 'intro') return (
    <>
      {!web && <StatusBar />}
      <div className="hdr"><button className="ibtn" onClick={() => setMode('list')}><Icon n="chevL" s={18} /></button><h2 style={{ fontSize: 17 }}>{cur.name}</h2></div>
      <div className={web ? '' : 'scroll'} style={{ padding: pad }}>
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, textAlign: 'center' }}>
            {[[Q.length + ' (demo)', 'Questions'], [cur.mins + ' min', 'Duration'], ['−' + cur.neg, 'Per wrong']].map(([a, b]) => <div key={b} style={{ background: 'var(--bg)', borderRadius: 12, padding: '12px 4px' }}><div style={{ fontWeight: 800, fontSize: 16 }}>{a}</div><div className="xs mut">{b}</div></div>)}
          </div>
          <div className="lbl" style={{ margin: '18px 0 8px' }}>Instructions</div>
          <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.7, color: 'var(--ink2)' }}>
            <li>The timer runs on the server. Leaving the app does not pause it.</li>
            <li>+1 for a correct answer, −{cur.neg} for a wrong one, 0 if you skip.</li>
            <li>Use "Mark for review" to come back to a question later.</li>
            <li>The test is submitted automatically when time runs out.</li>
          </ol>
        </div>
        <button className="btn block" style={{ marginTop: 16 }} onClick={begin}>{t.startTest}</button>
      </div>
    </>
  );

  if (mode === 'test') {
    const q = Q[qi];
    return (
      <>
        {!web && <div style={{ background: 'var(--navy)' }}><StatusBar dark /></div>}
        <div className="row" style={{ background: 'var(--navy)', color: '#fff', padding: '8px 16px 14px', borderRadius: web ? 14 : 0 }}>
          <div style={{ flex: 1 }}><div className="xs" style={{ color: 'var(--onblue)' }}>{cur.name}</div><b>Question {qi + 1} of {Q.length}</b></div>
          <div className="chip" style={{ background: left < 60 ? 'var(--red)' : 'rgba(255,255,255,.12)', color: '#fff', height: 30, fontSize: 13 }}><Icon n="clock" s={14} /><span className="mono">{SD.fmtT(left)}</span></div>
        </div>
        <div className={web ? '' : 'scroll'} style={{ padding: web ? '14px 0' : 16 }}>
          <div className="row" style={{ gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
            {Q.map((_, i) => <button key={i} onClick={() => setQi(i)} style={{ width: 34, height: 34, borderRadius: 10, fontWeight: 700, fontSize: 13, border: '1.5px solid ' + (i === qi ? 'var(--navy)' : 'var(--line)'), background: mark[i] ? '#F1ECFD' : ans[i] !== undefined ? 'var(--greenL)' : '#fff', color: mark[i] ? '#7A4FD6' : ans[i] !== undefined ? 'var(--green)' : 'var(--ink2)' }}>{i + 1}</button>)}
          </div>
          <div className="card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 15.5, lineHeight: 1.5 }}>{q.q}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
              {q.o.map((o, i) => (
                <button key={i} onClick={() => setAns({ ...ans, [qi]: i })} className="row" style={{ padding: '12px 14px', borderRadius: 12, border: '1.5px solid ' + (ans[qi] === i ? 'var(--blue)' : 'var(--line)'), background: ans[qi] === i ? 'var(--blueXL)' : '#fff', textAlign: 'left', fontSize: 14 }}>
                  <span style={{ width: 24, height: 24, borderRadius: 12, border: '1.5px solid ' + (ans[qi] === i ? 'var(--blue)' : 'var(--line)'), background: ans[qi] === i ? 'var(--blue)' : '#fff', color: ans[qi] === i ? '#fff' : 'var(--mut)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11.5, fontWeight: 700 }}>{'ABCD'[i]}</span>{o}
                </button>
              ))}
            </div>
          </div>
          <div className="row" style={{ marginTop: 14, gap: 8 }}>
            <button className="btn sm ghost" onClick={() => setMark({ ...mark, [qi]: !mark[qi] })}>{mark[qi] ? 'Unmark' : 'Mark for review'}</button>
            <button className="btn sm ghost" onClick={() => { const a = { ...ans }; delete a[qi]; setAns(a); }}>Clear</button>
            <div style={{ flex: 1 }} />
            {qi < Q.length - 1 ? <button className="btn sm" onClick={() => setQi(qi + 1)}>Next<Icon n="chevR" s={15} /></button> : <button className="btn sm amber" onClick={finish}>{t.submit}</button>}
          </div>
        </div>
      </>
    );
  }

  // result
  const pctile = Math.round(SD.clamp(score / Q.length) * 92 + 4);
  return (
    <>
      {!web && <div style={{ background: 'var(--navy)' }}><StatusBar dark /></div>}
      <div className={web ? '' : 'scroll'}>
        <div className="hero" style={{ padding: '10px 18px 26px', textAlign: 'center', borderRadius: web ? 18 : 0 }}>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="lbl" style={{ color: 'var(--onblue)' }}>Your score</div>
            <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: '-.03em' }}>{score}<span style={{ fontSize: 20, color: 'var(--onblue)' }}>/{Q.length}</span></div>
            <div className="row" style={{ justifyContent: 'center', gap: 20, marginTop: 6, fontSize: 13 }}>
              <span><b>{correct}</b> <span className="mut">correct</span></span><span><b>{wrong}</b> <span className="mut">wrong</span></span><span><b>{Q.length - correct - wrong}</b> <span className="mut">skipped</span></span>
            </div>
          </div>
        </div>
        <div style={{ padding: web ? '14px 0' : 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="card" style={{ padding: 14 }}><div className="lbl">All-Assam rank</div><div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>#640</div><div className="xs mut">of 8,410 (live)</div></div>
            <div className="card" style={{ padding: 14 }}><div className="lbl">Percentile</div><div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{pctile}</div><div className="xs mut">better than {pctile}% of students</div></div>
          </div>
          <div className="card" style={{ padding: 14, marginTop: 10 }}>
            <div className="lbl" style={{ marginBottom: 8 }}>Revise these</div>
            {Q.map((q, i) => ans[i] !== q.a && (
              <button key={i} onClick={() => go('player', { video: 'V1' })} className="row" style={{ width: '100%', padding: '8px 0', borderTop: '1px solid var(--line2)', textAlign: 'left' }}>
                <Icon n="play" s={13} c="var(--blue)" fill="var(--blue)" /><span className="small" style={{ flex: 1 }}>Q{i + 1} → Laws of Motion, Ch {[2, 4, 3, 5, 2][i]}</span><Icon n="chevR" s={14} c="var(--mut2)" />
              </button>
            ))}
          </div>
          {SD.J.enabledFor(st.journey, 'S1') && <div className="card row" style={{ padding: '12px 14px', marginTop: 10, gap: 10, background: 'var(--amberL)', borderColor: '#F7D9A0' }}><span className="coin" /><div style={{ flex: 1 }}><b className="small">+{st.journey.earn.mock} coins for finishing</b><div className="xs mut">{Math.round((score / Q.length) * 100) < st.journey.threshold ? 'Tough one. Your counselor will check in to see what would help.' : 'Your next practice sets will adjust to this score.'}</div></div></div>}
          <div className="xs mut" style={{ display: 'flex', gap: 6, margin: '12px 2px' }}><Icon n="info" s={13} />Results are shared with the admin and your counselor.</div>
          <button className="btn block ghost" onClick={() => setMode('list')}>Back to tests</button>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { VideoPlayer, StudentMocks });
