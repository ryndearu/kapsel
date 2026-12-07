// Boot: routes, loading the current listener before each render, switching listeners.
(function () {
  const K = window.KAPSEL;
  const { $ } = K.u;
  const t = (k, v) => K.t(k, v);
  const P = K.pages;
  const app = (K.app = { listener: null });

  [["/", P.home], ["/jelajahi", P.explore], ["/evaluasi", P.evaluate], ["/cara-kerja", P.method], ["/pustaka", P.library],
    ["/playlist/:id", P.playlist], ["/artis/:name", P.artist], ["/cari", P.search], ["/pendengar", P.listeners],
    ["/profil", P.profile], ["*", P.notFound]].forEach(([path, page]) => K.router.add(path, page, page.nav));

  let seq = 0;
  async function render({ route, params }) {
    const my = ++seq, main = $("#main");
    K.shell.nav(route);
    K.shell.sidebar();
    if (!app.listener || app.listener.u.id !== K.store.userId) {
      main.innerHTML = K.ui.loading();
      try {
        app.listener = K.engine.listener(await K.data.user(K.store.userId));
      } catch (err) {
        console.error(err);
        main.innerHTML = K.ui.empty(t("app.loadFail"), t("app.loadFail.body"));
        return;
      }
      if (my !== seq) return;
      if (!K.player.now) { const first = app.listener.recommend()[0]; if (first) K.player.cue(first); }
    }
    document.title = (route.page.title ? t(route.page.title) + " · " : "") + "Putarra";
    route.page.render(main, params, app.listener);
    main.scrollTop = 0;
    if ($("#search") !== document.activeElement) $("#search").value = route.page === P.search ? params.q || "" : "";
  }
  K.router.onChange(render);

  function switchUser(id) {
    if (!K.store.setUser(id)) return;
    K.why.close();
    K.shell.account();
    K.ui.toast(t("toast.switched", { id }));
    const r = K.router.current;
    K.router.go(r?.route.page === P.listeners ? "#/" : location.hash || "#/");
  }
  app.switchUser = switchUser;
  K.ui.on("switch-user", (el) => switchUser(el.dataset.user));
  // by default only listeners with discovery events, so the Evaluation page has songs to judge
  K.ui.on("random-user", () => {
    const pool = K.db.users.filter((u) => (K.store.randomAll || u[5] > 0) && u[0] !== K.store.userId);
    if (pool.length) switchUser(pool[Math.floor(Math.random() * pool.length)][0]);
  });
  K.ui.on("random-all", () => K.store.setRandomAll(!K.store.randomAll));
  K.ui.on("new-playlist", () => {
    const name = prompt(t("playlist.prompt"), `Playlist #${K.store.playlists().length + 1}`);
    if (name != null) location.hash = "#/playlist/" + K.store.createPlaylist(name.trim()).id;
  });
  K.ui.on("scroll", (el) => {
    const row = el.closest(".shelf").querySelector(".row");
    row.scrollBy({ left: +el.dataset.d * row.clientWidth * 0.8, behavior: "smooth" });
  });
  K.ui.on("play", (el) => {
    const list = K.ui.listOf(el), i = +el.dataset.i;
    if (!list[i]) return;
    K.player.play(list, i);
    if (list[i].j != null && el.closest(".row--disc") && matchMedia("(min-width: 1280px)").matches) K.why.open(list[i], false);
  });
  K.ui.on("like", (el) => {
    const s = K.ui.songAt(el);
    if (!s) return;
    const on = K.store.toggleLike(s);
    el.setAttribute("aria-pressed", on);
    K.ui.toast(t(on ? "toast.liked" : "toast.unliked"));
  });
  K.ui.on("follow", (el) => {
    K.store.toggleFollow(el.dataset.artist);
    const on = K.store.isFollowing(el.dataset.artist);
    el.textContent = t(on ? "following" : "follow");
    el.setAttribute("aria-pressed", on);
  });

  K.ui.on("lang", (el) => K.i18n.set(el.dataset.lang));
  K.i18n.onChange(() => {
    K.shell.account();
    K.player.refresh?.();
    if (K.why.openJ != null) K.why.open(app.listener.song(K.why.openJ), false);
    K.router.render();
  });

  K.store.onChange(() => { K.shell.sidebar(); K.shell.account(); });
  K.i18n.apply();
  K.store.setUser(K.store.userId);
  K.shell.account();
  K.router.start();
})();
