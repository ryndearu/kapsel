// Same definitions as the notebook: gain 2^class−1, ideal DCG over the listed songs, AUC with ties = 0.5.
(function () {
  const K = (window.KAPSEL = window.KAPSEL || {});
  const GRADE = { negative: 0, low: 1, mid: 2, high: 3 };
  const pos = (s) => s.c !== "negative";
  const byScore = (songs) => [...songs].sort((a, b) => b.s - a.s);
  const dcg = (gains) => gains.reduce((sum, g, i) => sum + g / Math.log2(i + 2), 0);

  function ndcg(songs, k = 3) {
    const gains = byScore(songs).map((s) => 2 ** GRADE[s.c] - 1);
    const ideal = dcg([...gains].sort((a, b) => b - a).slice(0, k));
    return ideal ? dcg(gains.slice(0, k)) / ideal : 0;
  }
  const precision = (songs, k = 3) => byScore(songs).slice(0, k).filter(pos).length / k;
  function auc(songs) {
    const P = songs.filter(pos), N = songs.filter((s) => !pos(s));
    if (!P.length || !N.length) return null;
    let w = 0;
    for (const p of P) for (const n of N) w += p.s > n.s ? 1 : p.s === n.s ? 0.5 : 0;
    return w / (P.length * N.length);
  }
  // accuracy of the argmax class against the true class
  const accuracy = (songs) => songs.filter((s) => s.pred === s.c).length / songs.length;
  const all = (songs) => ({ ndcg3: ndcg(songs), p3: precision(songs), auc: auc(songs) });

  K.metrics = { GRADE, ndcg, precision, auc, accuracy, all, byScore };
})();
