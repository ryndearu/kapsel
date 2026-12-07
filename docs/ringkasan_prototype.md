# Ringkasan prototype: Putarra

Kapita Selekta, Kelompok 3. Ini tahap terakhir proyek: membuat prototype yang menjalankan method dari paper Escobedo et al. (RecSys '26), *Music Discovery Quality and the Value of Familiarity*.

## Hasil akhir

**Putarra**: web app streaming musik yang mengurutkan lagu baru menurut kemungkinan lagu itu di-replay. Datanya data asli Last.fm-1K, dan score-nya dihitung langsung di browser.

- Buka `web/index.html`. Bisa langsung dari file (`file://`), tanpa build dan tanpa server.
- Repo: https://github.com/ryndearu/kapsel (private), branch `main`.
- Detail teknis dan susunan file: `web/README.md`.

## Apa saja yang dikerjakan

### 1. Membaca dokumen dan menyusun rencana
- Membaca paper, slide, handoff doc, notebook, dan output di `docs/kaggle/`.
- Desain diambil dari folder `p1/`. Folder `p1/` dan `shared/` tidak diubah, dipakai sebagai acuan.
- Keputusan awal:
  - full app ditambah halaman Cara kerja
  - HTML/JS biasa (tanpa framework) di folder baru `web/`
  - switcher p1–p5 dibuang

### 2. Memakai data Last.fm-1K yang lengkap
Awalnya web hanya memakai sampel 10 user dan 15 lagu. Atas permintaan, sampel itu diganti dengan **data lengkap**: semua listener bisa dipilih, dan jumlah lagu tidak dibatasi.

- Membuat `web/tools/build-lastfm.py`:
  1. Membaca arsip asli dari Zenodo (642 MB).
  2. Menjalankan ulang pipeline notebook: window waktu, label, profile, level, dan pembagian data.
  3. Melatih model **mlp-artist-emb** (seed 42).
  4. Menyimpan hasilnya ke `web/data/`.
- Python dijalankan di `.venv` milik proyek, bukan di Python global.
- Hasil data:
  - 992 listener dan 29.784 lagu dari 8.289 artist
  - 33.838 discovery event: negative 26.282 / low 4.235 / mid 1.542 / high 1.779
- **Dicek terhadap notebook:** semua 6.767 score test data sama persis (selisih < 1e-15).

### 3. Membangun web app
Semua halaman berjalan untuk listener yang sedang dipilih:

| Halaman | Isi |
|---|---|
| Beranda | Semua lagu yang belum pernah didengar, diurutkan dari score tertinggi. Ada filter, artist favorit, lagu dari artist baru, dan Putar lagi. |
| Jelajahi | Kejutan dari artist baru, lagu baru dari artist yang dikenal, lagu yang baru muncul, artist populer, dan listener lain. |
| Evaluation | Lagu baru yang benar-benar didengar listener, dibandingkan dengan urutan dari model. Ada NDCG@3, Precision@3, AUC, dan Accuracy dibanding random, serta pilihan "Hanya test data". |
| Cara kerja | Alur method, empat familiarity signal, hitungan model langkah demi langkah dengan slider level, contoh hitungan tangan dari slide (user_000476), dan tabel hasil semua model. |
| Library | Playlist, Lagu disukai, Weekly Finds, artist yang diikuti. |
| Playlist, Artist, Cari, Listener, Profile | Halaman pendukung. Semua lagu di sini juga diberi score untuk listener yang dipilih. |

Fitur lain:
- Panel **"Kenapa lagu ini?"** menampilkan level tiap signal, probability tiap class, score, rank, dan hasil nyatanya.
- Player tiruan, tanpa file audio.
- Like, playlist, follow, listener yang dipilih, dan bahasa disimpan di browser, terpisah untuk tiap listener.
- Agar urutan tidak dikuasai satu artist, Beranda menampilkan maksimal 2 lagu per artist dan Jelajahi 1 lagu per artist. Lagu dari artist yang sama sering punya score yang sama persis.
- **Ketelitian di browser:** score dari browser berselisih paling besar 3e-5 dari numpy (diuji pada 300 sampel). Mengurutkan ~29 ribu lagu butuh sekitar 150 ms.

### 4. Bahasa
- Kalimat dibuat sederhana dan tidak terlalu teknis.
- Istilah serapan dikembalikan ke bahasa Inggris aslinya: artist, score, rank, profile, class, signal, recommendation, evaluation, method, prototype, training/test data, probability, prediction, listener, replay, Library, Weekly Finds.
- Kata asli Indonesia tetap dipakai: lagu, Beranda, Jelajahi, Cari, Cara kerja.
- Ditambah **tombol ganti bahasa ID / EN** di bar atas. Semua teks ada di `web/js/data/lang-id.js` dan `lang-en.js`, dengan key yang sama. Angka dan tanggal mengikuti bahasa: ID 2,80 dan EN 2.80.

### 5. Listener acak
- "Listener acak" defaultnya hanya memilih 463 listener yang punya lagu baru, supaya halaman Evaluation selalu ada isinya.
- Toggle "Acak juga listener tanpa lagu baru" (di menu akun dan halaman Listener) mengizinkan semua 992 listener terpilih.

### 6. Pengecekan dan perbaikan
- Semua file dicek ulang setelah koneksi sempat putus. Tidak ada yang rusak: data 992 listener utuh, dan semua file kode lolos cek sintaks.
- Tes otomatis memakai browser tiruan (jsdom), mencakup semua halaman dalam dua bahasa dan semua interaksi utama. Tidak ada error.
- Bug yang ditemukan dan diperbaiki: tombol "Pilih lagu lain" di Cara kerja bisa error saat dibuka lewat `file://`.

### 7. Merapikan kode
- Potongan yang berulang dijadikan satu: tile artist, kartu listener, tombol geser, dan daftar class.
- Kode yang tidak terpakai dihapus.
- Hasilnya kode JavaScript 2.401 → 2.395 baris. Lebih rapi, tapi tidak banyak lebih pendek.

### 8. Dokumentasi dan repo
- `web/README.md` berisi cara buka, susunan file beserta keterangannya, bahasa, dan cara membuat ulang data.
- `docs/handoff_case_implementation_claude_chat.md` mendapat bagian baru tentang prototype.
- Repo GitHub private dibuat. `.venv/`, `.cache/`, `.agents/`, dan `.claude/` tidak ikut ke repo.

## Dari notebook Kaggle ke web

Notebook Kaggle (Python, numpy, pandas) menjalankan **seluruh proses**: membaca data, membuat label dan fitur, melatih beberapa model, lalu mengevaluasinya. Di web, proses ini dibagi dua:

1. **Bagian berat, dikerjakan sekali di komputer (Python):** membaca data, menyiapkan fitur, dan training. Hasilnya disimpan sebagai file data.
2. **Bagian ringan, dikerjakan di browser (JavaScript):** menghitung score setiap lagu dari model yang sudah jadi (*inference*), lalu menampilkannya.

Browser tidak melakukan training. Browser hanya memakai bobot model hasil training di Python.

### Langkah 1: menjalankan ulang pipeline notebook (`web/tools/build-lastfm.py`)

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
- `web/data/db.js`:
  - bobot model (W1 64×52, b1, W2 4×64, b2)
  - embedding 8.289 artist
  - batas level
  - daftar 29.784 lagu dengan artist dan release date-nya
  - data 992 listener
  - 300 sampel score dari numpy untuk pengecekan
- `web/data/u/<listener>.js`, satu per listener:
  - embedding listener
  - riwayat per artist (n, t₁, tₙ, affinity)
  - lagu baru beserta class aslinya dan pembagian data
  - lagu yang sudah pernah didengar
- Listener yang tidak ikut training (tidak punya lagu baru) memakai embedding rata-rata semua listener.

Formatnya file JavaScript (`KAPSEL.gotDb(...)`), bukan JSON. Browser memblokir pengambilan file JSON kalau halaman dibuka langsung dari file (`file://`), sedangkan file script tetap bisa dimuat.

### Langkah 2: menghitung score di browser (`web/js/lib/engine.js`)

Untuk setiap pasangan listener dan lagu, browser mengulang perhitungan yang sama dengan model di notebook:

1. Ambil nilai mentah: popularity artist, BLA dari n, t₁, tₙ di riwayat listener, affinity, dan release date.
2. Ubah ke level 1–5 dengan batas level yang sama (`web/js/lib/mlp.js`).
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
| NDCG@3, Precision@3, AUC per listener, Accuracy | `web/js/lib/metrics.js`. Definisinya sama: gain 2^class − 1, AUC dengan nilai sama dihitung 0,5. Dipakai di halaman Evaluation. |
| Contoh hitungan tangan user_000476 (`worked_example.json`, model kecil 8 input dan 4 hidden unit) | Diubah oleh `web/tools/make-data.py` menjadi `web/js/data/model.js`, lalu dihitung ulang di halaman Cara kerja. |
| Statistik dataset dan ablation | `web/js/data/eval.js`, dibuat oleh `web/tools/make-data.py`. |
| Tabel perbandingan model dan Yambda (`ringkasan.md`) | `web/js/data/results.js`, disalin manual. |

### Yang berbeda dari notebook
- **Satu model saja.** Browser hanya menjalankan mlp-artist-emb, model terbaik. Model lain hanya ditampilkan di tabel hasil.
- **Satu seed (42).** Tabel hasil di notebook memakai rata-rata 3 seed, jadi angka per listener di web bisa sedikit berbeda.
- **Lagu yang diberi score:** semua lagu yang menjadi discovery event bagi siapa pun (29.784 lagu), dikurangi lagu yang sudah pernah didengar listener itu.
- **Genre dan tahun dari MusicBrainz** (cell 7b) tidak dipakai, karena model memang tidak memakainya.

## Di mana datanya

| Lokasi | Isi | Di repo? |
|---|---|---|
| `.cache/lastfm/lastfm-dataset-1K.tar.gz` | Data mentah lengkap (642 MB, ~19 juta baris) | Tidak |
| `web/data/db.js` | Daftar lagu, artist, listener, batas level, bobot model | Ya |
| `web/data/u/*.js` | 992 file, satu per listener: riwayat, lagu baru, lagu yang sudah didengar | Ya |
| `docs/kaggle/` | Output notebook, dipakai untuk mengecek hasil | Ya |

Untuk menjalankan web, cukup folder `web/` (ditambah `index.html` di root kalau ingin membuka dari root).

## Riwayat sesi chat

Urutan kerja dari awal sampai akhir, termasuk masalah yang muncul dan cara mengatasinya.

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

### 7. Pengecekan menyeluruh setelah koneksi terputus
- **Pemeriksaan file:**
  - sintaks semua file JS dan Python
  - akhir file (tidak ada yang terpotong)
  - semua file yang dirujuk ada
  - kurung CSS seimbang
- **Data:** semua 992 file listener dimuat dan dicocokkan dengan `db.js`, termasuk jumlah event per listener.
- **Tes ujung-ke-ujung:** 167 pemeriksaan, lolos semua.
- **Bug lama yang ditemukan:** "Pilih lagu lain" di Cara kerja error saat dibuka lewat `file://`, karena `history.replaceState` ditolak. Diperbaiki: lagu tetap berganti, URL saja yang tidak berubah.
- Dua kegagalan awal ternyata kesalahan di script tes, bukan di aplikasi.

### 8. Tanya-jawab tentang folder
- **Folder mana yang bisa dihapus:**
  - Web hanya butuh `web/`.
  - `.cache/` (642 MB) dan `.venv/` (305 MB) hanya untuk membuat ulang data.
  - `docs/`, `p1/`, `shared/` sebaiknya disimpan.
- **Folder `__pycache__`** sisa pengecekan dihapus.
- **README:** ditambah susunan file beserta keterangannya.

### 9. Dokumentasi
- Handoff doc mendapat bagian "Prototype web app — Putarra". "Possible next steps" diperbarui.
- Catatan memori untuk sesi berikutnya: status proyek dan aturan bahasa.

### 10. Listener acak
- **Permintaan 1:** jangan memilih listener yang halaman Evaluation-nya kosong. Tombol acak sekarang hanya memilih dari 463 listener yang punya lagu baru.
- **Permintaan 2:** tambahkan toggle untuk menyertakan atau mengecualikan mereka.
  - Toggle ada di menu akun dan halaman Listener, saling sinkron, dan tersimpan di browser.
  - **Bug yang diperbaiki:** menu akun tertutup sendiri saat toggle diklik, karena menu digambar ulang.
  - **Tes:** saat mati, 0 dari 40 acakan mendarat di listener tanpa lagu baru. Saat nyala, 24 dari 40.

### 11. Repo GitHub
- **Permintaan:** buat repo dan push kondisi saat itu, sebelum kode dirapikan.
- `git init` dan `.gitignore` dibuat; yang tidak ikut: `.venv/`, `.cache/`, `.agents/`, `.claude/`, `__pycache__`. Dicek: tidak ada file rahasia.
- Repo private `ryndearu/kapsel` dibuat, lalu commit pertama di-push ke `main`.

### 12. Merapikan kode
- **Percobaan pertama:**
  - Penyimpanan di browser dihapus, sesuai permintaan "tidak perlu menyimpan apa pun di browser".
  - Kode yang berulang dijadikan satu.
  - Hasil: 2.401 → 2.382 baris.
- **Perbandingan:** karena penghematannya kecil, diminta perbandingan baris. Lalu diputuskan penyimpanan dikembalikan dan hanya perapian yang dipertahankan: 2.401 → 2.395 baris.
- **Yang dirapikan:**
  - tile artist, kartu listener, tombol geser, dan daftar class jadi satu tempat
  - kode tak terpakai dihapus: `songKey`, `player.one`, `K.data.ready`, export yang tidak dipakai
- **Tes:**
  - data tetap tersimpan setelah reload (bahasa, listener, toggle, like, playlist, follow)
  - semua halaman lolos

### 13. Push, menghapus baris atribusi, merge
- **Push hasil perapian:**
  - Perintah pertama ditolak di tengah jalan; branch dan commit sudah sempat dibuat, tapi belum di-push.
  - Diminta memperbarui dokumen dulu: README dan handoff ditambah info repo dan toggle.
  - Commit diperbarui, lalu di-push ke branch `trim-shared-helpers`.
- **Baris atribusi:**
  - **Permintaan:** hapus baris "Co-Authored-By: Claude" yang ditambahkan tanpa diminta, dari semua commit, lalu force push.
  - Karena bertentangan dengan aturan "jangan force-push" di CLAUDE.md, dikonfirmasi dulu, dan disetujui sebagai pengecualian.
  - Pesan commit ditulis ulang dengan `git filter-branch`. Force push diblokir pengaturan sesi, jadi dijalankan sendiri oleh user.
- **Merge dan bersih-bersih:**
  - Branch di-merge ke `main` (fast-forward) dan di-push.
  - Branch lama dihapus (lokal dan GitHub), referensi cadangan dihapus, commit lama dibersihkan (`gc`).
  - Hasil: satu branch `main`, tanpa baris atribusi.

### 14. Tanya-jawab dan ringkasan
- **Apakah mengecualikan listener tanpa lagu baru sudah default?** Ya. Pilihan itu tersimpan di browser kalau pernah diubah.
- **Di mana data Last.fm-1K disimpan?** Data mentah di `.cache/`, hasil olahan di `web/data/`, dan output notebook di `docs/kaggle/`.
- **File ringkasan yang dibuat:**
  - `docs/ringkasan_prototype.md`
  - `web/RINGKASAN.md`, untuk dikirim bersama folder `web/` saja
  - bagian "Dari notebook Kaggle ke web"
  - bagian ini

## Yang belum dilakukan
- Tampilan belum dicek di browser sungguhan, termasuk ukuran layar HP.
- Doc dan slide presentasi di claude.ai belum menyebut prototype ini. Perlu ditambah sesi demo.
- Satu model (1 seed) dipakai di web, jadi angka per listener bisa sedikit berbeda dari rata-rata 3 seed di tabel hasil.
