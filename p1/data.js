// Real test data for Last.fm-1K user_000952 (docs/kaggle/showcase.json, mlp-artist-emb, mean of 3 seeds).
// l = familiarity levels [popularity, BLA, affinity, release], s = S score (0-3), n = plays in 7 days, c = true class.
window.DATA = {
  user: { id: "user_000952", name: "Pendengar 952", artists: 115 },
  topArtists: [
    { a: "Pink Floyd", p: 772, f: 0.2273 },
    { a: "The Lorn", p: 361, f: 0.1063 },
    { a: "Kosmikud", p: 210, f: 0.0618 },
    { a: "Porcupine Tree", p: 199, f: 0.0586 },
    { a: "Radiohead", p: 145, f: 0.0427 }
  ],
  songs: [
    { t: "Mastermind", a: "Mike Oldfield", k: false, r: null, l: [3, 1, 1, 3], s: 2.286, n: 5, c: "high" },
    { t: "\"Pildid Näituselt\" - Jalutuskäik", a: "Mussorgski", k: false, r: null, l: [1, 1, 1, 5], s: 1.844, n: 1, c: "negative" },
    { t: "Everyday Is Like Sunday", a: "Mr. Lawrence", k: false, r: null, l: [1, 1, 1, 5], s: 1.779, n: 3, c: "mid" },
    { t: "Sometimes", a: "Depeche Mode", k: true, r: 61, l: [5, 2, 2, 1], s: 1.521, n: 1, c: "negative" },
    { t: "My Secret Garden", a: "Depeche Mode", k: true, r: 61, l: [5, 2, 2, 1], s: 1.521, n: 1, c: "negative" },
    { t: "But Not Tonight (Extended Mix)", a: "Depeche Mode", k: true, r: 61, l: [5, 2, 2, 1], s: 1.521, n: 1, c: "negative" },
    { t: "New Dress", a: "Depeche Mode", k: true, r: 61, l: [5, 2, 2, 1], s: 1.521, n: 1, c: "negative" },
    { t: "It Doesn't Matter Two", a: "Depeche Mode", k: true, r: 61, l: [5, 2, 2, 1], s: 1.521, n: 1, c: "negative" },
    { t: "A Question Of Lust", a: "Depeche Mode", k: true, r: 61, l: [5, 2, 2, 1], s: 1.521, n: 1, c: "negative" },
    { t: "The Scars Have Passed The Land", a: "The Lorn", k: true, r: 2, l: [1, 5, 5, 4], s: 1.309, n: 1, c: "negative" },
    { t: "Idumea", a: "The Lorn", k: true, r: 2, l: [1, 5, 5, 4], s: 1.309, n: 1, c: "negative" },
    { t: "Pictures", a: "System Of A Down", k: true, r: 65, l: [5, 2, 2, 1], s: 1.106, n: 1, c: "negative" },
    { t: "Tchiribim Tchiribom", a: "Avi Toledo & Co", k: false, r: null, l: [1, 1, 1, 5], s: 0.861, n: 1, c: "negative" },
    { t: "The Frolic", a: "Current 93", k: false, r: null, l: [3, 1, 1, 2], s: 0.831, n: 1, c: "negative" },
    { t: "This Carnival Is Dead And Gone", a: "Current 93", k: false, r: null, l: [3, 1, 1, 2], s: 0.831, n: 1, c: "negative" }
  ],
  // App content, not test data: well-known albums of the listener's top artists, plus generated mixes.
  replay: [
    { t: "The Dark Side of the Moon", a: "Pink Floyd", kind: "Album" },
    { t: "Wish You Were Here", a: "Pink Floyd", kind: "Album" },
    { t: "In Absentia", a: "Porcupine Tree", kind: "Album" },
    { t: "OK Computer", a: "Radiohead", kind: "Album" },
    { t: "Mix The Lorn", a: "The Lorn, Kosmikud, dan lainnya", kind: "Mix" },
    { t: "Radio Kosmikud", a: "Berdasarkan Kosmikud", kind: "Radio" },
    { t: "Animals", a: "Pink Floyd", kind: "Album" }
  ],
  playlists: ["Prog malam hari", "Fokus kerja", "Estonia rock", "Perjalanan panjang", "Ambient tidur"]
};
