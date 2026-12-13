// Daftar ukuran tubuh yang bisa diisi pengguna.
// Hanya tinggi & berat yang wajib (masukan Nadine); sisanya opsional dan
// akan diperkirakan kalau dikosongkan.
// `panduan` dipakai di pop-up "cara ukur" (masukan Firsa).

export const KELOMPOK = [
  { id: 'wajib', judul: 'Wajib', ket: 'Cukup dua ini untuk mulai.' },
  { id: 'atas', judul: 'Opsional: badan atas', ket: 'Untuk atasan dan dress.' },
  { id: 'bawah', judul: 'Opsional: badan bawah', ket: 'Untuk celana dan rok.' },
]

export const UKURAN = [
  {
    id: 'tinggi', label: 'Tinggi badan', satuan: 'cm', kelompok: 'wajib', min: 120, max: 210,
    panduan: {
      judul: 'Cara ukur tinggi badan',
      langkah: [
        'Berdiri tegak tanpa alas kaki, punggung menempel ke dinding.',
        'Letakkan buku di atas kepala, rapat ke dinding, lalu tandai.',
        'Ukur dari lantai sampai tanda.',
      ],
      tanpaMeteran: 'Pakai angka dari KTP atau hasil cek kesehatan terakhir.',
    },
  },
  {
    id: 'berat', label: 'Berat badan', satuan: 'kg', kelompok: 'wajib', min: 30, max: 180,
    panduan: {
      judul: 'Berat badan',
      langkah: ['Timbang pagi hari sebelum makan, dengan pakaian ringan.'],
      tanpaMeteran: 'Perkiraan terdekat juga tidak apa-apa.',
    },
  },
  {
    id: 'dada', label: 'Lingkar dada', satuan: 'cm', kelompok: 'atas', min: 60, max: 160,
    panduan: {
      judul: 'Cara ukur lingkar dada',
      langkah: [
        'Lingkarkan meteran di bagian dada paling menonjol.',
        'Jaga meteran tetap lurus sejajar lantai, lewat bawah ketiak.',
        'Jangan ditarik terlalu kencang; tarik napas biasa.',
      ],
      tanpaMeteran: 'Lingkarkan tali, tandai pertemuannya, lalu ukur talinya dengan penggaris.',
    },
  },
  {
    id: 'pinggang', label: 'Lingkar pinggang', satuan: 'cm', kelompok: 'atas', min: 45, max: 160,
    panduan: {
      judul: 'Cara ukur lingkar pinggang',
      langkah: [
        'Cari bagian badan paling ramping, biasanya sedikit di atas pusar.',
        'Lingkarkan meteran di situ, sejajar lantai.',
        'Untuk celana high waist, pakai ukuran ini sebagai acuan.',
      ],
      tanpaMeteran: 'Ukur bagian pinggang celana yang pas di badanmu (lebar × 2).',
    },
  },
  {
    id: 'bahu', label: 'Lebar bahu', satuan: 'cm', kelompok: 'atas', min: 28, max: 60,
    panduan: {
      judul: 'Cara ukur lebar bahu',
      langkah: [
        'Ukur dari ujung bahu kiri ke ujung bahu kanan, lewat belakang leher.',
        'Ujung bahu adalah tulang yang menonjol di atas lengan.',
      ],
      tanpaMeteran: 'Bentangkan kaos yang pas, ukur jarak antar jahitan bahunya.',
    },
  },
  {
    id: 'lengan', label: 'Lingkar lengan atas', satuan: 'cm', kelompok: 'atas', min: 18, max: 55,
    panduan: {
      judul: 'Cara ukur lingkar lengan atas',
      langkah: [
        'Biarkan lengan lemas di samping badan.',
        'Lingkarkan meteran di bagian lengan atas paling besar.',
      ],
      tanpaMeteran: 'Ukur lengan kaos yang pas (lebar lengan × 2).',
    },
  },
  {
    id: 'pinggul', label: 'Lingkar pinggul', satuan: 'cm', kelompok: 'bawah', min: 60, max: 170,
    panduan: {
      judul: 'Cara ukur lingkar pinggul',
      langkah: [
        'Berdiri dengan kaki rapat.',
        'Lingkarkan meteran di bagian bokong paling menonjol.',
        'Untuk celana biasa (bukan high waist), titik ini yang paling menentukan.',
      ],
      tanpaMeteran: 'Ukur bagian pinggul celana yang pas (lebar × 2).',
    },
  },
  {
    id: 'paha', label: 'Lingkar paha', satuan: 'cm', kelompok: 'bawah', min: 35, max: 95,
    panduan: {
      judul: 'Cara ukur lingkar paha',
      langkah: [
        'Berdiri dengan berat badan seimbang di kedua kaki.',
        'Lingkarkan meteran di bagian paha paling besar, sekitar 2–3 cm di bawah selangkangan.',
      ],
      tanpaMeteran: 'Ukur paha celana yang pas: lebar paha celana × 2.',
    },
  },
  {
    id: 'betis', label: 'Lingkar betis', satuan: 'cm', kelompok: 'bawah', min: 22, max: 60,
    panduan: {
      judul: 'Cara ukur lingkar betis',
      langkah: ['Lingkarkan meteran di bagian betis paling besar.'],
      tanpaMeteran: 'Lingkarkan tali, tandai, lalu ukur dengan penggaris.',
    },
  },
  {
    id: 'kaki', label: 'Panjang kaki dalam', satuan: 'cm', kelompok: 'bawah', min: 50, max: 110,
    panduan: {
      judul: 'Cara ukur panjang kaki dalam',
      langkah: [
        'Berdiri tanpa alas kaki.',
        'Ukur dari selangkangan lurus turun sampai lantai.',
        'Angka ini menentukan apakah celana akan kepanjangan.',
      ],
      tanpaMeteran: 'Ukur jahitan dalam celana yang panjangnya pas, dari selangkangan sampai ujung bawah.',
    },
  },
]

export const UKURAN_BY_ID = Object.fromEntries(UKURAN.map((u) => [u.id, u]))

// posisi garis panduan pada siluet (0 = atas kepala, 1 = telapak kaki)
export const POSISI_PANDUAN = {
  tinggi: { tipe: 'tinggi' },
  berat: { tipe: 'berat' },
  dada: { y: 0.27, lebar: 0.36 },
  pinggang: { y: 0.37, lebar: 0.28 },
  bahu: { y: 0.185, lebar: 0.44, tipe: 'lebar' },
  lengan: { y: 0.27, lebar: 0.09, x: 0.23 },
  pinggul: { y: 0.47, lebar: 0.38 },
  paha: { y: 0.56, lebar: 0.16, x: 0.1 },
  betis: { y: 0.77, lebar: 0.11, x: 0.09 },
  kaki: { tipe: 'kaki' },
}
