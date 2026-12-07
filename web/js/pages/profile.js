// Profile: the long-term familiarity profile the model reads, with BLA recomputed from n, t₁, tₙ.
(function () {
  const K = window.KAPSEL;
  const { esc, num, int, pct, icon, artistHref } = K.u;
  const t = (k, v) => K.t(k, v);
  const PAGE = 50;
  let shown = PAGE;

  function lvl(feat, v) { return K.mlp.level(feat, v, true, K.db.cuts[feat]); }

  function table(L) {
    const rows = L.topArtists(shown);
    return `<div class="table-wrap"><table class="tbl">
      <thead><tr><th>#</th><th>Artist</th><th class="num">${t("pf.plays")}</th><th class="num">${t("pf.last")}</th><th class="num">${t("pf.first")}</th><th class="num">BLA</th><th class="num">Affinity</th><th>Level BLA · affinity</th></tr></thead>
      <tbody>${rows.map((p) => `<tr><td class="mono">${p.rank}</td><td><a href="${artistHref(p.name)}">${esc(p.name)}</a>${p.a < 0 ? ` <small class="muted">${t("pf.noNew")}</small>` : ""}</td>
        <td class="num mono">${p.n}×</td><td class="num mono">${num(p.t1, 0)}</td><td class="num mono">${num(p.tn, 0)}</td>
        <td class="num mono">${num(p.bla, 2)}</td><td class="num mono">${pct(p.f, 1)}</td><td>${K.song.levels([lvl("bla", p.bla), lvl("affinity", p.f)])}</td></tr>`).join("")}</tbody>
    </table></div>
    ${L.u.profile.length > shown ? `<button class="btn btn--wide" type="button" data-act="pf-more">${t("showMore", { n: Math.min(PAGE, L.u.profile.length - shown) })}</button>` : ""}`;
  }

  function render(main, params, L) {
    shown = PAGE;
    const m = K.data.meta(L.u.id), db = K.db;
    const ev = [...L.events.values()];
    const plays = L.u.profile.reduce((s, p) => s + p[2], 0);
    const who = [m.country, m.age && t("age", { n: m.age }), m.gender === "m" ? t("male") : m.gender === "f" ? t("female") : ""].filter(Boolean).map(esc).join(" · ");
    main.innerHTML = `
      <header class="hero hero--artist"><span class="avatar avatar--xl">${esc(m.id.slice(-3))}</span>
        <div class="hero__txt"><p class="eyebrow">${t("pf.eyebrow")}</p><h1>${esc(m.id)}</h1>
          <p class="lede">${who || t("account.noinfo")}</p></div></header>
      <div class="stats">
        <div class="stat"><span class="stat__k">${t("pf.stat.artists")}</span><b class="stat__v">${L.u.profile.length}</b><small>${K.ui.fmtDate(db.ltStart)} – ${K.ui.fmtDate(db.t0)}</small></div>
        <div class="stat"><span class="stat__k">${t("pf.stat.plays")}</span><b class="stat__v">${int(plays)}</b><small>${t("pf.stat.plays.sub")}</small></div>
        <div class="stat"><span class="stat__k">${t("pf.stat.new")}</span><b class="stat__v">${ev.length}</b><small>${t("pf.stat.new.sub", { n: ev.filter((e) => e.c !== "negative").length })}</small></div>
        <div class="stat"><span class="stat__k">Model</span><b class="stat__v">${t(m.trained ? "trained" : "pf.avg")}</b><small>${t(m.trained ? "pf.trained.sub" : "pf.avg.sub")}</small></div>
      </div>
      <section class="shelf"><div class="shelf__head"><div><h2>${t("pf.artists.h")}</h2>
        <p class="shelf__sub">${t("pf.artists.sub", { date: K.ui.fmtDate(db.t0) })}</p></div>
        <a class="btn" href="#/evaluasi">${icon("chart")}${t("nav.eval")}</a></div>
        <div id="pf-table">${L.u.profile.length ? table(L) : K.ui.empty(t("pf.none"), t("pf.none.body"))}</div></section>`;
  }

  K.ui.on("pf-more", () => { shown += PAGE; document.getElementById("pf-table").innerHTML = table(K.app.listener); });

  K.pages = K.pages || {};
  K.pages.profile = { nav: null, title: "Profile", render };
  K.pages.notFound = {
    nav: null, title: "nf.title",
    render(main) { main.innerHTML = K.ui.empty(K.t("nf.h"), K.t("nf.body")); }
  };
})();
