// Live forward pass of mlp-artist-emb for one (listener, track), with sliders to override the four levels.
(function () {
  const K = window.KAPSEL;
  const { $, esc, num, pct, sig, CLASS_SHORT, artistHref } = K.u;
  const { t } = K;
  const CLS = K.mlp.CLASSES;
  const FEAT = ["pop", "bla", "affinity", "release"];
  let j = null, lv = null;

  function rawCell(f, tr) {
    const r = tr.raw[FEAT[f]];
    if (f === 0) return t("trace.raw.pop", { n: r });
    if (f === 1) return tr.known ? num(r, 3) : `${num(r, 1)} (${t("trace.newArtist")})`;
    if (f === 2) return tr.known ? pct(r, 3) : `0 (${t("trace.newArtist")})`;
    return K.ui.fmtDate(r);
  }
  function cutsCell(f) {
    const c = K.db.cuts[FEAT[f]];
    const fmt = (v) => (f === 2 ? pct(v, 2) : f === 3 ? K.ui.fmtDate(v) : num(v, f === 1 ? 2 : 0));
    return (f === 1 || f === 2 ? t("trace.newArtist") + " → 1; " : "") + c.map(fmt).join(" · ");
  }
  const vec = (v, d = 3, max = 999) => `<code class="vec">[${v.slice(0, max).map((x) => num(x, d)).join(", ")}${v.length > max ? ", …" : ""}]</code>`;
  function heat(v) {
    const m = Math.max(...v.map(Math.abs), 1e-9);
    return `<span class="heat">${v.map((x, i) => `<i style="--a:${(Math.abs(x) / m).toFixed(3)}" class="${x > 0 ? "pos" : x < 0 ? "neg" : ""}" title="unit ${i + 1}: ${num(x, 3)}"></i>`).join("")}</span>`;
  }

  function body(L) {
    const tr = L.trace(j, lv);
    const base = L.trace(j);
    const s = L.song(j);
    const changed = lv && lv.some((v, k) => v !== base.l[k]);
    const M = K.db.model;
    const alive = tr.h.filter((v) => v > 0).length;
    const rank = L.recommend().findIndex((x) => x.j === j);
    return `
      <div class="trace__song">${K.u.cover(s.t, K.song.kind(s), s.a + s.t)}<div><b>${esc(s.t)}</b><a href="${artistHref(s.a)}">${esc(s.a)}</a>
        <small>${esc(t("trace.for", { id: L.u.id }))}${s.ev ? " · " + esc(t("trace.real", { n: s.n, c: CLASS_SHORT[s.c] })) : ""}</small></div>
        <button class="btn" type="button" data-act="trace-pick">${t("trace.pick")}</button></div>

      <ol class="steps">
        <li><h4>${t("trace.s1")}</h4>
          <p>${t("trace.s1.p")}</p>
          <div class="table-wrap"><table class="tbl tbl--tight tbl--levels"><thead><tr><th>Signal</th><th>${t("trace.value")}</th><th>${t("trace.cuts")}</th><th class="lvl-head">Level <button class="icon-btn" type="button" data-act="trace-reset" aria-label="${t("trace.reset")}" title="${t("trace.reset")}"${changed ? "" : " disabled"}>${K.u.icon("reset")}</button></th></tr></thead><tbody>
          ${sig().map(([n], f) => `<tr><td>${n}</td><td class="mono">${rawCell(f, base)}</td><td class="mono small">${cutsCell(f)}</td>
            <td><label class="lvl"><input type="range" min="1" max="5" step="1" value="${tr.l[f]}" data-f="${f}" aria-label="Level ${esc(n)}"><b>${tr.l[f]}</b></label></td></tr>`).join("")}
          </tbody></table></div></li>

        <li><h4>${t("trace.s2", { n: tr.x.length })}</h4>
          <p>${t("trace.s2.p", { d: M.d })}</p>
          <dl class="kv"><dt>${t("trace.x.levels")}</dt><dd>${vec(tr.x.slice(0, 20), 0)}</dd>
          <dt>${t("trace.x.user")}</dt><dd>${vec(tr.x.slice(20, 20 + M.d), 3, 8)}</dd>
          <dt>${t("trace.x.artist")}</dt><dd>${vec(tr.x.slice(20 + M.d), 3, 8)}</dd></dl></li>

        <li><h4>${t("trace.s3")}</h4>
          <p>${t("trace.s3.p", { n: M.W1.length, a: alive })}</p>
          <dl class="kv"><dt>${t("trace.from.levels")}</dt><dd>${heat(tr.parts.levels)}</dd><dt>${t("trace.from.user")}</dt><dd>${heat(tr.parts.user)}</dd>
          <dt>${t("trace.from.artist")}</dt><dd>${heat(tr.parts.artist)}</dd><dt>${t("trace.after")}</dt><dd>${heat(tr.h)}</dd></dl></li>

        <li><h4>${t("trace.s4")}</h4>
          <div class="table-wrap"><table class="tbl tbl--tight"><thead><tr><th>Class k</th>${CLS.map((c, k) => `<th class="num">${k} · ${CLASS_SHORT[c]}</th>`).join("")}</tr></thead><tbody>
            <tr><td>z₂</td>${tr.z2.map((v) => `<td class="num mono">${num(v)}</td>`).join("")}</tr>
            <tr><td>P(k)</td>${tr.P.map((v, k) => `<td class="num mono${CLS[k] === tr.pred ? " is-best" : ""}">${num(v)}</td>`).join("")}</tr>
            <tr><td>k · P(k)</td>${tr.P.map((v, k) => `<td class="num mono">${num(k * v)}</td>`).join("")}</tr></tbody></table></div></li>

        <li><h4>${t("trace.s5")}</h4>
          <div class="bigS"><b>${num(tr.S)}</b><span>${changed
            ? t(tr.S >= base.S ? "trace.up" : "trace.down", { was: num(base.S), d: num(Math.abs(tr.S - base.S)) })
            : rank >= 0 ? t("trace.rank", { n: rank + 1 }) : t("why.heard")}</span></div>
          <p>${t("trace.s5.p", { c: CLASS_SHORT[tr.pred] })}</p></li>
      </ol>`;
  }

  function picker(L) {
    const groups = [[t("trace.pick.found"), L.evaluated().slice(0, 15)], [t("trace.pick.top"), L.recommend().slice(0, 15)]];
    return `<div class="picker" role="dialog" aria-label="${esc(t("trace.pick"))}">${groups.filter(([, g]) => g.length).map(([lbl, g]) => `<p class="menu__lbl">${lbl}</p>
      ${g.map((s) => `<button type="button" data-act="trace-set" data-j="${s.j}"><b>${esc(s.t)}</b><small>${esc(s.a)} · ${t("score")} ${num(s.s, 2)}</small></button>`).join("")}`).join("")}</div>`;
  }

  function mount(el, L, startJ) {
    j = Number.isInteger(startJ) && startJ >= 0 && startJ < K.db.catalog.t.length ? startJ : (L.evaluated()[0] || L.recommend()[0])?.j ?? 0;
    lv = null;
    el.innerHTML = body(L);
  }
  const redraw = () => { const el = $("#trace"); if (el) el.innerHTML = body(K.app.listener); };

  document.addEventListener("input", (e) => {
    const r = e.target.closest("#trace input[type=range]");
    if (!r) return;
    lv = lv || K.app.listener.trace(j).l.slice();
    lv[+r.dataset.f] = +r.value;
    const f = r.dataset.f;
    redraw();
    $(`#trace input[data-f="${f}"]`)?.focus();
  });
  K.ui.on("trace-reset", () => { lv = null; redraw(); });
  K.ui.on("trace-pick", (b) => {
    const open = $("#trace .picker");
    if (open) { open.remove(); return; }
    b.insertAdjacentHTML("afterend", picker(K.app.listener));
    $("#trace .picker button")?.focus();
  });
  K.ui.on("trace-set", (b) => {
    j = +b.dataset.j; lv = null;
    // some browsers refuse replaceState on file://; the URL is only a convenience, so keep going
    try { history.replaceState(null, "", "#/cara-kerja?j=" + j); } catch (err) { console.warn("URL not updated", err.name); }
    redraw();
  });

  K.trace = { mount };
})();
