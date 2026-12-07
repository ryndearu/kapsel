// The ⋯ popover on a track: add to a playlist, open the artist, remove from the current playlist.
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const { esc, icon, artistHref } = K.u;
  const t = (k, v) => K.t(k, v);
  let el = null, song = null, anchor = null;

  function close() {
    if (!el) return;
    el.remove();
    el = null;
    if (anchor && document.contains(anchor)) anchor.focus();
  }

  function open(btn) {
    close();
    song = K.ui.songAt(btn);
    if (!song) return;
    anchor = btn;
    const pls = K.store.playlists();
    const inPl = btn.closest("[data-playlist]")?.dataset.playlist;
    el = document.createElement("div");
    el.className = "menu menu--float";
    el.setAttribute("role", "menu");
    el.innerHTML = `
      <p class="menu__lbl">${t("menu.add")}</p>
      ${pls.map((p) => `<button type="button" role="menuitem" data-act="menu-add" data-pl="${p.id}">${icon("plus")}${esc(p.name)}</button>`).join("")}
      <button type="button" role="menuitem" data-act="menu-add" data-pl="">${icon("plus")}${t("menu.newPlaylist")}</button>
      <hr>
      <a role="menuitem" href="${artistHref(song.a)}" data-act="menu-close">${icon("user")}${t("menu.artist")}</a>
      ${song.j != null ? `<a role="menuitem" href="#/cara-kerja?j=${song.j}" data-act="menu-close">${icon("flask")}${t("why.how")}</a>` : ""}
      ${inPl && inPl !== "disukai" ? `<button type="button" role="menuitem" data-act="menu-remove" data-pl="${inPl}">${icon("trash")}${t("menu.remove")}</button>` : ""}`;
    document.body.appendChild(el);
    const r = btn.getBoundingClientRect();
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + "px";
    el.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4) + "px";
    el.querySelector("[role=menuitem]").focus();
  }

  K.ui.on("menu", open);
  K.ui.on("menu-close", (a) => { close(); location.hash = a.getAttribute("href"); });
  K.ui.on("menu-add", (b) => {
    let id = b.dataset.pl;
    if (!id) {
      const name = prompt(t("playlist.prompt"), `Playlist #${K.store.playlists().length + 1}`);
      if (name == null) return;
      id = K.store.createPlaylist(name.trim()).id;
    }
    const added = K.store.addToPlaylist(id, song);
    K.ui.toast(added ? t("toast.added", { name: K.store.playlist(id).name }) : t("toast.exists"));
    close();
  });
  K.ui.on("menu-remove", (b) => {
    K.store.removeFromPlaylist(b.dataset.pl, song);
    close();
    K.ui.toast(t("toast.removed"));
    K.router.render();
  });
  document.addEventListener("click", (e) => { if (el && !el.contains(e.target) && !e.target.closest("[data-act=menu]")) close(); });
  document.addEventListener("keydown", (e) => { if (el && e.key === "Escape") { e.stopPropagation(); close(); } });
  addEventListener("resize", close);
  document.addEventListener("scroll", close, true);
})();
