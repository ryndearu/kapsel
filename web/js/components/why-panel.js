// "Why this song?": the four familiarity signals, class probabilities and S for one catalog track.
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const { $, $$, esc, num, int, pct, cover, icon, artistHref, sig, classLong, CLASS_SHORT } = K.u;
  const t = (k, v) => K.t(k, v);
  const CLS = ["negative", "low", "mid", "high"];
  let openJ = null, opener = null;

  function rawText(f, tr) {
    const db = K.db;
    if (f === 0) return t("why.raw.pop", { n: tr.raw.pop });
    if (f === 1) return tr.known ? t("why.raw.bla", { n: tr.prof.n, d: num(tr.prof.t1, 0) }) : t("why.raw.bla.none");
    if (f === 2) return tr.known ? t("why.raw.aff", { p: pct(tr.raw.affinity, 1) }) : t("why.raw.aff.none");
    return t(tr.raw.release >= db.t0 ? "why.raw.rel.new" : "why.raw.rel", { date: K.ui.fmtDate(tr.raw.release) });
  }

  function html(L, s, tr) {
    const liked = K.store.isLiked(s);
    const recs = L.recommend();
    const rank = recs.findIndex((x) => x.j === s.j);
    return `${cover(s.t, K.song.kind(s), s.a + s.t)}
      <p class="why__title">${esc(s.t)}</p>
      <p class="why__by"><a href="${artistHref(s.a)}">${esc(s.a)}</a></p>
      <span class="why__tag">${esc(tr.known ? t("why.tag.known", { n: tr.prof.rank }) : t("why.tag.new"))}</span>
      <div class="why__actions">
        <button class="btn btn--accent" type="button" data-act="why-play">${icon("play")}${t("play")}</button>
        <button class="icon-btn" type="button" data-act="why-like" aria-pressed="${liked}" aria-label="${esc(t("song.like"))}">${icon("heart")}</button>
        <a class="btn" href="#/cara-kerja?j=${s.j}">${t("why.how")}</a>
      </div>
      <div class="why__score"><b>${num(tr.S, 2)}</b><span>${t("why.score")}<br>${rank >= 0 ? t("why.rank", { n: rank + 1, total: int(recs.length) }) : t("why.heard")}</span></div>
      <p class="why__lbl">${t("why.prob")}</p>
      <ul class="prob">${tr.P.map((p, k) => `<li class="${CLS[k] === tr.pred ? "is-pred" : ""}"><span>${CLASS_SHORT[CLS[k]]}</span><span class="prob__bar"><i style="--w:${(p * 100).toFixed(1)}%"></i></span><span>${pct(p, 0)}</span></li>`).join("")}</ul>
      <p class="why__lbl">${t("why.signals")}</p>
      <ul class="sig">${sig().map(([n], f) => `<li><span class="sig__top"><span>${n}</span><span>${tr.l[f]}/5</span></span><span class="sig__bar" aria-hidden="true">${[1, 2, 3, 4, 5].map((v) => `<i class="${v <= tr.l[f] ? "on" : ""}"></i>`).join("")}</span><small>${esc(rawText(f, tr))}</small></li>`).join("")}</ul>
      <div class="why__test">${s.ev
        ? t("why.real", { date: K.ui.fmtDate(s.ev.day), n: s.n, cls: classLong(s.c) })
        : t("why.real.none", { date: K.ui.fmtDate(K.db.t0) })}</div>`;
  }

  function open(s, focus) {
    const L = K.app.listener;
    if (!L || s.j == null) return;
    openJ = s.j;
    opener = document.activeElement;
    $("#why-body").innerHTML = html(L, s, L.trace(s.j));
    $("#why").hidden = false;
    $("#app").classList.add("has-why");
    $$(".card.is-open").forEach((c) => c.classList.remove("is-open"));
    $$(`.card[data-j="${s.j}"]`).forEach((c) => c.classList.add("is-open"));
    if (focus) $("#why [data-act=why-close]").focus();
  }
  function close() {
    $("#why").hidden = true;
    $("#app").classList.remove("has-why");
    $$(".card.is-open").forEach((c) => c.classList.remove("is-open"));
    if (opener && document.contains(opener)) opener.focus();
    openJ = null;
  }
  const current = () => (openJ == null ? null : K.app.listener.song(openJ));

  K.ui.on("why", (el) => { const s = K.ui.songAt(el); if (s) open(s, true); });
  K.ui.on("why-close", close);
  K.ui.on("why-play", () => { const s = current(); if (s) K.player.play([s], 0); });
  K.ui.on("why-like", (el) => { const s = current(); if (s) el.setAttribute("aria-pressed", K.store.toggleLike(s)); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#why").hidden && !document.querySelector(".menu:not([hidden])")) close(); });

  K.why = { open, close, get openJ() { return openJ; } };
})();
