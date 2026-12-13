// Jenis, model, bahan, dan kolom size chart untuk tiap jenis baju.

export const JENIS = [
  { id: 'atasan', label: 'Atasan', slot: 'atas' },
  { id: 'celana', label: 'Celana', slot: 'bawah' },
  { id: 'rok', label: 'Rok', slot: 'bawah' },
  { id: 'dress', label: 'Dress', slot: 'penuh' },
]

export const MODEL = {
  atasan: [
    { id: 'pendek', label: 'Lengan pendek' },
    { id: 'panjang', label: 'Lengan panjang' },
    { id: 'tanpa', label: 'Tanpa lengan' },
    { id: 'oversize', label: 'Oversize' },
  ],
  // potongan kaki; tinggi pinggang dipilih terpisah (masukan Firsa soal high waist)
  celana: [
    { id: 'lurus', label: 'Lurus' },
    { id: 'skinny', label: 'Skinny' },
    { id: 'wideleg', label: 'Wide leg' },
  ],
  rok: [
    { id: 'aline', label: 'A-line' },
    { id: 'pensil', label: 'Pensil' },
    { id: 'tutu', label: 'Tutu / mengembang' },
  ],
  dress: [
    { id: 'aline', label: 'A-line' },
    { id: 'lurus', label: 'Lurus' },
  ],
}

// Bahan memengaruhi seberapa sempit masih terasa pas (masukan dari cerita Nayla).
export const BAHAN = [
  { id: 'melar', label: 'Melar', ket: 'Kaos, spandeks, rajut', kelonggaranMin: -4 },
  { id: 'tidakmelar', label: 'Tidak melar', ket: 'Denim, katun, linen', kelonggaranMin: 1 },
  { id: 'kaku', label: 'Kaku / mengembang', ket: 'Tile, organza, kulit', kelonggaranMin: 2 },
]
export const BAHAN_BY_ID = Object.fromEntries(BAHAN.map((b) => [b.id, b]))

// Kolom size chart. `area` menghubungkan kolom ke ukuran tubuh.
export const KOLOM = {
  atasan: [
    { id: 'dada', label: 'Lingkar dada', area: 'dada' },
    { id: 'bahu', label: 'Lebar bahu', area: 'bahu', opsional: true },
    { id: 'lengan', label: 'Lingkar lengan', area: 'lengan', opsional: true },
    { id: 'panjang', label: 'Panjang badan', area: 'panjang' },
  ],
  celana: [
    { id: 'pinggang', label: 'Lingkar pinggang', area: 'pinggang' },
    { id: 'pinggul', label: 'Lingkar pinggul', area: 'pinggul' },
    { id: 'paha', label: 'Lingkar paha', area: 'paha' },
    { id: 'panjang', label: 'Panjang celana', area: 'panjang' },
  ],
  rok: [
    { id: 'pinggang', label: 'Lingkar pinggang', area: 'pinggang' },
    { id: 'pinggul', label: 'Lingkar pinggul', area: 'pinggul', opsional: true },
    { id: 'panjang', label: 'Panjang rok', area: 'panjang' },
  ],
  dress: [
    { id: 'dada', label: 'Lingkar dada', area: 'dada' },
    { id: 'pinggang', label: 'Lingkar pinggang', area: 'pinggang' },
    { id: 'pinggul', label: 'Lingkar pinggul', area: 'pinggul', opsional: true },
    { id: 'panjang', label: 'Panjang dress', area: 'panjang' },
  ],
}

export const NAMA_AREA = {
  dada: 'Dada', pinggang: 'Pinggang', pinggul: 'Pinggul', paha: 'Paha',
  bahu: 'Bahu', lengan: 'Lengan', panjang: 'Panjang',
}

// Baju contoh supaya prototype langsung bisa dicoba.
// Diambil dari cerita informan: jeans & rok tutu (Nayla), kardigan 50–55 cm (Firsa).
export const BAJU_CONTOH = [
  {
    id: 'contoh-jeans',
    nama: 'Celana jeans wide leg',
    jenis: 'celana', model: 'wideleg', highWaist: true, bahan: 'tidakmelar',
    warna: '#5B7FA6', foto: null, contoh: true, toleransi: 2,
    sizeChart: [
      { ukuran: 'S', pinggang: 64, pinggul: 92, paha: 52, panjang: 98 },
      { ukuran: 'M', pinggang: 68, pinggul: 96, paha: 55, panjang: 100 },
      { ukuran: 'L', pinggang: 72, pinggul: 100, paha: 58, panjang: 102 },
    ],
    ukuranAktif: 'M',
  },
  {
    id: 'contoh-tutu',
    nama: 'Rok tutu',
    jenis: 'rok', model: 'tutu', bahan: 'kaku',
    warna: '#E9B8C4', foto: null, contoh: true, toleransi: 3,
    sizeChart: [
      { ukuran: 'All size', pinggang: 66, pinggul: '', panjang: 60 },
    ],
    ukuranAktif: 'All size',
  },
  {
    id: 'contoh-kardigan',
    nama: 'Kardigan rajut',
    jenis: 'atasan', model: 'panjang', bahan: 'melar',
    warna: '#C9B79C', foto: null, contoh: true, toleransi: 2,
    sizeChart: [
      { ukuran: 'S', dada: 88, bahu: 36, lengan: '', panjang: 50 },
      { ukuran: 'M', dada: 94, bahu: 38, lengan: '', panjang: 53 },
      { ukuran: 'L', dada: 100, bahu: 40, lengan: '', panjang: 55 },
    ],
    ukuranAktif: 'M',
  },
]
