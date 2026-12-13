# Ngefit

Prototype ruang coba baju virtual untuk praktikum etnografi digital.
Pengguna mengisi ukuran tubuh, melihat avatar 3D badannya sendiri, menambahkan
baju dari online shop beserta size chart-nya, lalu melihat bagian mana yang
**pas, sempit, longgar, atau kepanjangan**.

## Menjalankan

Butuh [Node.js](https://nodejs.org) versi 18 atau lebih baru.

```bash
npm install     # sekali saja, mengunduh library
npm run dev     # buka alamat yang muncul, biasanya http://localhost:5173
npm run build   # hasil siap-online di folder dist/
```

Untuk online gratis: unggah folder ini ke GitHub lalu sambungkan ke Vercel
(framework: Vite, build command `npm run build`, output `dist`).

## Avatar realistis

Avatar memakai mesh tubuh dari **MakeHuman** (aset berlisensi CC0 1.0, bebas dipakai):
https://github.com/makehumancommunity/makehuman

- `public/avatar.json`: mesh perempuan dewasa (campuran tiga ras secara seimbang),
  lengan diturunkan, beserta "morph" untuk berat badan dan tiap ukuran tubuh (dada, pinggang, pinggul,
  paha, betis, lengan, bahu, panjang kaki).
- `src/three/avatarMH.js` mencari bobot morph supaya lingkar dada/pinggang/dst. pada mesh sama dengan
  ukuran pengguna, lalu menurunkan irisan tubuh untuk membangun baju di atasnya.
- `scripts/build_avatar.py` membuat ulang file avatar dari repo MakeHuman
  (`MAKEHUMAN_DIR=path/ke/makehuman python scripts/build_avatar.py`).
- Pengguna bisa memilih warna kulit dan rambut (sanggul, pendek) atau hijab di panel profil.

## Tech stack

- Vite + React (JavaScript)
- Tailwind CSS: warna & font ada di `tailwind.config.js`
- React Three Fiber + Drei + Three.js: avatar dan baju 3D
- Zustand: menyimpan ukuran & lemari di localStorage browser

## Struktur

```
src/
  App.jsx            halaman utama (satu halaman + pop-up)
  components/        Header, PanelUkuran, PanelDipakai, Lemari, KartuDetail, ...
  modals/            PopupAwal, PanelEditUkuran, PopupPanduan, PopupTambahBaju
  three/             Viewer (kanvas 3D), bentuk.js (irisan avatar & baju), geometri.js
  lib/               estimasiUkuran.js, cekKecocokan.js, warnaDariFoto.js
  store/             useNgefit.js (state + penyimpanan)
  data/              ukuranTubuh.js (daftar ukuran & panduan ukur), baju.js (jenis, model, bahan, contoh)
```

## Dari temuan informan ke fitur

| Temuan | Fitur |
|---|---|
| Nayla: panjang jeans pas tapi paha sempit; rok tutu menggantung karena model & bahan | Hasil cek **per bagian tubuh**; pilihan **model** dan **bahan** ikut dihitung |
| Firsa: tidak selalu punya meteran, bingung titik ukur high waist, ada toleransi 1–3 cm | **Panduan ukur** + cara tanpa meteran; pilihan **high waist / reguler**; **toleransi** dihitung sebagai rentang |
| Firsa: ingin ukuran detail dan tubuh 3D yang bisa dilihat dari berbagai sudut | 10 ukuran tubuh; avatar 3D dengan sudut **depan, 30°, samping, belakang** |
| Nadine: susah membayangkan ukuran, jangan semua kolom wajib | Hanya **tinggi & berat wajib**; sisanya **diperkirakan otomatis** dan bisa dilengkapi |

## Cara kerja singkat

- `lib/estimasiUkuran.js` memperkirakan ukuran yang dikosongkan dari tinggi & berat (rumus proporsi kasar).
- `lib/cekKecocokan.js` membandingkan size chart dengan ukuran tubuh. Bahan melar boleh sedikit lebih kecil,
  bahan kaku butuh ruang lebih. Panjang celana dibandingkan dengan mata kaki; panjang rok/atasan
  dijelaskan jatuh di mana (lutut, pinggul, dll.).
- `three/bentuk.js` membangun avatar dan baju dari irisan-irisan elips sesuai ukuran, jadi baju selalu
  mengikuti badan pengguna.

## Batasan prototype

- Avatar dan baju berupa bentuk sederhana, belum simulasi kain.
- Foto baju hanya diambil warnanya; bentuk 3D dibuat dari jenis, model, dan size chart.
- Rumus perkiraan ukuran masih kasar dan belum divalidasi dengan data pengukuran nyata.
- Data hanya tersimpan di browser yang dipakai (tanpa akun/login).
