// Shared UI plumbing: song lists that buttons point into, one click dispatcher for data-act, toasts.
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const { $, esc } = K.u;
  const lists = new Map();
  const actions = {};

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2400);
  }

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el || !actions[el.dataset.act]) return;
    if (el.tagName === "A" && !el.getAttribute("href")?.startsWith("#")) return;
    e.preventDefault();
    actions[el.dataset.act](el, e);
  });

  K.ui = {
    toast,
    // pages register the songs a view shows; buttons carry data-list + data-i
    list(id, songs) { lists.set(id, songs); return id; },
    songAt(el) { const l = lists.get(el.dataset.list); return l ? l[+el.dataset.i] : null; },
    listOf(el) { return lists.get(el.dataset.list) || []; },
    on(act, fn) { actions[act] = fn; },
    loading(msg = K.t("ui.loading")) { return `<div class="state"><span class="spinner" aria-hidden="true"></span>${esc(msg)}</div>`; },
    empty(title, body = "") { return `<div class="state state--empty"><b>${esc(title)}</b>${body ? `<p>${body}</p>` : ""}</div>`; },
    fmtDate(day) { return K.db.dayToDate(day).toLocaleDateString(K.i18n.locale, { day: "numeric", month: "short", year: "numeric" }); }
  };
})();
