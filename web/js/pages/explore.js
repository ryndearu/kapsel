// Jelajahi: other ways into the catalog, all scored for the current listener.
(function () {
  const K = window.KAPSEL;
  const { esc, int, icon, artistHref, initials, hue } = K.u;
  const t = (k, v) => K.t(k, v);

  function render(main, params, L) {
    const db = K.db;
    const recs = L.recommend();
    const recent = K.engine.diverse(recs.filter((s) => db.catalog.r[s.j] >= db.t0 - 30), 1).slice(0, 20);
    const surprise = K.engine.diverse(recs.filter((s) => !s.k), 1).slice(0, 20);
    const known = K.engine.diverse(recs.filter((s) => s.k), 1).slice(0, 20);
    K.ui.list("x-recent", recent);
    K.ui.list("x-surprise", surprise);
    K.ui.list("x-known", known);

    const byPop = db.artists.pop.map((p, a) => [p, a]).sort((x, y) => y[0] - x[0]).slice(0, 16);
    const others = db.users.filter((u) => u[5] > 0 && u[0] !== L.u.id);
    const pickOthers = others.filter((_, i) => i % Math.max(1, Math.floor(others.length / 12)) === 0).slice(0, 12);

    const shelf = (id, title, sub, list) => list.length ? `<section class="shelf"><div class="shelf__head"><div><h2>${title}</h2><p class="shelf__sub">${sub}</p></div>
      <div class="shelf__nav"><button class="icon-btn" type="button" data-act="scroll" data-d="-1" aria-label="${esc(t("scroll.left"))}">${icon("left")}</button><button class="icon-btn" type="button" data-act="scroll" data-d="1" aria-label="${esc(t("scroll.right"))}">${icon("right")}</button></div></div>
      <div class="row row--disc">${list.map((s, i) => K.song.card(s, id, i, { rank: false })).join("")}</div></section>` : "";

    main.innerHTML = `
      <header class="page-head"><p class="eyebrow">${icon("compass")}${t("nav.explore")}</p><h1>${t("ex.h")}</h1>
        <p class="lede">${t("ex.lede", { n: int(db.catalog.t.length), a: int(db.artists.n.length), from: K.ui.fmtDate(db.t0), to: K.ui.fmtDate(db.t0 + db.cfg.st), id: esc(L.u.id) })}</p></header>
      <div class="promo">
        <a class="promo__card" href="#/cara-kerja">${icon("flask")}<b>${t("ex.p1")}</b><span>${t("ex.p1.sub")}</span></a>
        <a class="promo__card" href="#/evaluasi">${icon("chart")}<b>${t("ev.h")}</b><span>${t("ex.p2.sub")}</span></a>
        <a class="promo__card" href="#/pendengar">${icon("users")}<b>${t("ex.p3")}</b><span>${t("ex.p3.sub", { n: db.users.length })}</span></a>
      </div>
      ${shelf("x-surprise", t("ex.surprise"), t("ex.surprise.sub"), surprise)}
      ${shelf("x-known", t("ex.known"), t("ex.known.sub"), known)}
      ${shelf("x-recent", t("ex.recent"), t("ex.recent.sub"), recent)}
      <section class="shelf"><div class="shelf__head"><div><h2>${t("ex.pop")}</h2><p class="shelf__sub">${t("ex.pop.sub")}</p></div></div>
        <div class="row row--artists">${byPop.map(([p, a]) => { const n = db.artists.n[a]; return `<a class="artist" href="${artistHref(n)}"><span class="cover" style="--h:${hue(n)}" aria-hidden="true">${esc(initials(n))}</span><b>${esc(n)}</b><small>${t("n.listeners", { n: p })}${L.prof.has(a) ? " · " + t("known") : ""}</small></a>`; }).join("")}</div></section>
      <section class="shelf"><div class="shelf__head"><div><h2>${t("ex.others")}</h2><p class="shelf__sub">${t("ex.others.sub")}</p></div><a class="more" href="#/pendengar">${t("ex.others.all")}</a></div>
        <div class="listeners">${pickOthers.map((u) => `<button class="listener" type="button" data-act="switch-user" data-user="${u[0]}"><span class="avatar avatar--lg">${u[0].slice(-3)}</span><b>${u[0]}</b><small>${esc(u[3] || "–")} · ${t("n.new", { n: u[5] })}</small></button>`).join("")}</div></section>`;
  }

  K.pages = K.pages || {};
  K.pages.explore = { nav: "explore", title: "nav.explore", render };
})();
