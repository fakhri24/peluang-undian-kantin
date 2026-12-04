# Rencana Pembelajaran Mendalam (RPM)

**Topik Kontekstual: Undian Kantin Sekolah — Peluang Kejadian Majemuk Bertingkat (Ruang Sampel Tetap vs Dinamis)**

---

## Identitas Dokumen

| Komponen | Keterangan |
| --- | --- |
| **Satuan Pendidikan** | SMA Pesantren Unggul Al Bayan Putri Goalpara |
| **Mata Pelajaran** | Matematika Umum (MTU) — Elemen *Analisis Data dan Peluang* |
| **Kelas / Fase / Semester** | X / Fase E / Genap (Tahun Pelajaran 2026/2027) |
| **Bab / Sub-bab** | Bab 11 Peluang — Sub-bab 11.3 Peluang Kejadian Majemuk |
| **Alokasi Waktu** | 1 Pertemuan · $2\text{ JP} \times 45\text{ menit} = 90\text{ menit}$ |
| **Acuan Kurikulum** | Panduan Pembelajaran dan Asesmen (PPA) Edisi Revisi 2025 — Kemendikdasmen |
| **Media & Strategi Kelas** | Lab *Undian Kantin Sekolah* (`peluang-undian-kantin`, Mode Proyektor) + LKPD Kelompok |
| **Penyusun** | Fakhri Fadllillah, S.Mat. |

---

## A. Identifikasi

### 1. Kesiapan Murid, Asesmen Awal, & Tindak Lanjut Diferensiasi
- **Pengetahuan Prasyarat**: Murid telah menyelesaikan Sub-bab 11.1–11.2 (ruang sampel $n(S)$, peluang kejadian tunggal $P(A) = \frac{n(A)}{n(S)}$, komplemen, dan frekuensi relatif/harapan) serta persamaan linear satu variabel.
- **Miskonsepsi yang Diantisipasi**:
  1. Menganggap penyebut $n(S)$ selalu tetap $15$ meski kartu hadiah tidak dikembalikan.
  2. Terjebak intuisi *"urutan antrean selalu adil / sama saja"* tanpa membedakan aturan *semua tidak dikembalikan* vs *hanya kertas kosong dikembalikan*.
- **Asesmen Awal Lisan (3 menit di Kegiatan Awal, non-nilai)**:
  1. *"Kotak berisi 6 kupon Minuman, 4 kupon Makanan, dan 5 Kertas Kosong. Jika diambil 1 kartu, berapa peluang mendapat hadiah (Minuman atau Makanan)?"*
  2. *"Jika 1 kupon Minuman diambil dan tidak dikembalikan, berapa sisa total kartu di kotak sekarang?"*
- **Tindak Lanjut Diferensiasi Hasil Asesmen Awal**: bila mayoritas murid tepat di kedua soal, kelas langsung menuju eksplorasi Aturan A vs B dan generalisasi $\frac{10 - x}{15 - x}$ (*Skema Utama*); bila sebagian masih keliru di soal ke-2, pendidik menambah 2 menit simulasi konkret menghitung sisa tiket satu per satu di layar serta menempatkan murid tersebut di kelompok heterogen bersama tutor sebaya.

### 2. Karakteristik Materi Pelajaran
Materi *Peluang Kejadian Majemuk Bertingkat* memadukan **kejadian saling lepas** ($P(M \cup K) = P(M) + P(K)$) dan **ruang sampel dinamis** akibat aturan pengembalian parsial (*hanya kertas kosong dikembalikan*). Alih-alih menghafal rumus peluang bersyarat secara abstrak, murid membangun **pengetahuan esensial, aplikatif, serta nilai kritis** secara bertahap: mengamati perubahan tiket fisik di layar, memodelkan $P(\text{Hadiah}) = \frac{10 - x}{15 - x}$ untuk penalaran terbalik (*Dilema Anna*), lalu membuktikan bias intuisi posisi antrean via grafik teoretis dan simulasi Monte Carlo.

### 3. Dimensi Profil Lulusan (8 Dimensi — PPA Revisi 2025)
Dipilih **3 dimensi utama** yang terintegrasi dan dapat diamati langsung selama 90 menit:

| DPL 1 · Keimanan & Ketakwaan | DPL 2 · Kewargaan | DPL 3 · Penalaran Kritis | DPL 4 · Kreativitas |
| --- | --- | --- | --- |
| ☐ | ☐ | ☑ **Utama** | ☐ |

| DPL 5 · Kolaborasi | DPL 6 · Kemandirian | DPL 7 · Kesehatan | DPL 8 · Komunikasi |
| --- | --- | --- | --- |
| ☑ **Utama** | ☐ | ☐ | ☑ **Utama** |

| Dimensi Terpilih | Wujud Konkret yang Diamati pada Pertemuan Ini |
| --- | --- |
| **Penalaran Kritis** | Membandingkan dampak aturan pengembalian terhadap $n(S)$, membuktikan nilai $x$ secara aljabar, serta mengoreksi bias intuisi posisi antrean berdasarkan bukti grafik/simulasi. |
| **Kolaborasi** | Berbagi peran dalam kelompok heterogen (pengamat tabel, perumus aljabar, juru bicara) untuk menemukan seluruh kombinasi valid pada *Dilema Anna*. |
| **Komunikasi** | Menuliskan langkah penyelesaian secara runtut dan menyampaikan argumen matematis saat pleno terkait keadilan aturan undian/promo di sekitar kita. |

---

## B. Desain Pembelajaran

| Komponen Desain | Rincian |
| --- | --- |
| **Capaian Pembelajaran (Fase E)** | Murid dapat menjelaskan peluang dan menentukan frekuensi harapan dari kejadian majemuk, serta menyelidiki konsep kejadian saling bebas dan saling lepas pada suatu percobaan acak. |
| **Lintas Disiplin Ilmu** | Ekonomi & Kewirausahaan (desain promo/undian dan keadilan konsumen), Sosiologi/Literasi Informasi (membaca klaim peluang secara kritis), Informatika (simulasi Monte Carlo). |
| **Tujuan Pembelajaran (TP)** | Merujuk ATP Bab 11 (`D.11.4`, `D.11.5`):<br>1. **TP 1 (`D.11.4`)**: Menghitung peluang kejadian saling lepas serta membedakan perubahan peluang majemuk pada ruang sampel tetap (*dengan pengembalian*) dan ruang sampel dinamis (*pengembalian parsial*).<br>2. **TP 2 (`D.11.4`)**: Menentukan kondisi sebelumnya melalui penalaran terbalik dengan memodelkan peluang sisa hadiah $P(\text{Hadiah}) = \frac{10 - x}{15 - x}$ dan mendata seluruh kombinasi yang memenuhi.<br>3. **TP 3 (`D.11.5`)**: Mengevaluasi pengaruh aturan pengembalian terhadap peluang berdasarkan urutan antrean menggunakan bukti simulasi dan argumen matematis dalam konteks nyata. |
| **Topik Pembelajaran** | *Undian Kantin Sekolah*: Apakah urutan antrean dan aturan pengembalian kertas mengubah peluang kita mendapat hadiah? |
| **Praktik Pedagogis** | *Guided Inquiry* (Penemuan Terbimbing) dan *Problem-Based Learning* berbasis siklus *Predict–Observe–Explain (POE)*. |
| **Kemitraan Pembelajaran** | Tutor sebaya lintas kesiapan di dalam kelompok heterogen; tindak lanjut latihan pengayaan bersama jadwal belajar malam asrama (bila diperlukan). |
| **Lingkungan Pembelajaran** | **Fisik**: Meja berkelompok menghadap layar proyektor.<br>**Budaya Belajar**: Aman, nyaman, saling memuliakan (basmalah–hamdalah), jawaban keliru dijadikan bahan belajar bersama, dan selalu menanyakan alasan matematis (*"mengapa?"*). |
| **Pemanfaatan Digital** | Lab web interaktif **Undian Kantin Sekolah** (`peluang-undian-kantin`) ditampilkan pendidik dalam **Mode Proyektor** pada 3 tahap (*Eksperimen Kotak* berilustrasi 15 tiket voucher, *Dilema Anna*, *Refleksi Antrean* + Simulasi 100/500 ronde). |

---

## C. Pengalaman Belajar (Alokasi Total: 90 Menit)

Pengalaman belajar disusun mengikuti siklus **Memahami → Mengaplikasi → Merefleksi** dalam prinsip **berkesadaran, bermakna, dan menggembirakan**, selaras 1-ke-1 dengan 3 tab pada media digital *Undian Kantin Sekolah*.

| Tahap & Waktu | Pengalaman & Prinsip PM | Aktivitas Pendidik (Mode Proyektor) & Murid (LKPD Kelompok) |
| --- | --- | --- |
| **Pendahuluan**<br>**10 menit** | *Berkesadaran* (*mindful*) | 1. Pendidik membuka kelas dengan salam, basmalah, membagikan LKPD cetak, dan memeriksa kesiapan kelompok (3–4 murid).<br>2. **Asesmen Awal Lisan**: Pendidik menayangkan papan 15 tiket voucher *Undian Kantin Sekolah* (6 Minuman, 4 Makanan, 5 Kosong) dan mengajukan 2 pertanyaan pemetaan awal; menentukan skema pendampingan sesuai respons kelas.<br>3. Pendidik menyampaikan tujuan dan 3 misi pertemuan hari ini. |
| **Inti 1**<br>**25 menit**<br>*(Tab 1: Eksperimen Kotak)* | **Memahami**<br>*Bermakna, Berkesadaran* | 1. **Eksplorasi Aturan A (Semua Dikembalikan)**: Pendidik memilih *Aturan A* lalu mengklik **Ambil 1 Kartu Acak** 3–4 kali; murid mencatat di **Bagian 1 LKPD** dan menyadari $n(S)$ tetap $15$ serta $P(M \cup K) = \frac{6}{15} + \frac{4}{15} = \frac{10}{15} = \frac{2}{3}$.<br>2. **Eksplorasi Aturan B (Hanya Kosong Dikembalikan)**: Pendidik mengaktifkan *Aturan B* dan memakai tombol demo cepat (**Kertas Kosong**, lalu **Minuman Gratis**, lalu **Makanan Gratis**). Sebelum tiap klik, kelompok menebak sisa tiket pada ilustrasi dan nilai $P(\text{Hadiah})$ berikutnya (*Predict–Observe–Explain*).<br>3. **Konstruksi Konsep**: Kelompok menyimpulkan di LKPD bahwa kartu kosong tidak mengubah $n(S)$, sedangkan setiap $1$ hadiah yang keluar mengurangi sisa hadiah sekaligus $n(S)$ sebesar $1$, sehingga untuk $x$ hadiah terambil berlaku $P(\text{Hadiah}) = \frac{10 - x}{15 - x}$. |
| **Inti 2**<br>**30 menit**<br>*(Tab 2: Dilema Anna)* | **Mengaplikasi**<br>*Bermakna, Menggembirakan* | 1. Pendidik membuka Tab 2 **Dilema Anna** (4 orang mengambil sebelum Anna pada Aturan B).<br>2. **Kasus 1 (Target $\frac{2}{3}$)**: Kelompok mendiskusikan dan mengisi **Bagian 2A LKPD** (4 slot orang ke-1 s.d. ke-4). Perwakilan kelompok menyebutkan susunan kartu lalu diuji instan di layar hingga terbukti hanya ada **1 kombinasi** ($x = 0$: 4 Kertas Kosong).<br>3. **Kasus 2 (Target $\frac{7}{12}$)**: Kelompok menyelesaikan **Bagian 2B LKPD** untuk membuktikan nilai $x = 3$ lewat persamaan $\frac{10 - x}{15 - x} = \frac{7}{12}$ dan mendaftar seluruh kombinasi valid.<br>4. **Pleno & Jembatan Aljabar**: 2 kelompok memaparkan hasil; pendidik membuka panel *Jembatan Aljabar & Diagram Jalur* ($x = 0$ sampai $4$) untuk menegaskan 4 kombinasi valid $(3,0,1), (2,1,1), (1,2,1), (0,3,1)$. |
| **Inti 3**<br>**15 menit**<br>*(Tab 3: Refleksi Antrean)* | **Merefleksi**<br>*Menggembirakan, Berkesadaran* | 1. **Uji Intuisi**: Murid mengangkat jari memilih posisi paling menguntungkan pada Aturan B sebelum undian dimulai: *Orang ke-1*, *Sama Saja*, atau *Orang ke-5*, lalu mencatat alasan di **Bagian 3 LKPD**.<br>2. **Bukti Grafik & Simulasi**: Pendidik menampilkan grafik peluang teoretis mulai Orang ke-1 sebesar $66{,}7\%$, Orang ke-5 sebesar $59{,}6\%$, hingga Orang ke-10 sebesar $47{,}5\%$ dibandingkan garis acuan Aturan A $66{,}7\%$, lalu menjalankan **Uji 100 Ronde** dan **+500 Ronde**.<br>3. **Refleksi Bermakna & Strategi Belajar**: Diskusi kelas membahas keadilan promo/undian di kehidupan nyata, lalu murid mengisi **Ceklis Refleksi Diri** di bagian bawah LKPD (memaknai strategi belajar yang paling membantu dan bagian yang masih perlu dilatih). |
| **Penutup**<br>**10 menit** | *Berkesadaran* (*mindful*) | 1. **Exit Ticket Mandiri (7 menit)**: Murid mengerjakan 2 soal pendek konteks baru secara individu.<br>2. **Sintesis & Penutup (3 menit)**: 1–2 murid menyimpulkan poin utama hari ini; pendidik memberi umpan balik positif dan menutup dengan hamdalah serta salam. |

---

## D. Asesmen Pembelajaran

### 1. Pemetaan 3 Fungsi Asesmen (Sesuai PPA Revisi 2025)
- **Asesmen untuk Pembelajaran (*Assessment for Learning*)**: asesmen awal (2 pertanyaan lisan di Pendahuluan, non-nilai) untuk penyesuaian scaffolding, serta asesmen formatif proses berupa observasi LKPD (*Penalaran Kritis, Kolaborasi, Komunikasi*) dan umpan balik instan saat uji dugaan di layar proyektor.
- **Asesmen sebagai Pembelajaran (*Assessment as Learning*)**: penilaian diri dan refleksi belajar murid pada bagian bawah LKPD (skala pemahaman 1–4 + strategi belajar yang berhasil dan yang perlu dilatih) agar murid mengelola proses belajarnya secara mandiri.
- **Asesmen Hasil Pembelajaran (*Assessment of Learning*)**: *Exit Ticket* mandiri 7 menit di akhir pertemuan memakai 2 soal konteks baru (*Kupon Bazar Buku Perpustakaan*) pada boks berikut.

> **Soal Exit Ticket (Konteks Baru — Kupon Bazar Buku Perpustakaan)**
> Sebuah kotak undian di bazar perpustakaan berisi **5 Kupon Buku ($B$)**, **3 Kupon Alat Tulis ($A$)**, dan **4 Kertas Kosong** (total $12$ kertas). Panitia menetapkan aturan: **hanya kertas kosong yang dikembalikan ke kotak**.
>
> 1. **(TP 1 & TP 2)**
>    a) Hitung peluang pengambil pertama mendapat hadiah (Kupon Buku atau Kupon Alat Tulis).
>    b) Setelah **3 orang** mengambil kartu sebelum Zahra, peluang Zahra mendapat hadiah menjadi $\frac{3}{5}$. Tentukan banyaknya kupon hadiah yang sudah terambil serta tuliskan seluruh kemungkinan kombinasi *(Buku, Alat Tulis, Kosong)* yang mungkin terjadi!
> 2. **(TP 3 — Penalaran Kritis)**
>    Pada kotak yang sama (8 kupon hadiah dan 4 kertas kosong), misalkan panitia mengubah aturan menjadi **Aturan Baru**: *"Semua kartu yang terambil — baik hadiah maupun kosong — TIDAK dikembalikan."* Tanpa mengetahui hasil Orang ke-1, hitung dan bandingkan peluang menang **Orang ke-2** pada *Aturan Semula* vs *Aturan Baru*. Manakah yang adil terhadap urutan antrean? Jelaskan singkat!

### 2. Pemetaan Level Kognitif & Proses Berpikir (L1–L3)

| Aktivitas / Butir Soal | Level Kognitif | Proses Berpikir Spesifik |
| --- | --- | --- |
| **Asesmen Awal & Tab 1 (Awal)**: membaca ilustrasi 15 tiket, menghitung $P(M)$, $P(K)$, dan $P(M \cup K) = \frac{10}{15}$ | **Level 1** (*Pengetahuan & Pemahaman*) | *Memahami informasi*, *Mengidentifikasi*, *Menghitung* |
| **Tab 1 (Aturan A vs B) & Exit Ticket 1a**: melacak perubahan $n(S)$ & menghitung peluang saling lepas di konteks baru | **Level 2** (*Aplikasi*) | *Menerapkan*, *Menginterpretasikan* |
| **Tab 1 (Kesimpulan)**: menyusun rumus umum $P(\text{Hadiah}) = \frac{10 - x}{15 - x}$ dari pola tabel pengamatan | **Level 3** (*Penalaran*) | *Melakukan generalisasi*, *Menganalisis* |
| **Tab 2 (*Dilema Anna* Kasus 1–2) & Exit Ticket 1b**: penalaran terbalik dari target peluang $\frac{2}{3}$, $\frac{7}{12}$, $\frac{3}{5}$ + daftar semua kombinasi | **Level 3** (*Penalaran*, jembatan L2 *Memodelkan*) | *Memecahkan masalah*, *Menganalisis*, *Menyimpulkan*, *Menjustifikasi* |
| **Tab 3 (*Refleksi Antrean*) & Exit Ticket 2**: menguji mitos antrean & membandingkan keadilan aturan pengembalian | **Level 3** (*Penalaran*) | *Mengevaluasi*, *Menyimpulkan*, *Menjustifikasi* |

### 3. Rubrik Penilaian Singkat (LKPD + Exit Ticket)

| Kriteria | Sangat Baik (4) | Baik (3) | Cukup (2) | Perlu Bimbingan (1) |
| --- | --- | --- | --- | --- |
| **Pemahaman Ruang Sampel & Kejadian Saling Lepas** | Menentukan $P(M \cup K)$ dan melacak perubahan $n(S)$ secara tepat di semua kasus. | Tepat pada sebagian besar kasus, hanya keliru kecil menyederhanakan pecahan. | Memahami $P(M \cup K)$ tetapi masih lupa mengurangi penyebut saat hadiah keluar. | Belum mampu membedakan ruang sampel tetap dan ruang sampel dinamis. |
| **Pemodelan Aljabar & Enumerasi Kombinasi** | Menyusun model $\frac{a - x}{b - x}$, menemukan $x$ secara runtut, dan mendata seluruh kombinasi valid tanpa terlewat. | Menemukan $x$ benar, tetapi masih melewatkan 1 kombinasi atau langkah kurang runtut. | Mencoba tebak-uji yang mengarah benar, tetapi belum merumuskan model aljabar. | Belum mampu menghubungkan target peluang dengan banyaknya hadiah terambil. |
| **Penalaran Kritis & Komunikasi Argumen** | Menjelaskan alasan ketimpangan antrean dengan bukti peluang eksak secara lugas dan runtut. | Menyimpulkan benar dengan alasan logis, namun bukti hitungan belum lengkap. | Menebak posisi benar tetapi alasan belum mengaitkan komposisi hadiah vs kertas kosong. | Kesimpulan masih bertumpu pada intuisi tanpa alasan matematis. |

### 4. Kriteria Ketercapaian (KKTP) & Tindak Lanjut
- **KKTP**: Murid dinyatakan mencapai tujuan pembelajaran apabila memperoleh skor minimal **75%** (kategori **Baik / 3**) pada *Exit Ticket* dan aktif berkontribusi pada LKPD kelompok.
- **Remedial**: Murid yang masih tertukar penyebut $n(S)$ didampingi latihan terbimbing 2 kasus konkret memakai sketsa sisa tiket sebelum menulis bentuk variabel $x$.
- **Pengayaan**: Murid yang tuntas cepat ditantang membuktikan kondisi umum kapan peluang Orang ke-2 tetap sama dengan Orang ke-1 untuk kotak berisi $h$ hadiah dan $k$ kertas kosong.

### 5. Refleksi Pendidik Pasca-Pertemuan
1. Apakah transisi dari ilustrasi tiket (*Tab 1*) ke pemodelan aljabar $\frac{10 - x}{15 - x}$ (*Tab 2*) berjalan mulus bagi seluruh kelompok?
2. Berapa persen murid yang awalnya terkecoh memilih *"Sama Saja"* pada *Refleksi Antrean*, dan sejauh mana bukti simulasi Monte Carlo meluruskan intuisi tersebut?
3. Apakah tindak lanjut diferensiasi dan alokasi 90 menit efektif hingga *Exit Ticket* dan refleksi diri selesai?

---

## Pengesahan

| Mengetahui,<br>Kepala Sekolah | Sukaraja, ................................ 2027<br>Guru Mata Pelajaran |
| --- | --- |
| <br><br>**Deni Awaludin, S.Si.**<br>NIPY. 20091983011039 | <br><br>**Fakhri Fadllillah, S.Mat.**<br>NIPY. ................................ |

---

## Lampiran 1 — LKPD Kelompok Siap Cetak (1 Halaman A4)

### LEMBAR KERJA PESERTA DIDIK (LKPD) — UNDIAN KANTIN SEKOLAH
**Mata Pelajaran**: Matematika Umum Kelas X · **Topik**: Peluang Kejadian Majemuk Bertingkat · **Waktu**: 65 Menit (Inti)

- **Kelompok / Kelas**: `______________________` / `X-____`
- **Anggota**: 1. `_____________________` 2. `_____________________` 3. `_____________________` 4. `_____________________`

:::voucher-figure:::

#### Bagian 1 — Eksperimen Kotak: Aturan A vs Aturan B (20 menit)
Catat 3 hasil pengambilan dari layar proyektor, lalu lengkapi kesimpulan kelompokmu.

| Pengambilan | Aturan A (Semua Dikembalikan): Kartu · $n(S)$ · $P(\text{Hadiah})$ | Aturan B (Hanya Kosong Kembali): Kartu · $n(S)$ · $P(\text{Hadiah})$ |
| --- | --- | --- |
| Awal (Ke-0) | — · $n(S) = 15$ · $P = \frac{10}{15} = \frac{2}{3}$ | — · $n(S) = 15$ · $P = \frac{10}{15} = \frac{2}{3}$ |
| Ke-1 | | |
| Ke-2 | | |
| Ke-3 | | |

- **Kesimpulan Kelompok**:
  1. Mengapa $P(\text{Hadiah}) = P(M) + P(K)$? `________________________________________________`
  2. Pada Aturan B, jika $x$ kupon hadiah sudah terambil, lengkapi rumus berikut:

$$\text{Sisa hadiah} = \underline{\hspace{2.1cm}}, \qquad n(S) = \underline{\hspace{2.1cm}}, \qquad P(\text{Hadiah}) = \underline{\hspace{2.8cm}}$$

#### Bagian 2 — Dilema Anna (Aturan B · 4 Orang Mengambil Sebelum Anna) (30 menit)
**Kasus 1 — Target Peluang Anna $= \frac{2}{3}$**: Susun 4 kartu: Orang 1 `[_______]` · Orang 2 `[_______]` · Orang 3 `[_______]` · Orang 4 `[_______]`

Jelaskan singkat mengapa hanya ada **1 kombinasi** yang memenuhi:

*(Ruang tulis tangan kelompok — ±1,4 cm)*

**Kasus 2 — Target Peluang Anna $= \frac{7}{12}$**: Buktikan banyak hadiah terambil ($x$) secara aljabar, lalu daftarkan **seluruh kombinasi** *(Minuman, Makanan, Kosong)* yang memenuhi:

*(Ruang tulis tangan aljabar & daftar kombinasi kelompok — ±2,7 cm)*

#### Bagian 3 — Refleksi Posisi Antrean & Penilaian Diri (15 menit)
- **Tebakan Kelompok** *(lingkari)*: `[ Antre Orang ke-1 ]` / `[ Sama Saja ]` / `[ Antre Orang ke-5 ]` · **Alasan**: `__________________________`
- **Temuan Grafik & Simulasi**: Orang ke-1 = `______%`, Orang ke-5 = `______%`, Orang ke-10 = `______%`. Kesimpulan keadilan aturan:

*(Ruang tulis tangan refleksi kelompok — ±1,3 cm)*

- **Refleksi Diri Murid (*Assessment as Learning*)** — Tingkat pemahamanku *(lingkari)*: `[ 1 Perlu Bantuan ]` `[ 2 Mulai Paham ]` `[ 3 Paham ]` `[ 4 Siap Mengajari ]` · Bagian yang paling membantuku / perlu kulatih lagi: `____________________________________`

---

## Lampiran 2 — Kunci Jawaban & Pembahasan Ramah Siswa

### A. Kunci LKPD (Tab 1–3 *Undian Kantin Sekolah*)

#### 1. Bagian 1 — Eksperimen Kotak
- Kejadian mendapat Minuman ($M$) dan Makanan ($K$) bersifat **saling lepas** (satu kartu tidak mungkin keduanya), sehingga $P(M \cup K) = P(M) + P(K) = \frac{6}{15} + \frac{4}{15} = \frac{10}{15} = \frac{2}{3}$.
- **Aturan A**: setiap kartu dikembalikan sehingga $n(S) = 15$ dan $P(\text{Hadiah}) = \frac{2}{3}$ selalu tetap.
- **Aturan B**: 5 kartu kosong selalu kembali, sedangkan $x$ hadiah keluar, sehingga sisa hadiah $= 10 - x$, $n(S) = 15 - x$, dan $P(\text{Hadiah}) = \frac{10 - x}{15 - x}$.

#### 2. Bagian 2 — Dilema Anna (Misalkan $x$ = banyak hadiah terambil, $0 \le x \le 4$)

:::cols-2
:::col
**Kasus 1 (Target $\frac{2}{3}$)**:
$$
\begin{aligned}
\frac{10 - x}{15 - x} &= \frac{2}{3} \\
3(10 - x) &= 2(15 - x) && \text{(kali silang)} \\
30 - 3x &= 30 - 2x \\
30 - 30 &= 3x - 2x \\
x &= \boxed{0}
\end{aligned}
$$
Jadi keempat orang sebelum Anna mengambil **Kertas Kosong** — tepat **1 kombinasi**: $(0, 0, 4)$.
:::
:::col
**Kasus 2 (Target $\frac{7}{12}$)**:
$$
\begin{aligned}
\frac{10 - x}{15 - x} &= \frac{7}{12} \\
12(10 - x) &= 7(15 - x) && \text{(kali silang)} \\
120 - 12x &= 105 - 7x \\
120 - 105 &= 12x - 7x \\
15 &= 5x \\
x &= \boxed{3} && \text{(bagi 5)}
\end{aligned}
$$
Tepat **3 hadiah** dan **1 Kosong** terambil ($m + k = 3$): **4 kombinasi** yaitu $(3,0,1)$, $(2,1,1)$, $(1,2,1)$, dan $(0,3,1)$.
:::
:::

#### 3. Bagian 3 — Refleksi Antrean
- **Posisi paling menguntungkan**: **Antre Orang ke-1** ($66{,}7\%$), turun menjadi $59{,}6\%$ pada Orang ke-5, hingga $47{,}5\%$ pada Orang ke-10.
- **Alasan**: kupon hadiah dapat berkurang tiap kali menang, sementara 5 kertas kosong selalu kembali ke kotak sehingga proporsi kartu kosong makin besar bagi pengambil belakang.

### B. Kunci & Pembahasan Exit Ticket (Konteks Kupon Bazar Perpustakaan)

:::cols-2
:::col
**Soal 1** *(5 Buku, 3 Alat Tulis, 4 Kosong; total $12$, hadiah $8$; hanya kosong kembali)*:

**(a) Peluang pengambil pertama mendapat hadiah** (saling lepas):
$$
\begin{aligned}
P(B \cup A) &= P(B) + P(A) \\
&= \frac{5}{12} + \frac{3}{12} = \frac{8}{12} = \boxed{\frac{2}{3}}
\end{aligned}
$$

**(b) Setelah 3 orang sebelum Zahra, target $\frac{3}{5}$** ($0 \le x \le 3$):
$$
\begin{aligned}
\frac{8 - x}{12 - x} &= \frac{3}{5} \\
5(8 - x) &= 3(12 - x) && \text{(kali silang)} \\
40 - 5x &= 36 - 3x \\
4 &= 2x \\
x &= \boxed{2} && \text{(bagi 2)}
\end{aligned}
$$
Tepat **2 hadiah** dan **1 kosong** terambil ($b + a = 2$): **3 kombinasi** *(Buku, Alat Tulis, Kosong)* yaitu $(2,0,1)$, $(1,1,1)$, dan $(0,2,1)$.
:::
:::col
**Soal 2** *(Perbandingan Orang ke-1 vs Orang ke-2 pada kedua aturan)*:

Peluang menang **Orang ke-1** pada kedua aturan: $P_1 = \frac{8}{12} = \frac{2}{3} \approx 66{,}7\%$.

**Aturan Semula** *(hanya kertas kosong kembali)*:
$$
\begin{aligned}
P_2(\text{semula}) &= \left(\frac{8}{12} \times \frac{7}{11}\right) + \left(\frac{4}{12} \times \frac{8}{12}\right) \\
&= \frac{14}{33} + \frac{2}{9} = \frac{42 + 22}{99} = \boxed{\frac{64}{99}} \approx 64{,}6\%
\end{aligned}
$$

**Aturan Baru** *(semua kartu TIDAK dikembalikan)*:
$$
\begin{aligned}
P_2(\text{baru}) &= \left(\frac{8}{12} \times \frac{7}{11}\right) + \left(\frac{4}{12} \times \frac{8}{11}\right) \\
&= \frac{56}{132} + \frac{32}{132} = \frac{88}{132} = \boxed{\frac{2}{3}} \approx 66{,}7\%
\end{aligned}
$$

**Kesimpulan**: **Aturan Baru adil terhadap urutan antrean** karena $P_2 = P_1 = \frac{2}{3}$. Pada *Aturan Semula*, $P_2$ turun ke $\frac{64}{99} \approx 64{,}6\%$ karena hadiah berkurang sementara kartu kosong tidak pernah berkurang.
:::
:::
