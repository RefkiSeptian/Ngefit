import { useHasilDipakai, useNgefit, useUkuran } from '../store/useNgefit.js'
import StatusPil from './StatusPil.jsx'
import Ikon from './Ikon.jsx'

// Kartu yang muncul saat titik di avatar (atau baris hasil) diklik.
export default function KartuDetail() {
  const kartu = useNgefit((s) => s.kartu)
  const setKartu = useNgefit((s) => s.setKartu)
  const bukaModal = useNgefit((s) => s.bukaModal)
  const bukaPanduan = useNgefit((s) => s.bukaPanduan)
  const daftar = useHasilDipakai()
  const { perkiraan } = useUkuran()
  if (!kartu) return null
  const d = daftar.find((x) => x.baju.id === kartu.bajuId)
  const h = d?.aktif?.hasil.find((x) => x.area === kartu.area)
  if (!d || !h) return null

  const lain = d.per
    .filter((p) => p.ukuran !== d.aktif.ukuran)
    .map((p) => ({ ukuran: p.ukuran, h: p.hasil.find((x) => x.area === kartu.area) }))
    .filter((x) => x.h)
  const areaTubuh = kartu.area === 'panjang' ? (d.baju.jenis === 'celana' ? 'kaki' : null) : kartu.area
  const masihKira = areaTubuh && perkiraan.has(areaTubuh)

  return (
    <div className="absolute top-14 right-14 w-[min(300px,calc(100%-7rem))] kaca-pekat rounded-3xl p-4 muncul z-10" role="dialog" aria-label={`Detail ${h.label}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="label-kecil">{d.baju.nama} · ukuran {d.aktif.ukuran}</p>
          <h3 className="text-[22px] font-bold leading-tight mt-0.5">{h.label}</h3>
        </div>
        <button type="button" onClick={() => setKartu(null)} className="w-8 h-8 -mr-1 -mt-1 grid place-items-center rounded-full hover:bg-isian" aria-label="Tutup">
          <Ikon nama="x" ukuran={16} />
        </button>
      </div>
      <div className="mt-2"><StatusPil status={h.status}>{h.teks}</StatusPil></div>
      <p className="text-sm mt-2.5">{h.detail}</p>
      {h.mungkin && <p className="text-sm mt-1.5 text-redup">{h.mungkin}</p>}

      {lain.length > 0 && (
        <div className="mt-3 bg-black/[0.04] rounded-2xl p-3">
          <p className="label-kecil mb-1.5">Kalau pakai ukuran lain</p>
          <ul className="space-y-1.5">
            {lain.map((x) => (
              <li key={x.ukuran} className="flex items-center justify-between text-sm">
                <span className="font-semibold">{x.ukuran}</span>
                <StatusPil status={x.h.status}>{x.h.teks}</StatusPil>
              </li>
            ))}
          </ul>
        </div>
      )}

      {masihKira && (
        <div className="mt-3 border border-dashed border-black/20 rounded-2xl p-3">
          <p className="text-xs">Ukuran {h.label.toLowerCase()} badanmu masih perkiraan. Isi angka aslinya supaya hasilnya lebih akurat.</p>
          <div className="flex gap-2 mt-2">
            <button type="button" className="tombol-garis !py-1.5 !text-xs" onClick={() => bukaModal('ukuran')}>Isi ukuran</button>
            <button type="button" className="tombol-garis !py-1.5 !text-xs" onClick={() => bukaPanduan(areaTubuh)}>Cara ukur</button>
          </div>
        </div>
      )}
    </div>
  )
}
