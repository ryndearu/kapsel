// Song cards and track rows. Songs from the engine carry j (catalog index), s (S score), l (levels), ev (real outcome).
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const { esc, num, cover, icon, artistHref, hue, initials, CLASS_SHORT } = K.u;
  const { t } = K;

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

  const artist = (name, sub) => `<a class="artist" href="${artistHref(name)}"><span class="cover" style="--h:${hue(name)}" aria-hidden="true">${esc(initials(name))}</span><b>${esc(name)}</b><small>${esc(sub)}</small></a>`;
  // u is a K.db.users row: [id, gender, age, country, nProfile, nEvents, trained]
  const listener = (u) => `<button class="listener" type="button" data-act="switch-user" data-user="${u[0]}"><span class="avatar avatar--lg">${u[0].slice(-3)}</span><b>${u[0]}</b><small>${esc(u[3] || "–")} · ${t("n.new", { n: u[5] })}</small></button>`;
  const scrollNav = () => `<div class="shelf__nav"><button class="icon-btn" type="button" data-act="scroll" data-d="-1" aria-label="${esc(t("scroll.left"))}">${icon("left")}</button><button class="icon-btn" type="button" data-act="scroll" data-d="1" aria-label="${esc(t("scroll.right"))}">${icon("right")}</button></div>`;

  K.song = { card, row, outcome, scoreBar, levels, kind, artist, listener, scrollNav };
})();
