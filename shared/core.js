// Shared helpers for the p2-p5 prototypes: covers, the "why" panel, the simulated player.
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const num = (x, d = 3) => x.toFixed(d).replace(".", ",");
  function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // the palettes rule out violet and indigo, so base hues in 225-330 are pushed round the wheel
  function hue(s) { let h = hash(s) % 360; if (h >= 225 && h <= 330) h = (h + 110) % 360; return h; }
  function cover(title, kind, key, cls = "") {
    return `<span class="cover ${cls}" style="--h:${hue(key || title)}" aria-hidden="true"><span class="cover__ring"></span>${kind ? `<span class="cover__k">${esc(kind)}</span>` : ""}<span class="cover__t">${esc(title)}</span></span>`;
  }
  const initials = (name) => name.split(/\s+/).filter((w) => !/^(the|&)$/i.test(w)).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const icon = (id) => `<svg><use href="#i-${id}"/></svg>`;

  const CLASS = { negative: "negatif, kurang dari 2 putaran", low: "rendah", mid: "sedang", high: "tinggi" };
  const SIG = [
    ["Popularitas artis", "Seberapa banyak pendengar lain punya artis ini di profilnya"],
    ["Ingatan artis (BLA)", "Seberapa sering dan seberapa baru kamu memutar artis ini"],
    ["Afinitas", "Porsi waktu dengarmu untuk artis ini"],
    ["Waktu rilis (proksi)", "Hari pertama lagu muncul di data"]
  ];
  const keep = (f, s, i) => f === "all" || (f === "new" && !s.k) || (f === "known" && s.k) || (f === "top" && i < 3);
  function greet() { const h = new Date().getHours(); return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam"; }

  function signals(s) {
    return `<ul class="sig">${SIG.map(([n, d], k) => `<li><span class="sig__top"><span>${n}</span><span>${s.l[k]}/5</span></span><span class="sig__bar" aria-hidden="true">${[1, 2, 3, 4, 5].map((v) => `<i class="${v <= s.l[k] ? "on" : ""}"></i>`).join("")}</span><small>${d}</small></li>`).join("")}</ul>`;
  }
  function whyHTML(s, i, total, withCover = true) {
    return `${withCover ? cover(s.t, s.k ? "Artis dikenal" : "Artis baru", s.a + s.t, "why__cover") : ""}
      <p class="why__title">${esc(s.t)}</p>
      <p class="why__by">${esc(s.a)}</p>
      <span class="why__tag">${s.k ? `Artis ke-${s.r} di profilmu` : "Artis baru bagimu"}</span>
      <div class="why__score"><b>${num(s.s)}</b><span>Skor S, dari 0 sampai 3<br>Peringkat #${i + 1} dari ${total}</span></div>
      <p class="why__lbl">Sinyal keakraban, level 1 sampai 5</p>
      ${signals(s)}
      <div class="why__test">Hasil uji, 7 hari setelah lagu ini pertama diputar: <b>${s.n}× diputar</b>, kelas <b>${CLASS[s.c]}</b>.</div>`;
  }

  // a simulated track, so the prototypes need no audio files
  function player(songs) {
    const P = { i: 0, len: 220, t: 0, on: false, timer: null, listeners: [] };
    const fmt = (x) => Math.floor(x / 60) + ":" + String(Math.floor(x % 60)).padStart(2, "0");
    const set = (id, fn) => document.querySelectorAll(`[data-p="${id}"]`).forEach(fn);
    function render() {
      set("time", (e) => { e.textContent = fmt(P.t); });
      set("fill", (e) => { e.style.width = (P.t / P.len * 100).toFixed(2) + "%"; });
      set("play", (e) => { e.innerHTML = icon(P.on ? "pause" : "play"); e.setAttribute("aria-label", P.on ? "Jeda" : "Putar"); });
    }
    function load(title, artist, key, i) {
      P.i = i; P.t = 0; P.len = 150 + (hash(key || title) % 200);
      set("title", (e) => { e.textContent = title; });
      set("artist", (e) => { e.textContent = artist; });
      set("cover", (e) => { e.style.setProperty("--h", hue(key || title)); });
      set("len", (e) => { e.textContent = fmt(P.len); });
      render();
      P.listeners.forEach((f) => f(i));
    }
    function setOn(on) {
      P.on = on; clearInterval(P.timer);
      if (on) P.timer = setInterval(() => { P.t += 1; if (P.t >= P.len) api.step(1); render(); }, 1000);
      render();
    }
    const api = {
      song(i, on = true) { const s = songs[i]; load(s.t, s.a, s.a + s.t, i); setOn(on); },
      other(title, artist) { load(title, artist, artist + title, -1); setOn(true); },
      step(d) { api.song(((P.i < 0 ? 0 : P.i) + d + songs.length) % songs.length); },
      toggle() { setOn(!P.on); },
      onChange(f) { P.listeners.push(f); },
      get i() { return P.i; }
    };
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-p]");
      if (!b) return;
      const k = b.dataset.p;
      if (k === "play") api.toggle();
      else if (k === "next") api.step(1);
      else if (k === "prev") { if (P.t > 3) { P.t = 0; render(); } else api.step(-1); }
      else if (k === "like") b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
    });
    return api;
  }

  const SPRITE = `<svg class="sprite" width="0" height="0" aria-hidden="true">
  <symbol id="i-home" viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></symbol>
  <symbol id="i-compass" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></symbol>
  <symbol id="i-lib" viewBox="0 0 24 24"><path d="M4 3h2v18H4zm5 0h2v18H9zm5.2.6 1.9-.6 5 17.3-1.9.6z"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M11 4h2v16h-2z"/><path d="M4 11h16v2H4z"/></symbol>
  <symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4.5v15a.5.5 0 0 0 .76.43l12.2-7.5a.5.5 0 0 0 0-.86L7.76 4.07A.5.5 0 0 0 7 4.5z"/></symbol>
  <symbol id="i-pause" viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></symbol>
  <symbol id="i-prev" viewBox="0 0 24 24"><path d="M5 4h2v16H5zm14 .6v14.8a.5.5 0 0 1-.77.42L8 12.42a.5.5 0 0 1 0-.84l10.23-7.4A.5.5 0 0 1 19 4.6z"/></symbol>
  <symbol id="i-next" viewBox="0 0 24 24"><path d="M17 4h2v16h-2zM5 4.6v14.8a.5.5 0 0 0 .77.42L16 12.42a.5.5 0 0 0 0-.84L5.77 4.18A.5.5 0 0 0 5 4.6z"/></symbol>
  <symbol id="i-shuffle" viewBox="0 0 24 24"><path d="M16 3h5v5h-2V6.4l-4.3 4.3-1.4-1.4L17.6 5H16zM3 5.4 4.4 4 20 19.6 18.6 21zM13.3 14.7l1.4-1.4 4.3 4.3V16h2v5h-5v-2h1.6z"/></symbol>
  <symbol id="i-repeat" viewBox="0 0 24 24"><path d="M7 7h11l-2.5-2.5L17 3l5 5-5 5-1.5-1.5L18 9H7a2 2 0 0 0-2 2v1H3v-1a4 4 0 0 1 4-4zm10 10H6l2.5 2.5L7 21l-5-5 5-5 1.5 1.5L6 15h11a2 2 0 0 0 2-2v-1h2v1a4 4 0 0 1-4 4z"/></symbol>
  <symbol id="i-vol" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></symbol>
  <symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 9 2.3C21 15 12 20.5 12 20.5z"/></symbol>
  <symbol id="i-left" viewBox="0 0 24 24"><path d="m14.6 5 1.4 1.4L10.4 12l5.6 5.6-1.4 1.4-7-7z"/></symbol>
  <symbol id="i-right" viewBox="0 0 24 24"><path d="m9.4 5-1.4 1.4 5.6 5.6-5.6 5.6L9.4 19l7-7z"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6 10.6 12 5 6.4z"/></symbol>
  <symbol id="i-bell" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0-6 6v4l-2 3v1h16v-1l-2-3V9a6 6 0 0 0-6-6zm-2 16a2 2 0 0 0 4 0z"/></symbol>
  <symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></symbol>
  <symbol id="i-menu" viewBox="0 0 24 24"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></symbol>
  <symbol id="i-info" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z"/></symbol>
  <symbol id="i-skip" viewBox="0 0 24 24"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6 10.6 12 5 6.4z"/></symbol>
</svg>`;
  document.body.insertAdjacentHTML("afterbegin", SPRITE);

  window.Proto = { $, esc, num, hash, hue, cover, initials, icon, CLASS, SIG, keep, greet, signals, whyHTML, player };
})();
