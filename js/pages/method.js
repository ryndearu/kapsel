// Cara kerja: the paper's method on Last.fm-1K, a live forward pass, the hand calculation and the evaluation.
(function () {
  const K = window.KAPSEL;
  const { esc, num, int, pct, signed, icon } = K.u;
  const { t } = K;
  const SIGNAL = { pop: "Artist popularity", bla: "BLA", affinity: "Artist affinity", release: "Release date", "bla & affinity": "BLA & affinity" };

  function timeline() {
    const db = K.db, f = K.ui.fmtDate;
    const total = db.tEnd - db.ltStart;
    const w = (a, b) => (((b - a) / total) * 100).toFixed(2) + "%";
    return `<div class="tl" role="img" aria-label="${esc(t("m.tl.label"))}">
      <span class="tl__seg tl__seg--lt" style="--w:${w(db.ltStart, db.t0)}"><b>${t("m.tl.lt", { n: db.cfg.lt })}</b><small>${f(db.ltStart)} – ${f(db.t0)}</small></span>
      <span class="tl__seg tl__seg--st" style="--w:${w(db.t0, db.t0 + db.cfg.st)}"><b>${t("m.tl.st", { n: db.cfg.st })}</b><small>discovery event</small></span>
      <span class="tl__seg tl__seg--obs" style="--w:${w(db.t0 + db.cfg.st, db.tEnd)}"><b>${t("m.tl.obs", { n: db.cfg.win })}</b><small>${t("m.tl.obs.sub")}</small></span>
    </div>`;
  }

  function results() {
    const R = K.results, S = K.stats;
    const best = R.models.find((m) => m.best);
    const cell = (v) => `<td class="num mono">${v == null ? "–" : num(v)}</td>`;
    const y = R.yambda;
    return `
      <div class="stats">
        <div class="stat"><span class="stat__k">Listener</span><b class="stat__v">${S.long.users} / ${S.short.users}</b><small>${t("m.r.users.sub")}</small></div>
        <div class="stat"><span class="stat__k">${t("m.r.events")}</span><b class="stat__v">${int(S.short.interactions)}</b><small>${t("m.r.events.sub", { p: pct(S.classes.negative / S.short.interactions, 0) })}</small></div>
        <div class="stat"><span class="stat__k">${t("m.r.best")}</span><b class="stat__v">${num(best.auc4)}</b><small>${esc(best.m)} · paper: ${num(R.paper.mlp)}</small></div>
        <div class="stat"><span class="stat__k">${t("m.r.vsRandom")}</span><b class="stat__v">${signed(best.d)}</b><small>${t("m.r.vsRandom.sub")}</small></div>
      </div>
      <h3>${t("m.r.models")}</h3>
      <p>${t("m.r.models.p", { m: esc(best.m) })}</p>
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>Model</th><th class="num">AUC</th><th class="num">F1</th><th class="num">Accuracy</th><th class="num">${t("m.r.th.aucBin")}</th><th class="num">NDCG@3</th><th class="num">Precision@3</th><th class="num">${t("m.r.th.uauc")}</th><th>${t("m.r.th.d")}</th></tr></thead>
        <tbody>${R.models.map((m) => `<tr class="${m.best ? "is-best-row" : ""}"><td class="nowrap">${esc(m.m)}${m.best ? ` <span class="badge badge--high">${t("m.r.used")}</span>` : ""}</td>
          ${cell(m.auc4)}${cell(m.f1)}${cell(m.acc)}${cell(m.aucBin)}${cell(m.ndcg)}${cell(m.p3)}${cell(m.uauc)}
          <td class="mono nowrap">${m.d == null ? "–" : `${signed(m.d)}<small>${m.ci ? `[${num(m.ci[0])}; ${num(m.ci[1])}]` : t("m.r.notSig")}</small>`}</td></tr>`).join("")}</tbody>
      </table></div>
      <p class="shelf__sub">${t("m.r.paper", { a: num(R.paper.famOnly), b: num(R.paper.mlp) })}</p>

      <h3>${t("m.r.abl")}</h3>
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>${t("m.r.abl.th1")}</th><th class="num">${t("m.r.abl.th2")}</th><th>${t("m.r.abl.th3")}</th><th>${t("m.r.abl.th4")}</th></tr></thead>
        <tbody>${S.ablation.map((a) => `<tr><td>${esc(SIGNAL[a.without] || a.without)}</td><td class="num mono">${signed(a.dAuc)}</td><td class="mono nowrap">[${signed(a.ci[0])}; ${signed(a.ci[1])}]</td><td>${t("m.r.abl.runs", { n: a.drop })}</td></tr>`).join("")}</tbody>
      </table></div>
      <p class="shelf__sub">${t("m.r.abl.sub")}</p>

      <h3>${t("m.r.yambda")}</h3>
      <p>${t("m.r.yambda.p", { u: y.users, e: y.events, neg: pct(y.neg, 0), n1: num(y.ndcg[0]), n2: num(y.ndcg[1]), base: num(y.baseline), best: num(y.best) })}</p>

      <h3>${t("m.r.limits")}</h3>
      <ul class="bullets">${[1, 2, 3, 4, 5].map((i) => `<li>${t("limit." + i)}</li>`).join("")}</ul>`;
  }

  function render(main, params, L) {
    const db = K.db;
    const sec = (id, n) => `<a href="#/cara-kerja?s=${id}">${t(n)}</a>`;
    main.innerHTML = `
      <header class="page-head">
        <p class="eyebrow">${icon("flask")}${t("nav.method")}</p>
        <h1>${t("m.h")}</h1>
        <p class="lede">${t("m.lede", { n: db.users.length })}</p>
      </header>
      <nav class="toc" aria-label="${esc(t("m.toc"))}">${sec("alur", "m.s1")}${sec("sinyal", "m.s2")}${sec("langsung", "m.s3")}${sec("tangan", "m.s4")}${sec("hasil", "m.s5")}</nav>

      <section class="doc" id="sec-alur"><h2>1. ${t("m.s1")}</h2>
        ${timeline()}
        <ol class="bullets">${[1, 2, 3, 4, 5].map((i) => `<li>${t("m.flow." + i)}</li>`).join("")}</ol></section>

      <section class="doc" id="sec-sinyal"><h2>2. ${t("m.s2.h")}</h2>
        <div class="cards4">
          <div class="sigcard"><b>Artist popularity</b><p>${t("m.sig.pop")}</p></div>
          <div class="sigcard"><b>Base-Level Activation (BLA)</b><p>${t("m.sig.bla")}</p><code>ln(1/√t₁ + 2(n−1)/(√tₙ+√t₁))</code><small>${t("m.sig.bla.vars")}</small></div>
          <div class="sigcard"><b>Artist affinity</b><p>${t("m.sig.aff")}</p></div>
          <div class="sigcard"><b>Release date (proxy)</b><p>${t("m.sig.rel")}</p></div>
        </div>
        <p>${t("m.sig.levels")}</p>
        <p>${t("m.sig.model")}</p></section>

      <section class="doc" id="sec-langsung"><h2>3. ${t("m.s3.h", { id: esc(L.u.id) })}</h2>
        <p>${t("m.s3.p")}</p>
        <div id="trace" class="trace"></div></section>

      <section class="doc" id="sec-tangan"><h2>4. ${t("m.s4.h", { id: esc(K.worked.user) })}</h2>
        <p>${t("m.s4.p", { id: esc(K.worked.user), n: K.worked.events })}</p>
        <div id="worked"></div></section>

      <section class="doc" id="sec-hasil"><h2>5. ${t("m.s5.h")}</h2>${results()}</section>`;
    K.trace.mount(document.getElementById("trace"), L, params.j != null ? +params.j : null);
    K.workedUi.mount(document.getElementById("worked"));
    const target = params.s ? document.getElementById("sec-" + params.s) : params.j != null ? document.getElementById("sec-langsung") : null;
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }

  K.pages = K.pages || {};
  K.pages.method = { nav: "method", title: "nav.method", render };
})();
