/* Phase 1 mockups — "a student can pay and start learning in the same minute."
   Every screen is hand-built static markup using the real Scordemy tokens. */

const P1 = {};

/* ---------- 1 · Login with phone + OTP ---------- */
P1.login = () => MU.phone({
  tab: false, accent: '#1B60D8',
  body: `
  <div class="p-hero" style="flex:1;display:flex;flex-direction:column;padding-top:26px">
    <div class="bloom b1"></div><div class="bloom b2"></div>
    <div class="rel" style="flex:1;display:flex;flex-direction:column">
      <div style="width:44px;height:44px;border-radius:13px;background:var(--blue);color:#fff;display:grid;place-items:center;font-weight:800;font-size:20px;box-shadow:0 8px 20px rgba(27,96,216,.28)">S</div>
      <div class="t18 b8" style="margin-top:22px;letter-spacing:-.02em">Scordemy</div>
      <div class="t12 mut" style="margin-top:4px;max-width:210px">Learn for Assam's government exams, in Assamese and English.</div>

      <div class="t11 b8" style="margin-top:30px">Your phone number</div>
      <div class="t10 mut" style="margin-top:3px">No password. We send a 6-digit code.</div>
      <div class="row" style="margin-top:10px;background:#fff;border:1.5px solid var(--blue);border-radius:12px;height:46px;padding:0 11px;box-shadow:0 0 0 4px var(--blueL)">
        <span class="t12 b8" style="color:var(--ink)">+91</span>
        <span style="width:1px;height:20px;background:var(--line)"></span>
        <span class="t14 b7" style="letter-spacing:.06em">98640 12345</span>
        <span class="sp"></span>
        <span style="width:2px;height:18px;background:var(--blue);border-radius:1px"></span>
      </div>

      <div style="display:flex;gap:7px;margin-top:18px;justify-content:space-between">
        ${[3, 8, 4, 1, 9, 2].map((d, i) => `<div style="flex:1;height:50px;border-radius:11px;background:#fff;border:1.5px solid ${i < 4 ? 'var(--line)' : 'var(--line)'};display:grid;place-items:center;font-family:var(--mono);font-size:18px;font-weight:700;color:var(--ink)">${d}</div>`).join('')}
      </div>
      <div class="row t9 mut" style="margin-top:8px;justify-content:space-between">
        <span>Code sent to your phone</span><span class="b8" style="color:var(--blue)">Resend in 0:24</span>
      </div>

      <div class="btnp" style="margin-top:18px">Verify &amp; continue</div>
      <div class="t9 mut" style="margin-top:9px;text-align:center;line-height:1.5">One phone, one account.<br/>Signing in on a new phone signs out the old one.</div>
      <div class="sp"></div>
      <div class="row" style="gap:6px;justify-content:center;padding-bottom:6px">
        ${ic('shield', 11, 'var(--green)')}<span class="t9 b7" style="color:var(--green)">Your number decides what you can see</span>
      </div>
    </div>
  </div>`,
  pins: [[1, 296, 6], [2, 402, 246]]
});

/* ---------- 2 · Home after payment ---------- */
P1.home = () => MU.phone({
  tab: 'home', accent: '#1B60D8',
  body: `
  <div class="p-hero">
    <div class="bloom b1"></div><div class="bloom b2"></div>
    <div class="rel">
      <div class="row" style="margin-bottom:11px">
        <div class="av">A</div>
        <div style="margin-left:7px"><div class="t9 mut b7">Good evening</div><div class="t14 b8" style="letter-spacing:-.01em">Ankita</div></div>
        <div class="sp"></div>
        <div class="icb">${MU.ic('bell', 14, 'var(--ink)')}<span class="dot"></span></div>
      </div>
      <div class="row" style="gap:5px;margin-bottom:12px">
        <span class="chip g" style="height:23px;padding:0 9px 0 6px;font-size:10px">${MU.ic('flame', 10, 'var(--green)', 2.4)} 12-day streak</span>
        <span class="chip b" style="height:23px;padding:0 9px 0 6px;font-size:10px">${MU.ic('layers', 10, 'var(--blue)')} ADRE 3.0 · Batch II</span>
      </div>
      <div class="lbl">Continue where you stopped</div>
      <div class="pc" style="padding:8px;display:flex;gap:9px;align-items:center">
        <div style="width:60px;height:44px;border-radius:9px;background:linear-gradient(140deg,#4E9BF0,#2F7BE0);display:grid;place-items:center;flex:none">${MU.ic('play', 13, '#fff')}</div>
        <div style="flex:1;min-width:0">
          <div class="t9 mut">General Science · Video 2</div>
          <div class="t11 b8" style="margin:1px 0 5px;letter-spacing:-.01em">Work, Energy &amp; Power</div>
          <div class="bar"><i style="width:46%"></i></div>
        </div>
        <div class="t9 b8" style="color:var(--blue);background:var(--blueL);border-radius:999px;padding:2px 6px">46%</div>
      </div>
    </div>
  </div>
  <div class="p-body" style="padding-top:10px">
    <div class="pc" style="padding:9px;display:flex;gap:8px;align-items:center;background:linear-gradient(120deg,#EAF8F0,#F9FDFB);border-color:#CDEBDC;margin-bottom:11px">
      <div style="width:28px;height:28px;border-radius:9px;background:#fff;border:1px solid #CFEBDC;display:grid;place-items:center;flex:none">${MU.ic('cal', 13, 'var(--green)')}</div>
      <div style="flex:1;min-width:0"><div class="t11 b8" style="color:#0B4A2E">Next instalment ₹1,000</div><div class="t9" style="color:#3E6B57">Due 5 Jan · keeps your access active</div></div>
      <span style="height:26px;padding:0 10px;border-radius:8px;background:var(--green);color:#fff;font-weight:800;font-size:10px;display:flex;align-items:center">Pay</span>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
      ${[['book', 'GK today', '4 new', '#1A75BC'], ['mocks', 'Mock tests', '1 this week', '#7A4FD6'], ['batch', 'My batch', '3 courses', '#C2410C'], ['doubts', 'My doubts', '2 open', '#15924A']]
        .map(([k, l, s, c]) => `<div class="pc" style="padding:9px;display:flex;flex-direction:column;gap:9px;min-height:64px">
          <div style="width:24px;height:24px;border-radius:8px;background:${c}18;color:${c};display:grid;place-items:center">${MU.ic(k === 'mocks' ? 'clip' : k === 'batch' ? 'layers' : k === 'doubts' ? 'help' : 'book', 12, c)}</div>
          <div><div class="t11 b7">${l}</div><div class="t9 mut">${s}</div></div></div>`).join('')}
    </div>
    <div class="row" style="margin:11px 0 6px"><span class="t11 b8">Today's current affairs</span><span class="sp"></span><span class="t9 b8" style="color:var(--blue)">Open book</span></div>
    <div class="pc" style="padding:9px;display:flex;gap:9px;align-items:center">
      <div style="width:29px;text-align:center;flex:none"><div class="t14 b8" style="line-height:1">27</div><div class="t9 mut b8">NOV</div></div>
      <div style="flex:1;min-width:0"><span class="chip b" style="height:15px;font-size:8px">NEW</span><div class="t10 b7" style="margin-top:3px">Assam Cabinet approves Orunodoi 3.0 expansion</div></div>
    </div>
  </div>`,
  pins: [[1, 244, 6], [2, 404, 232], [3, 566, 250]]
});

/* ---------- 3 · Batch / course timeline ---------- */
P1.timeline = () => {
  const items = [
    ['video', 1, 'Laws of Motion', '48 min · 4 chapters', 100, true, ''],
    ['pdf', '', 'Laws of Motion — notes', 'PDF · 12 pages', 0, false, 'file'],
    ['video', 2, 'Work, Energy &amp; Power', '52 min · 3 chapters', 46, false, ''],
    ['mock', '', 'Mock test · Motion &amp; Energy', '25 Q · 30 min · opens 30 Nov', 0, false, 'clip'],
    ['session', '', 'Doubt session · Video 1', 'Sat 29 Nov · 6:00 PM', 0, false, 'live'],
    ['video', 3, 'Gravitation', '45 min', 0, false, 'locked']
  ];
  return MU.phone({
    tab: 'home', accent: '#1B60D8',
    body: `
    <div style="padding:4px 13px 0"><div class="t16 b8" style="letter-spacing:-.02em">My batch</div></div>
    <div class="p-body" style="padding-top:9px">
      <div class="pc" style="padding:10px;display:flex;gap:10px;align-items:center;margin-bottom:9px">
        <div class="ring" style="--v:38;width:40px;height:40px"><i style="width:31px;height:31px;font-size:8.5px">38%</i></div>
        <div style="flex:1"><div class="t9 mut b7">ADRE 3.0 · Batch II</div><div class="t13 b8" style="margin:1px 0">General Science</div><div class="t9 mut">Kaushik Sir · 5 videos</div></div>
      </div>
      <div class="row" style="gap:4px;margin-bottom:9px">
        <span class="chip b" style="height:22px;font-size:9.5px">General Science</span>
        <span class="chip o" style="height:22px;font-size:9.5px">Indian Polity</span>
        <span class="chip o" style="height:22px;font-size:9.5px">Assam History</span>
      </div>
      <div style="position:relative;padding-left:22px">
        <div style="position:absolute;left:8px;top:8px;bottom:8px;width:2px;background:var(--line)"></div>
        ${items.map(([kind, n, title, meta, pct, done, extra]) => {
          if (kind === 'video') {
            return `<div style="position:relative;margin-bottom:7px">
              <div style="position:absolute;left:-22px;top:11px;width:18px;height:18px;border-radius:6px;background:${extra === 'locked' ? 'var(--line2)' : done ? 'var(--green)' : 'var(--blue)'};color:${extra === 'locked' ? 'var(--mut2)' : '#fff'};display:grid;place-items:center;font-size:8.5px;font-weight:800">${done ? MU.ic('check', 10, '#fff', 3) : extra === 'locked' ? MU.ic('lock', 9, 'var(--mut2)') : n}</div>
              <div class="pc" style="padding:9px;${extra === 'locked' ? 'opacity:.62' : ''}">
                <div class="row"><span class="t9 mut b8" style="letter-spacing:.03em">VIDEO ${n} · ${meta}</span></div>
                <div class="t11 b8" style="margin:2px 0 6px">${title}</div>
                ${extra === 'locked'
                  ? `<span class="chip" style="height:17px;font-size:8.5px">${MU.ic('lock', 8, 'var(--mut)')} Unlocks after the mock</span>`
                  : `<div class="row" style="gap:6px"><div class="bar" style="flex:1"><i style="width:${pct}%;background:${done ? 'var(--green)' : 'var(--blue)'}"></i></div><span class="t9 mut">${pct}%</span></div>`}
              </div></div>`;
          }
          const c = kind === 'pdf' ? '#0E7490' : kind === 'mock' ? '#7A4FD6' : '#C2410C';
          return `<div style="position:relative;margin-bottom:7px">
            <div style="position:absolute;left:-18px;top:9px;width:12px;height:12px;background:#fff;border:2px solid ${c};border-radius:${kind === 'mock' ? '3px' : '7px'}"></div>
            <div style="padding:6px 8px;border-radius:10px;background:${c}0D;border:1px dashed ${c}55;display:flex;gap:6px;align-items:center">
              ${MU.ic(extra, 12, c)}
              <div style="flex:1;min-width:0"><div class="t10 b7">${title}</div><div class="t9 mut">${meta}</div></div>
              ${MU.ic('chevR', 11, 'var(--mut2)')}
            </div></div>`;
        }).join('')}
      </div>
    </div>`,
    pins: [[1, 150, 250], [2, 356, 6], [3, 468, 240]]
  });
};

/* ---------- 4 · Video player + chapters ---------- */
P1.player = () => {
  const chapters = [['Laws of reflection', '0:00'], ['Mirrors', '15:00'], ['Mirror formula', '30:00']];
  return MU.phone({
    tab: false, statusDark: true, accent: '#1B60D8',
    body: `
    <div style="background:#08111C;padding:0 0 10px">
      <div style="height:150px;background:radial-gradient(120% 90% at 50% 20%,#2A4E7A 0%,#0C1A2C 70%);position:relative;display:grid;place-items:center">
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,17,28,.1),rgba(8,17,28,.55))"></div>
        <div style="width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.92);display:grid;place-items:center;position:relative">${MU.ic('pause', 14, '#0D1B2A', 2)}</div>
        <div style="position:absolute;left:11px;right:11px;bottom:9px;position:absolute">
          <div style="height:4px;border-radius:3px;background:rgba(255,255,255,.28);position:relative">
            <div style="position:absolute;left:0;top:0;bottom:0;width:52%;border-radius:3px;background:var(--blue2)"></div>
            <div style="position:absolute;left:52%;top:-3px;width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px rgba(61,130,236,.4)"></div>
            <div style="position:absolute;left:30%;top:-2px;width:8px;height:8px;border-radius:50%;background:var(--amber);border:1.5px solid #08111C"></div>
            <div style="position:absolute;left:71%;top:-2px;width:8px;height:8px;border-radius:50%;background:var(--green2);border:1.5px solid #08111C"></div>
          </div>
          <div class="row" style="margin-top:5px;color:rgba(255,255,255,.82);font-family:var(--mono);font-size:9px">
            <span>15:04</span><span class="sp"></span><span>52:00</span>
          </div>
        </div>
      </div>
      <div style="padding:9px 12px 0;color:#fff">
        <div class="t9" style="color:#8FA9C6">General Science · Video 4</div>
        <div class="t13 b8" style="margin-top:1px">Light — Reflection</div>
        <div class="row" style="gap:5px;margin-top:7px">
          <span class="chip" style="height:19px;font-size:8.5px;background:rgba(255,255,255,.14);color:#CFE0F2">${MU.ic('clock', 9, '#CFE0F2')} 49 min</span>
          <span class="chip" style="height:19px;font-size:8.5px;background:rgba(255,255,255,.14);color:#CFE0F2">3 chapters</span>
          <span class="chip" style="height:19px;font-size:8.5px;background:rgba(233,160,32,.2);color:#FFD79A">${MU.ic('file', 9, '#FFD79A')} Notes</span>
        </div>
      </div>
    </div>
    <div class="p-body" style="padding-top:10px">
      <div class="row" style="margin-bottom:6px"><span class="t11 b8">Chapters</span><span class="sp"></span><span class="t9 mut">Jump anywhere</span></div>
      <div class="pc" style="overflow:hidden;margin-bottom:9px">
        ${chapters.map(([t, tm], i) => `<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;${i ? 'border-top:1px solid var(--line2)' : ''}${i === 1 ? ';background:var(--blueXL)' : ''}">
          <span style="width:18px;height:18px;border-radius:6px;background:${i === 1 ? 'var(--blue)' : 'var(--line2)'};color:${i === 1 ? '#fff' : 'var(--mut)'};display:grid;place-items:center;font-size:8px;font-weight:800">${i + 1}</span>
          <span class="t10 b7" style="flex:1;color:${i === 1 ? 'var(--blue)' : 'var(--ink)'}">${t}</span>
          <span class="t9 mut" style="font-family:var(--mono)">${tm}</span>
        </div>`).join('')}
      </div>
      <div class="pc" style="padding:9px 10px;display:flex;gap:8px;align-items:center;background:linear-gradient(120deg,#EFF6FE,#fff)">
        ${MU.ic('down', 13, 'var(--blue)')}
        <div style="flex:1"><div class="t10 b7">Chapter notes · PDF</div><div class="t9 mut">Your number is printed on each page</div></div>
        <span class="chip b" style="height:19px;font-size:8.5px">Open</span>
      </div>
    </div>`,
    pins: [[1, 112, 246], [2, 300, 6], [3, 470, 252]]
  });
};

/* ---------- 5 · Mock test in progress ---------- */
P1.mock = () => {
  const answered = [1, 2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 17];
  return MU.phone({
    tab: false, accent: '#5B54C8',
    body: `
    <div style="padding:2px 13px 0">
      <div class="row" style="margin-bottom:8px">
        <div style="flex:1"><div class="t9 mut b7">Mock test · Motion &amp; Energy</div><div class="t11 b8">Question 18 of 25</div></div>
        <div style="background:var(--ink);color:#fff;border-radius:9px;padding:4px 8px;font-family:var(--mono);font-size:12px;font-weight:700">18:42</div>
      </div>
      <div class="bar" style="height:4px;margin-bottom:10px"><i style="width:72%;background:var(--violet)"></i></div>
    </div>
    <div class="p-body" style="padding-top:0">
      <div class="pc" style="padding:11px;margin-bottom:9px">
        <div class="row" style="margin-bottom:6px"><span class="chip v" style="height:17px;font-size:8px">+1 · −0.25</span><span class="sp"></span><span class="t9 mut">Physics · Ch 2</span></div>
        <div class="t12 b7" style="line-height:1.5">A body of mass 2 kg moving at 4 m/s is brought to rest in 2 s. What is the magnitude of the retarding force?</div>
      </div>
      <div style="display:grid;gap:6px">
        ${[['A', '2 N'], ['B', '4 N'], ['C', '8 N'], ['D', '16 N']].map(([k, v], i) => `
          <div style="display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:11px;background:${i === 1 ? 'var(--blueL)' : '#fff'};border:1.5px solid ${i === 1 ? 'var(--blue)' : 'var(--line)'}">
            <span style="width:20px;height:20px;border-radius:50%;border:1.5px solid ${i === 1 ? 'var(--blue)' : 'var(--line)'};background:${i === 1 ? 'var(--blue)' : '#fff'};color:${i === 1 ? '#fff' : 'var(--mut)'};display:grid;place-items:center;font-size:9px;font-weight:800">${k}</span>
            <span class="t11 b7">${v}</span>
          </div>`).join('')}
      </div>
      <div class="row" style="margin:9px 0 5px"><span class="t9 mut b8" style="letter-spacing:.1em;text-transform:uppercase">Question palette</span><span class="sp"></span><span class="t9 mut">12 answered · 1 marked</span></div>
      <div style="display:grid;grid-template-columns:repeat(9,1fr);gap:3px">
        ${Array.from({ length: 25 }, (_, i) => i + 1).map(n => {
          const a = answered.includes(n), cur = n === 18, mk = n === 7;
          return `<div style="height:19px;border-radius:5px;display:grid;place-items:center;font-size:8.5px;font-weight:800;
            background:${cur ? 'var(--ink)' : mk ? 'var(--amberL)' : a ? 'var(--greenL)' : 'var(--line2)'};
            color:${cur ? '#fff' : mk ? 'var(--amberInk)' : a ? '#0A5C38' : 'var(--mut)'};
            ${cur ? 'outline:2px solid var(--blue);outline-offset:1px' : ''}">${n}</div>`;
        }).join('')}
      </div>
      <div class="row" style="gap:6px;margin-top:10px">
        <div class="btnp gh" style="flex:1;height:32px;font-size:11px">${MU.ic('spark', 11, 'var(--mut)')} Mark for review</div>
        <div class="btnp" style="flex:1.1;height:32px;font-size:11px;background:var(--violet)">Save &amp; next</div>
      </div>
      <div class="t9 mut" style="text-align:center;margin-top:7px;line-height:1.45">Answers save automatically. The timer is on our server — closing the app does not stop it.</div>
    </div>`,
    pins: [[1, 148, 6], [2, 402, 236], [3, 516, 6]]
  });
};

/* ---------- 6 · Mock result + rank ---------- */
P1.result = () => MU.phone({
  tab: 'mocks', accent: '#5B54C8',
  body: `
  <div class="p-hero" style="background:linear-gradient(155deg,#EEF0FC 0%,#F4F8FD 46%,#EAF6EF 100%)">
    <div class="bloom b1"></div>
    <div class="rel">
      <div class="row"><div class="t12 b8">Mock result</div><span class="sp"></span><span class="chip v" style="height:19px;font-size:8.5px">Released</span></div>
      <div class="t9 mut" style="margin-top:2px">Weekly General Test #6 · 22 Nov</div>
      <div class="row" style="margin-top:11px;gap:10px;align-items:flex-end">
        <div><div class="t9 mut b7">Your score</div><div style="font-size:31px;font-weight:800;letter-spacing:-.03em;line-height:1;color:var(--ink);margin-top:2px">31.5<span style="font-size:14px;color:var(--mut2)">/50</span></div></div>
        <span class="sp"></span>
        <div style="text-align:right"><div class="t9 mut b7">Rank</div><div class="t14 b8" style="color:var(--violet)">1,204 <span class="t9 mut" style="font-weight:700">of 8,410</span></div></div>
      </div>
      <div class="row" style="gap:5px;margin-top:9px">
        <span class="chip g" style="height:20px;font-size:9px">Top 15%</span>
        <span class="chip b" style="height:20px;font-size:9px">Accuracy 68%</span>
        <span class="chip r" style="height:20px;font-size:9px">−3.5 negative</span>
      </div>
    </div>
  </div>
  <div class="p-body" style="padding-top:11px">
    <div class="pc" style="padding:10px;margin-bottom:9px">
      <div class="row" style="margin-bottom:8px"><span class="t11 b8">Topic-wise</span><span class="sp"></span><span class="t9 mut">where you lost marks</span></div>
      ${[['Motion', 88, 'var(--green)'], ['Energy', 72, 'var(--blue)'], ['Gravitation', 41, 'var(--amber)'], ['Light', 24, 'var(--red)']].map(([t, v, c], i) => `
        <div style="margin-top:${i ? 7 : 0}px">
          <div class="row" style="justify-content:space-between;margin-bottom:2px"><span class="t10 b7">${t}</span><span class="t9 b8" style="color:${c}">${v}%</span></div>
          <div class="bar" style="height:5px"><i style="width:${v}%;background:${c}"></i></div>
        </div>`).join('')}
    </div>
    <div class="pc" style="padding:10px;background:linear-gradient(120deg,#FFF8EC,#fff);border-color:#F7E0B4">
      <div class="row" style="gap:6px;margin-bottom:5px">${MU.ic('spark', 12, 'var(--amber)')}<span class="t10 b8" style="color:var(--amberInk)">Two chapters need work</span></div>
      <div class="t9" style="color:#6B5124;line-height:1.5">Gravitation and Light lost you 11 marks. Both have a video above 60% of the batch has already finished.</div>
      <div class="btnp a" style="margin-top:8px;height:29px;font-size:10.5px">Watch the two videos tonight</div>
    </div>
  </div>`,
  pins: [[1, 116, 240], [2, 344, 6], [3, 520, 240]]
});

/* ---------- 7 · Notes / PDF reader ---------- */
P1.notes = () => MU.phone({
  tab: false, accent: '#0E7490',
  body: `
  <div style="padding:2px 13px 0">
    <div class="row" style="margin-bottom:8px">${MU.ic('chevL', 14, 'var(--ink)', 2.4)}<div style="flex:1;text-align:center" class="t11 b8">Laws of Motion — notes</div>${MU.ic('down', 14, 'var(--ink)')}</div>
  </div>
  <div class="p-body" style="padding-top:0;flex:1">
    <div style="background:#fff;border-radius:14px;padding:14px 13px;box-shadow:0 8px 22px rgba(23,86,160,.09);height:100%;position:relative;overflow:hidden">
      <div style="position:absolute;inset:0;display:grid;place-items:center;transform:rotate(-24deg);pointer-events:none;opacity:.055;font-weight:800;font-size:19px;line-height:2.4;color:var(--blue);text-align:center">98640 12345 · 27 NOV<br/>98640 12345 · 27 NOV<br/>98640 12345 · 27 NOV<br/>98640 12345 · 27 NOV<br/>98640 12345 · 27 NOV</div>
      <div class="rel">
        <div class="t9 b8" style="color:var(--teal,#0E7490);letter-spacing:.1em;text-transform:uppercase">Chapter 2 · Page 3 of 12</div>
        <div class="t13 b8" style="margin:4px 0 7px">Newton's laws, in one page</div>
        ${[1, 2, 3].map(i => `<div class="t10" style="line-height:1.62;color:var(--ink2);margin-bottom:6px">
          ${i === 1 ? 'A body stays at rest, or keeps moving in a straight line, unless a net force acts on it. This is why a book stays on the table and why a rolling ball on glass travels far further than on carpet.' : i === 2 ? 'Force = mass × acceleration. The same push moves a bicycle quickly and a bus slowly. In numericals, convert to kg and m/s² before substituting.' : 'Every action has an equal and opposite reaction. A gun recoils because the bullet and the gun push each other with the same force — the gun is heavier, so it moves less.'}
        </div>`).join('')}
        <div style="border:1px dashed var(--line);border-radius:9px;padding:7px 9px;background:var(--blueXL)">
          <div class="t9 b8" style="color:var(--blue)">Exam tip</div>
          <div class="t9" style="color:var(--ink2);line-height:1.5;margin-top:2px">ADRE asked the SI-unit trap in 2022 and 2024. Watch the units, not the numbers.</div>
        </div>
        <div class="row" style="margin-top:9px;gap:5px">
          ${[1, 2, 3, 4, 5].map(p => `<div style="flex:1;height:3px;border-radius:2px;background:${p <= 3 ? 'var(--blue)' : 'var(--line2)'}"></div>`).join('')}
        </div>
        <div class="t9 mut" style="text-align:center;margin-top:5px">Read 3 of 12</div>
      </div>
    </div>
  </div>`,
  pins: [[1, 96, 6], [2, 268, 224], [3, 470, 240]]
});

/* ---------- 8 · Admin · course timeline builder ---------- */
P1.builder = () => MU.browser({
  url: 'admin.scordemy.in/courses/CR1/timeline',
  side: [SIDE_ADMIN[0], ['Content', [['Courses', 'layers'], ['Timeline', 'edit', true], ['GK / CA', 'book'], ['Mocks', 'clip']]], SIDE_ADMIN[2]],
  accent: '#1B60D8',
  body: `
  <div class="adm-h">
    <div><h4>General Science · Timeline</h4><div class="sub">ADRE 3.0 · Batch II · 5 videos · 3 PDFs · 2 mocks</div></div>
    <span class="sp" style="flex:1"></span>
    <span class="tinychip b">Published</span>
    <span style="height:22px;padding:0 9px;border-radius:6px;background:var(--blue);color:#fff;font-size:9.5px;font-weight:800;display:flex;align-items:center">${MU.ic('plus', 9, '#fff')}&nbsp; Add item</span>
  </div>
  <div class="adm-cols">
    <div class="panel">
      <h5>Order students see<span style="font-weight:700;color:var(--mut2);letter-spacing:0;text-transform:none;font-size:8.5px">drag to reorder</span></h5>
      <div style="padding:5px 8px 8px">
        ${[
          ['video', 'Video 1 · Laws of Motion', '48 min · released 12 Nov', 'b', 'Live'],
          ['pdf', 'Notes · Laws of Motion', 'PDF · 12 pages', 'o', 'Live'],
          ['video', 'Video 2 · Work, Energy & Power', '52 min · released 19 Nov', 'b', 'Live'],
          ['mock', 'Mock · Motion & Energy', '25 Q · 30 min · 30 Nov', 'v', 'Scheduled'],
          ['video', 'Video 3 · Gravitation', '45 min · 3 Dec', 'b', 'Draft'],
          ['session', 'Doubt session · Video 1', 'Sat 29 Nov · 6:00 PM', 'a', 'Scheduled']
        ].map(([k, t, s, c, st], i) => `
          <div style="display:flex;align-items:center;gap:7px;padding:6px 7px;border-radius:7px;${i === 3 ? 'background:var(--blueXL);outline:1px solid var(--blueL)' : ''}${i ? 'border-top:1px solid var(--line2)' : ''}">
            <span style="color:var(--mut2)">${MU.ic('drag', 11, 'var(--mut2)', 2.6)}</span>
            <span style="width:19px;height:19px;border-radius:6px;background:${k === 'video' ? 'var(--blueL)' : k === 'pdf' ? '#E3F3F7' : k === 'mock' ? 'var(--violetL)' : 'var(--amberL)'};display:grid;place-items:center">
              ${MU.ic(k === 'video' ? 'play' : k === 'pdf' ? 'file' : k === 'mock' ? 'clip' : 'live', 10, k === 'video' ? 'var(--blue)' : k === 'pdf' ? '#0E7490' : k === 'mock' ? 'var(--violet)' : 'var(--amberInk)')}</span>
            <div style="flex:1;min-width:0"><div style="font-size:9.5px;font-weight:700;color:var(--ink)">${t}</div><div style="font-size:8.5px;color:var(--mut2)">${s}</div></div>
            <span class="tinychip ${c}">${st}</span>
          </div>`).join('')}
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:9px">
      <div class="panel">
        <h5>Unlock gate</h5>
        <div class="fieldrow"><span>Mock must be submitted</span><div class="toggle"></div></div>
        <div class="fieldrow"><span>Pass mark</span><div class="field">40 %</div></div>
        <div class="fieldrow"><span>Next video locked until</span><div class="field">Mock sent</div></div>
      </div>
      <div class="panel">
        <h5>Release</h5>
        <div class="fieldrow"><span>Visible from</span><div class="field">3 Dec, 6 AM</div></div>
        <div class="fieldrow"><span>Notify students</span><div class="toggle"></div></div>
        <div class="fieldrow"><span>Free preview</span><div class="toggle off"></div></div>
      </div>
      <div class="panel" style="padding:8px 10px;background:#FFFAF0;border-color:#F7E0B4">
        <div style="font-size:8.5px;font-weight:800;color:var(--amberInk);letter-spacing:.06em;text-transform:uppercase">Access rule</div>
        <div style="font-size:9px;color:#6B5124;line-height:1.5;margin-top:3px">Only students with a live grant see this. Grants end on a date <b>and time</b>.</div>
      </div>
    </div>
  </div>`,
  pins: [[1, 118, 6], [2, 290, 380], [3, 214, 520]]
});

/* ---------- 9 · Payments + instalments (admin) ---------- */
P1.payments = () => MU.browser({
  url: 'admin.scordemy.in/payments',
  side: SIDE_ADMIN,
  accent: '#0F7F4B',
  body: `
  <div class="adm-h">
    <div><h4>Payments</h4><div class="sub">Today · 12 Dec 2026 · Razorpay live</div></div>
    <span style="flex:1"></span>
    <span style="height:22px;padding:0 9px;border-radius:6px;background:#fff;border:1px solid var(--line);color:var(--ink2);font-size:9.5px;font-weight:700;display:flex;align-items:center">${MU.ic('down', 9, 'var(--ink2)')}&nbsp; Export</span>
  </div>
  <div class="kpis">
    <div class="kpi"><div class="lb">Collected today</div><b>₹1,84,000</b><div class="dl">▲ 12% vs yesterday</div></div>
    <div class="kpi"><div class="lb">Outstanding</div><b>₹4,62,500</b><div class="dl amber">38 students</div></div>
    <div class="kpi"><div class="lb">Overdue</div><b>₹68,000</b><div class="dl amber">9 students</div></div>
    <div class="kpi"><div class="lb">Access expiring 7d</div><b>21</b><div class="dl amber">reminders sent</div></div>
  </div>
  <div class="panel">
    <h5>Recent payments<span style="font-weight:700;color:var(--blue);letter-spacing:0;text-transform:none;font-size:8.5px">Webhook auto-recorded</span></h5>
    <table class="pt">
      <tr><th>Student</th><th>Batch</th><th>Amount</th><th>Mode</th><th>Instalment</th><th>Access until</th><th></th></tr>
      ${[['Ankita Bora', 'ADRE 3.0 · II', '₹1,000', 'UPI', '2 of 5', '4 Mar 2027', 'g'],
         ['Rahul Kalita', 'ADRE 3.0 · II', '₹4,999', 'Card', 'Full', '14 Sep 2027', 'g'],
         ['Priyanka Saikia', 'ADRE 3.0 · II', '₹1,000', 'UPI', '1 of 5', '1 Feb 2027', 'a'],
         ['Hemanta Boro', 'ADRE 3.0 · II', '₹2,000', 'Netbank', '3 of 3', '11 Jun 2027', 'g'],
         ['Dipika Rajbongshi', 'ADRE 3.0 · II', '₹1,000', 'UPI', '1 of 5', 'expires in 4 d', 'r']
        ].map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td><b>${r[2]}</b></td><td>${r[3]}</td>
          <td><span class="tinychip o">${r[4]}</span></td>
          <td>${r[5] === 'expires in 4 d' ? '<span class="tinychip r">4 days left</span>' : r[5]}</td>
          <td>${MU.ic('chevR', 9, 'var(--mut2)')}</td></tr>`).join('')}
    </table>
  </div>
  <div class="adm-cols" style="grid-template-columns:1fr 1fr">
    <div class="panel">
      <h5>Instalment plan · Ankita Bora</h5>
      <div class="fieldrow"><span>Total fee</span><div class="field">₹4,999</div></div>
      <div class="fieldrow"><span>Paid</span><div class="field" style="color:var(--green)">₹2,000</div></div>
      <div class="fieldrow"><span>Next due · 5 Jan</span><div class="field" style="color:var(--amberInk)">₹1,000</div></div>
      <div class="fieldrow"><span>Reminder</span><div class="toggle"></div></div>
    </div>
    <div class="panel" style="padding:9px 11px;background:#F4FBF7;border-color:#CDEBDC">
      <div style="font-size:8.5px;font-weight:800;color:#0A5C38;letter-spacing:.06em;text-transform:uppercase">What the student sees</div>
      <div style="font-size:9px;color:#3E6B57;line-height:1.55;margin-top:4px">One card on Home: <b>“Next instalment ₹1,000 · due 5 Jan”</b> with a Pay button. The same line appears in the profile. No phone calls needed to know what is due.</div>
    </div>
  </div>`,
  pins: [[1, 74, 6], [2, 236, 6], [3, 400, 6]]
});

window.P1 = P1;
