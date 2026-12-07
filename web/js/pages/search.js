// Search over catalog tracks, artists and listener ids. Songs come back scored for the current listener.
(function () {
  const K = window.KAPSEL;
  const { esc, num, icon, artistHref, initials, hue } = K.u;
  const t = (k, v) => K.t(k, v);
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  let idx = null;

  function index() {
    if (!idx) {
      const db = K.db;
      idx = { t: db.catalog.t.map((x, j) => norm(x + " " + db.artists.n[db.catalog.a[j]])), a: db.artists.n.map(norm) };
    }
    return idx;
  }

  function render(main, params, L) {
    const q = (params.q || "").trim();
    if (!q) {
      main.innerHTML = `<header class="page-head"><p class="eyebrow">${icon("search")}${t("search.label")}</p><h1>${t("search.h")}</h1>
        <p class="lede">${t("search.hint")}</p></header>`;
      return;
    }
    const db = K.db, I = index(), words = norm(q).split(/\s+/).filter(Boolean);
    const hit = (s) => words.every((w) => s.includes(w));
    const songs = [];
    I.t.forEach((s, j) => { if (hit(s)) songs.push(L.song(j)); });
    songs.sort((x, y) => y.s - x.s);
    const artists = [];
    I.a.forEach((s, a) => { if (hit(s)) artists.push(a); });
    artists.sort((x, y) => db.artists.pop[y] - db.artists.pop[x]);
    const profOnly = L.u.profile.filter((p) => p[1] < 0 && hit(norm(p[0]))).slice(0, 6).map((p) => p[0]);
    const users = db.users.filter((u) => hit(norm(u[0] + " " + u[3]))).slice(0, 12);
    const shown = songs.slice(0, 60);
    K.ui.list("q", shown);
    const total = songs.length + artists.length + profOnly.length + users.length;
    main.innerHTML = `
      <header class="page-head"><p class="eyebrow">${icon("search")}${t("search.label")}</p><h1>${t("search.results", { q: esc(q) })}</h1>
        <p class="lede">${t("n.songs", { n: songs.length })} · ${t("n.artists", { n: artists.length + profOnly.length })} · ${t("n.listeners", { n: users.length })}</p></header>
      ${!total ? K.ui.empty(t("search.none"), t("search.none.body")) : ""}
      ${users.length ? `<section class="shelf"><div class="shelf__head"><h2>${t("listeners")}</h2></div><div class="listeners">${users.map((u) => `<button class="listener" type="button" data-act="switch-user" data-user="${u[0]}"><span class="avatar avatar--lg">${u[0].slice(-3)}</span><b>${u[0]}</b><small>${esc(u[3] || "–")} · ${t("n.new", { n: u[5] })}</small></button>`).join("")}</div></section>` : ""}
      ${artists.length || profOnly.length ? `<section class="shelf"><div class="shelf__head"><h2>Artist</h2></div><div class="row row--artists">${[...artists.slice(0, 16).map((a) => db.artists.n[a]), ...profOnly].map((n) => `<a class="artist" href="${artistHref(n)}"><span class="cover" style="--h:${hue(n)}" aria-hidden="true">${esc(initials(n))}</span><b>${esc(n)}</b><small>${L.profByName.has(n) ? t("search.often") : "Artist"}</small></a>`).join("")}</div></section>` : ""}
      ${shown.length ? `<section class="shelf"><div class="shelf__head"><div><h2>${t("songs")}</h2><p class="shelf__sub">${t("search.sorted", { id: esc(L.u.id) })}${songs.length > shown.length ? t("search.topOf", { n: shown.length, total: songs.length }) : ""}.</p></div></div>
        <div class="tracklist tracklist--one">${shown.map((s, i) => K.song.row(s, "q", i, { cols: [`<span class="mono">${t("score")} ${num(s.s, 2)}</span>`, L.heard.has(s.j) ? `<span class="badge">${t("heard")}</span>` : K.song.outcome(s)] })).join("")}</div></section>` : ""}`;
  }

  K.pages = K.pages || {};
  K.pages.search = { nav: null, title: "search.label", render };
})();
