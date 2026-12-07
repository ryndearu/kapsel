// Song cards and track rows. Songs from the engine carry j (catalog index), s (S score), l (levels), ev (real outcome).
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const { esc, num, cover, icon, artistHref, CLASS_SHORT } = K.u;
  const t = (k, v) => K.t(k, v);

  const kind = (s) => t(s.k ? "song.kind.known" : "song.kind.new");
  const at = (list, i) => `data-list="${list}" data-i="${i}"`;

  function outcome(s) {
    if (!s.ev) return "";
    return `<span class="badge badge--${s.c}" title="${esc(t("song.outcome.title", { n: s.n }))}">${s.n}× · ${CLASS_SHORT[s.c]}</span>`;
  }
  const scoreBar = (s) => `<span class="card__score">${t("score")} ${num(s.s, 2)}<i style="--w:${((s.s / 3) * 100).toFixed(1)}%"></i></span>`;

  function card(s, list, i, opts = {}) {
    const rank = opts.rank === false ? "" : `<span class="rank">#${i + 1}</span>`;
    const label = t(s.j != null ? "song.open.why" : "song.open", { t: s.t, a: s.a });
    return `<article class="card${opts.cls ? " " + opts.cls : ""}" data-j="${s.j ?? ""}">
      <div class="card__art">${cover(s.t, s.j != null ? kind(s) : opts.kind || "", s.a + s.t)}${rank}
        <button class="play" type="button" data-act="play" ${at(list, i)} aria-label="${esc(t("song.play", { t: s.t }))}">${icon("play")}</button></div>
      <button class="card__open" type="button" data-act="${s.j != null ? "why" : "play"}" ${at(list, i)} aria-label="${esc(label)}"><b>${esc(s.t)}</b><small>${esc(opts.sub || s.a)}</small></button>
      ${s.j != null ? `<span class="card__foot">${scoreBar(s)}${outcome(s)}</span>` : ""}
    </article>`;
  }

  // cols: extra cells after the title, as HTML strings
  function row(s, list, i, opts = {}) {
    const liked = K.store.isLiked(s);
    return `<div class="trk${opts.cls ? " " + opts.cls : ""}" data-j="${s.j ?? ""}">
      <span class="trk__n">${opts.n ?? i + 1}</span>
      <button class="trk__play" type="button" data-act="play" ${at(list, i)} aria-label="${esc(t("song.play", { t: s.t }))}">${cover(s.t, "", s.a + s.t)}<span class="trk__pi">${icon("play")}</span></button>
      <span class="trk__main"><button type="button" class="trk__t" data-act="${s.j != null ? "why" : "play"}" ${at(list, i)}>${esc(s.t)}</button><a class="trk__a" href="${artistHref(s.a)}">${esc(s.a)}</a></span>
      ${(opts.cols || []).map((c) => `<span class="trk__c">${c}</span>`).join("")}
      <button class="icon-btn trk__like" type="button" data-act="like" ${at(list, i)} aria-pressed="${liked}" aria-label="${esc(t(liked ? "song.unlike" : "song.like"))}">${icon("heart")}</button>
      <button class="icon-btn" type="button" data-act="menu" ${at(list, i)} aria-label="${esc(t("song.options", { t: s.t }))}">${icon("more")}</button>
    </div>`;
  }

  const levels = (l) => `<span class="lv" title="${esc(t("song.levels"))}">${l.map((v) => `<i data-v="${v}">${v}</i>`).join("")}</span>`;

  K.song = { card, row, outcome, scoreBar, levels, kind };
})();
