# Ringkasan hasil — Last.fm-1K

Pengaturan: exposure=all, class_weight=balanced, sample_users=semua, level_encoding=onehot, emb_dim=16, hidden=64

## Statistik dataset (padanan Table 2 paper)

| Dataset | #Users | #Items | #Interactions | Density (%) |
|---|---|---|---|---|
| long-term | 762 | 289,575 | 2,531,394 | 1.1472 |
| short-term | 463 | 29,784 | 33,838 | 0.2454 |

Distribusi kelas: {'negative': 26282, 'low': 4235, 'mid': 1542, 'high': 1779} (negative 77.7%)  
Porsi event dari artis yang dikenal user: 0.331  
Porsi exposure organik: tidak tersedia di dataset ini  
Distribusi jumlah completed stream pada event positif (10 = ≥10): {'2': 3847, '3': 1390, '4': 733, '5': 390, '6': 238, '7': 161, '8': 111, '9': 124, '10': 562}  
Porsi user (yang punya event positif) dengan semua count positif sama: 0.261

## Prediksi kualitas discovery (padanan Table 1 paper)

AUC = macro one-vs-rest 4 kelas (seperti paper); AUC biner = discovery positif vs negatif.
Angka = rata-rata dari 3 seed; ± = simpangan baku antar seed (model demo: 1 seed).

| Model | AUC | F1 | Acc | AUC biner |
|---|---|---|---|---|
| mlp-familiarity-only | 0.5729 ± 0.0026 | 0.2334 ± 0.0041 | 0.3784 ± 0.0082 | 0.5839 ± 0.0038 |
| mlp | 0.7216 ± 0.0070 | 0.3337 ± 0.0016 | 0.5391 ± 0.0126 | 0.7510 ± 0.0021 |
| mlp+svd | 0.6523 ± 0.0044 | 0.2874 ± 0.0042 | 0.4341 ± 0.0113 | 0.6658 ± 0.0059 |
| mlp-artist-emb | 0.7972 ± 0.0021 | 0.4185 ± 0.0020 | 0.6265 ± 0.0052 | 0.8208 ± 0.0019 |
| mlp-track+artist-emb | 0.7677 ± 0.0038 | 0.3937 ± 0.0032 | 0.6050 ± 0.0133 | 0.7955 ± 0.0008 |
| demo-mlp-kecil | 0.6857 | 0.3032 | 0.5706 | – |
| baseline user-rate (tanpa model) | – | – | – | 0.7773 |

SVD dot-product (positif vs negatif): akurasi terbaik 0.769 pada threshold 0.985

## Ranking per user — NDCG@3 & Precision@3: 293 user; AUC per user: 299 user

Kurung siku = 95% CI bootstrap (resample user). Δ vs acak = selisih berpasangan per user; signifikan jika CI tidak memuat 0. Nilai per user = rata-rata 3 seed.

| Skor | NDCG [CI] | Precision | AUC per user [CI] | Δ AUC per user vs acak [CI] |
|---|---|---|---|---|
| S_mlp-familiarity-only | 0.2706 [0.2338, 0.3062] | 0.3261 | 0.5314 [0.5025, 0.5579] | +0.0214 [-0.0245, 0.0635] |
| S_mlp | 0.2798 [0.2516, 0.3070] | 0.3284 | 0.5169 [0.4939, 0.5386] | +0.0069 [-0.0331, 0.0444] |
| S_mlp+svd | 0.3117 [0.2787, 0.3449] | 0.3565 | 0.5562 [0.5320, 0.5795] | +0.0462 [0.0094, 0.0818] |
| S_mlp-artist-emb | 0.3956 [0.3599, 0.4294] | 0.4259 | 0.6361 [0.6126, 0.6618] | +0.1261 [0.0872, 0.1627] |
| S_mlp-track+artist-emb | 0.3680 [0.3319, 0.4031] | 0.4103 | 0.6194 [0.5936, 0.6448] | +0.1094 [0.0722, 0.1475] |
| S_svd | 0.2611 [0.2246, 0.2961] | 0.3208 | 0.5095 [0.4848, 0.5348] | -0.0005 [-0.0371, 0.0333] |
| S_pop | 0.2419 [0.2080, 0.2753] | 0.2935 | 0.5136 [0.4826, 0.5481] | +0.0035 [-0.0394, 0.0518] |
| S_random | 0.2521 [0.2195, 0.2850] | 0.3174 | 0.5100 [0.4820, 0.5380] | – |

## Diagnostik: fitur mentah sebagai skor (semua event, tanpa model)

0.5 = tidak ada sinyal; di bawah 0.5 = arah terbalik.

| Fitur | AUC global | AUC per user |
|---|---|---|
| pop | 0.5085 | 0.5066 |
| bla | 0.5222 | 0.5095 |
| affinity | 0.5148 | 0.5104 |
| release | 0.5471 | 0.5092 |
| known_artist | 0.5125 | 0.5054 |

% discovery positif per level:

| Fitur | L1 | L2 | L3 | L4 | L5 |
|---|---|---|---|---|---|
| pop | 23.5% (n=6,943) | 20.3% (n=6,606) | 20.3% (n=6,823) | 22.8% (n=6,787) | 24.7% (n=6,679) |
| bla | 21.7% (n=22,631) | 18.8% (n=2,822) | 18.5% (n=2,741) | 25.7% (n=2,775) | 31.3% (n=2,869) |
| affinity | 21.7% (n=22,631) | 23.1% (n=2,760) | 21.8% (n=2,764) | 23.0% (n=2,831) | 26.6% (n=2,852) |
| release | 20.0% (n=6,742) | 18.7% (n=6,685) | 19.6% (n=6,845) | 27.8% (n=6,806) | 25.5% (n=6,760) |

## Ablasi leave-one-out (3 seed, berpasangan per seed; 95% CI bootstrap user-level)

Δ = tanpa fitur − model lengkap. Δ negatif = fitur itu membantu. Kolom 'seed turun' = berapa dari 3 seed yang hasilnya turun saat fitur dibuang.

| Model | Tanpa | Δ AUC global [CI] | seed turun | Δ AUC per user [CI] | seed turun |
|---|---|---|---|---|---|
| mlp-artist-emb | pop | -0.0036 [-0.0081, +0.0007] | 2/3 | -0.0044 [-0.0162, +0.0084] | 1/3 |
| mlp-artist-emb | bla | -0.0033 [-0.0078, +0.0012] | 2/3 | -0.0055 [-0.0176, +0.0074] | 2/3 |
| mlp-artist-emb | affinity | -0.0035 [-0.0080, +0.0008] | 2/3 | -0.0032 [-0.0151, +0.0098] | 1/3 |
| mlp-artist-emb | release | -0.0048 [-0.0091, -0.0003] | 2/3 | -0.0078 [-0.0201, +0.0055] | 3/3 |
| mlp-artist-emb | bla & affinity | +0.0057 [+0.0015, +0.0101] | 1/3 | +0.0111 [-0.0027, +0.0236] | 1/3 |
