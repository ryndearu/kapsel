// Scores any catalog track for one listener with the trained mlp-artist-emb:
// x = [one-hot levels (20), user embedding (16), artist embedding (16)] → 64 ReLU → 4-class softmax, S = Σ k·P(k).
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const { level, bla, FEATS, CLASSES } = K.mlp;

  function dot(row, from, v) { let s = 0; for (let j = 0; j < v.length; j++) s += row[from + j] * v[j]; return s; }

  // one Listener per loaded user: profile lookups plus the user's share of the first layer, computed once
  function Listener(u) {
    const db = K.db, M = db.model, d = M.d;
    const nf = 5 * FEATS.length;
    this.u = u;
    this.events = new Map(u.events.map(([j, n, c, split, day]) => [j, { j, n, c: CLASSES[c], split, day }]));
    this.base = M.W1.map((row, i) => M.b1[i] + dot(row, nf, u.emb));
    this.artCache = new Map();
    this.artProj = (a) => {
      if (!this.artCache.has(a)) {
        const e = db.artists.emb[a];
        this.artCache.set(a, M.W1.map((row) => dot(row, nf + d, e)));
      }
      return this.artCache.get(a);
    };
    this._stateKey = null;
    this.sync(0, []);
  }

  // rebuild familiarity profile & heard set for simulated day `asOfDay` with realtime `plays` (days < asOfDay)
  Listener.prototype.sync = function (asOfDay = 0, plays = []) {
    const day = Math.max(0, Math.floor(Number(asOfDay) || 0));
    const last = plays.length ? plays[plays.length - 1] : null;
    const key = `${day}|${plays.length}|${last ? last.day + ":" + last.j + ":" + last.a : ""}`;
    if (this._stateKey === key) return this;
    this._stateKey = key;

    const db = K.db;
    const minAge = db.cfg.minAge || 1 / 24;
    const byName = new Map();
    const baseRows = [];

    this.u.profile.forEach((p, rank) => {
      const t1 = p[3] + day;
      const tn = p[4] + day;
      const row = { name: p[0], a: p[1], n: p[2], t1, tn, f: p[5], rank: rank + 1, bla: bla(p[2], t1, tn), added: 0 };
      byName.set(row.name, row);
      baseRows.push(row);
    });

    if (plays.length) {
      plays.forEach((pl) => {
        const age = Math.max(day - pl.day, minAge);
        let row = byName.get(pl.a);
        if (row) {
          row.n += 1;
          row.t1 = Math.min(row.t1, age);
          row.tn = Math.max(row.tn, age);
          row.added += 1;
        } else {
          const aIdx = db.artistByName.has(pl.a) ? db.artistByName.get(pl.a) : -1;
          row = { name: pl.a, a: aIdx, n: 1, t1: age, tn: age, f: 0, rank: 0, bla: 0, added: 1, isNew: true };
          byName.set(pl.a, row);
        }
      });
      let totalN = 0;
      byName.forEach((r) => { totalN += r.n; });
      const rows = [...byName.values()];
      rows.forEach((r) => {
        r.f = totalN > 0 ? r.n / totalN : 0;
        r.bla = bla(r.n, r.t1, r.tn);
      });
      rows.sort((x, y) => y.f - x.f || y.n - x.n);
      rows.forEach((r, i) => { r.rank = i + 1; });
      this.profileList = rows;
    } else {
      this.profileList = baseRows;
    }

    this.prof = new Map();
    this.profByName = new Map();
    this.profileList.forEach((row) => {
      if (row.a >= 0) this.prof.set(row.a, row);
      this.profByName.set(row.name, row);
    });

    this.heard = new Set(this.u.heard);
    plays.forEach((pl) => { if (pl.j != null) this.heard.add(pl.j); });
    this.simDay = day;
    this.appliedPlays = plays.length;
    this._recs = null;
    this._ev = null;
    return this;
  };

  Listener.prototype.features = function (j) {
    const db = K.db, a = db.catalog.a[j], p = this.prof.get(a);
    const known = !!p;
    const raw = {
      pop: db.artists.pop[a],
      bla: known ? p.bla : db.cfg.blaUnknown,
      affinity: known ? p.f : 0,
      release: db.catalog.r[j]
    };
    const l = FEATS.map((f) => level(f, raw[f], known, db.cuts[f]));
    return { j, a, known, prof: p || null, raw, l };
  };

  // full trace for the explanation views; score() below is the fast path used for ranking
  // lv overrides the computed levels, for the "what if" sliders
  Listener.prototype.trace = function (j, lv) {
    const M = K.db.model, ft = this.features(j), ap = this.artProj(ft.a);
    if (lv) ft.l = lv;
    const onehot = [];
    ft.l.forEach((l) => { for (let v = 1; v <= 5; v++) onehot.push(v === l ? 1 : 0); });
    const x = [...onehot, ...this.u.emb, ...K.db.artists.emb[ft.a]];
    const parts = { user: this.base.map((b, i) => b - M.b1[i]), artist: ap, levels: M.W1.map((row) => ft.l.reduce((s, l, k) => s + row[5 * k + l - 1], 0)) };
    const z1 = M.W1.map((row, i) => this.base[i] + ap[i] + parts.levels[i]);
    const h = z1.map((v) => (v > 0 ? v : 0));
    const z2 = M.W2.map((row, i) => row.reduce((s, w, k) => s + w * h[k], M.b2[i]));
    const mx = Math.max(...z2), e = z2.map((v) => Math.exp(v - mx)), sum = e.reduce((s, v) => s + v, 0);
    const P = e.map((v) => v / sum);
    const S = P.reduce((s, p, k) => s + k * p, 0);
    return { ...ft, x, parts, z1, h, z2, P, S, pred: CLASSES[P.indexOf(Math.max(...P))] };
  };

  Listener.prototype.score = function (j) {
    const M = K.db.model, a = K.db.catalog.a[j], ap = this.artProj(a), ft = this.features(j);
    const H = M.W1.length, z2 = M.b2.slice();
    for (let i = 0; i < H; i++) {
      const row = M.W1[i];
      let z = this.base[i] + ap[i];
      for (let k = 0; k < 4; k++) z += row[5 * k + ft.l[k] - 1];
      if (z > 0) for (let c = 0; c < 4; c++) z2[c] += M.W2[c][i] * z;
    }
    const mx = Math.max(...z2);
    let sum = 0, S = 0;
    const e = z2.map((v) => Math.exp(v - mx));
    e.forEach((v, k) => { sum += v; S += k * v; });
    return { j, s: S / sum, P: e.map((v) => v / sum), l: ft.l, k: ft.known };
  };

  Listener.prototype.song = function (j) {
    const db = K.db, sc = this.score(j), ev = this.events.get(j), p = this.prof.get(db.catalog.a[j]);
    return {
      j, t: db.catalog.t[j], a: db.artists.n[db.catalog.a[j]], s: sc.s, P: sc.P, l: sc.l, k: sc.k,
      pred: CLASSES[sc.P.indexOf(Math.max(...sc.P))],
      r: p ? p.rank : null, ev: ev || null, c: ev ? ev.c : null, n: ev ? ev.n : null
    };
  };

  // every catalog track this listener had not heard before T0, best first
  Listener.prototype.recommend = function () {
    if (!this._recs) {
      const out = [];
      const N = K.db.catalog.t.length;
      for (let j = 0; j < N; j++) if (!this.heard.has(j)) out.push(this.song(j));
      out.sort((x, y) => y.s - x.s);
      this._recs = out;
    }
    return this._recs;
  };
  // the listener's real discovery events with their true outcome, best S first
  Listener.prototype.evaluated = function () {
    if (!this._ev) this._ev = [...this.events.keys()].map((j) => this.song(j)).sort((x, y) => y.s - x.s);
    return this._ev;
  };
  Listener.prototype.topArtists = function (n = 12) { return this.profileList.slice(0, n); };

  // display rule, not part of the model: songs by one artist share three of four signals, so they tie on S
  function diverse(list, cap) {
    if (!cap) return list;
    const seen = new Map();
    return list.filter((s) => { const n = seen.get(s.a) || 0; seen.set(s.a, n + 1); return n < cap; });
  }

  function snapshotAt(u, asOfDay, plays, cap = 2, limit = 30) {
    const tmp = new Listener(u);
    tmp.sync(asOfDay, plays);
    return diverse(tmp.recommend(), cap).slice(0, limit).map((s) => s.j);
  }

  // Daily Discover: 30 songs; stays identical across days unless at least 1 new play occurred before today
  function daily(L) {
    const day = K.store.simDay();
    const eligible = K.store.playsBeforeDay(day);
    const cache = K.store.dailyCache();
    const needsRefresh = !cache || !Array.isArray(cache.ids) || !cache.ids.length
      || (day > cache.day && eligible.length > cache.playCount);
    if (needsRefresh) {
      L.sync(day, eligible);
      const recs = diverse(L.recommend(), 2).slice(0, 30);
      const next = { day, playCount: eligible.length, ids: recs.map((s) => s.j) };
      K.store.setDailyCache(next);
      return { songs: recs, day, updatedDay: day, playCount: eligible.length, updated: !!cache, locked: false };
    }
    const songs = cache.ids.map((j) => L.song(j));
    return { songs, day, updatedDay: cache.day, playCount: cache.playCount, updated: false, locked: day > cache.day };
  }

  // Weekly Finds: 30 songs; refreshes on a new week (day 7, 14, ...) only if at least 1 new play occurred before that week
  function weekly(L) {
    const day = K.store.simDay();
    const week = Math.floor(day / 7);
    const weekStart = week * 7;
    const eligible = K.store.playsBeforeDay(weekStart);
    const cache = K.store.weeklyCache();
    const needsRefresh = !cache || !Array.isArray(cache.ids) || !cache.ids.length
      || (week > cache.week && eligible.length > cache.playCount);
    if (needsRefresh) {
      const ids = week === 0 && day === 0
        ? diverse(L.recommend(), 2).slice(0, 30).map((s) => s.j)
        : snapshotAt(L.u, weekStart, eligible, 2, 30);
      const next = { week, weekStart, playCount: eligible.length, ids };
      K.store.setWeeklyCache(next);
      return { songs: ids.map((j) => L.song(j)), day, week, updatedWeek: week, nextWeekDay: (week + 1) * 7, playCount: eligible.length, updated: !!cache, locked: false };
    }
    const songs = cache.ids.map((j) => L.song(j));
    return { songs, day, week, updatedWeek: cache.week, nextWeekDay: (week + 1) * 7, playCount: cache.playCount, updated: false, locked: week > cache.week };
  }

  const cache = new Map();
  K.engine = {
    diverse,
    daily,
    weekly,
    listener(u) { if (!cache.has(u.id)) cache.set(u.id, new Listener(u)); return cache.get(u.id); }
  };
})();
