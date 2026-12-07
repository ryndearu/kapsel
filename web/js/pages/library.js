// Pustaka: playlists, followed artists and the profile's favourite artists.
(function () {
  const K = window.KAPSEL;
  const { esc, pct, icon, cover, artistHref, initials, hue } = K.u;
  const t = (k, v) => K.t(k, v);

  function artistTile(name, sub) {
    return `<a class="artist" href="${artistHref(name)}"><span class="cover" style="--h:${hue(name)}" aria-hidden="true">${esc(initials(name))}</span><b>${esc(name)}</b><small>${esc(sub)}</small></a>`;
  }

  function render(main, params, L) {
    const pls = K.store.playlists();
    const follows = K.store.follows();
    const tiles = [
      { href: "#/playlist/disukai", c: `<span class="cover cover--liked">${icon("heart")}</span>`, n: t("liked"), s: t("n.songs", { n: K.store.liked().length }) },
      { href: "#/playlist/temukan", c: `<span class="cover cover--disc">${icon("spark")}</span>`, n: t("weekly"), s: t("lib.weekly.sub") },
      ...pls.map((p) => ({ href: `#/playlist/${p.id}`, c: cover(p.name, "Playlist", p.id), n: p.name, s: t("n.songs", { n: p.songs.length }) }))
    ];
    main.innerHTML = `
      <header class="page-head"><p class="eyebrow">${icon("lib")}${t("nav.library")}</p><h1>${t("lib.h", { id: esc(L.u.id) })}</h1>
        <p class="lede">${t("lib.lede")}</p></header>
      <section class="shelf"><div class="shelf__head"><h2>Playlist</h2><button class="btn" type="button" data-act="new-playlist">${icon("plus")}${t("lib.new")}</button></div>
        <div class="grid">${tiles.map((x) => `<a class="tile" href="${x.href}">${x.c}<b>${esc(x.n)}</b><small>${esc(x.s)}</small></a>`).join("")}</div></section>
      <section class="shelf"><div class="shelf__head"><h2>${t("lib.follows")}</h2></div>
        ${follows.length ? `<div class="row row--artists">${follows.map((a) => artistTile(a, t("following"))).join("")}</div>` : K.ui.empty(t("lib.follows.none"), t("lib.follows.hint"))}</section>
      ${L.u.profile.length ? `<section class="shelf"><div class="shelf__head"><h2>${t("pf.artists.h")}</h2><a class="more" href="#/profil">${t("profile.see")}</a></div>
        <div class="row row--artists">${L.topArtists(16).map((a) => artistTile(a.name, t("share", { p: pct(a.f, 1) }))).join("")}</div></section>` : ""}`;
  }

  K.pages = K.pages || {};
  K.pages.library = { nav: "library", title: "nav.library", render };
})();
