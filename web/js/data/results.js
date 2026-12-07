// Final Last.fm-1K run (3 seeds) from docs/kaggle/ringkasan.md and the handoff doc; Yambda is the 1-seed early test.
window.KAPSEL = window.KAPSEL || {};
window.KAPSEL.results = {
  models: [
    { m: "mlp-familiarity-only", auc4: 0.573, f1: 0.233, acc: 0.378, aucBin: 0.584, ndcg: 0.271, p3: 0.326, uauc: 0.531, d: 0.021, ci: null },
    { m: "mlp (paper version)", auc4: 0.722, f1: 0.334, acc: 0.539, aucBin: 0.751, ndcg: 0.280, p3: 0.328, uauc: 0.517, d: 0.007, ci: null },
    { m: "mlp+svd", auc4: 0.652, f1: 0.287, acc: 0.434, aucBin: 0.666, ndcg: 0.312, p3: 0.357, uauc: 0.556, d: 0.046, ci: [0.009, 0.082] },
    { m: "mlp-artist-emb", auc4: 0.797, f1: 0.419, acc: 0.627, aucBin: 0.821, ndcg: 0.396, p3: 0.426, uauc: 0.636, d: 0.126, ci: [0.087, 0.163], best: true },
    { m: "mlp-track+artist-emb", auc4: 0.768, f1: 0.394, acc: 0.605, aucBin: 0.796, ndcg: 0.368, p3: 0.410, uauc: 0.619, d: 0.109, ci: [0.072, 0.148] },
    { m: "baseline user-rate", aucBin: 0.777 },
    { m: "random", ndcg: 0.252, p3: 0.317, uauc: 0.510 }
  ],
  paper: { famOnly: 0.597, mlp: 0.740, mlpAcc: 0.699, mlpF1: 0.356 },
  pairAblation: { without: "BLA & affinity", dAuc: 0.011, ci: [-0.003, 0.024], drop: 1 },
  yambda: {
    users: "7.734 / 6.426", events: "275.207", neg: 0.960, known: 0.165, organic: 0.329,
    models: [["fam-only", 0.543, 0.043], ["mlp", 0.540, 0.041], ["mlp+svd", 0.557, 0.057, true], ["mlpa", 0.543, 0.043], ["mlpb", 0.541, 0.042]],
    ndcg: [0.281, 0.219], baseline: 0.829, best: 0.821
  }
};
