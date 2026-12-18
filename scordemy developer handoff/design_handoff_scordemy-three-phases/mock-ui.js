/* Mockup primitives — phone + admin browser shells, real Scordemy icons.
   Everything here is static HTML so the document stays fast and has no runtime deps. */

const ICONS = {
  home:'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  book:'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14zM20 17v4H6.5A2.5 2.5 0 0 1 4 18.5',
  play:'M7 4l13 8-13 8z', pause:'M7 4h3v16H7zM14 4h3v16h-3z',
  bell:'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  users:'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  clip:'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
  msg:'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  chevR:'M9 18l6-6-6-6', chevL:'M15 18l-6-6 6-6', chevD:'M6 9l6 6 6-6',
  x:'M18 6L6 18M6 6l12 12', check:'M20 6L9 17l-5-5', plus:'M12 5v14M5 12h14',
  clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  cal:'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 2v4M8 2v4M3 10h18',
  file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
  down:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  phone:'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  wa:'M3 21l1.6-4.7A9 9 0 1 1 8 20zM8.5 9.5c.5 2.5 3 5 6 6l1.5-1.5 2 1-.5 2c-4 .5-10-5.5-9.5-9.5l2-.5 1 2z',
  search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  spark:'M12 3l1.9 5.8L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.2z',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  chart:'M3 3v18h18M7 15l4-4 3 3 6-6',
  money:'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 12h.01M18 12h.01',
  key:'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4',
  layers:'M12 2L2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  flame:'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.4 1.3 1.4 2.8 2.5 2.8z',
  thumb:'M7 10v12M15 5.9L14 10h5.8a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.4 22H7V10l4-8a3 3 0 0 1 4 3.9z',
  globe:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  live:'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5',
  upload:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  send:'M22 2L11 13M22 2l-7 20-4-9-9-4z',
  drag:'M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01',
  edit:'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  target:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  filter:'M22 3H2l8 9.5V19l4 2v-8.5z',
  info:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  undo:'M3 7v6h6M21 17a9 9 0 0 0-15-6.7L3 13',
  coin:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  route:'M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 19h8a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8',
  gift:'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z',
  trophy:'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4',
  monitor:'M2 4h20v13H2zM8 21h8M12 17v4',
  wifi:'M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01',
  shuffle:'M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
  link:'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  logout:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  book2:'M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z'
};

function ic(n, s, c, w) {
  s = s || 13; c = c || 'currentColor'; w = w || 1.9;
  const d = ICONS[n] || ICONS.info;
  const fill = (n === 'play') ? 'fill="currentColor" stroke="none"' : '';
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}"
    stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block" ${fill}><path d="${d}"/></svg>`;
}

function sbar(dark) {
  return `<div class="p-sb ${dark ? 'dark' : ''}">
    <span>9:41</span>
    <span class="sbic">
      <svg width="13" height="10" viewBox="0 0 13 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
        <path d="M1 7.5v1M4.6 5v3.5M8.2 2.6v5.9M11.8 1v7.5"/></svg>
      <svg width="13" height="10" viewBox="0 0 13 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
        <path d="M1 3.4a8 8 0 0 1 11 0M3.4 6a4.6 4.6 0 0 1 6.2 0M6.5 8.4h.01"/></svg>
      <b></b>
    </span>
  </div>`;
}

/* tab: home | journey | gk | mocks | profile  (tab label chosen per screen) */
const TABS = [
  ['home', 'Home'], ['journey', 'Journey'], ['gk', 'GK'], ['mocks', 'Mocks'], ['profile', 'You']
];

function tabbar(active, labels) {
  const L = labels || {};
  return `<div class="p-tab">${TABS.map(([k, d]) => `
    <div class="${k === active ? 'on' : ''}">${ic(k === 'home' ? 'home' : k === 'journey' ? 'route' : k === 'gk' ? 'book' : k === 'mocks' ? 'clip' : 'user', 14, 'currentColor', 2)}<span>${L[k] || d}</span></div>`).join('')}</div>`;
}

function pin(n, top, left) {
  return `<div class="pin" style="top:${top}px;left:${left}px">${n}</div>`;
}

/* phone({body, tab, pins, statusDark, accent}) — 330 × 700 */
function phone(o) {
  const pins = (o.pins || []).map(p => pin(p[0], p[1], p[2])).join('');
  return `<div class="phone" style="--accent:${o.accent || '#1B60D8'}">
    <div class="p-isl"></div>
    <div class="p-scr">
      ${sbar(o.statusDark)}
      <div class="p-scroll">${o.body}</div>
      ${o.tab === false ? '' : tabbar(o.tab || 'home', o.tabs)}
    </div>
    ${pins}
  </div>`;
}

/* browser({title, side, body, pins}) — admin console, fluid width */
function browser(o) {
  const pins = (o.pins || []).map(p => `<div class="pin" style="top:${p[1]}px;left:${p[2]}px">${p[0]}</div>`).join('');
  return `<div class="bw" style="--accent:${o.accent || '#1B60D8'}">
    <div class="bw-bar"><div class="bw-dots"><i></i><i></i><i></i></div>
      <div class="bw-url">${o.url || 'admin.scordemy.in'}</div>
      <div style="width:46px"></div></div>
    <div class="adm">
      <div class="adm-side">
        <div class="brand"><span>S</span>Scordemy admin</div>
        ${(o.side || []).map(s => `<h6>${s[0]}</h6>` + s[1].map(([t, on]) =>
          `<a class="${on ? 'on' : ''}">${ic(t[1], 10, 'currentColor', 2)}${t[0]}</a>`).join('')).join('')}
      </div>
      <div class="adm-main">${o.body}</div>
    </div>
    ${pins}
  </div>`;
}

const SIDE_ADMIN = [
  ['Money', [['Dashboard', 'grid'], ['Paid students', 'users'], ['Payments', 'money'], ['Access', 'key']]],
  ['Content', [['Courses', 'layers'], ['Timeline', 'edit'], ['GK / CA', 'book'], ['Mocks', 'clip']]],
  ['Growth', [['Free users', 'chart'], ['Leads', 'target'], ['Journey', 'route']]]
];

window.MU = { ic, phone, browser, tabbar, pin, SIDE_ADMIN, TABS };
