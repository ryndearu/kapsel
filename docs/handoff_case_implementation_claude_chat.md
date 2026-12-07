# Handoff — Kapita Selekta Kelompok 3: Case Implementation Concept

## Assignment
Paper: Escobedo et al., RecSys '26, "Music Discovery Quality and the Value of Familiarity". The presentation must cover:
1. The chosen method (the paper's *proposed method*).
2. Example input, *preprocessing*, the method's calculation, and the output (recommendations).
3. Evaluation, with example calculations.
4. A total length of 20–50 minutes. Our target is ±45 minutes plus Q&A.

## Framing (decided)
- **Last.fm-1K is the main dataset.**
- **Yambda-50M was the early test** of the *pipeline*. It was chosen because its *completed stream* rule matches the paper (≥30 s and ≥80% of the track). It reappears at the end as a comparison.
- The chronology is real: Yambda was done first.

## Artifacts
- **Doc:** https://claude.ai/artifact/A8XbzUbmBurmNJ6i9BzRCu
  - Slug 49ef5074-967d-4df3-8633-16ba3d8ce05a. Body node 34d00c0e-8850. Last rev ≈71.
  - Sections:
    - Ringkasan
    - Bagian A: work log, 4 stages and 24 steps
    - Hasil akhir Last.fm: tables, ablation, conclusions
    - Pembanding Yambda
    - File + cara menjalankan
    - Bagian B: presentation plan with slide numbers and minutes
    - Poin 1, Poin 2 (2a–2d), Poin 3 (3a–3e), Penutup
    - Tanya jawab
    - Checklist
- **Slides (34, private):** https://claude.ai/artifact/TZ5wo19Gr2aNnfRr1LRuCk
  - Slug d70873fd-639a-47e6-95cb-7a8c1f2eac29. Version 1795059813-741f.
  - The old deck (UGNhJvpJgivP4mu4ZDb8LR) is **public and cannot be edited by Claude**. Do not use it.
- **Slide order:**
  1. cover
  2. recap
  3. kasus
  4. metode
  5. dataset
  6. perjalanan
  7. rawlog
  8. profil
  9. label
  10. selera
  11. kandidat
  12–15. f-pop, f-bla, f-aff, diskrit
  16. arsitektur
  17–18. fwd1, fwd2
  19. skor
  20. hasil
  21. top3
  22. groundtruth
  23. confusion
  24. f1 (NDCG)
  25. auc
  26–28. c10-ringkas, c10-a, c10-b
  29. ranking
  30. testset (baseline)
  31. yambda (comparison)
  32. ablasi
  33. diskusi
  34. penutup

## Notebooks (canonical = the user's split versions)
- **Files:** `lastfm1k_discovery_kaggle_split.ipynb` (78 cells) and `yambda_discovery_kaggle_split.ipynb` (60 cells).
  - Each runs cell by cell like a normal Jupyter notebook, with no `.py` file.
  - Section 2 defines the functions. Section 6.1–6.9 runs the *pipeline*.
- **Kaggle:** Internet On, Accelerator None.
- **MODE presets** (Last.fm):

  | MODE | Settings |
  |---|---|
  | `uji` | 100 *user* |
  | `coba` | 1 *seed*, no *ablation* |
  | `final` | `--seeds 3 --bootstrap 1000` |
  | `contoh` | final without *ablation*, bootstrap 200 |

  - **After changing MODE, rerun cells 5 and 5.1.**
- **Cell 7b (Last.fm):** fetches genre and year from MusicBrainz, then writes `contoh_user.md` and `contoh_10_user.md`.
  - This is display only. The model does not use it.
- **Yambda code is frozen:** do not change it.

## Method as implemented
- **Windows:**
  - *Long-term*: 182 days. Profile built only from tracks completed ≥2 times.
  - *Short-term*: 30 days.
  - Observation: 7 days after first listen.
  - A *discovery event* is the first-ever listen to a track, falling inside the short-term window.
- **Labels:** <2 completed streams in 7 days = *negative*. Positives are split into per-user terciles (tie-aware, `rank(method="min")`).
- **Features:**
  - *popularity*: number of users with the artist in their profile.
  - BLA: ln(1/√t₁ + 2(n−1)/(√tₙ+√t₁)).
  - *affinity*: the artist's share of listening time.
  - *release*: proxy, the first day the track appears in the data.
  - Each feature is put into 5 quantile levels, cut on train data only. For BLA and affinity, an unknown artist is level 1.
- **Models (numpy MLP):**
  - mlp-familiarity-only
  - mlp (paper version)
  - mlp+svd
  - **mlp-artist-emb (group addition, best)**
  - mlp-track+artist-emb
  - Training: Adam, class weight balanced, early stopping. Split: 20% test, then 80/20 train/val.
- **Group additions:**
  - Score S = Σk·P(k), used for ranking.
  - NDCG@3, Precision@3, per-user AUC.
  - Bootstrap CI, with paired Δ against random.
  - Baseline user-rate.
  - Ablation with 3 seeds.
- **Last.fm specifics:** 1 scrobble = 1 completed stream (no duration in the data). Release is a proxy.

## Final results — Last.fm-1K (3 seeds, final run of split notebook)

**Data**

| Item | Value |
|---|---|
| Users (long-term / short-term) | 762 / 463 |
| Discovery events | 33,838 |
| Negative | 77.7% |
| From known artist | 33.1% |
| Positives with only 2 plays | 51% |

**Models**

| Model | AUC4 | F1 | Acc | AUC biner | NDCG@3 | P@3 | AUC/user [Δ; CI] |
|---|---|---|---|---|---|---|---|
| fam-only | 0.573 | 0.233 | 0.378 | 0.584 | 0.271 | 0.326 | 0.531 [+0.021; ts] |
| mlp | 0.722 | 0.334 | 0.539 | 0.751 | 0.280 | 0.328 | 0.517 [+0.007; ts] |
| mlp+svd | 0.652 | 0.287 | 0.434 | 0.666 | 0.312 | 0.357 | 0.556 [+0.046; 0.009–0.082] |
| **mlp-artist-emb** | **0.797** | **0.419** | **0.627** | **0.821** | **0.396** | **0.426** | **0.636 [+0.126; 0.087–0.163]** |
| mlp-track+artist-emb | 0.768 | 0.394 | 0.605 | 0.796 | 0.368 | 0.410 | 0.619 [+0.109; 0.072–0.148] |
| baseline user-rate | – | – | – | 0.777 | – | – | – |
| random | – | – | – | – | 0.252 | 0.317 | 0.510 |

Paper (Deezer): fam-only 0.597, mlp 0.740.

**Ablation** (mlp-artist-emb, Δ AUC per user [CI], seeds that dropped)

| Feature removed | Δ AUC per user [CI] | Seeds dropped |
|---|---|---|
| pop | −0.004 [−0.016, +0.008] | 1/3 |
| BLA | −0.006 [−0.018, +0.007] | 2/3 |
| affinity | −0.003 [−0.015, +0.010] | 1/3 |
| release | −0.008 [−0.020, +0.006] | 3/3 |
| BLA & affinity | +0.011 [−0.003, +0.024] | 1/3 |

All CIs contain 0, so the contribution of individual features is **not proven**.

**10 users × 15 songs** (`contoh_10_user.md`, mlp-artist-emb)

| Group | Positive rate |
|---|---|
| Top-3 | 47% |
| Bottom-3 | 13% |
| All | 31% |
| Unknown artist | 35% |
| Known artist | 26% |
| Genre matches taste | 32% |
| Genre does not match | 31% |

- Averages: NDCG@3 0.560, P@3 0.467, AUC 0.667.
- Examples used in the slides:
  - user_000952 (Pink Floyd fan): #1 "Mastermind" by Mike Oldfield = high. NDCG 0.956.
  - user_000700: And One songs = high. NDCG 0.958.
  - user_000163: failure, NDCG 0.
- Caveats:
  - 53 of 150 songs share an identical S with another song by the same artist.
  - Some MusicBrainz matches are wrong.

## Worked example (hand calculation) — Last.fm user_000476 (`worked_example-FINAL`)
- **Labels:** 36 new songs. 23 negative, 6 low, 2 mid, 5 high.
- **Top artists:** Clube Do Balanço 493, Amy Winehouse 483, Eletrosamba 370, Aerosmith 167, Farufyno 156. The profile has 104 artists.
- **Candidates** (S; true class):

  | # | Song | Artist | S | True class | Note |
  |---|---|---|---|---|---|
  | 1 | Unbelievable | "Soundtrack" | 1.498 | high | |
  | 2 | La Calle | Orishas | 1.495 | neg | fav #58 |
  | 3 | Testimonio | Orishas | 1.394 | neg | |
  | 4 | Sweet Home Alabama | Creedence Clearwater Revival | 1.374 | low | |
  | 5 | Im A Believer | The Monkees | 1.286 | mid | |
  | 6 | Marvin | Nando Reis | 1.235 | neg | fav #14 |
  | 7 | Bizarre Love Triangle | Jewel | 1.187 | high | |
  | 8 | Guajiro | Orishas | 1.172 | neg | |

- **La Calle, full calculation:**
  - pop = 8 → level 2.
  - BLA: n = 8, t₁ = 1.031, tₙ = 1.332 → 2.007 → level 5.
  - affinity = 1,920 / 912,000 = 0.0021 → level 3.
  - release = day 773 → level 3.
  - x = [0.25, 1, 0.5, 0.5, 0.030, 0.069, −0.002, −0.168].
  - z₁ = [0.569, 0.272, −0.072, 0.575].
  - h = ReLU(z₁).
  - z₂ = [0.080, 0.342, 0.107, 0.154].
  - P = [0.227, 0.295, 0.233, 0.245].
  - S = 1.495.
- **Metrics:** Acc 2/8 = 0.25. P@3 = 0.333. NDCG@3 = 7/12.917 = 0.542. AUC = 9/16 = 0.563.
- **Story:** Orishas was binged the day before (8 plays in 1 day), so its BLA is high. Still, every Orishas song was played only once, so high BLA ≠ replay.

## Yambda-50M (early test, 1 seed)
- **Data:** 7,734 / 6,426 users. 275,207 events. 96.0% negative. 16.5% from known artists. 32.9% organic exposure.
- **AUC per user** [Δ vs random]:

  | Model | AUC per user [Δ] |
  |---|---|
  | fam-only | 0.543 [+0.043] |
  | mlp | 0.540 [+0.041] |
  | **mlp+svd (best)** | **0.557 [+0.057]** |
  | mlpa | 0.543 [+0.043] |
  | mlpb | 0.541 [+0.042] |

- NDCG@3: 0.281 vs 0.219 for random.
- **Baseline user-rate 0.829 beats the best model (0.821).** In data dominated by recommendations, the model only captures user habits.

## Prototype web app — Putarra (`web/`)
The last stage: a streaming-style web app, built from the `p1/` design, that runs the method on the **full Last.fm-1K**.

**Repo:** https://github.com/ryndearu/kapsel (private). Git-ignored: `.venv/`, `.cache/` (the 642 MB archive), `.agents/`, `.claude/`.

**Open:** `web/index.html` (also works via `file://`). The root `index.html` only redirects there. No build step and no server needed. Only `web/` is needed at runtime.

**What it does**
- **All 992 listeners can be switched in.** "Random listener" picks only the 463 listeners with discovery events, unless a toggle (account menu and the Listener page) includes the rest. Home ranks every catalog song the listener hasn't heard (29,784 songs from 8,289 artists) by S, live in the browser.
- **Evaluation (`#/evaluasi`):** the listener's real discovery events with true classes, plus NDCG@3, P@3, AUC and accuracy against random. It can be filtered to test data only.
- **How it works (`#/cara-kerja`):**
  - the method and the four signals
  - a live forward pass of mlp-artist-emb with level sliders
  - the slides' hand calculation (user_000476)
  - the overall results table
- **App pages:**
  - Explore, Library (playlists, likes and follows, stored per listener in localStorage)
  - playlist, artist, search, listeners and profile
  - a simulated player
- **"Why this song?" panel:** shows the levels, class probabilities, score, rank and real outcome for any song.
- **Language switch ID / EN** in the top bar. Copy is plain and non-technical. Indonesian keeps the original English terms: artist, score, listener, replay, Library, Weekly Finds, recommendation, profile, class, signal, etc.

**Data and model**
- `web/tools/build-lastfm.py` reruns the notebook pipeline on the Zenodo archive: same windows, labels, levels and split. It trains mlp-artist-emb with seed 42 and exports `web/data/` (db.js plus one file per listener).
  - Needs the project `.venv` (numpy, pandas) and the archive in `.cache/lastfm/`. Takes about 90 s.
  - Check: all 6,767 test-set scores match the notebook within 1e-15.
  - Data: 992 users, 33,838 events (negative 26,282 / low 4,235 / mid 1,542 / high 1,779). T0 = 30 Mar 2009.
- `web/tools/make-data.py` writes the slide example and summary tables from `docs/kaggle`.
- The browser recomputes S from the exported weights. Over 300 reference samples it is within 3e-5 of numpy.
- One single-seed model is used, so per-user numbers can differ slightly from the 3-seed averages in the tables above.

**Display choice:** songs by the same artist often share an identical S. Home and Explore therefore cap songs per artist (2 and 1). The full list keeps the raw ranking.

**Verified:** a headless test (jsdom) covered every route in both languages and the main interactions, with no runtime errors. How it works and Evaluation were also checked in a real browser (Helium, headless screenshots); How it works also at phone width. The other pages are not yet checked on a phone.

File layout and rebuild commands: `web/README.md`.

## Known limitations (already in slide 33 and the doc)
- Release date is a proxy.
- Last.fm has no play duration.
- 51% of positives have only 2 plays (Yambda: 69%).
- Identical S scores for songs by the same artist.
- MusicBrainz data is sometimes wrong.
- Ablation needs more seeds.
- Note on artist-embedding numbers: they shifted slightly (0.649 → 0.636) after the loader change. This is documented as log step 23.

## Possible next steps
- Check the remaining pages in a real browser, especially at phone width.
- Add a prototype demo slot to the presentation plan (doc and slides do not mention `web/` yet).
- Fill in the speaker names in the doc's plan table.
- Rehearse the presentation (±45 min).

The new chat will not have the old working files. To change anything, upload the relevant notebook, `ringkasan.md` or `worked_example.json`, or give the links above.
