// Sidebar, top bar (search, account menu, language) and the player bar.
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const { $, $$, esc, icon, cover } = K.u;
  const { t } = K;

  function sidebar() {
    const pls = K.store.playlists();
    const cur = location.hash;
    const item = (href, cov, name, sub) => `<a class="side__item${cur === href ? " is-on" : ""}" href="${href}">${cov}<span><b>${esc(name)}</b><small>${esc(sub)}</small></span></a>`;
    $("#side-playlists").innerHTML = [
      item("#/playlist/disukai", `<span class="side__cover side__cover--liked">${icon("heart")}</span>`, t("liked"), t("side.playlist.sub", { n: K.store.liked().length })),
      item("#/playlist/harian", `<span class="side__cover side__cover--daily">${icon("spark")}</span>`, t("daily"), t("side.daily.sub")),
      item("#/playlist/temukan", `<span class="side__cover side__cover--disc">${icon("spark")}</span>`, t("weekly"), t("side.weekly.sub")),
      ...pls.map((p) => item(`#/playlist/${p.id}`, cover(p.name, "", p.id, "side__cover"), p.name, t("side.playlist.sub", { n: p.songs.length })))
    ].join("");
  }

  function nav(route) {
    $$("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === route?.nav;
      a.classList.toggle("is-on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  function account() {
    const m = K.data.meta(K.store.userId);
    $("#avatar").textContent = m.id.slice(-3);
    $("#avatar").setAttribute("aria-label", t("account.label", { id: m.id }));
    const day = K.store.simDay();
    const todayPlays = K.store.playsOnDay(day).length;
    const totalPlays = K.store.plays().length;
    const dateStr = K.ui.fmtDate(K.db.t0 + day);
    $("#asof").innerHTML = esc(t("sim.day", { d: day, date: dateStr })) + (todayPlays ? `<span class="simbar__dot" title="${esc(t("sim.queued", { n: todayPlays }))}">+${todayPlays}</span>` : "");
    const rst = $("#sim-reset");
    if (rst) rst.hidden = day === 0 && totalPlays === 0;
    const sideSim = $("#side-sim");
    if (sideSim) {
      sideSim.innerHTML = `
        <div class="side__sim-head">
          <span class="side__sim-lbl">${t("sim.side.title")}</span>
          <button class="simbar__icon" type="button" data-act="sim-reset" aria-label="${esc(t("sim.reset"))}" title="${esc(t("sim.reset"))}"${day === 0 && totalPlays === 0 ? " disabled" : ""}>${icon("reset")}</button>
        </div>
        <button class="side__sim-day" type="button" data-act="sim-set" title="${esc(t("sim.set.title"))}">
          <b>${esc(t("sim.day", { d: day, date: dateStr }))}</b>
          <small class="${todayPlays ? "is-live" : ""}">${esc(todayPlays ? t("sim.side.queued", { n: todayPlays }) : t("sim.side.idle"))}</small>
        </button>
        <div class="side__sim-btns">
          <button class="btn btn--accent btn--sm" type="button" data-act="sim-step" data-d="1">${t("sim.side.skip1")}</button>
          <button class="btn btn--sm" type="button" data-act="sim-step" data-d="7">${t("sim.side.skip7")}</button>
        </div>`;
    }
    $$("[data-act=lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === K.i18n.lang));
    const recent = K.store.recent().filter((id) => id !== m.id);
    const sub = [m.country, m.age && t("age", { n: m.age })].filter(Boolean).join(" · ") || t("account.noinfo");
    $("#account-menu").innerHTML = `
      <div class="menu__me"><span class="avatar avatar--lg">${esc(m.id.slice(-3))}</span><span><b>${esc(m.id)}</b><small>${esc(sub)}</small></span></div>
      <a role="menuitem" href="#/profil">${icon("user")}${t("account.profile")}</a>
      <a role="menuitem" href="#/evaluasi">${icon("chart")}${t("account.eval")}</a>
      <hr>
      <p class="menu__lbl">${t("account.switch")}</p>
      ${recent.map((id) => `<button type="button" role="menuitem" data-act="switch-user" data-user="${id}"><span class="avatar avatar--sm">${id.slice(-3)}</span>${id}</button>`).join("")}
      <button type="button" role="menuitem" data-act="random-user">${icon("shuffle")}${t("account.random")}</button>
      <button type="button" role="menuitemcheckbox" aria-checked="${K.store.randomAll}" data-act="random-all"><span class="menu__tick">${K.store.randomAll ? icon("check") : ""}</span>${t("random.all")}</button>
      <a role="menuitem" href="#/pendengar">${icon("users")}${t("account.all", { n: K.db.users.length })}</a>`;
  }

  function toggleMenu(open) {
    const m = $("#account-menu"), b = $("#avatar");
    m.hidden = open == null ? !m.hidden : !open;
    b.setAttribute("aria-expanded", !m.hidden);
    if (!m.hidden) m.querySelector("a,button")?.focus();
  }
  $("#avatar").addEventListener("click", () => toggleMenu());
  document.addEventListener("click", (e) => {
    // the menu re-renders when a setting inside it changes, which detaches the clicked element; that is not an outside click
    if (!$("#account-menu").hidden && document.contains(e.target) && !e.target.closest(".menu-wrap")) toggleMenu(false);
    if (e.target.closest("#account-menu a")) toggleMenu(false);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#account-menu").hidden) { toggleMenu(false); $("#avatar").focus(); } });

  // search: typing updates the results page live; Enter does the same without a page jump
  let timer;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(timer);
    const q = e.target.value.trim();
    timer = setTimeout(() => { K.router.go(q ? "#/cari?q=" + encodeURIComponent(q) : "#/cari"); e.target.focus(); }, 180);
  });
  $("#search-form").addEventListener("submit", (e) => e.preventDefault());

  // player bar
  function syncLike() {
    const s = K.player.now, b = $("[data-p=like]");
    b.setAttribute("aria-pressed", !!s && K.store.isLiked(s));
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]");
    if (!b) return;
    const k = b.dataset.p;
    if (k === "play") K.player.toggle();
    else if (k === "next") K.player.step(1);
    else if (k === "prev") K.player.prev();
    else if (k === "shuffle") K.player.toggleShuffle();
    else if (k === "repeat") K.player.toggleRepeat();
    else if (k === "like" && K.player.now) { K.store.toggleLike(K.player.now); syncLike(); }
    else if (k === "seek") { const r = b.getBoundingClientRect(); K.player.seek((e.clientX - r.left) / r.width); }
  });
  $("[data-p=seek]").addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); K.player.nudge(e.key === "ArrowRight" ? 5 : -5); }
  });
  K.player.onChange((item) => {
    syncLike();
    $$(".trk.is-playing").forEach((x) => x.classList.remove("is-playing"));
    if (item.j != null) $$(`.trk[data-j="${item.j}"]`).forEach((x) => x.classList.add("is-playing"));
    if (item.j != null && K.why.openJ != null && K.why.openJ !== item.j && K.app.listener) K.why.open(K.app.listener.song(item.j), false);
  });

  K.shell = { sidebar, nav, account };
})();
