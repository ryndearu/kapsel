(function () {
  const K = window.KAPSEL;
  const { $, $$, esc, num, int, pct, icon, cover, greet, artistHref, initials } = K.u;
  const t = (k, v) => K.t(k, v);
  const PAGE = 40;
  const FILTERS = ["all", "new", "known", "tested"];
  const pass = (f, s) => f === "all" || (f === "new" && !s.k) || (f === "known" && s.k) || (f === "tested" && s.ev);
  let filter = "all", shown = PAGE;

  function notice(L) {
    const m = K.data.meta(L.u.id), out = [];
    if (!L.u.profile.length) out.push(t("home.note.noHistory"));
    if (!m.trained) out.push(t("home.note.untrained"));
    return out.map((x) => `<p class="note">${icon("info")}<span>${x}</span></p>`).join("");
  }

  function discRow(L) {
    const recs = K.engine.diverse(L.recommend().filter((s) => pass(filter, s)), 2).slice(0, 30);
    K.ui.list("disc", recs);
    return recs.length ? recs.map((s, i) => K.song.card(s, "disc", i)).join("") : K.ui.empty(t("home.emptyFilter"));
  }

  function fullList(L) {
    const recs = L.recommend().map((s, rank) => ({ s, rank })).filter((x) => pass(filter, x.s));
    const page = recs.slice(0, shown);
    K.ui.list("all", page.map((x) => x.s));
    return `${page.map(({ s, rank }, i) => K.song.row(s, "all", i, { n: rank + 1, cols: [K.song.levels(s.l), `<span class="mono">${num(s.s, 2)}</span>`, K.song.outcome(s)] })).join("")}
      ${recs.length > shown ? `<button class="btn btn--wide" type="button" data-act="home-more">${t("home.more", { n: Math.min(PAGE, recs.length - shown), left: int(recs.length - shown) })}</button>` : ""}`;
  }

  function refresh(L) {
    $("#disc").innerHTML = discRow(L);
    $("#all-list").innerHTML = fullList(L);
    $$(".chip").forEach((c) => { const on = c.dataset.f === filter; c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", on); });
  }

  function render(main, params, L) {
    filter = "all"; shown = PAGE;
    const m = K.data.meta(L.u.id);
    const recs = L.recommend();
    const top = L.topArtists(12);
    const fresh = K.engine.diverse(recs.filter((s) => !s.k), 1).slice(0, 10);
    const replay = L.u.top.map(([title, a, n]) => ({ t: title, a, plays: n }));
    K.ui.list("fresh", fresh);
    K.ui.list("replay", replay);
    const quick = [
      { href: "#/playlist/disukai", n: t("liked") },
      { href: "#/playlist/temukan", n: t("weekly") },
      ...top.slice(0, 4).map((a) => ({ href: artistHref(a.name), n: a.name })),
      { href: "#/evaluasi", n: t("home.quick.eval") },
      { href: "#/profil", n: t("home.quick.profile") }
    ];
    const who = [m.country, m.age && t("age", { n: m.age })].filter(Boolean).map(esc).join(" · ");

    main.innerHTML = `
      <div class="chips" role="group" aria-label="${esc(t("home.chips"))}">${FILTERS.map((f) => `<button class="chip" type="button" data-act="home-filter" data-f="${f}" aria-pressed="false">${t("home.f." + f)}</button>`).join("")}</div>
      <h1 class="greet">${greet()}, ${esc(m.id)}</h1>
      <p class="lede">${who}${who ? " · " : ""}${t("home.lede", { a: L.u.profile.length, n: int(recs.length) })}</p>
      ${notice(L)}
      <div class="quick">${quick.map((q) => `<a class="quick__item" href="${q.href}">${cover(q.n, "", q.n)}<span>${esc(q.n)}</span></a>`).join("")}</div>

      <section class="shelf shelf--discover" aria-labelledby="disc-h">
        <div class="shelf__head">
          <div>
            <p class="eyebrow">${icon("spark")}${t("home.disc.eyebrow")}</p>
            <h2 id="disc-h">${t("home.disc.h")}</h2>
            <p class="shelf__sub">${t("home.disc.sub")}</p>
          </div>
          <div class="shelf__nav"><button class="icon-btn" type="button" data-act="scroll" data-d="-1" aria-label="${esc(t("scroll.left"))}">${icon("left")}</button><button class="icon-btn" type="button" data-act="scroll" data-d="1" aria-label="${esc(t("scroll.right"))}">${icon("right")}</button></div>
        </div>
        <div class="row row--disc" id="disc"></div>
      </section>

      ${top.length ? `<section class="shelf" aria-labelledby="art-h">
        <div class="shelf__head"><h2 id="art-h">${t("home.fav")}</h2><a class="more" href="#/profil">${t("profile.see")}</a></div>
        <div class="row row--artists">${top.map((a) => `<a class="artist" href="${artistHref(a.name)}"><span class="cover" style="--h:${K.u.hue(a.name)}" aria-hidden="true">${esc(initials(a.name))}</span><b>${esc(a.name)}</b><small>${t("share", { p: pct(a.f, 1) })}</small></a>`).join("")}</div>
      </section>` : ""}

      <section class="shelf" aria-labelledby="new-h">
        <div class="shelf__head"><h2 id="new-h">${t("home.fresh")}</h2></div>
        <div class="tracklist">${fresh.map((s, i) => K.song.row(s, "fresh", i, { cols: [`<span class="mono">#${recs.indexOf(s) + 1}</span>`] })).join("")}</div>
      </section>

      ${replay.length ? `<section class="shelf" aria-labelledby="re-h">
        <div class="shelf__head"><h2 id="re-h">${t("home.replay")}</h2><p class="shelf__sub">${t("home.replay.sub", { date: K.ui.fmtDate(K.db.t0) })}</p></div>
        <div class="row">${replay.map((s, i) => K.song.card(s, "replay", i, { rank: false, kind: t("home.replay.kind"), sub: `${s.a} · ${s.plays}×` })).join("")}</div>
      </section>` : ""}

      <section class="shelf" aria-labelledby="all-h">
        <div class="shelf__head"><div><h2 id="all-h">${t("home.all")}</h2><p class="shelf__sub">${t("home.all.sub")}</p></div></div>
        <div class="tracklist tracklist--one" id="all-list"></div>
      </section>
      <p class="foot">${t("home.foot", { id: esc(m.id) })}</p>`;
    refresh(L);
  }

  K.ui.on("home-filter", (el) => { filter = el.dataset.f; shown = PAGE; refresh(K.app.listener); $("#disc").scrollTo({ left: 0 }); });
  K.ui.on("home-more", () => { shown += PAGE; $("#all-list").innerHTML = fullList(K.app.listener); });

  K.pages = K.pages || {};
  K.pages.home = { nav: "home", title: "nav.home", render };
})();
