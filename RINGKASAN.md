# Putarra: ringkasan prototype

Kapita Selekta, Kelompok 3. Prototype ini menjalankan method dari paper Escobedo et al. (RecSys '26), *Music Discovery Quality and the Value of Familiarity*, dengan data asli Last.fm-1K.

## Cara membuka

Buka **`index.html`** di folder ini dengan browser (Chrome, Firefox, atau Edge). Bisa langsung dibuka dari file, tanpa install, tanpa build, dan tanpa server. Koneksi internet hanya dipakai untuk font; kalau offline, tampilan memakai font bawaan.

Mulai dari listener `user_000952` dalam bahasa Indonesia. Bahasa bisa diganti dengan tombol **ID / EN** di bar atas.

## Apa itu Putarra

Web app streaming musik yang mengurutkan lagu baru menurut kemungkinan lagu itu **di-replay**, bukan hanya diklik sekali. Score setiap lagu dihitung langsung di browser memakai model **mlp-artist-emb** yang sudah di-training.

- **Score S = Σ k·P(k)**, dari 0 sampai 3. Makin tinggi, makin mungkin lagu itu di-replay.
- Model memakai empat **familiarity signal**: artist popularity, Base-Level Activation (BLA), artist affinity, dan release date. Ditambah embedding listener dan embedding artist.
- Semua **992 listener** Last.fm-1K bisa dipilih, dan semua **29.784 lagu** diberi score.

## Halaman

| Halaman | Isi |
|---|---|
| Beranda | Daily Discover (30 lagu, maksimal 2 per artist), lalu semua lagu yang belum pernah didengar, diurutkan dari score tertinggi. Ada filter, artist favorit, lagu dari artist baru, dan Putar lagi. |
| Jelajahi | Kejutan dari artist baru, lagu baru dari artist yang dikenal, lagu yang baru muncul, artist populer, dan listener lain. |
| Evaluation | Lagu baru yang benar-benar didengar listener, dibandingkan dengan urutan dari model. Ada NDCG@3, Precision@3, AUC, dan Accuracy dibanding random, serta pilihan "Hanya test data". |
| Cara kerja | Alur method, empat signal, hitungan model langkah demi langkah dengan slider level, contoh hitungan tangan dari slide (user_000476), dan tabel hasil semua model. |
| Library | Playlist, Lagu disukai, Daily Discover, Weekly Finds, artist yang diikuti. |
| Playlist, Artist, Cari, Listener, Profile | Halaman pendukung. Semua lagu juga diberi score untuk listener yang dipilih. |

**Yang bisa dicoba:**
- Klik lagu mana pun untuk membuka panel **"Kenapa lagu ini?"**. Panel ini menampilkan level tiap signal, probability tiap class, score, rank, dan hasil nyatanya.
- Di **Cara kerja**, geser slider level dan lihat score berubah.
- Ganti listener lewat avatar di kanan atas atau halaman Listener. **"Listener acak"** hanya memilih 463 listener yang punya lagu baru, kecuali toggle "Acak juga listener tanpa lagu baru" dinyalakan.
- Like, playlist, follow, listener yang dipilih, dan bahasa disimpan di browser, terpisah untuk tiap listener.
- Player hanya tiruan, tidak ada file audio.
- **Simulasi hari:** putar beberapa lagu, maju satu hari, lalu lihat Daily Discover berubah.

## Simulasi hari

Fitur debug untuk menunjukkan recommendation berubah mengikuti putaran. Hari 0 adalah 30 Mar 2009 (tanggal acuan data). Tombolnya ada di bar atas dan sidebar: maju +1 atau +7 hari, klik tanggal untuk memasukkan nomor hari (0–3650), atau reset. Di layar sempit (≤1023px), panel sidebar dan tombol +7 di bar atas disembunyikan.

- Setiap lagu yang diputar (bukan pause/lanjut) dicatat pada hari itu dan baru dihitung **besoknya**.
- Putaran mengubah profile listener: jumlah putaran (n), t₁, tₙ, affinity (porsi putaran), BLA, rank, dan daftar lagu yang sudah didengar. Semua halaman memberi score dengan profile ini.
- Popularity, release date, batas level, embedding, dan bobot model tidak berubah (tidak ada training ulang).
- Riwayat ikut menua mengikuti hari simulasi, jadi BLA turun walau tidak ada putaran baru.
- **Daily Discover** disimpan sebagai daftar tetap; baru diperbarui di hari berikutnya kalau ada putaran baru.
- **Weekly Finds** juga tetap; baru diperbarui di minggu baru (Hari 7, 14, …) kalau ada putaran dari sebelum minggu itu.
- Disimpan di browser per listener. Mundur ke hari sebelumnya menghapus putaran setelah hari itu dan kedua daftar. Reset menghapus hari, putaran, dan daftar, bukan like atau playlist.

## Apa saja yang dikerjakan

1. **Membaca dokumen proyek**: paper, slide, notebook, dan hasil notebook. Desain diambil dari prototype desain kelompok (p1).
2. **Memakai data lengkap.** Pipeline notebook dijalankan ulang pada arsip asli Last.fm-1K (642 MB, ~19 juta baris riwayat dengar): window waktu, label, profile, level, dan pembagian data. Model mlp-artist-emb di-training ulang (seed 42), lalu hasilnya disimpan ke `data/`. Semua 6.767 score test data sama persis dengan notebook.
3. **Membangun web app** dengan HTML, CSS, dan JavaScript biasa, tanpa framework.
4. **Bahasa:**
   - Kalimat dibuat sederhana.
   - Istilah serapan memakai bahasa Inggris aslinya: artist, score, rank, profile, class, signal, recommendation, evaluation, listener, replay, Library, Weekly Finds, dan lainnya.
   - Ada tombol ganti bahasa ID / EN.
5. **Pengecekan:**
   - Score dari browser berselisih paling besar 0,00003 dari numpy (diuji pada 300 sampel).
   - Tes otomatis (browser tiruan) mencakup semua halaman dalam dua bahasa dan semua interaksi utama, tanpa error.
6. **Merapikan kode** dan menulis dokumentasi.

## Dari notebook Kaggle ke web

Notebook Kaggle (Python, numpy, pandas) menjalankan **seluruh proses**: membaca data, membuat label dan fitur, melatih beberapa model, lalu mengevaluasinya. Di web, proses ini dibagi dua:

1. **Bagian berat, dikerjakan sekali di komputer (Python):** membaca data, menyiapkan fitur, dan training. Hasilnya disimpan sebagai file data.
2. **Bagian ringan, dikerjakan di browser (JavaScript):** menghitung score setiap lagu dari model yang sudah jadi (*inference*), lalu menampilkannya.

Browser tidak melakukan training. Browser hanya memakai bobot model hasil training di Python.

### Langkah 1: menjalankan ulang pipeline notebook (`tools/build-lastfm.py`)

Fungsi-fungsi di script ini disalin dari cell notebook supaya hasilnya sama persis:

| Tahap di notebook | Di script | Keterangan |
|---|---|---|
| Membaca data Last.fm-1K | `load_data` | Arsip 642 MB dibaca bertahap (2 juta baris sekali baca) tanpa diekstrak, jadi file 2,4 GB tidak perlu dibuka sekaligus. Urutan ID user, artist, dan lagu dibuat sama seperti di notebook. |
| Window waktu dan label | `preprocess` | Riwayat 182 hari, window lagu baru 30 hari, pengamatan 7 hari. Discovery event = lagu yang pertama kali didengar dalam 30 hari itu. Diputar kurang dari 2 kali = negative; sisanya dibagi tiga per listener (low/mid/high). Hanya listener dengan 3–200 lagu baru yang dipakai. |
| Empat familiarity signal | `preprocess` | Artist popularity, BLA = ln(1/√t₁ + 2(n−1)/(√tₙ+√t₁)), artist affinity, dan release date (proxy). |
| Pembagian data | `main` | Generator acak yang sama (`default_rng(42)`) dan urutan yang sama: 20% test data, sisanya 80% training dan 20% validation. |
| Level 1–5 | `fit_cuts`, `apply_levels` | Batas level dihitung dari training data saja. Artist yang belum dikenal selalu level 1 untuk BLA dan affinity. |
| Input model | `encode` | Setiap level ditulis sebagai one-hot (4 signal × 5 = 20 angka). |
| Model dan training | `MLP`, `train_mlp` | Model mlp-artist-emb ditulis dengan numpy: input 52 angka (20 level + 16 embedding listener + 16 embedding artist), hidden layer 64 unit (ReLU), output 4 class (softmax). Training memakai Adam, class weight balanced, early stopping, seed 42. |

**Pengecekan:** score test data dari script dibandingkan dengan hasil notebook. Semua 6.767 score sama persis (selisih di bawah 1e-15).

**Yang disimpan untuk web:**
- `data/db.js`:
  - bobot model (W1 64×52, b1, W2 4×64, b2)
  - embedding 8.289 artist
  - batas level
  - daftar 29.784 lagu dengan artist dan release date-nya
  - data 992 listener
  - 300 sampel score dari numpy untuk pengecekan
- `data/u/<listener>.js`, satu per listener:
  - embedding listener
  - riwayat per artist (n, t₁, tₙ, affinity)
  - lagu baru beserta class aslinya dan pembagian data
  - lagu yang sudah pernah didengar
- Listener yang tidak ikut training (tidak punya lagu baru) memakai embedding rata-rata semua listener.

Formatnya file JavaScript (`KAPSEL.gotDb(...)`), bukan JSON. Browser memblokir pengambilan file JSON kalau halaman dibuka langsung dari file (`file://`), sedangkan file script tetap bisa dimuat.

### Langkah 2: menghitung score di browser (`js/lib/engine.js`)

Untuk setiap pasangan listener dan lagu, browser mengulang perhitungan yang sama dengan model di notebook:

1. Ambil nilai mentah: popularity artist, BLA dari n, t₁, tₙ di riwayat listener, affinity, dan release date.
2. Ubah ke level 1–5 dengan batas level yang sama (`js/lib/mlp.js`).
3. Susun input x = one-hot level (20) + embedding listener (16) + embedding artist (16).
4. z₁ = W₁x + b₁ → ReLU → z₂ = W₂h + b₂ → softmax → probability P untuk tiap class.
5. Score **S = Σ k·P(k)**. Lagu diurutkan dari S tertinggi.

**Supaya cepat:**
- Bagian dari listener dihitung sekali per listener.
- Bagian dari artist dihitung sekali per artist lalu disimpan.
- Bagian level cukup menjumlahkan 4 kolom bobot, karena input level berbentuk one-hot.

Hasilnya, ~29 ribu lagu bisa diurutkan dalam sekitar 150 ms.

**Ketelitian:** bobot disimpan dengan 6 angka desimal. Score di browser berselisih paling besar 0,00003 dari numpy (dicek pada 300 sampel).

### Bagian lain yang dipindahkan

| Dari notebook / hasil Kaggle | Di web |
|---|---|
| NDCG@3, Precision@3, AUC per listener, Accuracy | `js/lib/metrics.js`. Definisinya sama: gain 2^class − 1, AUC dengan nilai sama dihitung 0,5. Dipakai di halaman Evaluation. |
| Contoh hitungan tangan user_000476 (`worked_example.json`, model kecil 8 input dan 4 hidden unit) | Diubah oleh `tools/make-data.py` menjadi `js/data/model.js`, lalu dihitung ulang di halaman Cara kerja. |
| Statistik dataset dan ablation | `js/data/eval.js`, dibuat oleh `tools/make-data.py`. |
| Tabel perbandingan model dan Yambda (`ringkasan.md`) | `js/data/results.js`, disalin manual. |

### Yang berbeda dari notebook
- **Satu model saja.** Browser hanya menjalankan mlp-artist-emb, model terbaik. Model lain hanya ditampilkan di tabel hasil.
- **Satu seed (42).** Tabel hasil di notebook memakai rata-rata 3 seed, jadi angka per listener di web bisa sedikit berbeda.
- **Lagu yang diberi score:** semua lagu yang menjadi discovery event bagi siapa pun (29.784 lagu), dikurangi lagu yang sudah pernah didengar listener itu.
- **Genre dan tahun dari MusicBrainz** (cell 7b) tidak dipakai, karena model memang tidak memakainya.

## Data

| File | Isi |
|---|---|
| `data/db.js` | 29.784 lagu, 8.289 artist, 992 listener, batas level, dan bobot model |
| `data/u/*.js` | 992 file, satu per listener: riwayat 6 bulan, lagu baru beserta class aslinya, lagu yang sudah didengar, lagu favorit |

Statistik discovery event: 33.838 lagu baru. Rinciannya negative 26.282, low 4.235, mid 1.542, high 1.779. Tanggal acuan 30 Mar 2009.

Data mentah Last.fm-1K **tidak** disertakan karena terlalu besar. Semua yang dibutuhkan web sudah ada di `data/`.

## Isi folder

```
index.html       halaman utama (buka file ini)
favicon.svg      ikon tab
RINGKASAN.md     file ini
README.md        penjelasan teknis: susunan file, bahasa, cara membuat ulang data
css/             tampilan
data/            data Last.fm-1K hasil olahan + model
js/              kode aplikasi (lib, components, pages, teks ID/EN)
tools/           script Python untuk membuat ulang data (tidak dipakai saat web berjalan)
```

Script di `tools/` membutuhkan arsip asli Last.fm-1K dan hasil notebook dari folder proyek lengkap, jadi tidak bisa dijalankan dari folder ini saja. Web-nya sendiri tidak membutuhkan script ini.

## Riwayat sesi chat

Urutan kerja dari awal sampai akhir, termasuk masalah yang muncul dan cara mengatasinya. Path ditulis relatif terhadap folder proyek lengkap, yang hanya sebagian ikut dalam folder `web/` ini.

### 1. Permintaan awal dan rencana
- **Permintaan:** "baca semua dokumen, kita di tahap terakhir yaitu implementasi prototype, desainnya ada di folder p1, implementasikan web lengkapnya."
- Semua dokumen dibaca: paper, slide, handoff doc, notebook, dan `docs/kaggle/`. Desain `p1/` (Putarra) dipelajari; awalnya hanya halaman Beranda yang berfungsi.
- **Rencana disetujui lewat tanya-jawab:**
  - full app ditambah halaman Cara kerja
  - listener bisa diganti
  - HTML/JS biasa di folder baru `web/`
  - switcher p1–p5 dibuang
  - `p1/` dan `shared/` tidak disentuh

### 2. Versi pertama (sampel 10 listener)
- Membuat `web/tools/make-data.py`, yang mengubah `showcase.json`, `worked_example.json`, dan tabel hasil menjadi file data JavaScript.
- Membangun kerangka aplikasi:
  - router, penyimpanan di browser, player tiruan
  - komponen kartu lagu dan panel "Kenapa lagu ini?"
  - semua halaman
- CSS `p1` disalin ke `web/css/base.css`, dan gaya halaman baru ditambahkan di `pages.css`.

### 3. Arahan ulang: data Last.fm-1K lengkap
- **Permintaan:** tampilkan algoritma paper dengan data asli Last.fm-1K lengkap, bisa ganti ke user mana pun, dan lagu tidak dibatasi 15.
- **Pilihan yang disetujui:**
  - kode notebook dijalankan ulang di `.venv` lokal
  - web melakukan dua hal sekaligus: merekomendasikan lagu dan mengevaluasi hasilnya
- Arsip Last.fm-1K (642 MB) diunduh dari Zenodo ke `.cache/lastfm/`. Dibuat `.venv` berisi numpy dan pandas (tidak memasang apa pun secara global).
- `web/tools/build-lastfm.py` ditulis dari fungsi-fungsi notebook (lihat bagian "Dari notebook Kaggle ke web"). Masalah yang ditemui:
  - Peringatan pandas soal `drop(inplace=True)` → diganti `L = L.drop(...)`.
  - Selisih score browser terhadap numpy 3e-4 → jumlah desimal bobot dinaikkan, selisih turun ke 3e-5.
- **Hasil:** 33.838 discovery event, dan semua 6.767 score test data sama dengan notebook (selisih 8,9e-16). Build sekitar 90 detik.

### 4. Menulis ulang web untuk data lengkap
- `engine.js` memberi score semua lagu untuk listener mana pun. `db.js` memuat data listener satu per satu saat dipilih.
- Halaman baru dan yang diperluas: Evaluation (data nyata + metrik), Listener (992 listener), Profile, Artist, dan Cari.
- **Masalah:** 10 rekomendasi teratas berasal dari satu artist, karena lagu dari artist yang sama punya score yang persis sama.
  - **Solusi:** aturan tampilan `diverse()`, maksimal 2 lagu per artist di Beranda dan 1 di Jelajahi. Daftar lengkap tetap memakai urutan asli.
- **Hambatan izin:** beberapa perintah ditolak oleh pengaturan sesi, yaitu menjalankan server lokal dan menimpa `index.html` lewat shell.
  - `index.html` dibuat dengan alat tulis file.
  - Pengecekan dilakukan dengan browser tiruan (jsdom) lewat `file://`.
- **Koneksi sempat terputus beberapa kali** ("API Error: Connection lost"). Pekerjaan dilanjutkan dengan "continue".
- **Tes:** 16 route dan semua interaksi utama lolos tanpa error.

### 5. Bahasa, tahap 1: sederhana + istilah Inggris asli
- **Permintaan:** jangan terlalu teknis, dan semua istilah serapan atau terjemahan dari bahasa Inggris dikembalikan ke aslinya.
- **Daftar istilah:** artis → artist, rekomendasi → recommendation, skor → score, profil → profile, katalog → catalog, kelas → class, sinyal → signal, peringkat → rank, evaluasi → evaluation, metode → method, data latih/uji → training/test data, dan seterusnya.
- **Cakupan:** semua halaman dan komponen ditulis ulang. Sisa kata serapan dicari dengan grep. Alamat URL (`#/pendengar`, `#/artis/…`) sengaja tidak diubah.

### 6. Bahasa, tahap 2: istilah tambahan + tombol ID/EN
- **Permintaan:** pendengar → listener, putar ulang → replay, Pustaka → Library, Temukan Mingguan → bahasa Inggris (dipilih "Weekly Finds", bukan "Discover Weekly" karena itu nama produk Spotify). Ditambah tombol ganti bahasa.
- **Yang dibuat:**
  - `i18n.js` (fungsi `t("key", {var})`)
  - `lang-id.js` dan `lang-en.js` (sekitar 300 key yang sama)
  - atribut `data-i18n` di `index.html`
  - semua teks halaman dipindah ke kamus
- Angka dan tanggal mengikuti bahasa (ID 2,80 / EN 2.80).
- **Bug saat pengerjaan:** judul lagu di player tertimpa teks "Belum ada lagu" saat bahasa diganti. Diperbaiki dengan melepas atribut i18n saat lagu dimuat.
- **Pengecekan:** script memastikan semua key yang dipakai ada di dua kamus. Tes dua bahasa: tidak ada key mentah atau `{variabel}` yang tampil.

### 7. Listener acak
- **Permintaan 1:** jangan memilih listener yang halaman Evaluation-nya kosong. Tombol acak sekarang hanya memilih dari 463 listener yang punya lagu baru.
- **Permintaan 2:** tambahkan toggle untuk menyertakan atau mengecualikan mereka.
  - Toggle ada di menu akun dan halaman Listener, saling sinkron, dan tersimpan di browser.
  - **Bug yang diperbaiki:** menu akun tertutup sendiri saat toggle diklik, karena menu digambar ulang.
  - **Tes:** saat mati, 0 dari 40 acakan mendarat di listener tanpa lagu baru. Saat nyala, 24 dari 40.

### 8. Perbaikan halaman Cara kerja dan data split
- Halaman Cara kerja diperiksa dengan screenshot penuh dari browser Helium (headless), di ukuran desktop dan HP. Perbaikannya:
  - Konten sekarang selebar halaman lain. Sebelumnya dibatasi 980 px.
  - Baris "BLA & affinity" di tabel Ablation tidak lagi muncul dua kali.
  - Kolom "Selisih dengan random" lebih rapi: angka di baris pertama, rentang atau "tidak significant" di baris kedua.
  - Timeline lebih lega di desktop dan tersusun vertikal di HP.
  - Di HP, isi bagian "Coba hitung" tidak lagi terpotong; tabel yang lebar bisa digeser di dalam kotaknya.
  - Heatmap Hidden layer sekarang selebar kotaknya (sebelumnya maksimal 640 px) dan barisnya lebih tinggi.
  - Di tabel level, slider memanjang sampai tepi kanan. Angka level asli di samping slider dihapus; sebagai gantinya ada ikon reset (↺) di samping tulisan "Level".
- Bug data ditemukan dari screenshot halaman Evaluation.
  - Masalahnya: "Hanya test data" selalu 0, karena script hanya menyimpan huruf pertama pembagian data, sedangkan "train" dan "test" sama-sama berawalan "t".
  - Script diperbaiki dan data dibuat ulang. Hasilnya 6.767 test, 21.657 training, dan 5.414 validation, cocok dengan notebook.
  - `db.js` (model dan bobot) tidak berubah sama sekali.

### 9. Simulasi hari (PR #1)
- Menambahkan simulasi hari, pencatatan putaran realtime, dan playlist **Daily Discover**; **Weekly Finds** sekarang mengikuti minggu simulasi (lihat "Simulasi hari").
- File utama: `js/lib/engine.js` (`sync`, `daily`, `weekly`), `js/lib/store.js`, `js/app.js`, dan teks ID/EN.

## Catatan dan keterbatasan

- Web memakai satu model (1 seed), jadi angka per listener bisa sedikit berbeda dari rata-rata 3 seed di tabel hasil.
- Lagu dari artist yang sama sering punya score yang persis sama. Karena itu Beranda menampilkan maksimal 2 lagu per artist, dan Jelajahi 1 lagu per artist.
- Release date hanya perkiraan: hari pertama lagu muncul di data.
- Putaran simulasi tidak dipakai untuk training ulang, dan affinity-nya dihitung dari jumlah putaran.
- Pengujian di bawah dilakukan sebelum fitur simulasi hari (PR #1) ditambahkan.
- Semua halaman sudah diuji di browser tiruan. Halaman Cara kerja dan Evaluation juga sudah dicek di browser sungguhan (Helium), dan Cara kerja juga di ukuran HP. Halaman lain belum dicek di HP.
