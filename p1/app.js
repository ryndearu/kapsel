(function () {
  const D = window.DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const num = (x, d = 3) => x.toFixed(d).replace(".", ",");

  function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // the palette rules out violet and indigo, so base hues in 225-330 are pushed round the wheel
  function hue(s) { let h = hash(s) % 360; if (h >= 225 && h <= 330) h = (h + 110) % 360; return h; }
  function cover(title, kind, key, extra = "") {
    return `<span class="cover ${extra}" style="--h:${hue(key || title)}" aria-hidden="true"><span class="cover__ring"></span>${kind ? `<span class="cover__k">${esc(kind)}</span>` : ""}<span class="cover__t">${esc(title)}</span></span>`;
  }
  const playIcon = '<svg><use href="#i-play"/></svg>';
  const pauseIcon = '<svg><use href="#i-pause"/></svg>';

  const CLASS = { negative: "negatif, kurang dari 2 putaran", low: "rendah", mid: "sedang", high: "tinggi" };
  const SIG = [
    ["Popularitas artis", "Seberapa banyak pendengar lain punya artis ini di profilnya"],
    ["Ingatan artis (BLA)", "Seberapa sering dan seberapa baru kamu memutar artis ini"],
    ["Afinitas", "Porsi waktu dengarmu untuk artis ini"],
    ["Waktu rilis (proksi)", "Hari pertama lagu muncul di data"]
  ];

  const h = new Date().getHours();
  $("#greet").textContent = h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam";

  $("#side-playlists").innerHTML = D.playlists.map((p) =>
    `<a class="side__item" href="#">${cover(p, "", p, "side__cover")}<span><b>${esc(p)}</b><small>Playlist</small></span></a>`).join("");

  const quick = [
    { t: "Lagu disukai", k: "Playlist" },
    ...D.topArtists.slice(0, 4).map((a) => ({ t: a.a, k: "Artis" })),
    { t: "Temukan Mingguan", k: "Mix" },
    { t: D.playlists[0], k: "Playlist" },
    { t: "Mix " + D.topArtists[4].a, k: "Mix" }
  ];
  $("#quick").innerHTML = quick.map((q) =>
    `<button class="quick__item" type="button" data-play-title="${esc(q.t)}" data-play-artist="${esc(q.k)}">${cover(q.t, "", q.t)}<span>${esc(q.t)}</span><span class="play" aria-hidden="true">${playIcon}</span></button>`).join("");

  $("#discover").innerHTML = D.songs.map((s, i) => `
    <article class="card" data-i="${i}">
      <div class="card__art">${cover(s.t, s.k ? "Artis dikenal" : "Artis baru", s.a + s.t)}<span class="rank">#${i + 1}</span>
        <button class="play" type="button" data-play="${i}" aria-label="Putar ${esc(s.t)}">${playIcon}</button></div>
      <button class="card__open" type="button" data-open="${i}" aria-label="${esc(s.t)} oleh ${esc(s.a)}: lihat alasannya"><b>${esc(s.t)}</b><small>${esc(s.a)}</small></button>
      <span class="card__score">S ${num(s.s, 2)}<i style="--w:${(s.s / 3 * 100).toFixed(1)}%"></i></span>
    </article>`).join("");

  $("#artists").innerHTML = D.topArtists.map((a) => {
    const ini = a.a.split(/\s+/).filter((w) => !/^the$/i.test(w)).map((w) => w[0]).join("").slice(0, 2);
    return `<button class="artist" type="button" data-play-title="Mix ${esc(a.a)}" data-play-artist="${esc(a.a)}"><span class="cover" style="--h:${hue(a.a)}" aria-hidden="true">${esc(ini)}</span><b>${esc(a.a)}</b><small>${num(a.f * 100, 1)}% waktu dengarmu</small></button>`;
  }).join("");

  $("#newartists").innerHTML = D.songs.map((s, i) => ({ s, i })).filter((x) => !x.s.k).map((x, j) =>
    `<button class="trk" type="button" data-play="${x.i}"><span class="trk__n">${j + 1}</span>${cover(x.s.t, "", x.s.a + x.s.t)}<span><b>${esc(x.s.t)}</b><small>${esc(x.s.a)}</small></span><span class="trk__s">#${x.i + 1}</span></button>`).join("");

  $("#replay").innerHTML = D.replay.map((r) => `
    <article class="card">
      <div class="card__art">${cover(r.t, r.kind, r.a + r.t)}<button class="play" type="button" data-play-title="${esc(r.t)}" data-play-artist="${esc(r.a)}" aria-label="Putar ${esc(r.t)}">${playIcon}</button></div>
      <button class="card__open" type="button" data-play-title="${esc(r.t)}" data-play-artist="${esc(r.a)}"><b>${esc(r.t)}</b><small>${esc(r.kind)} · ${esc(r.a)}</small></button>
    </article>`).join("");

  // the "why" panel: the four familiarity levels and S for one discovery
  const app = $(".app"), why = $("#why");
  let openI = -1;
  function openWhy(i, focus) {
    const s = D.songs[i];
    openI = i;
    document.querySelectorAll(".card.is-open").forEach((c) => c.classList.remove("is-open"));
    const card = $(`#discover .card[data-i="${i}"]`);
    if (card) card.classList.add("is-open");
    $("#why-body").innerHTML = `
      ${cover(s.t, s.k ? "Artis dikenal" : "Artis baru", s.a + s.t)}
      <p class="why__title">${esc(s.t)}</p>
      <p class="why__by">${esc(s.a)}</p>
      <span class="why__tag">${s.k ? `Artis ke-${s.r} di profilmu` : "Artis baru bagimu"}</span>
      <div class="why__score"><b>${num(s.s)}</b><span>Skor S, dari 0 sampai 3<br>Peringkat #${i + 1} dari ${D.songs.length}</span></div>
      <p class="why__lbl">Sinyal keakraban, level 1 sampai 5</p>
      <ul class="sig">${SIG.map(([n, d], k) => `<li><span class="sig__top"><span>${n}</span><span>${s.l[k]}/5</span></span><span class="sig__bar" aria-hidden="true">${[1, 2, 3, 4, 5].map((v) => `<i class="${v <= s.l[k] ? "on" : ""}"></i>`).join("")}</span><small>${d}</small></li>`).join("")}</ul>
      <div class="why__test">Hasil uji, 7 hari setelah lagu ini pertama diputar: <b>${s.n}× diputar</b>, kelas <b>${CLASS[s.c]}</b>.</div>`;
    why.hidden = false;
    app.classList.add("has-why");
    if (focus) $("#why-close").focus();
  }
  function closeWhy() {
    why.hidden = true;
    app.classList.remove("has-why");
    document.querySelectorAll(".card.is-open").forEach((c) => c.classList.remove("is-open"));
    const back = $(`#discover [data-open="${openI}"]`);
    if (back) back.focus();
    openI = -1;
  }
  $("#why-close").addEventListener("click", closeWhy);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !why.hidden) closeWhy(); });

  // player: a simulated track, so the prototype needs no audio files
  const P = { i: 0, title: "", artist: "", len: 220, t: 0, on: false, timer: null };
  const fmt = (x) => Math.floor(x / 60) + ":" + String(Math.floor(x % 60)).padStart(2, "0");
  function load(title, artist, key) {
    P.title = title; P.artist = artist; P.t = 0;
    P.len = 150 + (hash(key || title) % 200);
    $("#p-title").textContent = title;
    $("#p-artist").textContent = artist;
    $("#p-cover").style.setProperty("--h", hue(key || title));
    $("#p-len").textContent = fmt(P.len);
    render();
    document.querySelectorAll(".trk").forEach((t) => t.classList.toggle("is-playing", +t.dataset.play === P.i && P.title === D.songs[P.i]?.t));
  }
  function render() {
    $("#p-time").textContent = fmt(P.t);
    $("#p-fill").style.width = (P.t / P.len * 100).toFixed(2) + "%";
    const b = $("#p-play");
    b.innerHTML = P.on ? pauseIcon : playIcon;
    b.setAttribute("aria-label", P.on ? "Jeda" : "Putar");
  }
  function setOn(on) {
    P.on = on;
    clearInterval(P.timer);
    if (on) P.timer = setInterval(() => { P.t += 1; if (P.t >= P.len) step(1); render(); }, 1000);
    render();
  }
  function playSong(i) { P.i = i; const s = D.songs[i]; load(s.t, s.a, s.a + s.t); setOn(true); }
  function step(d) { playSong((P.i + d + D.songs.length) % D.songs.length); }
  $("#p-play").addEventListener("click", () => setOn(!P.on));
  $("#p-next").addEventListener("click", () => step(1));
  $("#p-prev").addEventListener("click", () => (P.t > 3 ? (P.t = 0, render()) : step(-1)));
  $("#p-like").addEventListener("click", (e) => { const b = e.currentTarget; b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); });

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-play],[data-open],[data-play-title],[data-scroll],[data-filter]");
    if (!t) return;
    if (t.dataset.scroll) {
      const row = t.closest(".shelf").querySelector(".row");
      row.scrollBy({ left: +t.dataset.scroll * row.clientWidth * 0.8, behavior: "smooth" });
    } else if (t.dataset.filter) {
      document.querySelectorAll(".chip").forEach((c) => { c.classList.toggle("is-on", c === t); c.setAttribute("aria-pressed", c === t); });
      const f = t.dataset.filter;
      document.querySelectorAll("#discover .card").forEach((c) => {
        const i = +c.dataset.i, s = D.songs[i];
        c.hidden = !(f === "all" || (f === "new" && !s.k) || (f === "known" && s.k) || (f === "top" && i < 3));
      });
      $("#discover").scrollTo({ left: 0 });
    } else if (t.dataset.open) {
      openWhy(+t.dataset.open, true);
    } else if (t.dataset.play) {
      playSong(+t.dataset.play);
      if (t.closest("#discover")) openWhy(+t.dataset.play, false);
    } else if (t.dataset.playTitle) {
      P.i = -1; load(t.dataset.playTitle, t.dataset.playArtist); setOn(true);
    }
  });

  P.i = 0;
  load(D.songs[0].t, D.songs[0].a, D.songs[0].a + D.songs[0].t);
  if (matchMedia("(min-width: 1280px)").matches) openWhy(0, false);
})();
