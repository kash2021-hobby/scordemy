/* Renders content.js into the document. Plain DOM, no framework. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/&(?![a-z#])/g, '&amp;');

  /* The mock modules export flat objects ({login, home, …}); the content refers to
     them with a dotted key ("P1.login"). Build the lookup from both sides. */
  const MOCKS = {};
  [['P1.', P1], ['P2.', P2feat], ['P3.', P3feat]].forEach(([prefix, mod]) => {
    Object.keys(mod || {}).forEach(k => { MOCKS[prefix + k] = mod[k]; });
  });

  function mockFor(key, accent) {
    const f = MOCKS[key];
    if (typeof f !== 'function') {
      console.warn('Missing mockup:', key);
      return { html: `<div style="padding:40px;text-align:center;color:#8C99A9;font-size:12px">mockup ${key}</div>`, browser: false };
    }
    const node = document.createElement('div');
    node.innerHTML = f();
    const el = node.firstElementChild;
    if (accent) { el.style.setProperty('--accent', accent); }
    return { html: el.outerHTML, browser: el.classList.contains('bw') };
  }

  function pinList(pins) {
    if (!pins || !pins.length) return '';
    return `<ol class="pins-l">${pins.map(p => `<li><span class="pn">${p[0]}</span><span>${esc(p[1])}</span></li>`).join('')}</ol>`;
  }

  function mockBlock(ph, f) {
    const list = f.mocks || [[f.mock, f.cap]];
    const built = list.map(([key, cap]) => ({ m: mockFor(key, ph.accent), cap }));
    const allBrowser = built.every(b => b.m.browser);
    const inner = built.map(b => `<div style="display:flex;flex-direction:column;align-items:center;min-width:0">
        ${b.m.html}<div class="mcaption">${esc(b.cap)}</div></div>`).join('');
    return `<div class="feat-mock${allBrowser ? ' stack' : ''}">${inner}</div>`;
  }

  function feat(ph, f, i) {
    /* Admin (browser) mockups are wide, densely-typeset screens — they need the
       full row, or their 9 px labels become unreadable. Phones stay beside the text. */
    const allBrowser = (f.mocks || [[f.mock]]).every(([key]) => {
      const m = MOCKS[key];
      if (typeof m !== 'function') return false;
      const probe = document.createElement('div');
      probe.innerHTML = m();
      return probe.firstElementChild.classList.contains('bw');
    });
    const wide = !!f.mocks || f.wide || allBrowser;
    const txt = `
      <div class="feat-txt">
        <div class="fmeta"><span class="role">${esc(f.role)}</span><span class="fname">${esc(f.ref)}</span></div>
        <h3>${esc(f.name)}</h3>
        <p class="plain">${f.plain}</p>
        <div class="bens">
          <div class="ben biz"><span class="bl">Why it matters to the business</span>${f.biz}</div>
          <div class="ben human"><span class="bl">What it feels like for the person</span>${f.human}</div>
        </div>
        ${pinList(f.pins)}
      </div>`;
    const mock = `<div class="feat-mock">${mockBlock(ph, f)}</div>`;
    if (wide) {
      return `<div class="feat wide" id="s-${ph.n.replace(/\s/g, '')}-${i}">${txt}${mock}</div>`;
    }
    const order = f.flip ? [mock, txt] : [txt, mock];
    return `<div class="feat" id="s-${ph.n.replace(/\s/g, '')}-${i}">${order.join('')}</div>`;
  }

  function phase(p, idx) {
    return `
    <section class="phase" id="phase${idx + 1}">
      <div class="phase-head" style="--accent:${p.accent};--phL:${p.phL};--ph-bg:${p.bg};--ph-glow:${p.glow}">
        <div class="num">${esc(p.n)} · of three</div>
        <h2>${esc(p.title)}</h2>
        <p class="promise">${p.promise}</p>
        <div class="phase-tags">${p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <p class="why" style="margin-top:16px">${p.why}</p>
      </div>
      <div class="map" style="margin-top:14px">
        ${p.endif.map(([t, s]) => `<div class="mapc" style="--accent:${p.accent};border-top-color:${p.accent}">
          <div class="n">Done when</div><b>${esc(t)}</b><p>${esc(s)}</p></div>`).join('')}
      </div>
      <div style="margin-top:8px">${p.feats.map((f, i) => feat(p, f, i)).join('')}</div>
    </section>`;
  }

  const PH = window.PHASES;

  document.getElementById('phases').innerHTML = PH.map(phase).join('');

  /* cover meta + map */
  document.getElementById('cover-meta').innerHTML = [
    ['Phases', '3'], ['Features shown', PH.reduce((a, p) => a + p.feats.length, 0)],
    ['Mockups', PH.reduce((a, p) => a + p.feats.reduce((b, f) => b + (f.mocks ? f.mocks.length : 1), 0), 0)],
    ['Roles', 'Student · Teacher · Counselor · Admin · Parent']
  ].map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join('');

  document.getElementById('cover-map').innerHTML = PH.map((p, i) => `
    <div class="mapc" style="--accent:${p.accent}">
      <div class="n">${esc(p.n)}</div>
      <b>${esc(p.title)}</b>
      <p>${esc(p.kicker)}</p>
      <div class="end">${esc(p.endif[0][0])} →</div>
    </div>`).join('');

  document.getElementById('recap').innerHTML = PH.map(p => `
    <div><div class="n">${esc(p.n)}</div><b>${esc(p.title)}</b><span>${esc(p.kicker)}</span></div>`).join('');

  document.getElementById('nav-links').innerHTML = PH.map((p, i) =>
    `<a href="#phase${i + 1}" style="--c:${p.accent}">${esc(p.n)}</a>`).join('');
})();
