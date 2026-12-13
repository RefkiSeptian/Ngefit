import Modal from './Modal.jsx'
import SiluetPanduan from './SiluetPanduan.jsx'
import { useNgefit } from '../store/useNgefit.js'
import { UKURAN_BY_ID } from '../data/ukuranTubuh.js'
import Ikon from '../components/Ikon.jsx'

// Panduan cara mengukur + alternatif tanpa meteran (masukan Firsa).
export default function PopupPanduan() {
  const id = useNgefit((s) => s.panduanId)
  const tutup = useNgefit((s) => s.tutupPanduan)
  const u = UKURAN_BY_ID[id]
  if (!u) return null
  return (
    <Modal onTutup={tutup} label={u.panduan.judul} lebar="max-w-[560px]" z="z-[60]">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[22px] font-bold leading-tight">{u.panduan.judul}</h2>
        <button type="button" onClick={tutup} className="w-9 h-9 -mr-2 -mt-1 grid place-items-center rounded-full hover:bg-isian shrink-0" aria-label="Tutup"><Ikon nama="x" /></button>
      </div>
      <div className="grid sm:grid-cols-[150px_minmax(0,1fr)] gap-5 mt-4">
        <div className="h-[260px] bg-white/60 rounded-3xl grid place-items-center p-3"><SiluetPanduan id={id} /></div>
        <div>
          <ol className="space-y-2.5">
            {u.panduan.langkah.map((l, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="w-6 h-6 shrink-0 rounded-full bg-aksen grid place-items-center text-xs font-bold">{i + 1}</span>
                <span className="pt-0.5">{l}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 bg-black/[0.04] rounded-2xl p-3.5">
            <p className="text-sm font-semibold flex items-center gap-2"><Ikon nama="meteran" ukuran={16} /> Tidak punya meteran?</p>
            <p className="text-sm mt-1">{u.panduan.tanpaMeteran}</p>
          </div>
        </div>
      </div>
      <button type="button" className="tombol-utama w-full mt-5" onClick={tutup}>Mengerti</button>
    </Modal>
  )
}
