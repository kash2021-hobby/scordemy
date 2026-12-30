export type PlayerLabels = {
  play: string;
  pause: string;
  back10: string;
  forward10: string;
  fullScreen: string;
  seekBar: string;
};

/** Height of our own controls under the video. */
export const CONTROLS_HEIGHT = 78;

/** JSON that is safe inside a script tag. */
function js(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * The page inside the phone's video player: YouTube without its own controls, and ours below it.
 * It sends `ready`, `tick` and `span` to the app. A span is a stretch that was really played.
 */
export function playerHtml(opts: {
  youtubeId: string;
  start: number;
  durationS: number;
  origin: string;
  labels: PlayerLabels;
}) {
  const start = Math.max(0, Math.floor(opts.start));
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>
html,body{margin:0;height:100%;background:#0d1b2a;overflow:hidden;font-family:system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
#stage{width:100%;height:100%;background:#0d1b2a}
#turn{display:flex;flex-direction:column;width:100%;height:100%}
#video{flex:1;min-height:0;position:relative}
#video iframe,#p{position:absolute;inset:0;width:100%;height:100%;border:0}
#bar{height:${CONTROLS_HEIGHT}px;flex:none;box-sizing:border-box;padding:4px 10px 6px;color:#cfe0f2}
#seek{display:block;width:100%;height:26px;margin:0;accent-color:#4e9bf0}
#row{display:flex;align-items:center;gap:4px}
button{width:44px;height:40px;border:0;border-radius:12px;background:transparent;color:inherit;display:grid;place-items:center;padding:0}
button:active{background:rgba(255,255,255,.14)}
#toggle{background:#1b60d8;color:#fff}
#time{margin-left:auto;font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums}
#row small{font-size:12px;font-weight:800}
button[hidden]{display:none}
/* The app stays upright, so full screen turns the video on its side to fill the phone.
   Browsers never rotate the full-screen element itself, so the box inside it turns. */
@media (orientation:portrait){#stage:fullscreen #turn{position:absolute;top:0;left:100vw;width:100vh;height:100vw;transform-origin:0 0;transform:rotate(90deg)}}
</style></head>
<body><div id="stage"><div id="turn"><div id="video"><div id="p"></div></div>
<div id="bar"><input id="seek" type="range" min="0" max="${Math.max(1, Math.floor(opts.durationS))}" step="1" value="${start}">
<div id="row"><button id="back" type="button"><small>&#8722;10</small></button><button id="toggle" type="button"></button><button id="fwd" type="button"><small>+10</small></button>
<span id="time"></span><button id="full" type="button" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></div></div></div>
<script>
var L = ${js(opts.labels)}, START = ${start}, total = ${Math.max(1, Math.floor(opts.durationS))};
var ICON_PLAY = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';
var ICON_PAUSE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
var player = null, ready = false, playing = false, dragging = false, holdUntil = 0;
var spanStart = null, last = START, lastAt = Date.now();
function el(id){ return document.getElementById(id); }
function post(type, extra){ if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(Object.assign({type:type}, extra||{}))); }
function mmss(s){ s = Math.max(0, Math.floor(s)); return Math.floor(s/60) + ':' + ('0' + s%60).slice(-2); }
function paint(at){
  if (!dragging) el('seek').value = at;
  el('time').textContent = mmss(dragging ? Number(el('seek').value) : at) + ' / ' + mmss(total);
}
function paintToggle(){
  el('toggle').innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
  el('toggle').setAttribute('aria-label', playing ? L.pause : L.play);
}
function closeSpan(){
  if (spanStart !== null && Math.floor(last) > Math.floor(spanStart)) post('span', {start:Math.floor(spanStart), end:Math.floor(last)});
  spanStart = null;
}
// Adds the time played since the last look. A jump ends the stretch, so skipped seconds never count.
function sample(){
  var at = player.getCurrentTime() || 0, now = Date.now();
  var most = (now - lastAt) / 1000 * 2 + 1.5;
  if (!playing) closeSpan();
  else if (spanStart === null || at < last || at - last > most) { closeSpan(); spanStart = at; }
  last = at; lastAt = now;
  if (spanStart !== null && last - spanStart >= 10) { closeSpan(); spanStart = at; }
  return at;
}
function seek(s){
  if (!ready) { START = s; paint(s); return; }
  sample(); closeSpan();
  s = Math.max(0, Math.min(total, s));
  player.seekTo(s, true);
  last = s; lastAt = Date.now(); holdUntil = lastAt + 1200;
  paint(s); post('tick', {t:s});
}
function onYouTubeIframeAPIReady(){
  player = new YT.Player('p', {
    videoId: ${js(opts.youtubeId)},
    playerVars: { playsinline:1, rel:0, controls:0, fs:0, disablekb:1, iv_load_policy:3, start:START, origin:${js(opts.origin)}, enablejsapi:1 },
    events: {
      onReady: function(){
        ready = true;
        if (player.getDuration() > 0) { total = Math.floor(player.getDuration()); el('seek').max = total; }
        if (START > 0) { player.seekTo(START, true); last = START; }
        paint(START); post('ready');
      },
      onStateChange: function(e){
        var on = e.data === YT.PlayerState.PLAYING;
        if (e.data === YT.PlayerState.BUFFERING) return;
        sample();
        playing = on;
        if (!on) closeSpan();
        if (on && player.getDuration() > 0) { total = Math.floor(player.getDuration()); el('seek').max = total; }
        paintToggle(); post(on ? 'play' : 'pause');
      }
    }
  });
  setInterval(function(){
    if (!ready) return;
    var at = sample();
    // Right after a jump YouTube can still report the old place.
    if (Date.now() < holdUntil) return;
    paint(at); post('tick', {t:at});
  }, 1000);
}
el('toggle').onclick = function(){ if (ready) { if (playing) player.pauseVideo(); else player.playVideo(); } };
el('back').onclick = function(){ seek(last - 10); };
el('fwd').onclick = function(){ seek(last + 10); };
el('seek').oninput = function(){ dragging = true; paint(last); };
el('seek').onchange = function(){ dragging = false; seek(Number(el('seek').value)); };
el('back').setAttribute('aria-label', L.back10);
el('fwd').setAttribute('aria-label', L.forward10);
el('seek').setAttribute('aria-label', L.seekBar);
el('full').setAttribute('aria-label', L.fullScreen);
// iPhone does not let a page go full screen, so the button only shows where it works.
if (document.fullscreenEnabled) {
  el('full').hidden = false;
  el('full').onclick = function(){
    if (document.fullscreenElement) document.exitFullscreen();
    else el('stage').requestFullscreen().catch(function(){});
  };
}
paint(START); paintToggle();
</script>
<script src="https://www.youtube.com/iframe_api"></script></body></html>`;
}
