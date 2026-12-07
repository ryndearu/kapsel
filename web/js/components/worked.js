// The hand calculation from the slides: user_000476, 8 candidates, the small demo mlp (8 inputs, 4 hidden units).
(function () {
  const K = window.KAPSEL;
  const { $, esc, num, int, CLASS_SHORT } = K.u;
  const t = (k, v) => K.t(k, v);
  const CLS = ["negative", "low", "mid", "high"];
  let pick = 1;

  const vec = (v, d = 3) => `<code class="vec">[${v.map((x) => num(x, d)).join(", ")}]</code>`;

  function compute() {
    const W = K.worked;
    return W.candidates.map((c) => ({ ...c, ...K.mlp.forward(c.l, W.userEmb, c.emb, W.weights) })).map((c) => ({ ...c, s: c.S }));
  }

  function body() {
    const W = K.worked, M = K.metrics;
    const rows = compute().sort((a, b) => b.s - a.s);
    const c = rows[pick] || rows[0];
    const bla = c.prof ? `ln(1/√${num(c.prof.t1, 3)} + 2(${c.prof.n}−1)/(√${num(c.prof.tn, 3)} + √${num(c.prof.t1, 3)})) = ${num(K.mlp.bla(c.prof.n, c.prof.t1, c.prof.tn), 3)}` : t("wk.newArtist");
    const ok = Math.abs(c.S - c.ref.S) < 1e-3;
    K.ui.list("worked", rows);
    return `
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>#</th><th>${t("song")}</th><th>Level (popularity, BLA, affinity, release)</th><th class="num">Score</th><th>Prediction</th><th>${t("ev.th.real")}</th></tr></thead>
        <tbody>${rows.map((r, i) => `<tr class="${i === pick ? "is-sel" : ""}${i < 3 ? " is-top" : ""}"><td class="mono">${i + 1}</td>
          <td><button type="button" class="link" data-act="worked-pick" data-i="${i}">${esc(r.t)}</button><small>${esc(r.a)}${r.k ? " · " + t("why.tag.known", { n: r.r }) : ""}</small></td>
          <td>${K.song.levels(r.l)}</td><td class="num mono">${num(r.s)}</td><td>${CLASS_SHORT[r.pred]}</td>
          <td><span class="badge badge--${r.c}">${CLASS_SHORT[r.c]} · ${r.n}×</span></td></tr>`).join("")}</tbody>
      </table></div>
      <div class="calc">
        <h4>${esc(c.t)} · ${esc(c.a)}</h4>
        <dl class="kv">
          <dt>popularity</dt><dd>${t("n.listeners", { n: c.raw.pop })} → level ${c.l[0]}</dd>
          <dt>BLA</dt><dd>${bla} → level ${c.l[1]}</dd>
          <dt>affinity</dt><dd>${c.prof ? `${int(c.prof.sec)} / ${int(W.totalSec)} ${t("wk.sec")} = ${num(c.raw.affinity, 4)}` : "0"} → level ${c.l[2]}</dd>
          <dt>release date</dt><dd>${t("wk.day", { n: num(c.raw.release, 0) })} → level ${c.l[3]}</dd>
          <dt>x</dt><dd>${vec(c.x)} <small>${t("wk.x")}</small></dd>
          <dt>z₁ = W₁x + b₁</dt><dd>${vec(c.z1)}</dd>
          <dt>h = ReLU(z₁)</dt><dd>${vec(c.h)}</dd>
          <dt>z₂ = W₂h + b₂</dt><dd>${vec(c.z2)}</dd>
          <dt>P = softmax(z₂)</dt><dd>${vec(c.P)}</dd>
          <dt>S = Σ k·P(k)</dt><dd><b class="mono">${num(c.S)}</b> <span class="${ok ? "ok" : "warn"}">${ok ? t("wk.ok") : t("wk.diff", { s: num(c.ref.S) })}</span></dd>
        </dl>
      </div>
      <div class="stats stats--4">
        <div class="stat"><span class="stat__k">Accuracy</span><b class="stat__v">${num(M.accuracy(rows))}</b><small>${t("wk.acc", { n: rows.filter((r) => r.pred === r.c).length, total: rows.length })}</small></div>
        <div class="stat"><span class="stat__k">Precision@3</span><b class="stat__v">${num(M.precision(rows))}</b><small>${t("wk.p3")}</small></div>
        <div class="stat"><span class="stat__k">NDCG@3</span><b class="stat__v">${num(M.ndcg(rows))}</b><small>${t("wk.ndcg")}</small></div>
        <div class="stat"><span class="stat__k">AUC</span><b class="stat__v">${num(M.auc(rows))}</b><small>${t("wk.auc")}</small></div>
      </div>`;
  }

  function mount(el) { pick = 1; el.innerHTML = body(); }
  K.ui.on("worked-pick", (b) => { pick = +b.dataset.i; $("#worked").innerHTML = body(); $(`#worked [data-act=worked-pick][data-i="${pick}"]`)?.focus(); });

  K.workedUi = { mount };
})();
