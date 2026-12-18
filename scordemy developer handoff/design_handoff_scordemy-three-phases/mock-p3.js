/* Phase 3 mockups — "it holds up, and the AI does the drafting."
   Free-user tracking at scale, AI content with human approval, parent view, hardening. */

const P3 = {};

/* ---------- 1 · Parent / management view ---------- */
P3.parent = () => MU.phone({
  tab: false, accent: '#5B54C8',
  body: `
  <div class="p-hero" style="background:linear-gradient(155deg,#EFEDFC 0%,#F4F8FD 48%,#EAF6EF 100%);padding:6px 13px 12px">
    <div class="bloom b2" style="background:radial-gradient(circle,rgba(173,214,250,.7),transparent 72%)"></div>
    <div class="rel">
      <div class="row"><div><div class="t9 mut">Parent view</div><div class="t14 b8" style="letter-spacing:-.015em">Ankita's week</div></div><span class="sp"></span>
        <span class="chip v" style="height:20px;font-size:8.5px">Shared by her</span></div>
      <div class="row" style="margin-top:11px;gap:9px;align-items:center">
        <div class="ring" style="--v:74;width:46px;height:46px;background:conic-gradient(var(--green) 74%,var(--line2) 0)"><i style="width:35px;height:35px;font-size:9.5px">74%</i></div>
        <div style="flex:1"><div class="t11 b8">On track this week</div><div class="t9 mut" style="line-height:1.45">12 h 40 m studied of a 15 h target. Nothing to worry about.</div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;align-items:end;height:44px;margin-top:11px">
        ${[78, 92, 60, 100, 88, 40, 64].map((h, i) => `<div style="display:flex;flex-direction:column;gap:2px;height:100%;justify-content:flex-end">
          <div style="width:100%;height:${h}%;border-radius:3px 3px 1px 1px;background:${h >= 85 ? 'var(--green)' : h >= 60 ? 'var(--blue2)' : 'var(--amber)'}"></div>
          <span class="t9 mut b8" style="font-size:7px;text-align:center">${['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</span></div>`).join('')}
      </div>
    </div>
  </div>
  <div class="p-body" style="padding-top:10px">
    <div class="pc" style="padding:9px 10px;margin-bottom:7px">
      <div class="row"><span class="t10 b7" style="flex:1">Classes attended</span><span class="t10 b8">8 of 9</span></div>
      <div class="row" style="margin-top:5px"><span class="t10 b7" style="flex:1">Mock tests</span><span class="t10 b8">2 · avg 74</span></div>
      <div class="row" style="margin-top:5px"><span class="t10 b7" style="flex:1">Fees</span><span class="chip g" style="height:17px;font-size:8px">₹1,000 due 5 Jan</span></div>
      <div class="row" style="margin-top:5px"><span class="t10 b7" style="flex:1">Access</span><span class="chip b" style="height:17px;font-size:8px">Active until 4 Mar</span></div>
    </div>
    <div class="pc" style="padding:9px 10px;margin-bottom:7px;background:linear-gradient(135deg,#FFF8EC,#fff);border-color:#F7E0B4">
      <div class="row" style="gap:5px;margin-bottom:3px">${MU.ic('info', 11, 'var(--amberInk)')}<span class="t10 b8" style="color:var(--amberInk)">One thing to ask her about</span></div>
      <div class="t9" style="color:#6B5124;line-height:1.5">She has skipped Sunday twice. Her plan already covers it — a gentle question is more useful than a reminder.</div>
    </div>
    <div class="pc" style="padding:9px 10px;display:flex;align-items:center;gap:8px">
      <div style="width:26px;height:26px;border-radius:8px;background:var(--violetL);display:grid;place-items:center">${MU.ic('users', 12, 'var(--violet)')}</div>
      <div style="flex:1"><div class="t10 b7">Message her counselor</div><div class="t9 mut">Pranjal Das · replies within a day</div></div>
      ${MU.ic('chevR', 11, 'var(--mut2)')}
    </div>
  </div>`,
  pins: [[1, 156, 6], [2, 306, 236], [3, 452, 6]]
});

/* ---------- 2 · AI mock creator with human approval ---------- */
P3.aigen = () => MU.browser({
  url: 'admin.scordemy.in/mocks/generate',
  side: [SIDE_ADMIN[0], SIDE_ADMIN[1], ['Growth', [['Free users', 'chart'], ['Leads', 'target', true], ['Journey', 'route']]]],
  accent: '#5B54C8',
  body: `
  <div class="adm-h">
    <div><h4>AI mock creator</h4><div class="sub">From a PDF to draft questions · nothing publishes without you</div></div>
    <span style="flex:1"></span>
    <span class="tinychip v">Draft mode</span>
  </div>
  <div class="adm-cols" style="grid-template-columns:250px 1fr">
    <div style="display:flex;flex-direction:column;gap:9px">
      <div class="panel">
        <h5>Source</h5>
        <div style="margin:7px 9px;border:1.4px dashed var(--blueL);border-radius:8px;background:var(--blueXL);padding:11px 8px;text-align:center">
          ${MU.ic('upload', 14, 'var(--blue)')}
          <div style="font-size:9px;font-weight:700;color:var(--ink);margin-top:4px">Assam_Budget_2026.pdf</div>
          <div style="font-size:8px;color:var(--mut2)">42 pages · Assamese text layer detected</div>
        </div>
        <div class="fieldrow"><span>Questions</span><div class="field">25</div></div>
        <div class="fieldrow"><span>Difficulty mix</span><div class="field">Easy 40 · Med 40 · Hard 20</div></div>
        <div class="fieldrow"><span>OCR fallback</span><div class="toggle"></div></div>
      </div>
      <div class="panel" style="padding:9px 11px;background:#F4FBF7;border-color:#CDEBDC">
        <div style="font-size:8.5px;font-weight:800;color:#0A5C38;letter-spacing:.06em;text-transform:uppercase">Human gate</div>
        <div style="font-size:9px;color:#3E6B57;line-height:1.5;margin-top:3px">Every question carries its <b>source page</b>. A reviewer approves one by one. Students never see a raw AI draft.</div>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:9px">
      <div class="panel">
        <h5>Drafts awaiting review<span><span class="tinychip a">3 need a fix</span></span></h5>
        ${[['Under the 2026 Assam budget, the highest allocation went to which sector?', 'Education', 'p. 14', 'ok', ''],
           ['Which scheme expanded to 32 lakh households in 2026?', 'Orunodoi 3.0', 'p. 21', 'ok', ''],
           ['The budget deficit is stated as a percentage of —', 'GSDP', 'p. 6', 'fix', 'Duplicate of Q4'],
           ['Which of these was NOT announced in 2026?', 'Free scooters', 'p. 31', 'fix', 'Needs 4th option']]
          .map(([q, a, p, st, note], i) => `
          <div style="padding:7px 11px;border-bottom:1px solid var(--line2);display:flex;gap:8px;align-items:flex-start">
            <span style="width:15px;height:15px;border-radius:4px;background:var(--line2);display:grid;place-items:center;font-size:7.5px;font-weight:800;color:var(--mut);flex:none;margin-top:1px">${i + 1}</span>
            <div style="flex:1;min-width:0">
              <div style="font-size:9.5px;font-weight:700;color:var(--ink);line-height:1.4">${q}</div>
              <div style="font-size:8.5px;color:var(--mut2);margin-top:3px">Answer: <b style="color:var(--green)">${a}</b> · source ${p}${note ? ' · <span style="color:var(--red);font-weight:700">' + note + '</span>' : ''}</div>
            </div>
            <div style="display:flex;gap:3px;flex:none">
              <span style="width:19px;height:19px;border-radius:5px;background:var(--greenL);display:grid;place-items:center">${MU.ic('check', 10, 'var(--green)', 3)}</span>
              <span style="width:19px;height:19px;border-radius:5px;background:${st === 'fix' ? 'var(--redL)' : 'var(--line2)'};display:grid;place-items:center">${MU.ic('x', 10, st === 'fix' ? 'var(--red)' : 'var(--mut2)', 3)}</span>
            </div>
          </div>`).join('')}
        <div style="padding:6px 11px;background:#FCFDFE;display:flex;align-items:center;gap:6px">
          <span style="font-size:8.5px;color:var(--mut2)">22 of 25 approved</span><span style="flex:1"></span>
          <span style="height:19px;padding:0 8px;border-radius:5px;background:var(--blue);color:#fff;font-size:8.5px;font-weight:800;display:flex;align-items:center">Publish 22</span>
        </div>
      </div>
      <div class="panel">
        <h5>Preview as a student</h5>
        <div style="padding:8px 11px">
          <div style="font-size:9.5px;font-weight:700;color:var(--ink);line-height:1.45">Under the 2026 Assam budget, the highest allocation went to which sector?</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:5px">
            ${['Education', 'Health', 'Roads', 'Agriculture'].map((o, i) => `<div style="font-size:8.5px;padding:4px 6px;border-radius:5px;border:1px solid ${i === 0 ? 'var(--blue)' : 'var(--line)'};background:${i === 0 ? 'var(--blueL)' : '#fff'};font-weight:${i === 0 ? '700' : '500'}">${'ABCD'[i]}. ${o}</div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  </div>`,
  pins: [[1, 108, 6], [2, 316, 320], [3, 424, 700]]
});

/* ---------- 3 · Load test / Sunday test at scale ---------- */
P3.load = () => MU.browser({
  url: 'admin.scordemy.in/ops/load-test',
  side: [SIDE_ADMIN[0], SIDE_ADMIN[1], ['Growth', [['Free users', 'chart'], ['Leads', 'target'], ['Journey', 'route', true]]]],
  accent: '#0F7F4B',
  body: `
  <div class="adm-h">
    <div><h4>Sunday test · rehearsal</h4><div class="sub">9 AM weekly test · simulated 10,000 students</div></div>
    <span style="flex:1"></span>
    <span class="tinychip g">Passed</span>
  </div>
  <div class="kpis">
    <div class="kpi"><div class="lb">Peak concurrent</div><b>10,240</b><div class="dl">simulated</div></div>
    <div class="kpi"><div class="lb">Timer drift</div><b>0 ms</b><div class="dl">server-authoritative</div></div>
    <div class="kpi"><div class="lb">Submit p95</div><b>410 ms</b><div class="dl">budget 800 ms</div></div>
    <div class="kpi"><div class="lb">Dropped answers</div><b>0</b><div class="dl">autosave retried</div></div>
  </div>
  <div class="panel">
    <h5>Concurrent students · 9:00 → 9:45</h5>
    <div style="padding:11px 12px 7px">
      <div style="display:flex;align-items:flex-end;gap:3px;height:74px">
        ${[12, 30, 42, 58, 71, 88, 96, 100, 100, 99, 92, 74, 52, 30, 18, 9].map((h, i) => `<div style="flex:1;height:${h}%;border-radius:3px 3px 0 0;background:${h > 94 ? 'var(--green)' : h > 60 ? 'var(--blue2)' : 'var(--blueL)'}"></div>`).join('')}
      </div>
      <div class="row" style="justify-content:space-between;margin-top:4px">
        ${['9:00', '9:10', '9:20', '9:30', '9:45'].map(t => `<span style="font-size:8px;color:var(--mut2);font-family:var(--mono)">${t}</span>`).join('')}
      </div>
    </div>
  </div>
  <div class="adm-cols">
    <div class="panel">
      <h5>What was actually checked</h5>
      <table class="pt">
        <tr><th>Check</th><th>Result</th><th>Limit</th><th></th></tr>
        ${[['Timer identical on 10,240 devices', '0 ms drift', '< 500 ms', 'g'],
           ['Autosave under load', 'no loss', '0 dropped', 'g'],
           ['Rank recalculation', '5 s', '< 30 s', 'g'],
           ['Video CDN during test', 'no stall', '< 2 %', 'g'],
           ['Admin dashboard during test', '2.1 s load', '< 3 s', 'a']]
          .map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td><td>${r[2]}</td><td><span class="tinychip ${r[3]}">${r[3] === 'g' ? 'pass' : 'watch'}</span></td></tr>`).join('')}
      </table>
    </div>
    <div class="panel" style="padding:9px 11px;background:#F4FBF7;border-color:#CDEBDC">
      <div style="font-size:8.5px;font-weight:800;color:#0A5C38;letter-spacing:.06em;text-transform:uppercase">Why this matters</div>
      <div style="font-size:9px;color:#3E6B57;line-height:1.55;margin-top:4px">The whole point of the weekly test is that it starts at 9 AM for everyone. One student with a timer that runs slow destroys trust in the rank. This is the rehearsal that proves it will not happen.</div>
    </div>
  </div>`,
  ai: '',
  pins: [[1, 116, 6], [2, 252, 300], [3, 392, 6]]
});

/* ---------- 4 · Assamese QA + store release ---------- */
P3.assamese = () => MU.phone({
  tab: 'home', accent: '#5B54C8',
  body: `
  <div class="p-hero">
    <div class="bloom b1"></div>
    <div class="rel">
      <div class="row" style="margin-bottom:9px">
        <div class="av" style="background:var(--blue)">A</div>
        <div style="margin-left:7px"><div style="font-size:11px;color:var(--mut);font-weight:700">শুভ সন্ধ্যা</div><div class="t14 b8">অংকিতা</div></div>
        <div class="sp"></div>
        <span class="chip b" style="height:20px;font-size:9px">অসমীয়া</span>
      </div>
      <div class="lbl">য'ত আপুনি বন্ধ কৰিছিল</div>
      <div class="pc" style="padding:9px;display:flex;gap:9px;align-items:center">
        <div style="width:46px;height:34px;border-radius:8px;background:linear-gradient(140deg,#4E9BF0,#2F7BE0);display:grid;place-items:center;flex:none">${MU.ic('play', 11, '#fff')}</div>
        <div style="flex:1;min-width:0">
          <div style="font-size:10px;color:var(--mut)">সাধাৰণ বিজ্ঞান · পাঠ ২</div>
          <div style="font-size:12.5px;font-weight:800;margin:1px 0 4px;line-height:1.35">কাৰ্য, শক্তি আৰু ক্ষমতা</div>
          <div class="bar"><i style="width:46%"></i></div>
        </div>
      </div>
    </div>
  </div>
  <div class="p-body" style="padding-top:9px">
    <div class="pc" style="padding:9px;margin-bottom:7px">
      <div style="font-size:11px;font-weight:800;margin-bottom:5px">আজিৰ বাবে</div>
      ${[['ভিডিঅ\' ২ সম্পূৰ্ণ কৰক', '৩২ মিনিট বাকী', true],
         ['১০ টা প্ৰশ্নৰ অভ্যাস', '১০ মিনিট', false],
         ['জি কে পঢ়ক', '৮ পৃষ্ঠা', false]]
        .map(([t, s, done], i) => `<div style="display:flex;align-items:center;gap:7px;padding:5px 0;${i ? 'border-top:1px solid var(--line2)' : ''}">
          <span style="width:15px;height:15px;border-radius:4px;border:1.5px solid ${done ? 'var(--green)' : 'var(--line)'};background:${done ? 'var(--green)' : '#fff'};display:grid;place-items:center;flex:none">${done ? MU.ic('check', 8, '#fff', 3.4) : ''}</span>
          <div style="flex:1"><div style="font-size:10.5px;font-weight:700;line-height:1.4">${t}</div><div style="font-size:9px;color:var(--mut);line-height:1.4">${s}</div></div>
        </div>`).join('')}
    </div>
    <div class="pc" style="padding:8px 9px;display:flex;gap:6px;align-items:center;background:#F4FBF7;border-color:#CDEBDC">
      ${MU.ic('check', 11, 'var(--green)', 3)}<span style="font-size:9.5px;color:#3E6B57;line-height:1.4;font-weight:600">সকলো স্ক্ৰীণ অসমীয়াত পৰীক্ষা কৰা হৈছে</span>
    </div>
  </div>`,
  pins: [[1, 148, 236], [2, 250, 6], [3, 420, 6]]
});

/* ---------- 5 · Release checklist / OTA ---------- */
P3.release = () => MU.browser({
  url: 'admin.scordemy.in/ops/release',
  side: [SIDE_ADMIN[0], SIDE_ADMIN[1], ['Growth', [['Free users', 'chart'], ['Leads', 'target'], ['Journey', 'route', true]]]],
  accent: '#5B54C8',
  body: `
  <div class="adm-h">
    <div><h4>Release · v1.4.0</h4><div class="sub">Play Store + App Store · over-the-air channel ready</div></div>
    <span style="flex:1"></span>
    <span class="tinychip a">2 checks open</span>
  </div>
  <div class="adm-cols">
    <div class="panel">
      <h5>Before it ships</h5>
      <table class="pt">
        <tr><th>Check</th><th>Owner</th><th>State</th></tr>
        ${[['Assamese review on 12 changed screens', 'Content', 'g', 'done'],
           ['Sunday test rehearsal passed', 'Ops', 'g', 'done'],
           ['Crash reporting live', 'Eng', 'g', 'done'],
           ['Store listing text in both languages', 'Content', 'a', 'open'],
           ['Admin walkthrough updated', 'Ops', 'a', 'open']]
          .map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td>
            <td><span class="tinychip ${r[2]}">${r[3]}</span></td></tr>`).join('')}
      </table>
    </div>
    <div style="display:flex;flex-direction:column;gap:9px">
      <div class="panel">
        <h5>Channels</h5>
        <div class="fieldrow"><span>Over-the-air fixes</span><div class="toggle"></div></div>
        <div class="fieldrow"><span>Staged rollout</span><div class="field">20 % → 100 %</div></div>
        <div class="fieldrow"><span>Rollback ready</span><div class="toggle"></div></div>
      </div>
      <div class="panel" style="padding:9px 11px;background:#F5F2FE;border-color:#E2DCF8">
        <div style="font-size:8.5px;font-weight:800;color:var(--violet);letter-spacing:.06em;text-transform:uppercase">In plain words</div>
        <div style="font-size:9px;color:#3E3560;line-height:1.55;margin-top:4px">Small fixes reach students the same afternoon. Bigger versions go through the stores on a schedule the team controls — with a way back if something breaks.</div>
      </div>
    </div>
  </div>`,
  pins: [[1, 152, 6], [2, 340, 6], [3, 96, 700]]
});

window.P3feat = P3;
