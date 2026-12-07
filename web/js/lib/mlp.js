// The trained mlp from the worked example: 8 inputs → 4 ReLU → 4-class softmax, S = Σ k·P(k).
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const FEATS = ["pop", "bla", "affinity", "release"];
  const CLASSES = ["negative", "low", "mid", "high"];

  // cuts come from train data only; BLA and affinity have 3 cuts because level 1 is reserved for unknown artists
  function level(feat, value, known, cuts) {
    const above = cuts.filter((c) => value > c).length;
    if (feat === "bla" || feat === "affinity") return known ? 2 + above : 1;
    return 1 + above;
  }
  const bla = (n, t1, tn) => Math.log(1 / Math.sqrt(t1) + (2 * (n - 1)) / (Math.sqrt(tn) + Math.sqrt(t1)));

  function forward(levels, userEmb, artistEmb, W) {
    const x = [...levels.map((l) => (l - 1) / 4), ...userEmb, ...artistEmb];
    const z1 = W.W1.map((row, i) => row.reduce((s, w, j) => s + w * x[j], W.b1[i]));
    const h = z1.map((v) => Math.max(0, v));
    const z2 = W.W2.map((row, i) => row.reduce((s, w, j) => s + w * h[j], W.b2[i]));
    const m = Math.max(...z2);
    const e = z2.map((v) => Math.exp(v - m));
    const sum = e.reduce((a, b) => a + b, 0);
    const P = e.map((v) => v / sum);
    const S = P.reduce((s, p, k) => s + k * p, 0);
    const pred = CLASSES[P.indexOf(Math.max(...P))];
    return { x, z1, h, z2, P, S, pred };
  }

  K.mlp = { FEATS, CLASSES, level, bla, forward };
})();
