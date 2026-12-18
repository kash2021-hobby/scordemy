/* Admin — Home screen content manager: banners, trending, offer, events */

const THEME_OPTS = [
  ['blue', 'Sky blue', '#0C63C4'],
  ['violet', 'Violet', '#5030C8'],
  ['amber', 'Amber', '#B4530C'],
  ['teal', 'Teal', '#0E7C86'],
  ['rose', 'Rose', '#A8225F'],
];

const TABS = [['banners', 'Course banners', 'play'], ['trending', 'Trending', 'chart'], ['offer', 'Offer strip', 'money'], ['events', 'Events list', 'cal']];

function ThemePick({ value, onChange }) {
  return (
    <div className="row" style={{ gap: 6 }}>
      {THEME_OPTS.map(([k, l, c]) => (
        <button key={k} onClick={() => onChange(k)} title={l}
          style={{ width: 26, height: 26, borderRadius: 8, background: c, outline: value === k ? '2px solid var(--ink)' : '1px solid var(--line)', outlineOffset: 2 }} />
      ))}
    </div>
  );
}

function ImageDrop({ value, onChange, label = 'Banner image' }) {
  const ref = useRef(null);
  const pick = (f) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => onChange(r.result);
    r.readAsDataURL(f);
  };
  return (
    <div className="field">
      <label>{label}</label>
      <div className="row" style={{ gap: 8 }}>
        <div style={{ width: 74, height: 46, borderRadius: 9, flex: 'none', overflow: 'hidden', border: '1px solid var(--line)', background: value ? `#EEF6FF center/cover url(${value})` : 'repeating-linear-gradient(45deg,#F1F5FA 0 6px,#E7EEF7 6px 12px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {!value && <Icon n="upload" s={15} c="var(--mut2)" />}
        </div>
        <div style={{ flex: 1 }}>
          <button className="btn sm ghost" onClick={() => ref.current && ref.current.click()}><Icon n="upload" s={13} />{value ? 'Replace' : 'Upload JPG / PNG'}</button>
          <input ref={ref} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => pick(e.target.files[0])} />
          {value && <button className="xs" style={{ color: 'var(--red)', fontWeight: 600, marginLeft: 8 }} onClick={() => onChange(null)}>Remove</button>}
          <div className="xs mut" style={{ marginTop: 4 }}>1600 × 700 px, under 300 KB. Optional — the gradient shows if empty.</div>
        </div>
      </div>
    </div>
  );
}

/* Which field lands where on the student card */
function FieldMap({ promo }) {
  const rows = [
    ['kicker', 'White pill, top-left of the banner', promo?.kicker],
    ['seats', 'Translucent pill, next to the kicker', promo?.seats],
    ['title', 'Large headline (24 px, bold)', promo?.title],
    ['sub', 'One line under the headline', promo?.sub],
    ['meta', 'Bottom-left small line (date · hours · faculty)', promo?.meta],
    ['cta', 'Play disc, bottom-right — opens the demo sheet', promo?.cta],
    ['link', 'YouTube live link played inside the demo sheet', promo?.link ? 'unlisted/live URL set' : 'not set — demo plays a placeholder'],
    ['img', 'Background photo behind the gradient tint', promo?.img ? 'uploaded' : 'none — gradient only'],
  ];
  return (
    <div className="card" style={{ padding: 16 }}>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}><b style={{ fontSize: 14 }}>Where each field appears</b><span className="chip blue">Student home</span></div>
      <div className="xs mut" style={{ marginBottom: 12 }}>Same order on every banner, so the card never jumps around.</div>
      <div style={{ borderTop: '1px solid var(--line2)' }}>
        {rows.map(([k, where, val]) => (
          <div key={k} style={{ display: 'grid', gridTemplateColumns: '96px 1fr', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--line2)' }}>
            <code className="mono xs" style={{ color: 'var(--blue)', fontWeight: 600 }}>{k}</code>
            <div>
              <div className="xs" style={{ color: 'var(--ink2)' }}>{where}</div>
              <div className="xs" style={{ color: val ? 'var(--ink)' : 'var(--mut2)', fontWeight: 600, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{val || '—'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Live device preview of the banner */
function BannerPreview({ promo }) {
  const th = THEMES[promo.theme] || THEMES.blue;
  return (
    <div className="card" style={{ padding: 14, background: 'var(--blueXL)' }}>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}><span className="lbl">Preview</span><span className="xs mut">392 px phone</span></div>
      <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 20, padding: 16, minHeight: 152, display: 'flex', alignItems: 'flex-end', background: `linear-gradient(140deg, ${th[0]}, ${th[1]})`, color: '#fff', boxShadow: '0 10px 26px rgba(16,84,160,.22)' }}>
        {promo.img && <span style={{ position: 'absolute', inset: 0, backgroundImage: `url(${promo.img})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: .55 }} />}
        <span className="promo-glow" /><span className="promo-ring" />
        <span className="promo-body">
          <span className="row" style={{ gap: 6, marginBottom: 10 }}>
            <span className="chip" style={{ background: 'rgba(255,255,255,.9)', color: th[0], height: 21 }}><span className="pulse" style={{ width: 6, height: 6, borderRadius: 3, background: th[0], display: 'inline-block' }} />{promo.kicker || 'Kicker'}</span>
            {promo.seats && <span className="chip" style={{ background: 'rgba(255,255,255,.18)', color: '#fff', height: 21 }}>{promo.seats}</span>}
          </span>
          <span style={{ display: 'block', fontSize: 21, fontWeight: 800, letterSpacing: '-.025em', lineHeight: 1.15 }}>{promo.title || 'Banner title'}</span>
          <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(255,255,255,.82)', marginTop: 4, lineHeight: 1.4 }}>{promo.sub}</span>
          <span className="row" style={{ gap: 8, marginTop: 12, justifyContent: 'space-between' }}>
            <span className="xs" style={{ color: 'rgba(255,255,255,.85)', fontWeight: 600 }}>{promo.meta}</span>
            <span className="promo-play"><Icon n="play" s={13} fill="#fff" c="#fff" /></span>
          </span>
        </span>
      </div>
      {!promo.live && <div className="xs" style={{ color: 'var(--red)', fontWeight: 700, marginTop: 8, display: 'flex', gap: 5 }}><Icon n="info" s={13} />Hidden from students while switched off.</div>}
    </div>
  );
}

function AdminHome({ params }) {
  const { st, set } = useStore();
  const home = st.home || { promos: [], trending: [], events: [], offer: { headline: '', code: '', ends: '2026-11-30', note: '', live: true } };
  const [tab, setTab] = useState('banners');
  const [sel, setSel] = useState(home.promos[0]?.id);
  const [toast, showToast] = useToast();

  const patchHome = (fn) => set((s) => ({ ...s, home: fn(s.home) }));
  const patchPromo = (id, k) => patchHome((h) => ({ ...h, promos: h.promos.map((p) => (p.id === id ? { ...p, ...k } : p)) }));
  const patchTrending = (id, k) => patchHome((h) => ({ ...h, trending: h.trending.map((p) => (p.id === id ? { ...p, ...k } : p)) }));
  const patchEvent = (id, k) => patchHome((h) => ({ ...h, events: h.events.map((p) => (p.id === id ? { ...p, ...k } : p)) }));
  const moveArr = (arr, from, to) => { const a = [...arr]; const [x] = a.splice(from, 1); a.splice(to, 0, x); return a; };
  const cur = home.promos.find((p) => p.id === sel) || home.promos[0];
  const linkOk = !cur?.link || /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(cur.link);

  const addPromo = () => {
    const id = 'p' + Date.now();
    patchHome((h) => ({ ...h, promos: [...h.promos, { id, kicker: 'New course', title: 'Untitled banner', sub: '', meta: '', seats: '', cta: 'Watch live demo', link: '', theme: 'blue', img: null, live: false, teacher: '', topic: '' }] }));
    setSel(id); setTab('banners');
  };

  const banner = (
    <div className="grid" style={{ gridTemplateColumns: '272px 1fr 296px', gap: 14, alignItems: 'start' }}>
      <div className="card" style={{ padding: 8 }}>
        <div className="row" style={{ padding: '4px 6px 8px' }}><b style={{ flex: 1, fontSize: 13 }}>Banners ({home.promos.length})</b><button className="btn sm" onClick={addPromo}><Icon n="plus" s={13} />New</button></div>
        {home.promos.map((p, i) => (
          <div key={p.id} draggable onDragStart={(e) => e.dataTransfer.setData('t', i)} onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { const from = +e.dataTransfer.getData('t'); patchHome((h) => ({ ...h, promos: moveArr(h.promos, from, i) })); }}
            onClick={() => setSel(p.id)}
            className="row" style={{ gap: 8, padding: 8, borderRadius: 10, cursor: 'pointer', background: p.id === cur?.id ? 'var(--blueL)' : 'transparent' }}>
            <Icon n="drag" s={14} c="var(--mut2)" />
            <span style={{ width: 26, height: 26, borderRadius: 7, flex: 'none', background: `linear-gradient(140deg,${(THEMES[p.theme] || THEMES.blue)[0]},${(THEMES[p.theme] || THEMES.blue)[1]})` }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="xs" style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.title}</div>
              <div className="xs mut">{p.live ? 'Live on app' : 'Draft'}{p.link ? ' · has demo link' : ''}</div>
            </div>
          </div>
        ))}
        <div className="xs mut" style={{ padding: '8px 8px 2px', borderTop: '1px solid var(--line2)', marginTop: 6 }}>Drag to change the order students swipe through.</div>
      </div>

      {cur && (
        <div className="card" style={{ padding: 18 }}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
            <div><div className="xs mut" style={{ fontWeight: 700 }}>STUDENT HOME · CAROUSEL</div><b style={{ fontSize: 16 }}>{cur.title}</b></div>
            <div className="row" style={{ gap: 8 }}>
              <button className="btn sm ghost" onClick={() => patchPromo(cur.id, { live: !cur.live })}><Icon n={cur.live ? 'check' : 'x'} s={13} c={cur.live ? 'var(--green)' : 'var(--mut)'} />{cur.live ? 'Published' : 'Draft'}</button>
              <button className="btn sm" onClick={() => showToast('Banner saved · students see it on next open')}>Save</button>
            </div>
          </div>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field"><label>Kicker (top-left pill)</label><input className="inp" value={cur.kicker} onChange={(e) => patchPromo(cur.id, { kicker: e.target.value })} /></div>
            <div className="field"><label>Seats / urgency chip</label><input className="inp" value={cur.seats} onChange={(e) => patchPromo(cur.id, { seats: e.target.value })} placeholder="38 seats left" /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>Headline</label><input className="inp" value={cur.title} onChange={(e) => patchPromo(cur.id, { title: e.target.value })} /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>Sub-line</label><input className="inp" value={cur.sub} onChange={(e) => patchPromo(cur.id, { sub: e.target.value })} placeholder="Full syllabus in 90 days · bilingual" /></div>
            <div className="field"><label>Meta line (bottom-left)</label><input className="inp" value={cur.meta} onChange={(e) => patchPromo(cur.id, { meta: e.target.value })} placeholder="Starts 4 Dec · 120 hrs · Kaushik Sir" /></div>
            <div className="field"><label>Button label</label><input className="inp" value={cur.cta} onChange={(e) => patchPromo(cur.id, { cta: e.target.value })} /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>Live demo video link (YouTube)</label>
              <input className={'inp mono'} style={{ fontSize: 12.5, borderColor: linkOk ? undefined : 'var(--red)' }} value={cur.link} onChange={(e) => patchPromo(cur.id, { link: e.target.value })} placeholder="https://www.youtube.com/live/…" />
              <div className="xs" style={{ color: linkOk ? 'var(--mut)' : 'var(--red)', fontWeight: linkOk ? 400 : 700 }}>
                {linkOk ? 'Opens inside the demo sheet when a student taps the banner. Unlisted or live links only.' : 'That does not look like a YouTube link.'}
              </div>
            </div>
            <div className="field"><label>Colour theme</label><ThemePick value={cur.theme} onChange={(v) => patchPromo(cur.id, { theme: v })} /></div>
            <div className="field"><label>Teacher & topic (demo caption)</label><input className="inp" value={cur.teacher} onChange={(e) => patchPromo(cur.id, { teacher: e.target.value })} placeholder="Kaushik Sir" /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>What the demo covers</label><input className="inp" value={cur.topic} onChange={(e) => patchPromo(cur.id, { topic: e.target.value })} placeholder="Laws of Motion — the 3 traps in ADRE" /></div>
            <div style={{ gridColumn: '1 / -1' }}><ImageDrop value={cur.img} onChange={(v) => patchPromo(cur.id, { img: v })} /></div>
          </div>
          <div className="row" style={{ gap: 8, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--line2)' }}>
            <button className="btn sm ghost" onClick={() => { patchHome((h) => ({ ...h, promos: h.promos.filter((p) => p.id !== cur.id) })); setSel(home.promos.find((p) => p.id !== cur.id)?.id); }}><Icon n="trash" s={13} />Delete banner</button>
            <div style={{ flex: 1 }} />
            <span className="xs mut">{home.promos.filter((p) => p.live).length} of {home.promos.length} published</span>
          </div>
        </div>
      )}
      {cur && <div className="grid" style={{ gap: 12 }}>
        <BannerPreview promo={cur} />
        <FieldMap promo={cur} />
      </div>}
    </div>
  );

  return (
    <div style={{ position: 'relative' }}>
      <div className="seg light" style={{ marginBottom: 14, display: 'inline-flex' }}>
        {TABS.map(([k, l, ic]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><Icon n={ic} s={13} c={tab === k ? 'var(--ink)' : 'var(--mut)'} style={{ marginRight: 5, verticalAlign: '-2px' }} />{l}</button>)}
      </div>

      {tab === 'banners' && banner}

      {tab === 'trending' && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 340px', gap: 14, alignItems: 'start' }}>
          <div className="card" style={{ padding: 18 }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}><div><b style={{ fontSize: 15 }}>Trending this week</b><div className="xs mut">Horizontal row under the banners. Rank is automatic from the order below.</div></div><button className="btn sm" onClick={() => patchHome((h) => ({ ...h, trending: [...h.trending, { id: 't' + Date.now(), title: 'New course', meta: '0 lessons', learners: '0 learners', theme: 'blue', promoId: home.promos[0]?.id, live: true }] }))}><Icon n="plus" s={13} />Add</button></div>
            {home.trending.map((t, i) => (
              <div key={t.id} style={{ padding: '12px 0', borderTop: '1px solid var(--line2)' }}>
                <div className="row" style={{ gap: 8, marginBottom: 8 }}>
                  <span className="chip outline mono" style={{ height: 22, flex: 'none' }}>#{i + 1}</span>
                  <span style={{ width: 22, height: 22, borderRadius: 6, flex: 'none', background: `linear-gradient(140deg,${(THEMES[t.theme] || THEMES.blue)[0]},${(THEMES[t.theme] || THEMES.blue)[1]})` }} />
                  <input className="inp" style={{ height: 34, flex: 1, minWidth: 0, fontWeight: 600 }} value={t.title} onChange={(e) => patchTrending(t.id, { title: e.target.value })} placeholder="Course title" />
                  <div className="row" style={{ gap: 4, flex: 'none' }}>
                    <button className="ibtn" style={{ width: 28, height: 28 }} title="Move up" onClick={() => patchHome((h) => ({ ...h, trending: moveArr(h.trending, i, Math.max(0, i - 1)) }))}><Icon n="chevD" s={13} style={{ transform: 'rotate(180deg)' }} /></button>
                    <button className="ibtn" style={{ width: 28, height: 28 }} title="Move down" onClick={() => patchHome((h) => ({ ...h, trending: moveArr(h.trending, i, Math.min(h.trending.length - 1, i + 1)) }))}><Icon n="chevD" s={13} /></button>
                    <button className="ibtn" style={{ width: 28, height: 28 }} title={t.live ? 'Hide from students' : 'Publish'} onClick={() => patchTrending(t.id, { live: !t.live })}><Icon n={t.live ? 'check' : 'x'} s={13} c={t.live ? 'var(--green)' : 'var(--mut2)'} /></button>
                    <button className="ibtn" style={{ width: 28, height: 28 }} title="Delete" onClick={() => patchHome((h) => ({ ...h, trending: h.trending.filter((x) => x.id !== t.id) }))}><Icon n="trash" s={13} c="var(--red)" /></button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'center', paddingLeft: 30 }}>
                  <input className="inp" style={{ height: 32, fontSize: 12.5, minWidth: 0 }} value={t.meta} onChange={(e) => patchTrending(t.id, { meta: e.target.value })} placeholder="14 lessons · 6 h" />
                  <input className="inp" style={{ height: 32, fontSize: 12.5, minWidth: 0 }} value={t.learners} onChange={(e) => patchTrending(t.id, { learners: e.target.value })} placeholder="2.1k learners" />
                  <ThemePick value={t.theme} onChange={(v) => patchTrending(t.id, { theme: v })} />
                  <select className="inp" style={{ height: 32, fontSize: 12.5, gridColumn: '1 / 3', minWidth: 0 }} value={t.promoId || ''} onChange={(e) => patchTrending(t.id, { promoId: e.target.value })}>
                    <option value="">Opens… nothing</option>
                    {home.promos.map((p) => <option key={p.id} value={p.id}>Opens demo: {p.title}</option>)}
                  </select>
                  <span className="xs mut" style={{ textAlign: 'right' }}>{t.live ? 'Live' : 'Hidden'}</span>
                </div>
              </div>
            ))}
            <div className="xs mut" style={{ marginTop: 10 }}>Each card plays the banner's demo when tapped. The card colour is what students see in the thumbnail.</div>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <b style={{ fontSize: 14 }}>What students see</b>
            <div className="xs mut" style={{ margin: '4px 0 12px' }}>Four cards in a swipe row.</div>
            <TrendingCourses items={home.trending.filter((t) => t.live !== false).map((x) => { const th = THEMES[x.theme] || THEMES.blue; return { ...x, c1: th[0], c2: th[1] }; })} onOpen={() => {}} />
          </div>
        </div>
      )}

      {tab === 'offer' && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 360px', gap: 14, alignItems: 'start' }}>
          <div className="card" style={{ padding: 18 }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
              <div><b style={{ fontSize: 15 }}>Offer strip</b><div className="xs mut">The amber banner above the events list.</div></div>
              <button className="btn sm ghost" onClick={() => patchHome((h) => ({ ...h, offer: { ...(h.offer || {}), live: !(h.offer && h.offer.live !== false) } }))}><Icon n={home.offer.live !== false ? 'check' : 'x'} s={13} c={home.offer.live !== false ? 'var(--green)' : 'var(--mut)'} />{home.offer.live !== false ? 'Showing' : 'Hidden'}</button>
            </div>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="field" style={{ gridColumn: '1 / -1' }}><label>Headline</label><input className="inp" value={home.offer.headline} onChange={(e) => patchHome((h) => ({ ...h, offer: { ...h.offer, headline: e.target.value } }))} /></div>
              <div className="field"><label>Coupon code</label><input className="inp mono" value={home.offer.code} onChange={(e) => patchHome((h) => ({ ...h, offer: { ...h.offer, code: e.target.value.toUpperCase() } }))} /></div>
              <div className="field"><label>Ends on</label><input type="date" className="inp" value={home.offer.ends} onChange={(e) => patchHome((h) => ({ ...h, offer: { ...h.offer, ends: e.target.value } }))} /></div>
              <div className="field" style={{ gridColumn: '1 / -1' }}><label>Fine print</label><input className="inp" value={home.offer.note} onChange={(e) => patchHome((h) => ({ ...h, offer: { ...h.offer, note: e.target.value } }))} placeholder="applies to the next instalment" /></div>
            </div>
            <div className="xs mut" style={{ marginTop: 10, display: 'flex', gap: 6 }}><Icon n="info" s={13} />The strip hides itself automatically the day after the end date.</div>
          </div>
          <div className="card" style={{ padding: 14, background: 'var(--blueXL)' }}>
            <span className="lbl">Preview</span>
            <div style={{ marginTop: 10 }}><OffersEvents go={() => {}} offer={home.offer} events={[]} /></div>
          </div>
        </div>
      )}

      {tab === 'events' && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 340px', gap: 14, alignItems: 'start' }}>
          <div className="card" style={{ padding: 18 }}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
              <div><b style={{ fontSize: 15 }}>Events list</b><div className="xs mut">Demo classes, doubt sessions, tests — shown under the offer.</div></div>
              <button className="btn sm" onClick={() => patchHome((h) => ({ ...h, events: [...h.events, { id: 'e' + Date.now(), title: 'New event', sub: '', icon: 'live', c: '#1A75BC', type: 'demo' }] }))}><Icon n="plus" s={13} />Add</button>
            </div>
            {home.events.map((e, i) => (
              <div key={e.id} className="row" style={{ gap: 8, padding: '10px 0', borderTop: '1px solid var(--line2)' }}>
                <span style={{ width: 30, height: 30, borderRadius: 9, flex: 'none', background: e.c + '18', color: e.c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n={e.icon} s={15} /></span>
                <div style={{ flex: 1, minWidth: 0, display: 'grid', gap: 6 }}>
                  <input className="inp" style={{ height: 32, fontSize: 13, fontWeight: 600, minWidth: 0 }} value={e.title} onChange={(ev) => patchEvent(e.id, { title: ev.target.value })} placeholder="Event title" />
                  <input className="inp" style={{ height: 30, fontSize: 12.5, minWidth: 0 }} value={e.sub} onChange={(ev) => patchEvent(e.id, { sub: ev.target.value })} placeholder="Sat 29 Nov · 6:00 PM · Kaushik Sir" />
                </div>
                <select className="inp" style={{ height: 32, width: 120, flex: 'none', fontSize: 12.5 }} value={e.type} onChange={(ev) => patchEvent(e.id, { type: ev.target.value, icon: ev.target.value === 'test' ? 'clip' : ev.target.value === 'session' ? 'cal' : 'live', c: ev.target.value === 'test' ? '#6D4FD3' : ev.target.value === 'session' ? '#1A75BC' : '#C2410C' })}>
                  <option value="demo">Demo class</option><option value="session">Doubt session</option><option value="test">Test</option>
                </select>
                <button className="ibtn" style={{ width: 28, height: 28, flex: 'none' }} onClick={() => patchHome((h) => ({ ...h, events: h.events.filter((x) => x.id !== e.id) }))}><Icon n="trash" s={13} c="var(--red)" /></button>
              </div>
            ))}
            <div className="xs mut" style={{ marginTop: 10 }}>Rows open My Batch (demo, session) or Mock tests (test) when tapped.</div>
          </div>
          <div className="card" style={{ padding: 14, background: 'var(--blueXL)' }}>
            <span className="lbl">Preview</span>
            <div style={{ marginTop: 10 }}><OffersEvents go={() => {}} offer={home.offer} events={home.events} /></div>
          </div>
        </div>
      )}

      <Toast msg={toast} />
    </div>
  );
}

Object.assign(window, { AdminHome, ThemePick, ImageDrop, THEME_OPTS });
