// Per-listener library in localStorage: likes, own playlists, followed artists.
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
  const lib = () => (state.per[state.user] = state.per[state.user] || { liked: [], playlists: [], follows: [] });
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
    toggleFollow(a) { const L = lib(); L.follows = store.isFollowing(a) ? L.follows.filter((x) => x !== a) : [...L.follows, a]; save(); }
  };
  K.store = store;
})();
