// A simulated player with a queue, so the prototype needs no audio files.
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const { hash, hue, icon } = K.u;
  const fmt = (x) => Math.floor(x / 60) + ":" + String(Math.floor(x % 60)).padStart(2, "0");
  const P = { queue: [], i: -1, now: null, len: 220, t: 0, on: false, timer: null, shuffle: false, repeat: false };
  const subs = [];
  const playSubs = [];
  const set = (id, fn) => document.querySelectorAll(`[data-p="${id}"]`).forEach(fn);

  function render() {
    set("time", (e) => { e.textContent = fmt(P.t); });
    set("fill", (e) => { e.style.width = ((P.t / P.len) * 100).toFixed(2) + "%"; });
    set("play", (e) => { e.innerHTML = icon(P.on ? "pause" : "play"); e.setAttribute("aria-label", K.t(P.on ? "player.pause" : "player.play")); });
    set("shuffle", (e) => e.setAttribute("aria-pressed", P.shuffle));
    set("repeat", (e) => e.setAttribute("aria-pressed", P.repeat));
  }
  function load(item) {
    P.now = item; P.t = 0;
    const key = item.a + item.t;
    P.len = 150 + (hash(key) % 200);
    set("title", (e) => { delete e.dataset.i18n; e.textContent = item.t; });
    set("artist", (e) => { delete e.dataset.i18n; e.textContent = item.sub || item.a; });
    set("cover", (e) => { e.style.setProperty("--h", hue(key)); });
    set("len", (e) => { e.textContent = fmt(P.len); });
    render();
    subs.forEach((f) => f(item));
  }
  function setOn(on) {
    P.on = on; clearInterval(P.timer);
    if (on) P.timer = setInterval(() => { P.t += 1; if (P.t >= P.len) end(); render(); }, 1000);
    render();
  }
  function end() {
    if (P.repeat) { P.t = 0; return; }
    if (P.queue.length) api.step(1); else setOn(false);
  }

  const api = {
    // queue items are {t, a}; sub overrides the artist line for albums and mixes
    play(queue, i = 0) { P.queue = queue; P.i = i; load(queue[i]); setOn(true); playSubs.forEach((f) => f(queue[i])); },
    toggle() { if (P.now) setOn(!P.on); },
    step(d) {
      if (!P.queue.length) { P.t = 0; render(); return; }
      P.i = P.shuffle && d > 0 ? Math.floor(Math.random() * P.queue.length) : (P.i + d + P.queue.length) % P.queue.length;
      load(P.queue[P.i]); setOn(true); playSubs.forEach((f) => f(P.queue[P.i]));
    },
    prev() { if (P.t > 3) { P.t = 0; render(); } else api.step(-1); },
    nudge(sec) { P.t = Math.max(0, Math.min(P.len, P.t + sec)); render(); },
    seek(frac) { P.t = Math.round(Math.max(0, Math.min(1, frac)) * P.len); render(); },
    toggleShuffle() { P.shuffle = !P.shuffle; render(); },
    toggleRepeat() { P.repeat = !P.repeat; render(); },
    onChange(f) { subs.push(f); },
    onPlay(f) { playSubs.push(f); },
    refresh: render,
    get now() { return P.now; },
    get on() { return P.on; },
    cue(item) { load(item); }
  };
  K.player = api;
})();
