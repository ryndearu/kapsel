// One playlist: liked songs, the generated Weekly Finds, or one the listener made.
(function () {
  const K = window.KAPSEL;
  const { esc, num, icon, cover } = K.u;
  const { t } = K;

  const resolve = (L, ref) => (ref.j != null && ref.j < K.db.catalog.t.length ? L.song(ref.j) : { t: ref.t, a: ref.a });

  function get(id, L) {
    if (id === "disukai") return { id, name: t("liked"), kind: "Playlist", songs: K.store.liked().map((r) => resolve(L, r)), cov: `<span class="cover cover--liked">${icon("heart")}</span>` };
    if (id === "harian") {
      const d = K.engine.daily(L);
      const todayN = K.store.playsOnDay(d.day).length;
      const status = d.day === 0
        ? t("pl.daily.init")
        : d.locked
          ? t("pl.daily.same", { d: d.day, from: d.updatedDay })
          : t("pl.daily.updated", { d: d.day, n: d.playCount });
      return {
        id, name: t("daily"), kind: t("sim.day", { d: d.day, date: K.ui.fmtDate(K.db.t0 + d.day) }), auto: "daily",
        songs: d.songs, cov: `<span class="cover cover--daily">${icon("spark")}</span>`,
        desc: t("pl.daily.desc", { id: L.u.id }), note: status + (todayN ? " " + t("sim.todayNote", { n: todayN, next: d.day + 1 }) : "")
      };
    }
    if (id === "temukan") {
      const w = K.engine.weekly(L);
      const status = w.week === 0
        ? t("pl.weekly.init", { next: w.nextWeekDay, date: K.ui.fmtDate(K.db.t0 + w.nextWeekDay) })
        : w.locked
          ? t("pl.weekly.same", { w: w.week + 1, from: w.updatedWeek + 1 })
          : t("pl.weekly.updated", { w: w.week + 1, n: w.playCount });
      return {
        id, name: t("weekly"), kind: t("pl.weekly.kind", { w: w.week + 1 }), auto: "weekly",
        songs: w.songs, cov: `<span class="cover cover--disc">${icon("spark")}</span>`,
        desc: t("pl.weekly.desc", { id: L.u.id }), note: status
      };
    }
    const p = K.store.playlist(id);
    return p && { id, name: p.name, kind: "Playlist", own: true, songs: p.songs.map((r) => resolve(L, r)), cov: cover(p.name, "Playlist", p.id) };
  }

  function render(main, params, L) {
    const pl = get(params.id, L);
    if (!pl) { main.innerHTML = K.ui.empty(t("pl.notFound"), t("pl.notFound.body")); return; }
    K.ui.list("pl", pl.songs);
    main.innerHTML = `
      <header class="hero">${pl.cov}<div class="hero__txt"><p class="eyebrow">${pl.kind}</p><h1>${esc(pl.name)}</h1>
        <p class="lede">${pl.desc ? esc(pl.desc) + " " : ""}${t("n.songs", { n: pl.songs.length })} · ${esc(L.u.id)}</p>
        <div class="hero__actions">
          ${pl.songs.length ? `<button class="play" type="button" data-act="play" data-list="pl" data-i="0" aria-label="${esc(t("pl.playAll"))}">${icon("play")}</button>` : ""}
          ${pl.auto === "daily" ? `<button class="btn" type="button" data-act="sim-step" data-d="1">${t("sim.nextDay.btn")}</button>` : ""}
          ${pl.auto === "weekly" ? `<button class="btn" type="button" data-act="sim-step" data-d="7">${t("sim.nextWeek.btn")}</button>` : ""}
          ${pl.own ? `<button class="btn" type="button" data-act="pl-rename" data-id="${pl.id}">${icon("edit")}${t("pl.rename")}</button><button class="btn" type="button" data-act="pl-delete" data-id="${pl.id}">${icon("trash")}${t("pl.delete")}</button>` : ""}
        </div></div></header>
      ${pl.note ? `<p class="note">${icon("info")}<span id="sim-today-note">${esc(pl.note)}</span></p>` : ""}
      <div class="tracklist tracklist--one" data-playlist="${pl.id}">
        ${pl.songs.length ? pl.songs.map((s, i) => K.song.row(s, "pl", i, { cols: s.j != null ? [`<span class="mono">${t("score")} ${num(s.s, 2)}</span>`, K.song.outcome(s)] : [] })).join("")
          : K.ui.empty(t("pl.empty"), t(pl.id === "disukai" ? "pl.empty.liked" : "pl.empty.own"))}
      </div>`;
  }

  K.ui.on("pl-rename", (b) => {
    const p = K.store.playlist(b.dataset.id);
    const name = p && prompt(t("pl.rename.prompt"), p.name);
    if (name) { K.store.renamePlaylist(p.id, name); K.router.render(); }
  });
  K.ui.on("pl-delete", (b) => {
    const p = K.store.playlist(b.dataset.id);
    if (p && confirm(t("pl.delete.confirm", { name: p.name }))) { K.store.deletePlaylist(p.id); location.hash = "#/pustaka"; }
  });

  K.pages = K.pages || {};
  K.pages.playlist = { nav: "library", title: "Playlist", render };
})();
