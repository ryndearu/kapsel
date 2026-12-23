// Per-listener library and realtime simulation state in localStorage: likes, playlists, follows, simulated day, plays, and Daily/Weekly snapshots.
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const KEY = "putarra:v1";
  const DEFAULT_USER = "user_000952";
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { console.warn("store reset", err); state = {}; }
  state.per = state.per || {};
  if (!K.db.userIndex.has(state.user)) state.user = DEFAULT_USER;
  state.recent = (state.recent || []).filter((id) => K.db.userIndex.has(id));

  const subs = [];
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { console.warn("store not saved", err); }
    subs.forEach((f) => f());
  }
  const lib = () => {
    const L = (state.per[state.user] = state.per[state.user] || { liked: [], playlists: [], follows: [] });
    if (typeof L.simDay !== "number" || L.simDay < 0) L.simDay = 0;
    if (!Array.isArray(L.plays)) L.plays = [];
    if (!("daily" in L)) L.daily = null;
    if (!("weekly" in L)) L.weekly = null;
    return L;
  };
  const ref = (s) => (s.j != null ? { t: s.t, a: s.a, j: s.j } : { t: s.t, a: s.a });
  const same = (a, b) => a.t === b.t && a.a === b.a;

  const store = {
    onChange(f) { subs.push(f); },
    get userId() { return state.user; },
    setUser(id) {
      if (!K.db.userIndex.has(id)) return false;
      state.user = id;
      state.recent = [id, ...state.recent.filter((x) => x !== id)].slice(0, 6);
      save();
      return true;
    },
    recent() { return state.recent; },
    // whether "random listener" may land on listeners with no discovery events (global, not per listener)
    get randomAll() { return !!state.randomAll; },
    setRandomAll(on) { state.randomAll = !!on; save(); },

    isLiked(s) { return lib().liked.some((x) => same(x, s)); },
    toggleLike(s) {
      const L = lib();
      L.liked = store.isLiked(s) ? L.liked.filter((x) => !same(x, s)) : [ref(s), ...L.liked];
      save();
      return store.isLiked(s);
    },
    liked() { return lib().liked; },

    playlists() { return lib().playlists; },
    playlist(id) { return lib().playlists.find((p) => p.id === id); },
    createPlaylist(name) {
      const p = { id: "p" + Date.now().toString(36), name: name || `Playlist #${lib().playlists.length + 1}`, songs: [] };
      lib().playlists.push(p); save();
      return p;
    },
    renamePlaylist(id, name) { const p = store.playlist(id); if (p && name.trim()) { p.name = name.trim(); save(); } },
    deletePlaylist(id) { const L = lib(); L.playlists = L.playlists.filter((p) => p.id !== id); save(); },
    addToPlaylist(id, s) { const p = store.playlist(id); if (p && !p.songs.some((x) => same(x, s))) { p.songs.push(ref(s)); save(); return true; } return false; },
    removeFromPlaylist(id, s) { const p = store.playlist(id); if (p) { p.songs = p.songs.filter((x) => !same(x, s)); save(); } },

    follows() { return lib().follows; },
    isFollowing(a) { return lib().follows.includes(a); },
    toggleFollow(a) { const L = lib(); L.follows = store.isFollowing(a) ? L.follows.filter((x) => x !== a) : [...L.follows, a]; save(); },

    // realtime day simulation & play history (per listener)
    simDay() { return lib().simDay; },
    setSimDay(d) {
      const next = Math.max(0, Math.min(3650, Math.floor(Number(d) || 0)));
      const L = lib();
      if (next === L.simDay) return false;
      if (next < L.simDay) {
        // moving backwards: drop future plays & stale snapshots so they rebuild cleanly for the chosen day
        L.plays = L.plays.filter((p) => p.day <= next);
        L.daily = null;
        L.weekly = null;
      }
      L.simDay = next;
      save();
      return true;
    },
    advanceDays(delta) { return store.setSimDay(lib().simDay + delta); },
    resetSim() {
      const L = lib();
      L.simDay = 0;
      L.plays = [];
      L.daily = null;
      L.weekly = null;
      save();
    },
    plays() { return lib().plays; },
    playsOnDay(d = lib().simDay) { return lib().plays.filter((p) => p.day === d); },
    playsBeforeDay(d = lib().simDay) { return lib().plays.filter((p) => p.day < d); },
    logPlay(s) {
      if (!s || !s.a) return null;
      const L = lib();
      const entry = { j: s.j != null ? s.j : null, t: s.t || "", a: s.a, day: L.simDay };
      L.plays.push(entry);
      save();
      return entry;
    },
    dailyCache() { return lib().daily; },
    setDailyCache(obj) { lib().daily = obj; save(); },
    weeklyCache() { return lib().weekly; },
    setWeeklyCache(obj) { lib().weekly = obj; save(); }
  };
  K.store = store;
})();
