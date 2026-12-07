// All Last.fm-1K listeners: filter, sort, switch.
(function () {
  const K = window.KAPSEL;
  const { $, esc, icon } = K.u;
  const t = (k, v) => K.t(k, v);
  const PAGE = 60;
  const st = { q: "", only: true, sort: "events", shown: PAGE };

  function rows() {
    const q = st.q.toLowerCase();
    let list = K.db.users.filter((u) => (!st.only || u[5] > 0) && (!q || (u[0] + " " + u[3]).toLowerCase().includes(q)));
    const key = { events: (u) => -u[5], profile: (u) => -u[4], id: (u) => u[0] }[st.sort];
    list = list.slice().sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
    return list;
  }

  function table() {
    const list = rows(), me = K.store.userId;
    return `<p class="shelf__sub">${t("n.listeners", { n: list.length })}</p>
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>Listener</th><th>${t("ls.country")}</th><th>${t("ls.age")}</th><th class="num">${t("pf.stat.artists")}</th><th class="num">${t("pf.stat.new")}</th><th>Model</th><th></th></tr></thead>
        <tbody>${list.slice(0, st.shown).map((u) => `<tr class="${u[0] === me ? "is-sel" : ""}"><td class="mono">${u[0]}</td><td>${esc(u[3] || "–")}</td><td>${esc(u[2] || "–")}</td>
          <td class="num mono">${u[4]}</td><td class="num mono">${u[5]}</td><td>${u[6] ? t("trained") : `<span class="muted">${t("avgTaste")}</span>`}</td>
          <td>${u[0] === me ? `<span class="badge">${t("ls.current")}</span>` : `<button class="btn btn--sm" type="button" data-act="switch-user" data-user="${u[0]}">${t("ls.use")}</button>`}</td></tr>`).join("")}</tbody>
      </table></div>
      ${list.length > st.shown ? `<button class="btn btn--wide" type="button" data-act="ls-more">${t("showMore", { n: Math.min(PAGE, list.length - st.shown) })}</button>` : ""}`;
  }

  function render(main) {
    st.shown = PAGE;
    main.innerHTML = `
      <header class="page-head"><p class="eyebrow">${icon("users")}${t("listeners")}</p><h1>${t("ls.h")}</h1>
        <p class="lede">${t("ls.lede")}</p></header>
      <div class="filters">
        <label class="field">${icon("search")}<input type="search" id="ls-q" placeholder="${esc(t("ls.q"))}" value="${esc(st.q)}" aria-label="${esc(t("ls.q"))}"></label>
        <label class="check"><input type="checkbox" id="ls-only" ${st.only ? "checked" : ""}>${t("ls.only")}</label>
        <label class="field field--select">${t("ls.sort")}<select id="ls-sort" aria-label="${esc(t("ls.sort"))}">
          <option value="events" ${st.sort === "events" ? "selected" : ""}>${t("ls.sort.events")}</option>
          <option value="profile" ${st.sort === "profile" ? "selected" : ""}>${t("ls.sort.profile")}</option>
          <option value="id" ${st.sort === "id" ? "selected" : ""}>Id</option></select></label>
        <button class="btn" type="button" data-act="random-user">${icon("shuffle")}${t("player.shuffle")}</button>
        <label class="check"><input type="checkbox" id="ls-rall" ${K.store.randomAll ? "checked" : ""}>${t("random.all")}</label>
      </div>
      <div id="ls-table">${table()}</div>`;
    const redraw = () => { st.shown = PAGE; $("#ls-table").innerHTML = table(); };
    $("#ls-q").addEventListener("input", (e) => { st.q = e.target.value; redraw(); });
    $("#ls-only").addEventListener("change", (e) => { st.only = e.target.checked; redraw(); });
    $("#ls-sort").addEventListener("change", (e) => { st.sort = e.target.value; redraw(); });
    $("#ls-rall").addEventListener("change", (e) => K.store.setRandomAll(e.target.checked));
  }

  K.ui.on("ls-more", () => { st.shown += PAGE; $("#ls-table").innerHTML = table(); });

  K.pages = K.pages || {};
  K.pages.listeners = { nav: null, title: "listeners", render };
})();
