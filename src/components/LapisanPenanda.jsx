import { useNgefit } from '../store/useNgefit.js'
import { useBentukDipakai } from '../three/useBentukDipakai.js'
import { WARNA_STATUS } from '../lib/cekKecocokan.js'
import { NAMA_AREA } from '../data/baju.js'

// Titik-titik di tubuh avatar. Posisinya digerakkan oleh kanvas 3D.
export default function LapisanPenanda() {
  const { penanda } = useBentukDipakai()
  const kartu = useNgefit((s) => s.kartu)
  const setKartu = useNgefit((s) => s.setKartu)
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {penanda.map((p) => {
        const aktif = kartu?.bajuId === p.bajuId && kartu?.area === p.area
        const warna = WARNA_STATUS[p.hasil.status]
        // tanpa titik: warna status langsung jadi warna pil
        const gaya = aktif
          ? { background: warna, color: '#fff', borderColor: warna }
          : { background: `color-mix(in srgb, ${warna} 16%, rgba(255,255,255,0.82))`, color: warna, borderColor: `color-mix(in srgb, ${warna} 30%, white)` }
        return (
          <button
            key={p.id}
            id={`pn-${p.id}`}
            type="button"
            style={{ opacity: 0, ...gaya }}
            onClick={() => setKartu(aktif ? null : { bajuId: p.bajuId, area: p.area })}
            className={`absolute left-0 top-0 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md whitespace-nowrap border backdrop-blur-md transition-[opacity,background-color] ${aktif ? 'z-10' : ''}`}
            aria-label={`${NAMA_AREA[p.area]}: ${p.hasil.teks}`}
          >
            {NAMA_AREA[p.area]}
            {p.jenis && p.area === 'panjang' && <span className="font-medium opacity-70">· {p.jenis}</span>}
          </button>
        )
      })}
    </div>
  )
}
