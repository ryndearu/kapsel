// Language switch: t("key", {var}) looks up KAPSEL.LANG[lang]; [data-i18n] elements in index.html are filled by apply().
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const KEY = "putarra:lang";
  const LOCALE = { id: "id-ID", en: "en-GB" };
  const missing = new Set();
  let lang = "id";
  try { if (LOCALE[localStorage.getItem(KEY)]) lang = localStorage.getItem(KEY); } catch (err) { console.warn("lang not read", err); }
  const subs = [];

  function t(key, vars) {
    let s = K.LANG[lang][key];
    if (s == null) {
      s = K.LANG.id[key] ?? key;
      if (!missing.has(lang + key)) { missing.add(lang + key); console.warn("i18n missing:", lang, key); }
    }
    return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m)) : s;
  }

  function apply(root = document) {
    document.documentElement.lang = lang;
    root.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((pair) => { const [attr, key] = pair.split(":"); el.setAttribute(attr, t(key)); });
    });
  }

  K.i18n = {
    get lang() { return lang; },
    get locale() { return LOCALE[lang]; },
    set(next) {
      if (!LOCALE[next] || next === lang) return;
      lang = next;
      try { localStorage.setItem(KEY, lang); } catch (err) { console.warn("lang not saved", err); }
      apply();
      subs.forEach((f) => f(lang));
    },
    onChange(f) { subs.push(f); },
    apply,
    missing
  };
  K.t = t;
})();
