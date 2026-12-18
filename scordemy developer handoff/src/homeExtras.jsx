/* Student home — promo carousel, trending courses, offers & events (data comes from the admin) */
const {} = React;

const THEMES = {
  blue: ['#2F7BE0', '#5CB3F5'],
  sky: ['#1B60D8', '#63C4E8'],
  mint: ['#0F7F4B', '#3FC994'],
  teal: ['#0E6E7A', '#35BFB6'],
  indigo: ['#4A45B8', '#8A8BF2'],
  green: ['#0C6A42', '#5AC48C'],
};

/* ---------- Live demo sheet ---------- */
function DemoSheet({ promo, onClose }) {
  const [playing, setPlaying] = useState(true);
  const [joined, setJoined] = useState(false);
  const [clock, setClock] = useState(742);
  useEffect(() => { if (!playing) return; const i = setInterval(() => setClock((c) => c + 1), 1000); return () => clearInterval(i); }, [playing]);
  const vid = (promo.link || '').match(/(?:v=|youtu\.be\/|embed\/|live\/)([\w-]{11})/);
  return (
    <Sheet onClose={onClose}>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ borderRadius: 16, overflow: 'hidden', background: '#06182e', position: 'relative' }}>
          <div style={{ aspectRatio: '16/9', position: 'relative', background: `radial-gradient(120% 100% at 30% 0%, ${promo.c2}66, #04101f 72%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6 }}>
              <span className="chip" style={{ background: 'var(--red)', color: '#fff', height: 21 }}><span className="pulse" style={{ width: 6, height: 6, borderRadius: 3, background: '#fff' }} />LIVE</span>
              <span className="chip" style={{ background: 'rgba(255,255,255,.16)', color: '#fff', height: 21 }}>312 watching</span>
            </div>
            <div style={{ textAlign: 'center', color: '#fff' }}>
              <div className="mono" style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-.02em' }}>{SD.fmtT(clock)}</div>
              <div className="xs" style={{ color: 'rgba(255,255,255,.7)', marginTop: 4 }}>{promo.teacher} · {promo.topic}</div>
            </div>
            <button onClick={() => setPlaying((p) => !p)} className="ibtn dark" style={{ position: 'absolute', bottom: 10, right: 10 }}>
              <Icon n={playing ? 'pause' : 'play'} s={16} fill={playing ? 'none' : '#fff'} c="#fff" />
            </button>
          </div>
          <div style={{ padding: '10px 12px 12px' }}>
            <div className="row xs" style={{ justifyContent: 'space-between', color: 'rgba(255,255,255,.72)', marginBottom: 8 }}><span>{promo.topic}</span><span className="mono">{vid ? 'YT · ' + vid[1] : promo.title}</span></div>
            <div style={{ height: 3, borderRadius: 3, background: 'rgba(255,255,255,.16)', position: 'relative' }}>
              <i style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: '42%', borderRadius: 3, background: promo.c2, display: 'block' }} />
              {[26, 58, 78].map((p) => <span key={p} style={{ position: 'absolute', left: p + '%', top: -2, width: 2, height: 7, background: '#06182e' }} />)}
            </div>
          </div>
        </div>

        <div className="row" style={{ marginTop: 14, gap: 8 }}>
          <span className="chip blue">{promo.kicker}</span>
          <span className="chip amber">{promo.seats}</span>
        </div>
        <h3 style={{ margin: '10px 0 4px', fontSize: 20, letterSpacing: '-.02em' }}>{promo.title}</h3>
        <div className="small mut">{promo.sub}</div>
        <div className="small" style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center', color: 'var(--ink2)' }}><Icon n="cal" s={15} c="var(--mut)" />{promo.meta}</div>

        <div className="lbl" style={{ margin: '16px 0 8px' }}>In this demo</div>
        <div className="card" style={{ overflow: 'hidden' }}>
          {['The 3 rulings students mix up', 'One trick to remember dates', 'How the batch timetable works'].map((x, i) => (
            <div key={i} className="row small" style={{ padding: '10px 12px', borderTop: i ? '1px solid var(--line2)' : 0, gap: 8 }}>
              <span className="mono xs" style={{ color: 'var(--blue)' }}>{SD.fmtT(clock + i * 420)}</span><span style={{ flex: 1 }}>{x}</span>
            </div>
          ))}
        </div>

        {joined ? (
          <div className="card" style={{ marginTop: 12, padding: 14, background: 'var(--greenXL)', borderColor: '#C8EBDA' }}>
            <div className="row" style={{ gap: 8, fontWeight: 700, color: 'var(--green)' }}><Icon n="check" s={16} w={2.6} />You're in the demo</div>
            <div className="xs mut" style={{ marginTop: 4 }}>We'll ring you 15 minutes before it starts and drop the link in Alerts.</div>
          </div>
        ) : (
          <button className="btn block" style={{ marginTop: 12 }} onClick={() => setJoined(true)}><Icon n="live" s={17} />Join the demo · free</button>
        )}
        <button className="btn block ghost" style={{ marginTop: 8, height: 40 }} onClick={onClose}>Keep browsing</button>
      </div>
    </Sheet>
  );
}

/* ---------- Promo carousel ---------- */
function PromoCarousel({ items = [], onOpen }) {
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);
  const [hold, setHold] = useState(false);
  const n = Math.max(1, items.length);

  useEffect(() => {
    if (hold || items.length < 2) return;
    const t = setInterval(() => {
      const el = ref.current; if (!el || !el.firstChild) return;
      const w = el.firstChild.getBoundingClientRect().width + 10;
      const next = (Math.round(el.scrollLeft / w) + 1) % items.length;
      el.scrollTo({ left: next * w, behavior: 'smooth' });
    }, 4200);
    return () => clearInterval(t);
  }, [hold, items.length]);

  const jump = (i) => {
    const el = ref.current; if (!el) return;
    const w = el.firstChild.getBoundingClientRect().width + 10;
    el.scrollTo({ left: i * w, behavior: 'smooth' });
  };

  if (!items.length) return null;
  return (
    <div style={{ marginBottom: 4 }}>
      <div ref={ref} className="promo" onPointerDown={() => setHold(true)} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
        onTouchEnd={() => setHold(false)}
        onScroll={(e) => { const el = e.currentTarget; if (!el.firstChild) return; const w = el.firstChild.getBoundingClientRect().width + 10; setIdx(Math.min(n - 1, Math.max(0, Math.round(el.scrollLeft / w)))); }}>
        {items.map((p) => (
          <button key={p.id} onClick={() => onOpen(p)} className="promo-card" style={{ background: `linear-gradient(140deg, ${p.c1} 0%, ${p.c2} 100%)` }}>
            {p.img ? <span className="promo-img" style={{ backgroundImage: `url(${p.img})` }} /> : null}
            <span className="promo-glow" />
            <span className="promo-ring" />
            <span className="promo-body">
              <span className="row" style={{ gap: 6, marginBottom: 10 }}>
                <span className="chip" style={{ background: 'rgba(255,255,255,.9)', color: p.c1, height: 21 }}><span className="pulse" style={{ width: 6, height: 6, borderRadius: 3, background: p.c1, display: 'inline-block' }} />{p.kicker}</span>
                <span className="chip" style={{ background: 'rgba(255,255,255,.18)', color: '#fff', height: 21 }}>{p.seats}</span>
              </span>
              <span style={{ display: 'block', fontSize: 21, fontWeight: 800, letterSpacing: '-.025em', lineHeight: 1.15, color: '#fff' }}>{p.title}</span>
              <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(255,255,255,.82)', marginTop: 4, lineHeight: 1.4 }}>{p.sub}</span>
              <span className="row" style={{ gap: 8, marginTop: 12, justifyContent: 'space-between' }}>
                <span className="xs" style={{ color: 'rgba(255,255,255,.85)', fontWeight: 600 }}>{p.meta}</span>
                <span className="promo-play"><Icon n="play" s={13} fill="#fff" c="#fff" /></span>
              </span>
            </span>
          </button>
        ))}
      </div>
      {items.length > 1 && <div className="row" style={{ justifyContent: 'center', gap: 5, marginTop: 2 }}>
        {items.map((p, i) => (
          <button key={p.id} onClick={() => jump(i)} aria-label={`Banner ${i + 1}`} style={{ width: idx === i ? 18 : 6, height: 6, borderRadius: 4, background: idx === i ? 'var(--blue)' : 'var(--line)', transition: 'width .2s' }} />
        ))}
      </div>}
    </div>
  );
}

/* ---------- Trending courses ---------- */
function TrendingCourses({ items = [], onOpen }) {
  if (!items.length) return null;
  return (
    <div className="tn-row">
      {items.map((t, i) => (
        <button key={t.id} className="tn-card" onClick={() => onOpen(t)}>
          <span className="tn-thumb" style={{ background: `linear-gradient(145deg, ${t.c1}, ${t.c2})` }}>
            <span className="tn-rank">#{i + 1}</span>
            <span className="tn-play"><Icon n="play" s={12} fill="#fff" c="#fff" /></span>
          </span>
          <span className="tn-title">{t.title}</span>
          <span className="xs mut">{t.meta}</span>
          <span className="xs" style={{ color: 'var(--blue)', fontWeight: 700, marginTop: 3 }}>{t.learners}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Offers & upcoming events ---------- */
function OffersEvents({ go, offer, events = [] }) {
  return (
    <>
      {offer && offer.live !== false && <button className="offer" onClick={() => go('profile')}>
        <span className="offer-glow" />
        <span style={{ position: 'relative', zIndex: 1 }}>
          <span className="lbl" style={{ color: 'rgba(255,255,255,.85)' }}>Offer ends {SD.fmtDate(offer.ends, { day: 'numeric', month: 'short' })}</span>
          <span style={{ display: 'block', fontSize: 22, fontWeight: 800, letterSpacing: '-.02em', margin: '4px 0 2px' }}>{offer.headline}</span>
          <span className="xs" style={{ color: 'rgba(255,255,255,.9)' }}>Code <b className="mono" style={{ background: 'rgba(255,255,255,.22)', padding: '2px 6px', borderRadius: 5 }}>{offer.code}</b> · {offer.note}</span>
        </span>
        <span className="offer-cta"><Icon n="chevR" s={16} c="#7A3E00" /></span>
      </button>}
      {events.length > 0 && <div className="card" style={{ overflow: 'hidden', marginTop: 10 }}>
        {events.map((e, i) => (
          <button key={e.id} onClick={() => go(e.type === 'test' ? 'mocks' : e.type === 'demo' ? 'batch' : 'batch')} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '11px 14px', width: '100%', textAlign: 'left', borderTop: i ? '1px solid var(--line2)' : 0 }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: e.c + '18', color: e.c, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n={e.icon} s={16} /></span>
            <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 600, fontSize: 13.5 }}>{e.title}</span><span className="xs mut">{e.sub}</span></span>
            <Icon n="chevR" s={15} c="var(--mut2)" />
          </button>
        ))}
      </div>}
    </>
  );
}

Object.assign(window, { THEMES, DemoSheet, PromoCarousel, TrendingCourses, OffersEvents });
