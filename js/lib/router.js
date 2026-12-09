// Hash routes like "#/artis/:name" and "#/cari?q=…"; query keys arrive in params alongside path params.
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const routes = [];
  const subs = [];

  function parse() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, query = ""] = raw.split("?");
    const params = Object.fromEntries(new URLSearchParams(query));
    for (const r of routes) {
      const m = path.match(r.re);
      if (m) {
        r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
        return { route: r, path, params };
      }
    }
    return { route: routes.find((r) => r.pattern === "*"), path, params };
  }

  const router = {
    add(pattern, page, nav) {
      const keys = [];
      const re = pattern === "*" ? /^$/ : new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return "([^/]+)"; }) + "/?$");
      routes.push({ pattern, re, keys, page, nav });
    },
    onChange(f) { subs.push(f); },
    current: null,
    render() {
      router.current = parse();
      subs.forEach((f) => f(router.current));
    },
    go(hash) { if (location.hash === hash) router.render(); else location.hash = hash; },
    start() { addEventListener("hashchange", router.render); router.render(); }
  };
  K.router = router;
})();
