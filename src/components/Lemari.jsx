import { useNgefit } from '../store/useNgefit.js'
import GambarBaju from './GambarBaju.jsx'
import Ikon from './Ikon.jsx'

// "On a hanger" versi Ngefit: klik baju untuk memakai / mengganti,
// kotak kuning untuk menambah baju baru.
export default function Lemari() {
  const lemari = useNgefit((s) => s.lemari)
  const dipakai = useNgefit((s) => s.dipakai)
  const pakai = useNgefit((s) => s.pakai)
  const lepas = useNgefit((s) => s.lepas)
  const bukaModal = useNgefit((s) => s.bukaModal)
  const sedangDipakai = (id) => dipakai.atas === id || dipakai.bawah === id

  return (
    <div className="kaca rounded-3xl p-3 sm:p-4">
      <div className="flex items-center justify-between mb-2 px-1">
        <h2 className="text-sm font-semibold">Lemari</h2>
        <span className="label-kecil hidden sm:inline">Klik untuk memakai · baju di bagian yang sama akan diganti</span>
      </div>
      <div className="gulir flex gap-2.5 overflow-x-auto overflow-y-hidden pb-1.5 snap-x">
        <button
          type="button"
          onClick={() => bukaModal('tambah')}
          className="snap-start shrink-0 w-[84px] h-[96px] rounded-2xl bg-aksen flex flex-col items-center justify-center gap-1 text-xs font-semibold hover:brightness-95 transition"
        >
          <Ikon nama="plus" ukuran={22} />
          Tambah baju
        </button>
        {lemari.length === 0 && (
          <p className="self-center text-sm text-redup px-2 max-w-xs">Lemarimu masih kosong. Tambahkan baju yang ingin kamu beli, lengkap dengan size chart dari tokonya.</p>
        )}
        {lemari.map((b) => {
          const aktif = sedangDipakai(b.id)
          return (
            <div key={b.id} className="snap-start shrink-0 relative group">
              <button
                type="button"
                onClick={() => (aktif ? lepas(b.id) : pakai(b.id))}
                aria-pressed={aktif}
                title={aktif ? 'Klik untuk melepas' : 'Klik untuk memakai'}
                className={`w-[84px] h-[96px] rounded-2xl p-1.5 flex flex-col items-center gap-1 border-2 transition ${aktif ? 'border-tinta bg-white/90' : 'border-white/60 bg-white/55 hover:bg-white/80'}`}
              >
                <GambarBaju baju={b} ukuran={58} />
                <span className="text-[11px] font-medium leading-tight line-clamp-1 w-full text-center">{b.nama}</span>
              </button>
              {aktif && (
                <span className="absolute top-1 left-1 w-5 h-5 rounded-full bg-tinta text-white grid place-items-center"><Ikon nama="centang" ukuran={12} tebal={3} /></span>
              )}
              <button
                type="button"
                onClick={() => bukaModal('tambah', { editBajuId: b.id })}
                className="absolute bottom-7 right-1 w-6 h-6 rounded-full bg-white shadow grid place-items-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
                aria-label={`Edit ${b.nama}`}
              >
                <Ikon nama="pensil" ukuran={12} />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
