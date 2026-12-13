import { useHasilDipakai, useNgefit } from '../store/useNgefit.js'
import { BAHAN_BY_ID, JENIS, MODEL } from '../data/baju.js'
import StatusPil from './StatusPil.jsx'
import GambarBaju from './GambarBaju.jsx'
import Ikon from './Ikon.jsx'

function ringkasan(hasil) {
  if (!hasil.length) return 'Size chart belum diisi.'
  const masalah = hasil.filter((h) => h.status !== 'pas' && h.status !== 'info')
  if (!masalah.length) return 'Semua bagian pas.'
  return masalah.map((h) => `${h.label.toLowerCase()} ${h.teks.toLowerCase()}`).join(', ').replace(/^./, (c) => c.toUpperCase()) + '.'
}

export function metaBaju(baju) {
  const jenis = JENIS.find((j) => j.id === baju.jenis)?.label
  const model = MODEL[baju.jenis]?.find((m) => m.id === baju.model)?.label
  const hw = baju.jenis === 'celana' && baju.highWaist ? 'High waist' : null
  return [jenis, hw, model, BAHAN_BY_ID[baju.bahan]?.label].filter(Boolean).join(' · ')
}

function KartuBaju({ baju, per, terbaik, aktif }) {
  const setUkuranAktif = useNgefit((s) => s.setUkuranAktif)
  const lepas = useNgefit((s) => s.lepas)
  const bukaModal = useNgefit((s) => s.bukaModal)
  const setKartu = useNgefit((s) => s.setKartu)
  const kartu = useNgefit((s) => s.kartu)

  return (
    <article className="border-t border-black/5 first:border-0 pt-4 first:pt-0">
      <div className="flex gap-3">
        <GambarBaju baju={baju} ukuran={64} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug">{baju.nama}</h3>
            <div className="flex -mr-1.5 -mt-1 shrink-0">
              <button type="button" className="w-8 h-8 grid place-items-center rounded-full hover:bg-isian" aria-label={`Edit ${baju.nama}`} onClick={() => bukaModal('tambah', { editBajuId: baju.id })}>
                <Ikon nama="pensil" ukuran={16} />
              </button>
              <button type="button" className="w-8 h-8 grid place-items-center rounded-full hover:bg-isian" aria-label={`Lepas ${baju.nama}`} onClick={() => lepas(baju.id)}>
                <Ikon nama="x" ukuran={16} />
              </button>
            </div>
          </div>
          <p className="label-kecil mt-0.5">{metaBaju(baju)}</p>
        </div>
      </div>

      {per.length > 0 && (
        <div className="mt-3">
          <p className="label-kecil mb-1.5">Ukuran</p>
          <div className="flex flex-wrap gap-1.5">
            {per.map((p) => {
              const dipilih = p.ukuran === aktif?.ukuran
              return (
                <button
                  key={p.ukuran}
                  type="button"
                  onClick={() => setUkuranAktif(baju.id, p.ukuran)}
                  className={`relative min-w-[44px] h-9 px-3 rounded-full text-sm font-semibold border transition ${dipilih ? 'bg-tinta text-white border-tinta' : 'bg-white/70 border-black/10 hover:bg-white'}`}
                  aria-pressed={dipilih}
                >
                  {p.ukuran}
                  {p.ukuran === terbaik && per.length > 1 && (
                    <span className="absolute -top-2 -right-1.5 bg-aksen text-tinta text-[10px] font-bold rounded-full px-1.5 leading-4">cocok</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <p className="text-sm mt-3">{ringkasan(aktif?.hasil || [])}</p>

      <ul className="mt-2 divide-y divide-black/5">
        {(aktif?.hasil || []).map((h) => {
          const dipilih = kartu?.bajuId === baju.id && kartu?.area === h.area
          return (
            <li key={h.area}>
              <button
                type="button"
                onClick={() => setKartu(dipilih ? null : { bajuId: baju.id, area: h.area })}
                className={`w-full flex items-center justify-between gap-3 py-2 px-2 -mx-2 rounded-xl text-left transition ${dipilih ? 'bg-white/80' : 'hover:bg-white/60'}`}
              >
                <span className="label-kecil text-tinta/80">{h.label}</span>
                <StatusPil status={h.status}>{h.teks}</StatusPil>
              </button>
            </li>
          )
        })}
      </ul>
      {Number(baju.toleransi) > 0 && (
        <p className="label-kecil mt-2">Toleransi penjual ±{baju.toleransi} cm sudah ikut dihitung.</p>
      )}
    </article>
  )
}

export default function PanelDipakai() {
  const daftar = useHasilDipakai()
  const bukaModal = useNgefit((s) => s.bukaModal)
  return (
    <section className="kartu flex-1 min-h-0 flex flex-col" aria-labelledby="judul-dipakai">
      <h2 id="judul-dipakai" className="text-base font-semibold mb-3">Yang kamu pakai</h2>
      {daftar.length === 0 ? (
        <div className="flex-1 grid place-items-center text-center py-6">
          <div>
            <div className="mx-auto w-12 h-12 rounded-full bg-white/70 grid place-items-center mb-3"><Ikon nama="gantungan" /></div>
            <p className="text-sm font-semibold">Belum ada baju yang dipakai</p>
            <p className="label-kecil mt-1 mb-4">Pilih dari lemari di bawah avatar, atau tambah baju baru.</p>
            <button type="button" className="tombol-utama" onClick={() => bukaModal('tambah')}>+ Tambah baju</button>
          </div>
        </div>
      ) : (
        <div className="gulir flex flex-col gap-4 overflow-y-auto overflow-x-hidden px-2 -mx-2 pr-3">
          {daftar.map((d) => <KartuBaju key={d.baju.id} {...d} />)}
        </div>
      )}
    </section>
  )
}
