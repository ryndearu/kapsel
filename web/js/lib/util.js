(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const t = (k, v) => K.t(k, v);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const num = (x, d = 3) => (x == null ? "–" : K.i18n.lang === "id" ? x.toFixed(d).replace(".", ",") : x.toFixed(d));
  const int = (n) => Number(n).toLocaleString(K.i18n.locale);
  const pct = (x, d = 0) => num(x * 100, d) + "%";
  const signed = (x, d = 3) => (x > 0 ? "+" : x < 0 ? "−" : "") + num(Math.abs(x), d);
  function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // the palette rules out violet and indigo, so base hues in 225-330 are pushed round the wheel
  function hue(s) { let h = hash(s) % 360; if (h >= 225 && h <= 330) h = (h + 110) % 360; return h; }
  function cover(title, kind, key, cls = "") {
    return `<span class="cover ${cls}" style="--h:${hue(key || title)}" aria-hidden="true"><span class="cover__ring"></span>${kind ? `<span class="cover__k">${esc(kind)}</span>` : ""}<span class="cover__t">${esc(title)}</span></span>`;
  }
  const initials = (name) => name.split(/\s+/).filter((w) => !/^(the|&)$/i.test(w)).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const icon = (id) => `<svg><use href="#i-${id}"/></svg>`;
  const songKey = (s) => s.a + "\u0001" + s.t;
  const artistHref = (a) => "#/artis/" + encodeURIComponent(a);
  function greet() { const h = new Date().getHours(); return t(h < 11 ? "greet.morning" : h < 15 ? "greet.noon" : h < 18 ? "greet.afternoon" : "greet.evening"); }

  const CLASS_SHORT = { negative: "negative", low: "low", mid: "mid", high: "high" };
  const classLong = (c) => t("class.long." + c);
  // the four familiarity signals, in model input order: [name, plain description]
  const sig = () => ["pop", "bla", "aff", "rel"].map((k) => [t(`sig.${k}`), t(`sig.${k}.desc`)]);

  K.u = { $, $$, esc, num, int, pct, signed, hash, hue, cover, initials, icon, songKey, artistHref, greet, CLASS_SHORT, classLong, sig };
})();
