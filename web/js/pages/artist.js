// Artist page: how familiar the current listener is with this artist, and the artist's catalog tracks scored for them.
(function () {
  const K = window.KAPSEL;
  const { esc, num, pct, icon, hue, initials, sig } = K.u;
  const t = (k, v) => K.t(k, v);
  let byArtist = null;

  function tracksOf(a) {
    if (!byArtist) {
      byArtist = new Map();
      K.db.catalog.a.forEach((x, j) => { if (!byArtist.has(x)) byArtist.set(x, []); byArtist.get(x).push(j); });
    }
    return byArtist.get(a) || [];
  }

  function render(main, params, L) {
    const db = K.db, name = params.name;
    const a = db.artistByName.get(name);
    const p = L.profByName.get(name);
    if (a == null && !p) { main.innerHTML = K.ui.empty(t("ar.notFound"), t("ar.notFound.body", { name: esc(name), q: encodeURIComponent(name) })); return; }
    const songs = a == null ? [] : tracksOf(a).map((j) => L.song(j)).sort((x, y) => y.s - x.s);
    K.ui.list("art", songs);
    const following = K.store.isFollowing(name);
    const lv = songs[0]?.l;
    const fam = p
      ? t("ar.fam", { rank: p.rank, n: p.n, d: num(p.t1, 0), date: K.ui.fmtDate(db.t0), p: pct(p.f, 1) })
      : t("ar.fam.none");
    main.innerHTML = `
      <header class="hero hero--artist"><span class="cover cover--round" style="--h:${hue(name)}" aria-hidden="true">${esc(initials(name))}</span>
        <div class="hero__txt"><p class="eyebrow">Artist · ${t(p ? "known" : "newToYou")}</p><h1>${esc(name)}</h1>
        <p class="lede">${a != null ? t("ar.lede", { n: db.artists.pop[a], s: songs.length }) : t("ar.lede.none")}</p>
        <div class="hero__actions">
          ${songs.length ? `<button class="play" type="button" data-act="play" data-list="art" data-i="0" aria-label="${esc(t("song.play", { t: name }))}">${icon("play")}</button>` : ""}
          <button class="btn" type="button" data-act="follow" data-artist="${esc(name)}" aria-pressed="${following}">${t(following ? "following" : "follow")}</button>
        </div></div></header>
      <section class="shelf"><div class="shelf__head"><h2>${t("ar.fam.h")}</h2></div>
        <p>${esc(fam)}</p>
        ${lv ? `<div class="famgrid">${sig().slice(0, 3).map(([n, d], k) => `<div class="stat"><span class="stat__k">${n}</span><b class="stat__v">${lv[k]}/5</b><small>${d}</small></div>`).join("")}</div>` : ""}
      </section>
      ${songs.length ? `<section class="shelf"><div class="shelf__head"><div><h2>${t("ar.songs")}</h2><p class="shelf__sub">${t("ar.songs.sub")}</p></div></div>
        <div class="tracklist tracklist--one">${songs.map((s, i) => K.song.row(s, "art", i, { cols: [K.song.levels(s.l), `<span class="mono">${num(s.s, 2)}</span>`, L.heard.has(s.j) ? `<span class="badge">${t("heard")}</span>` : K.song.outcome(s)] })).join("")}</div></section>` : ""}`;
  }

  K.pages = K.pages || {};
  K.pages.artist = { nav: null, title: "Artist", render };
})();
