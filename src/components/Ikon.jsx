// Ikon garis sederhana (tanpa library) supaya proyek tetap ringan.
const JALUR = {
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  pensil: 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4',
  tanya: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01',
  putarKiri: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4',
  putarKanan: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4',
  centang: 'M5 12.5l4.5 4.5L19 7.5',
  unggah: 'M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',
  gantungan: 'M12 7a2 2 0 1 1 2 2c-1 .3-2 1-2 2l9 6a1 1 0 0 1-.6 1.8H3.6A1 1 0 0 1 3 17l9-6',
  meteran: 'M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4',
  info: 'M12 8v.01M11 12h1v5h1',
  sampah: 'M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
}

export default function Ikon({ nama, ukuran = 18, tebal = 2, className = '' }) {
  return (
    <svg width={ukuran} height={ukuran} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={tebal} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={JALUR[nama]} />
      {nama === 'tanya' || nama === 'info' ? <circle cx="12" cy="12" r="9.5" /> : null}
    </svg>
  )
}
