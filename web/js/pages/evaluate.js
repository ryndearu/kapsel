// Evaluation: the listener's real discovery events, ranked by S, scored with the paper's metrics.
(function () {
  const K = window.KAPSEL;
  const { $, esc, num, pct, icon, CLASS_SHORT } = K.u;
  const t = (k, v) => K.t(k, v);
  const CLS = ["negative", "low", "mid", "high"];
  let scope = "all";

  // expected value of a ranking metric under random order, from seeded shuffles
  function randomBaseline(songs, fn, runs = 300) {
    let seed = 7, sum = 0, n = 0;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    for (let r = 0; r < runs; r++) {
      const v = fn(songs.map((s) => ({ ...s, s: rnd() })));
      if (v != null) { sum += v; n++; }
    }
    return n ? sum / n : null;
  }

  function tile(name, val, base, hint) {
    const better = val != null && base != null ? val - base : null;
    return `<div class="stat"><span class="stat__k">${name}</span><b class="stat__v">${val == null ? "–" : num(val)}</b>
      <span class="stat__d ${better > 0 ? "is-up" : better < 0 ? "is-down" : ""}">${base == null ? "" : `random ${num(base)} · ${better >= 0 ? "+" : "−"}${num(Math.abs(better))}`}</span><small>${hint}</small></div>`;
  }

  function body(L) {
    const M = K.metrics;
    const all = L.evaluated();
    const songs = scope === "test" ? all.filter((s) => s.ev.split === "test") : all;
    if (!songs.length) return K.ui.empty(t("ev.noTest"), t("ev.noTest.body"));
    const pos = songs.filter((s) => s.c !== "negative").length;
    const counts = CLS.map((c) => songs.filter((s) => s.c === c).length);
    const top3 = songs.slice(0, 3).filter((s) => s.c !== "negative").length;
    K.ui.list("ev", songs);
    const res = M.all(songs);
    return `
      <div class="stats">
        ${tile("NDCG@3", res.ndcg3, randomBaseline(songs, M.ndcg), t("ev.ndcg"))}
        ${tile("Precision@3", res.p3, randomBaseline(songs, M.precision), t("ev.p3", { n: top3 }))}
        ${tile("AUC", res.auc, res.auc == null ? null : 0.5, t("ev.auc"))}
        ${tile("Accuracy", M.accuracy(songs), counts[0] / songs.length, t("ev.acc"))}
      </div>
      <div class="classbar" role="img" aria-label="${esc(t("ev.classbar"))}">${counts.map((n, k) => n ? `<span class="classbar__seg badge--${CLS[k]}" style="--w:${(n / songs.length) * 100}%">${CLASS_SHORT[CLS[k]]} ${n}</span>` : "").join("")}</div>
      <p class="shelf__sub">${t("ev.summary", { n: songs.length, p: pos })}</p>
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>#</th><th>${t("song")}</th><th class="num">Score</th><th>${t("ev.th.prob")}</th><th>Prediction</th><th class="num">${t("ev.th.plays")}</th><th>${t("ev.th.real")}</th><th>Data</th></tr></thead>
        <tbody>${songs.map((s, i) => `<tr class="${i < 3 ? "is-top" : ""}">
          <td class="mono">${i + 1}</td>
          <td><button type="button" class="link" data-act="why" data-list="ev" data-i="${i}">${esc(s.t)}</button><small>${esc(s.a)}${s.k ? " · " + t("song.kind.known") : ""}</small></td>
          <td class="num mono">${num(s.s, 2)}</td>
          <td><span class="pmini">${s.P.map((p, k) => `<i class="badge--${CLS[k]}" style="--w:${(p * 100).toFixed(1)}%" title="${CLASS_SHORT[CLS[k]]} ${pct(p, 1)}"></i>`).join("")}</span></td>
          <td>${CLASS_SHORT[s.pred]}${s.pred === s.c ? ` <span class="ok">${icon("check")}</span>` : ""}</td>
          <td class="num mono">${s.n}×</td>
          <td><span class="badge badge--${s.c}">${CLASS_SHORT[s.c]}</span></td>
          <td>${s.ev.split === "train" ? "training" : s.ev.split === "val" ? "validation" : "test"}</td></tr>`).join("")}</tbody>
      </table></div>`;
  }

  function render(main, params, L) {
    const m = K.data.meta(L.u.id);
    const n = L.events.size;
    const nt = [...L.events.values()].filter((e) => e.split === "test").length;
    main.innerHTML = `
      <header class="page-head">
        <p class="eyebrow">${icon("chart")}${t("nav.eval")}</p>
        <h1>${t("ev.h")}</h1>
        <p class="lede">${t("ev.lede", { date: K.ui.fmtDate(K.db.t0), id: esc(m.id), n })}</p>
      </header>
      ${n ? `<div class="seg" role="group" aria-label="${esc(t("ev.scope"))}">
          <button type="button" class="seg__b" data-act="eval-scope" data-s="all" aria-pressed="${scope === "all"}">${t("ev.all", { n })}</button>
          <button type="button" class="seg__b" data-act="eval-scope" data-s="test" aria-pressed="${scope === "test"}">${t("ev.test", { n: nt })}</button>
        </div>
        <div id="eval-body">${body(L)}</div>
        <p class="note">${icon("info")}<span>${t("ev.note")}</span></p>`
      : K.ui.empty(t("ev.none"), t("ev.none.body", { id: esc(m.id) }))}`;
  }

  K.ui.on("eval-scope", (el) => {
    scope = el.dataset.s;
    document.querySelectorAll("[data-act=eval-scope]").forEach((b) => b.setAttribute("aria-pressed", b === el));
    $("#eval-body").innerHTML = body(K.app.listener);
  });

  K.pages = K.pages || {};
  K.pages.evaluate = { nav: "eval", title: "nav.eval", render };
})();
