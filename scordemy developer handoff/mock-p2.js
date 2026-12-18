/* Phase 2 mockups — "the loops run themselves."
   doubts → teacher → live session → push back to the exact second;
   free user → score → lead → counselor → paid;
   journey → one screen that says what to do tonight. */

const P2 = {};

/* ---------- 1 · Ask a doubt at a timestamp ---------- */
P2.doubt = () => MU.phone({
  tab: false, statusDark: true, accent: '#1B60D8',
  body: `
  <div style="background:#08111C;padding-bottom:9px">
    <div style="height:118px;background:radial-gradient(120% 90% at 50% 20%,#2A4E7A 0%,#0C1A2C 70%);position:relative;display:grid;place-items:center">
      <div style="width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.9);display:grid;place-items:center">${MU.ic('play', 12, '#0D1B2A')}</div>
      <div style="position:absolute;left:11px;right:11px;bottom:8px">
        <div style="height:4px;border-radius:3px;background:rgba(255,255,255,.26);position:relative">
          <div style="position:absolute;left:0;top:0;bottom:0;width:30%;border-radius:3px;background:var(--blue2)"></div>
          <div style="position:absolute;left:30%;top:-3px;width:10px;height:10px;border-radius:50%;background:var(--amber);box-shadow:0 0 0 3px rgba(233,160,32,.35)"></div>
        </div>
        <div class="row" style="margin-top:4px;color:#9FB6CE;font-family:var(--mono);font-size:9px"><span>Paused at 7:35</span><span class="sp"></span><span>52:00</span></div>
      </div>
    </div>
  </div>
  <div class="p-body" style="padding-top:0;margin-top:-8px">
    <div class="pc" style="border-radius:16px 16px 0 0;padding:11px;box-shadow:0 -6px 22px rgba(8,17,28,.14)">
      <div class="row" style="margin-bottom:7px">
        <span style="width:5px;height:18px;border-radius:3px;background:var(--amber)"></span>
        <div style="flex:1"><div class="t11 b8">Ask a doubt here</div><div class="t9 mut">Video 1 · chapter “Friction”</div></div>
        <span class="chip a" style="height:18px;font-size:8px;font-family:var(--mono)">7:35</span>
      </div>
      <div style="background:var(--blueXL);border:1.5px solid var(--blueL);border-radius:11px;padding:8px 9px;min-height:52px">
        <div class="t10" style="color:var(--ink);line-height:1.5">Why does the ball stop if no force is acting on it? Doesn't that break the first law?</div>
      </div>
      <div class="row" style="margin:8px 0 5px;gap:5px">
        <span class="chip o" style="height:18px;font-size:8px">${MU.ic('globe', 8, 'var(--mut)')} English</span>
        <span class="chip o" style="height:18px;font-size:8px">অসমীয়া</span>
        <span class="sp"></span>
        <span class="t9 mut">Attach screenshot</span>
      </div>
      <div style="background:#FFF8EC;border:1px solid #F7E0B4;border-radius:10px;padding:7px 9px;margin-top:6px">
        <div class="t9 b8" style="color:var(--amberInk)">Looks like a doubt 3 others asked</div>
        <div class="t9" style="color:#6B5124;line-height:1.45;margin-top:2px">“Ball stops on carpet but not on glass — friction?”</div>
        <div class="row" style="margin-top:5px;gap:4px">
          <span class="chip a" style="height:17px;font-size:8px">${MU.ic('thumb', 8, 'var(--amberInk)')} Me too · 4</span>
          <span class="chip o" style="height:17px;font-size:8px">Different question</span>
        </div>
      </div>
      <div class="btnp" style="margin-top:8px;height:33px;font-size:11.5px">${MU.ic('send', 11, '#fff')} Send doubt</div>
      <div class="t9 mut" style="text-align:center;margin-top:6px;line-height:1.45">Goes to Kaushik Sir's inbox and to the next doubt session.</div>
    </div>
  </div>`,
  pins: [[1, 128, 6], [2, 300, 236], [3, 470, 6]]
});

/* ---------- 2 · Teacher doubt inbox + AI brief ---------- */
P2.inbox = () => MU.phone({
  tab: false, accent: '#D9663A',
  body: `
  <div style="padding:2px 13px 0">
    <div class="row" style="margin-bottom:7px">
      <div><div class="t9 mut b7">Kaushik Sir · General Science</div><div class="t15 b8" style="letter-spacing:-.02em">Doubt inbox</div></div>
      <span class="sp"></span>
      <span class="chip" style="height:20px;font-size:9px;background:var(--hotL);color:var(--hot)">7 open</span>
    </div>
    <div class="row" style="gap:4px;margin-bottom:9px">
      <span class="chip b" style="height:21px;font-size:9px">All videos</span>
      <span class="chip o" style="height:21px;font-size:9px">Video 1</span>
      <span class="chip o" style="height:21px;font-size:9px">Video 2</span>
    </div>
  </div>
  <div class="p-body" style="padding-top:0">
    <div class="pc" style="padding:10px;background:linear-gradient(135deg,#F5F2FE,#fff);border-color:#E2DCF8;margin-bottom:9px">
      <div class="row" style="gap:5px;margin-bottom:5px">${MU.ic('spark', 11, 'var(--violet)')}<span class="t10 b8" style="color:var(--violet)">AI brief for tonight</span><span class="sp"></span><span class="t9 mut">4 clusters</span></div>
      <div class="t9" style="color:var(--ink2);line-height:1.55">Most confusion is one idea: <b>students read “no force” as “stopped”</b>. Start there, then SI units in F = ma.</div>
      <div class="row" style="margin-top:6px;gap:4px">
        <span class="chip v" style="height:17px;font-size:8px">Tonight · 6:00 PM</span>
        <span class="chip o" style="height:17px;font-size:8px">Video 1</span>
      </div>
    </div>
    ${[['Friction is the hidden force', '4 students · 2 more said me-too', '7:35', 'a', true],
       ['Mass vs inertia confusion', '3 students', '12:10', 'o', false],
       ['SI units in F = ma', '2 students', '22:48', 'o', false]]
      .map(([t, s, tm, c, hi], i) => `
      <div class="pc" style="padding:9px 10px;margin-bottom:6px;${hi ? 'outline:1.5px solid var(--amber);outline-offset:-1px' : ''}">
        <div class="row" style="margin-bottom:2px">
          <span style="width:15px;height:15px;border-radius:5px;background:${hi ? 'var(--amberL)' : 'var(--line2)'};display:grid;place-items:center;font-size:8px;font-weight:800;color:${hi ? 'var(--amberInk)' : 'var(--mut)'}">${i + 1}</span>
          <span class="t10 b8" style="flex:1">${t}</span>
          <span class="t9 mut" style="font-family:var(--mono)">${tm}</span>
        </div>
        <div class="t9 mut" style="margin-left:20px">${s}</div>
        <div class="row" style="margin:6px 0 0 20px;gap:4px">
          <span class="chip ${hi ? 'a' : 'o'}" style="height:17px;font-size:8px">${hi ? 'Impact 11 — do this first' : 'Impact ' + (6 - i * 2)}</span>
          <span class="sp"></span>
          <span class="t9 b8" style="color:var(--blue)">Open</span>
        </div>
      </div>`).join('')}
    <div class="pc" style="padding:8px 10px;display:flex;align-items:center;gap:7px;background:#FBFDFF">
      <span class="t9 mut b8" style="letter-spacing:.08em;text-transform:uppercase">Confusion per video</span>
      <span class="sp"></span>
      <div style="display:flex;align-items:flex-end;gap:2px;height:17px">
        ${[4, 9, 6, 2, 7, 11, 5, 3, 8, 4].map(h => `<i style="width:5px;height:${h + 3}px;border-radius:2px 2px 0 0;background:${h > 7 ? 'var(--hot)' : 'var(--blueL)'};display:block"></i>`).join('')}
      </div>
    </div>
  </div>`,
  pins: [[1, 132, 240], [2, 232, 6], [3, 352, 244]]
});

/* ---------- 3 · Live session + "Answered now" ---------- */
P2.live = () => MU.phone({
  tab: false, statusDark: true, accent: '#D9663A',
  body: `
  <div style="background:#0A0F16">
    <div style="height:172px;background:radial-gradient(110% 80% at 50% 30%,#1E3A5C 0%,#080E16 72%);position:relative;display:grid;place-items:center">
      <div style="text-align:center">
        <div class="row" style="justify-content:center;gap:4px;margin-bottom:6px">
          <span style="width:5px;height:5px;border-radius:50%;background:#FF5A5A;display:block"></span>
          <span style="font-size:9px;font-weight:800;color:#FF9B9B;letter-spacing:.1em">LIVE</span>
        </div>
        <div style="width:64px;height:64px;border-radius:50%;background:linear-gradient(140deg,#3D82EC,#7A4FD6);display:grid;place-items:center;margin:0 auto;font-weight:800;color:#fff;font-size:20px">K</div>
        <div class="t11 b8" style="color:#fff;margin-top:7px">Kaushik Sir</div>
        <div class="t9" style="color:#8FA9C6">Doubt session · Laws of Motion</div>
      </div>
      <div style="position:absolute;top:9px;left:11px;display:flex;gap:4px">
        <span class="chip" style="height:18px;font-size:8px;background:rgba(255,255,255,.15);color:#fff">${MU.ic('users', 8, '#fff')} 128 watching</span>
      </div>
      <div style="position:absolute;bottom:8px;left:11px;right:11px;display:flex;align-items:center;gap:6px">
        <span class="chip" style="height:18px;font-size:8px;background:rgba(255,255,255,.15);color:#fff;font-family:var(--mono)">00:24:12</span>
        <span class="sp"></span>
        <span class="chip" style="height:18px;font-size:8px;background:rgba(255,255,255,.15);color:#fff">HD</span>
      </div>
    </div>
  </div>
  <div class="p-body" style="padding-top:10px">
    <div class="row" style="margin-bottom:6px"><span class="t11 b8">Clusters on screen</span><span class="sp"></span><span class="t9 mut">tap when you have explained it</span></div>
    <div class="pc" style="padding:9px 10px;margin-bottom:6px;border:1.5px solid var(--amber);background:#FFFCF5">
      <div class="row" style="margin-bottom:3px">
        <span class="t10 b8" style="flex:1">1 · Friction is the hidden force</span>
        <span class="chip a" style="height:17px;font-size:8px">4 asking</span>
      </div>
      <div class="t9 mut" style="margin-bottom:6px">“Ball stops on carpet but not glass — why?”</div>
      <div class="btnp a" style="height:31px;font-size:11px">${MU.ic('check', 11, '#3A2400', 2.8)} Answered now — stamp 24:12</div>
    </div>
    ${[['2 · Mass vs inertia confusion', '3 asking'], ['3 · SI units in F = ma', '2 asking']].map(([t, n]) => `
      <div class="pc" style="padding:8px 10px;margin-bottom:6px;display:flex;align-items:center;gap:7px">
        <span class="t10 b7" style="flex:1">${t}</span>
        <span class="chip o" style="height:16px;font-size:8px">${n}</span>
        <span style="width:24px;height:24px;border-radius:8px;background:var(--line2);display:grid;place-items:center">${MU.ic('check', 11, 'var(--mut2)', 2.6)}</span>
      </div>`).join('')}
    <div class="t9 mut" style="margin-top:8px;line-height:1.5;text-align:center">One tap marks the cluster answered and pushes <b>“watch at 24:12”</b> to every student who asked or said me-too.</div>
  </div>`,
  pins: [[1, 268, 6], [2, 340, 240], [3, 466, 6]]
});

/* ---------- 4 · Student receives the push, deep-linked ---------- */
P2.push = () => MU.phone({
  tab: false, accent: '#0F7F4B',
  body: `
  <div style="flex:1;background:linear-gradient(170deg,#0F2A44 0%,#123B5E 46%,#0E3A6E 100%);position:relative;overflow:hidden;padding:14px 13px;display:flex;flex-direction:column">
    <div style="position:absolute;right:-70px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(120,232,180,.28),transparent 68%)"></div>
    <div class="rel" style="flex:1;display:flex;flex-direction:column;justify-content:center">
      <div class="t9" style="color:#8FB4D6;font-family:var(--mono);letter-spacing:.1em;text-transform:uppercase">Now · locked screen</div>
      <div style="font-size:30px;font-weight:800;color:#fff;letter-spacing:-.03em;margin-top:2px">9:42</div>
      <div class="t9" style="color:#8FB4D6">Saturday 29 November</div>

      <div style="background:rgba(255,255,255,.97);border-radius:17px;padding:11px;margin-top:22px;box-shadow:0 16px 40px rgba(0,0,0,.3)">
        <div class="row" style="margin-bottom:5px">
          <span style="width:18px;height:18px;border-radius:5px;background:var(--blue);display:grid;place-items:center;font-size:9px;font-weight:800;color:#fff">S</span>
          <span class="t9 b7 mut" style="letter-spacing:.04em">SCORDEMY</span>
          <span class="sp"></span>
          <span class="t9 mut">now</span>
        </div>
        <div class="t11 b8" style="line-height:1.35">Your doubt was answered live</div>
        <div class="t10" style="color:var(--ink2);line-height:1.5;margin-top:3px">Friction is the hidden force — the part you asked at <b>7:35</b> was explained at <b>24:12</b> of tonight's session.</div>
        <div style="border-top:1px solid var(--line2);margin-top:8px;padding-top:7px">
          <div class="row" style="gap:6px">
            <div style="width:44px;height:32px;border-radius:7px;background:linear-gradient(140deg,#4E9BF0,#2F7BE0);display:grid;place-items:center;flex:none">${MU.ic('play', 10, '#fff')}</div>
            <div style="flex:1"><div class="t9 b8">Jump to 24:12</div><div class="t9 mut">Video 1 · Laws of Motion</div></div>
            ${MU.ic('chevR', 11, 'var(--mut2)')}
          </div>
        </div>
      </div>

      <div style="background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:9px 11px;margin-top:10px">
        <div class="t9" style="color:#CFE3F5;line-height:1.5">Also answered tonight: <b style="color:#fff">3 more doubts</b> from Video 1. Your session notes are ready.</div>
      </div>
    </div>
  </div>`,
  pins: [[1, 316, 6], [2, 434, 240], [3, 550, 6]]
});

/* ---------- 5 · Journey · intake ---------- */
P2.intake = () => MU.phone({
  tab: false, accent: '#0F7F4B',
  body: `
  <div class="p-hero" style="padding:6px 13px 12px;background:linear-gradient(150deg,#EAF7F0 0%,#F2FAFD 46%,#E7F2FE 100%)">
    <div class="bloom b2" style="background:radial-gradient(circle,rgba(173,214,250,.7),transparent 72%)"></div>
    <div class="rel">
      <div class="row"><span class="t9 mut b8" style="letter-spacing:.1em;text-transform:uppercase">Step 4 of 7</span><span class="sp"></span><span class="t9 mut">2 min left</span></div>
      <div class="row" style="gap:3px;margin-top:6px">
        ${[1, 2, 3, 4, 5, 6, 7].map(i => `<div style="flex:1;height:4px;border-radius:2px;background:${i <= 4 ? 'var(--green)' : 'rgba(13,27,42,.12)'}"></div>`).join('')}
      </div>
      <div class="t15 b8" style="margin-top:12px;letter-spacing:-.02em;line-height:1.3">How many hours can you realistically study on a weekday?</div>
      <div class="t10 mut" style="margin-top:3px">Be honest — the plan is built around this, not around an ideal week.</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:11px">
        ${[['1–2 h', false], ['3–4 h', true], ['5–6 h', false], ['6 h +', false]].map(([t, on]) => `
          <div style="height:42px;border-radius:11px;background:${on ? '#fff' : 'rgba(255,255,255,.66)'};border:1.5px solid ${on ? 'var(--green)' : 'var(--line)'};display:flex;align-items:center;justify-content:center;gap:5px;box-shadow:${on ? '0 0 0 3px var(--greenL)' : 'none'}">
            ${on ? MU.ic('check', 11, 'var(--green)', 3) : ''}
            <span class="t12 b8" style="color:${on ? 'var(--green)' : 'var(--ink2)'}">${t}</span>
          </div>`).join('')}
      </div>
      <div class="t9 mut b8" style="letter-spacing:.09em;text-transform:uppercase;margin-top:13px">When do you usually sit down?</div>
      <div class="row" style="gap:5px;margin-top:6px">
        ${[['Morning', false], ['Afternoon', false], ['Evening', true], ['Late night', false]].map(([t, on]) => `
          <span class="chip ${on ? 'g' : 'o'}" style="height:25px;font-size:9.5px;padding:0 9px">${t}</span>`).join('')}
      </div>
    </div>
  </div>
  <div class="p-body" style="padding-top:10px">
    <div class="pc" style="padding:9px 10px;margin-bottom:8px">
      <div class="t9 mut b8" style="letter-spacing:.09em;text-transform:uppercase;margin-bottom:5px">Two subjects you find hardest</div>
      <div class="row" style="gap:4px;flex-wrap:wrap">
        ${[['Quantitative Aptitude', false], ['General Science', true], ['Assam History', true], ['Polity', false], ['English', false]].map(([t, on]) => `
          <span class="chip ${on ? 'r' : 'o'}" style="height:22px;font-size:9px">${on ? MU.ic('check', 8, 'var(--red)', 3) : ''} ${t}</span>`).join('')}
      </div>
    </div>
    <div class="pc" style="padding:9px 10px;background:linear-gradient(135deg,#F0F9F4,#fff);border-color:#CDEBDC">
      <div class="row" style="gap:5px"><span class="t10 b8" style="color:#0A5C38">${MU.ic('route', 11, 'var(--green)')} What happens next</span></div>
      <div class="t9" style="color:#3E6B57;line-height:1.5;margin-top:3px">We turn these answers into <b>one plan</b>: a 6-stage path to APSC CCE with a daily target and tonight's task list.</div>
    </div>
    <div class="row" style="gap:6px;margin-top:9px">
      <div class="btnp gh" style="flex:.6;height:33px;font-size:11px">Back</div>
      <div class="btnp g" style="flex:1.4;height:33px;font-size:11.5px">Build my plan</div>
    </div>
  </div>`,
  pins: [[1, 96, 6], [2, 196, 244], [3, 384, 6]]
});

/* ---------- 6 · Journey · today's plan (the spine) ---------- */
P2.plan = () => MU.phone({
  tab: 'journey', accent: '#0F7F4B',
  body: `
  <div class="p-hero" style="background:linear-gradient(155deg,#EAF7F0 0%,#F3FAFD 48%,#E9F3FE 100%);padding:6px 13px 11px">
    <div class="bloom b1" style="background:radial-gradient(circle at 45% 55%,rgba(123,222,175,.6),transparent 72%)"></div>
    <div class="rel">
      <div class="row" style="margin-bottom:9px">
        <div style="flex:1"><div class="t9 mut">Your journey · APSC CCE 2027</div><div class="t13 b8" style="letter-spacing:-.015em">Stage 2 · Building the base</div></div>
        <div class="row" style="gap:3px;background:var(--amberL);border-radius:999px;padding:3px 8px 3px 5px">${MU.ic('coin', 11, 'var(--amber)')}<span class="t9 b8" style="color:var(--amberInk)">240</span></div>
      </div>
      <div class="row" style="gap:3px">
        ${[1, 2, 3, 4, 5, 6].map(i => `<div style="flex:1;height:5px;border-radius:3px;background:rgba(13,27,42,.1)"><i style="display:block;height:100%;width:${i < 2 ? 100 : i === 2 ? 46 : 0}%;background:${i < 2 ? 'var(--green)' : 'var(--amber)'};border-radius:3px"></i></div>`).join('')}
      </div>
      <div class="row t9 mut" style="margin-top:4px;justify-content:space-between"><span>Base building</span><span>46% of stage</span></div>

      <div class="pc" style="margin-top:10px;overflow:hidden;box-shadow:0 10px 26px rgba(23,86,160,.12)">
        <div style="background:linear-gradient(140deg,#EFF6FE 0%,#F6FBF8 100%);padding:10px 11px 9px;position:relative;overflow:hidden">
          <div style="position:absolute;right:-30px;top:-40px;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,rgba(123,222,175,.5),transparent 70%)"></div>
          <div class="rel">
            <div class="row" style="align-items:flex-start">
              <div style="flex:1">
                <div class="t9 b8" style="letter-spacing:.1em;text-transform:uppercase;color:var(--blue)">Today's plan</div>
                <div class="t16 b8" style="letter-spacing:-.02em;margin-top:1px">2 h 10 m left today</div>
                <div class="t9 mut" style="margin-top:2px">2 of 5 tasks · evening block</div>
              </div>
              <div class="ring" style="--v:38;width:40px;height:40px"><i style="width:31px;height:31px;font-size:8.5px">38%</i></div>
            </div>
            <div class="bar" style="margin-top:8px"><i style="width:38%"></i></div>
            <div class="row t9 mut" style="justify-content:space-between;margin-top:3px"><span>1h 20m of 3h 30m</span><span>38% of target</span></div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;padding:7px 10px;background:#FFFBF2;border-top:1px solid #F7E7C6">
          ${MU.ic('shuffle', 11, 'var(--amberInk)')}
          <span class="t9 b8" style="color:var(--amberInk);flex:1">You slipped 2 days. Re-plan the week?</span>
          <span style="height:21px;padding:0 8px;border-radius:7px;background:var(--amber);color:#3A2400;font-size:9px;font-weight:800;display:flex;align-items:center">Re-plan</span>
        </div>
        <div style="padding:5px 9px 7px">
          ${[['Work, Energy & Power — finish', 'Video · 32 min left', '+30', true],
             ['Gravitation — watch from 12:40', 'Video · 20 min', '+20', true],
             ['10 questions · Motion', 'Mock drill · 10 min', '+15', false],
             ['Read GK · Orunodoi 3.0', 'GK · 8 pages', '+10', false],
             ['Revise yesterday\'s notes', 'PDF · moved from Mon', '+10', false]]
            .map(([t, m, c, done], i) => `
            <div style="display:flex;align-items:center;gap:7px;padding:6px 2px;${i ? 'border-top:1px solid var(--line2)' : ''}">
              <span style="width:16px;height:16px;border-radius:5px;border:1.6px solid ${done ? 'var(--green)' : 'var(--line)'};background:${done ? 'var(--green)' : '#fff'};display:grid;place-items:center;flex:none">${done ? MU.ic('check', 9, '#fff', 3.4) : ''}</span>
              <div style="flex:1;min-width:0">
                <div class="t10 b7" style="color:${done ? 'var(--mut2)' : 'var(--ink)'};${done ? 'text-decoration:line-through' : ''}">${t}</div>
                <div class="t9 mut">${m}</div>
              </div>
              <span class="t9 b8" style="color:var(--amberInk);background:var(--amberL);border-radius:6px;padding:2px 5px">${c}</span>
            </div>`).join('')}
        </div>
        <div class="row" style="padding:6px 10px;border-top:1px solid var(--line2);background:#FCFDFE">
          <span class="t9" style="color:var(--ink2);font-weight:700">2/5 done · <span style="color:var(--amberInk)">+50 coins</span></span>
          <span class="sp"></span>
          <span class="t9 b8" style="color:var(--blue)">Can't study today?</span>
        </div>
      </div>
    </div>
  </div>
  <div class="p-body" style="padding-top:9px">
    <div class="row" style="margin-bottom:5px"><span class="t11 b8">Where the batch is</span><span class="sp"></span><span class="t9 mut">8,410 students</span></div>
    <div class="pc" style="padding:9px 10px">
      <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;align-items:end;height:52px">
        ${[[46, false], [72, true], [58, false], [34, false], [22, false], [12, false]].map(([h, me], i) => `
          <div style="display:flex;flex-direction:column;align-items:center;gap:2px;height:100%;justify-content:flex-end">
            <div style="width:100%;height:${h}%;border-radius:4px 4px 1px 1px;background:${me ? 'var(--green)' : 'var(--greenL)'};position:relative">
              ${me ? `<div style="position:absolute;left:0;right:0;top:0;height:38%;background:rgba(255,255,255,.35);border-radius:4px 4px 0 0"></div>` : ''}
            </div>
            <span class="t9 mut" style="font-family:var(--mono);font-size:7.5px">S${i + 1}</span>
          </div>`).join('')}
      </div>
      <div class="row t9 mut" style="justify-content:space-between;margin-top:6px;border-top:1px solid var(--line2);padding-top:5px">
        <span>Stage 2 is the biggest group</span><b style="color:var(--green)">62% behind you</b>
      </div>
    </div>
  </div>`,
  pins: [[1, 250, 6], [2, 344, 236], [3, 520, 6]]
});

/* ---------- 7 · Admin · free-user analytics + leads ---------- */
P2.leads = () => MU.browser({
  url: 'admin.scordemy.in/growth/free-users',
  side: SIDE_ADMIN,
  accent: '#0F7F4B',
  body: `
  <div class="adm-h">
    <div><h4>Free users · who is worth calling</h4><div class="sub">Scored every night 02:00 · 4,182 free users</div></div>
    <span style="flex:1"></span>
    <span class="tinychip g">Hot 38</span><span class="tinychip a">Warm 214</span><span class="tinychip o">Cold 3,930</span>
  </div>
  <div class="kpis">
    <div class="kpi"><div class="lb">Hot leads</div><b>38</b><div class="dl">▲ 6 since yesterday</div></div>
    <div class="kpi"><div class="lb">Unassigned hot</div><b>11</b><div class="dl amber">push to a counselor</div></div>
    <div class="kpi"><div class="lb">Converted 30 d</div><b>4.1 %</b><div class="dl">172 students</div></div>
    <div class="kpi"><div class="lb">Avg time to call</div><b>3 h 10 m</b><div class="dl">after push</div></div>
  </div>
  <div class="adm-cols">
    <div class="panel">
      <h5>Ranked by engagement<span style="font-weight:700;color:var(--blue);letter-spacing:0;text-transform:none;font-size:8.5px">why they are hot →</span></h5>
      <table class="pt">
        <tr><th>Student</th><th>Score</th><th>Coverage · hours · days · notif</th><th>Tier</th><th>Counselor</th></tr>
        ${[['Hemanta Boro', 97, '43% · 41.3h · 27/30d · 92%', 'Hot', '—', 'g'],
           ['Arif Hussain', 84, '38% · 28.0h · 22/30d · 78%', 'Hot', 'Pranjal', 'g'],
           ['Jyotishmita Nath', 71, '31% · 19.6h · 18/30d · 81%', 'Hot', '—', 'g'],
           ['Bikash Deka', 58, '22% · 11.2h · 14/30d · 66%', 'Warm', 'Moromi', 'a'],
           ['Dipika Rajbongshi', 44, '17% · 8.4h · 9/30d · 71%', 'Warm', '—', 'a'],
           ['Mousumi Gogoi', 21, '6% · 2.1h · 3/30d · 30%', 'Cold', '—', 'o']
          ].map(r => `<tr>
            <td><b>${r[0]}</b></td>
            <td><b style="color:${r[5] === 'g' ? 'var(--green)' : r[5] === 'a' ? 'var(--amberInk)' : 'var(--mut)'}">${r[1]}</b></td>
            <td style="color:var(--mut);font-size:8.5px;white-space:nowrap">${r[2]}</td>
            <td><span class="tinychip ${r[5]}">${r[3]}</span></td>
            <td>${r[4] === '—' ? '<span style="color:var(--blue);font-weight:700">Assign</span>' : r[4]}</td>
          </tr>`).join('')}
      </table>
    </div>
    <div style="display:flex;flex-direction:column;gap:9px;min-width:0">
      <div class="panel">
        <h5>Why Hemanta is hot</h5>
        ${[['Coverage C', 100, '43% of the free library'], ['Hours H', 100, '41.3 h in 30 days'], ['Frequency F', 90, '27 of 30 days'], ['Notif N', 92, 'opens in 4 min'], ['Recency R', 99, 'logged in today']]
          .map(([k, v, s]) => `<div style="padding:5px 10px;border-bottom:1px solid var(--line2)">
            <div class="fieldrow" style="padding:0;border:0"><span style="font-weight:700;color:var(--ink)">${k}</span><b style="font-size:9px">${s}</b></div>
            <div class="bar" style="height:3px;margin-top:3px"><i style="width:${v}%;background:var(--green)"></i></div>
          </div>`).join('')}
      </div>
      <div class="panel" style="padding:9px 11px;background:#F4FBF7;border-color:#CDEBDC">
        <div style="font-size:8.5px;font-weight:800;color:#0A5C38;letter-spacing:.06em;text-transform:uppercase">Push to counselor</div>
        <div style="display:flex;align-items:center;gap:5px;margin-top:5px">
          <div style="flex:1;height:20px;border:1px solid var(--line);border-radius:5px;background:#fff;display:flex;align-items:center;padding:0 6px;font-size:8.5px;color:var(--mut)">Pranjal Das · 14 leads</div>
          <span style="height:20px;padding:0 7px;border-radius:5px;background:var(--green);color:#fff;font-size:8.5px;font-weight:800;display:flex;align-items:center">Send 11</span>
        </div>
      </div>
    </div>
  </div>`,
  pins: [[1, 128, 6], [2, 246, 366], [3, 396, 700]]
});

/* ---------- 8 · Counselor · student 360 + call ---------- */
P2.counselor = () => MU.phone({
  tab: false, accent: '#0F7F4B',
  body: `
  <div style="padding:3px 13px 0">
    <div class="row" style="margin-bottom:8px">${MU.ic('chevL', 14, 'var(--ink)', 2.4)}<div style="flex:1" class="t12 b8">Student 360</div>${MU.ic('phone', 14, 'var(--green)')}</div>
  </div>
  <div class="p-body" style="padding-top:0">
    <div class="pc" style="padding:10px;display:flex;gap:9px;align-items:center;margin-bottom:8px">
      <div class="av" style="width:38px;height:38px;background:var(--green);font-size:15px">H</div>
      <div style="flex:1"><div class="t13 b8">Hemanta Boro</div><div class="t9 mut">Kokrajhar · free user · joined 11 Oct</div>
        <div class="row" style="gap:4px;margin-top:4px"><span class="chip g" style="height:17px;font-size:8px">Hot · 97</span><span class="chip o" style="height:17px;font-size:8px">No batch yet</span></div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">
      ${[['Coverage', '43%', 'of free library'], ['Hours', '41.3 h', 'last 30 days'], ['Mocks taken', '3', 'avg 52'], ['Last call', '—', 'never called']]
        .map(([k, v, s]) => `<div class="pc" style="padding:8px 9px"><div class="t9 mut b7">${k}</div><div class="t14 b8" style="letter-spacing:-.02em">${v}</div><div class="t9 mut">${s}</div></div>`).join('')}
    </div>
    <div class="pc" style="padding:9px 10px;margin-bottom:8px;background:linear-gradient(135deg,#F0F9F4,#fff);border-color:#CDEBDC">
      <div class="row" style="gap:5px;margin-bottom:4px">${MU.ic('spark', 11, 'var(--green)')}<span class="t10 b8" style="color:#0A5C38">Talking points</span></div>
      <div class="t9" style="color:#3E6B57;line-height:1.55">Finished <b>all 3 General Science</b> free courses. Weak in <b>Quantitative Aptitude</b> — 38% in two mocks. Opens every push within 4 minutes. Ready for the ADRE batch.</div>
    </div>
    <div class="pc" style="overflow:hidden;margin-bottom:8px">
      <div style="padding:7px 10px;border-bottom:1px solid var(--line2)"><span class="t9 b8" style="letter-spacing:.09em;text-transform:uppercase;color:var(--mut)">Log this call</span></div>
      ${[['Call connected', true], ['Not answering', false], ['Call later', false], ['Sent WhatsApp', false]].map(([t, on], i) => `
        <div style="display:flex;align-items:center;gap:7px;padding:6px 10px;${i ? 'border-top:1px solid var(--line2)' : ''}">
          <span style="width:13px;height:13px;border-radius:50%;border:1.5px solid ${on ? 'var(--green)' : 'var(--line)'};background:${on ? 'var(--green)' : '#fff'};display:grid;place-items:center">${on ? MU.ic('check', 8, '#fff', 3.6) : ''}</span>
          <span class="t10 ${on ? 'b8' : ''}">${t}</span>
        </div>`).join('')}
      <div style="padding:7px 10px;border-top:1px solid var(--line2);background:#FCFDFE">
        <div class="t9 mut">Note: “Wants to start after his exam. Call again 20 Dec.”</div>
      </div>
    </div>
    <div class="row" style="gap:6px">
      <div class="btnp gh" style="flex:1;height:33px;font-size:11px">${MU.ic('wa', 11, 'var(--green)')} WhatsApp</div>
      <div class="btnp g" style="flex:1.3;height:33px;font-size:11.5px">Send payment link</div>
    </div>
  </div>`,
  pins: [[1, 140, 6], [2, 292, 6], [3, 462, 236]]
});

window.P2feat = P2;
