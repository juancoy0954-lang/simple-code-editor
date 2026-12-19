# Kodeku

Editor kode yang jalan sepenuhnya di browser, dibuat agar nyaman dipakai di HP maupun laptop. Terinspirasi Acode. Tanpa server, tanpa akun, tanpa proses build: cukup buka `index.html`.

## Fitur

**Editor**
- Penyorot sintaks untuk JavaScript, JSON, HTML, CSS, Python, Markdown, dan shell
- Nomor baris, indentasi otomatis, kurung dan tanda kutip otomatis menutup
- Bilah simbol di bagian bawah untuk HP: `Tab`, `{ }`, `( )`, `[ ]`, panah, Undo, Redo
- Tema terang dan gelap, ukuran huruf bisa diatur

**File dan proyek**
- Penjelajah file dengan folder, tab banyak file
- Buat, ubah nama, pindah, duplikat, dan hapus file atau folder
- Impor file, gambar, dan ZIP; ekspor seluruh proyek sebagai ZIP
- Tersimpan otomatis di browser (`localStorage`)

**Cari dan ganti**
- Mendukung regex dan pilihan huruf besar-kecil, plus ganti semua

**Pratinjau dan menjalankan kode**
- Pratinjau HTML langsung. CSS, JS, dan gambar dari proyek tersambung otomatis, dan tampilan ikut diperbarui saat mengetik
- Konsol dengan `console.log`, galat, dan kolom untuk mengetik ekspresi
- Pratinjau Markdown dan SVG, serta menjalankan file JavaScript sendiri
- Menjalankan Python di browser lewat [Pyodide](https://pyodide.org)

**Rapikan kode**
- Format otomatis dengan [Prettier](https://prettier.io) untuk JS, JSON, HTML, CSS, dan Markdown

## Cara memakai

Buka `index.html` langsung di browser, atau jalankan server lokal:

```bash
git clone https://github.com/USERNAME/NAMA-REPO.git
cd NAMA-REPO
python -m http.server 8000
```

Lalu buka `http://localhost:8000`. Di Termux, pasang Python dulu dengan `pkg install python`.

Saat pertama dibuka, Kodeku berisi proyek contoh (HTML, CSS, JS, dan Python). Tekan **Jalankan** untuk melihat hasilnya.

> Python, Prettier, dan ZIP memuat pustaka dari jsDelivr saat pertama dipakai, jadi butuh koneksi internet untuk fitur-fitur itu. Fitur lainnya jalan offline.

## Pintasan keyboard

| Pintasan | Fungsi |
| --- | --- |
| `Ctrl` + `Enter` | Jalankan |
| `Ctrl` + `F` | Cari dan ganti |
| `Ctrl` + `/` | Beri atau cabut komentar baris (JS, Python, shell) |
| `Alt` + `Shift` + `F` | Rapikan kode |
| `Tab` / `Shift` + `Tab` | Tambah atau kurangi indentasi |
| `Esc` | Tutup dialog, menu, atau pencarian |

## Struktur proyek

```
index.html        kerangka halaman dan urutan pemuatan skrip
css/style.css     gaya dan tema
js/core.js        fungsi bantu, ikon, penyimpanan, dialog
js/highlight.js   penyorot sintaks
js/editor.js      penjelajah file, tab, dan editor
js/find.js        cari dan ganti
js/preview.js     pratinjau, konsol, dan Python
js/files.js       impor dan ekspor ZIP, Prettier
js/app.js         menu dan inisialisasi
```

Semua berkas JS berbagi satu lingkup global, jadi urutan tag `<script>` di `index.html` penting dan `app.js` harus dimuat paling akhir.

## Batasan

- Data tersimpan di `localStorage` (sekitar 5 MB per browser). Ekspor ZIP secara berkala supaya aman
- File lebih dari 2 MB dilewati saat impor
- TypeScript dan JSX bisa dirapikan, tapi belum bisa dijalankan
- Menyimpan satu file ke perangkat hanya menerima ekstensi tertentu di sebagian lingkungan. Pakai ekspor ZIP untuk nama file yang utuh

## Kontribusi

Issue dan pull request dipersilakan. Untuk perubahan besar, buka issue dulu agar bisa didiskusikan.

## Lisensi

MIT
