// Loads web/data/db.js up front and one web/data/u/<user>.js per listener on demand. Script tags rather than
// fetch, so the app also runs straight from file://.
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const users = new Map();
  const waiting = new Map();
  let ready;
  const dbReady = new Promise((res) => { ready = res; });

  K.gotDb = (d) => {
    d.userIndex = new Map(d.users.map((u, i) => [u[0], i]));
    d.artistByName = new Map(d.artists.n.map((n, i) => [n, i]));
    d.dayToDate = (day) => new Date((d.epoch0 + day * 86400) * 1000);
    K.db = d;
    ready(d);
  };
  K.gotUser = (u) => {
    users.set(u.id, u);
    const w = waiting.get(u.id);
    if (w) { waiting.delete(u.id); w.res(u); }
  };

  function load(src) {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    return s;
  }

  K.data = {
    ready: dbReady,
    meta(id) {
      const i = K.db.userIndex.get(id);
      if (i == null) return null;
      const [uid, gender, age, country, nProfile, nEvents, trained] = K.db.users[i];
      return { id: uid, gender, age, country, nProfile, nEvents, trained: !!trained };
    },
    user(id) {
      if (users.has(id)) return Promise.resolve(users.get(id));
      if (waiting.has(id)) return waiting.get(id).p;
      let res, rej;
      const p = new Promise((a, b) => { res = a; rej = b; });
      waiting.set(id, { p, res });
      const s = load(`data/u/${encodeURIComponent(id)}.js`);
      s.onerror = () => { waiting.delete(id); rej(new Error("Data pendengar tidak ditemukan: " + id)); };
      document.head.appendChild(s);
      return p;
    }
  };
})();
