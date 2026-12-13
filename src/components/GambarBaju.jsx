// Thumbnail baju: foto kalau ada, kalau tidak kotak warna dengan siluet jenisnya.
const SILUET = {
  atasan: 'M8 4l-5 3 2 5 3-1v10h8V11l3 1 2-5-5-3c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z',
  celana: 'M6 3h12l1 18h-5l-2-11-2 11H5z',
  rok: 'M7 4h10l4 16H3z',
  dress: 'M9 3h6l-1 5 5 13H5l5-13z',
}

export default function GambarBaju({ baju, ukuran = 56, className = '' }) {
  if (baju.foto) {
    return <img src={baju.foto} alt="" className={`object-cover rounded-2xl bg-white/60 ${className}`} style={{ width: ukuran, height: ukuran }} />
  }
  return (
    <div className={`rounded-2xl grid place-items-center bg-white/60 ${className}`} style={{ width: ukuran, height: ukuran }}>
      <svg viewBox="0 0 24 24" width={ukuran * 0.62} height={ukuran * 0.62} aria-hidden="true">
        <path d={SILUET[baju.jenis]} fill={baju.warna} stroke="rgba(0,0,0,.25)" strokeWidth="0.6" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
