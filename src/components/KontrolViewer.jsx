import { useNgefit } from '../store/useNgefit.js'
import StatusPil, { LEGENDA } from './StatusPil.jsx'
import Ikon from './Ikon.jsx'

const SUDUT = [
  { label: 'Depan', nilai: 0 },
  { label: '30°', nilai: Math.PI / 6 },
  { label: 'Samping', nilai: Math.PI / 2 },
  { label: 'Belakang', nilai: Math.PI },
]

export function KontrolAtas() {
  const peta = useNgefit((s) => s.petaWarna)
  const setPeta = useNgefit((s) => s.setPetaWarna)
  return (
    <div className="absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
      <div className="flex flex-wrap gap-1.5 pointer-events-auto">
        {LEGENDA.map((l) => (
          <span key={l.status} className="rounded-full backdrop-blur-md">
            <StatusPil status={l.status}>{l.label}</StatusPil>
          </span>
        ))}
      </div>
      <label className="kaca-kecil pointer-events-auto flex items-center gap-2 rounded-full pl-3 pr-1.5 py-1 text-[11px] font-semibold cursor-pointer select-none">
        Warnai baju per bagian
        <input type="checkbox" className="sr-only peer" checked={peta} onChange={(e) => setPeta(e.target.checked)} />
        <span className="w-8 h-5 rounded-full bg-black/15 peer-checked:bg-tinta relative transition after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-3" />
      </label>
    </div>
  )
}

export function KontrolSamping() {
  const sudut = useNgefit((s) => s.sudut)
  const setSudut = useNgefit((s) => s.setSudut)
  const zoom = useNgefit((s) => s.zoom)
  const setZoom = useNgefit((s) => s.setZoom)
  return (
    <>
      <div className="absolute left-3 top-[42%] -translate-y-1/2 flex flex-col gap-2">
        <button type="button" className="tombol-ikon" onClick={() => setZoom(zoom + 0.15)} aria-label="Perbesar"><Ikon nama="plus" /></button>
        <button type="button" className="tombol-ikon" onClick={() => setZoom(zoom - 0.15)} aria-label="Perkecil"><Ikon nama="minus" /></button>
      </div>
      <div className="absolute right-3 top-[42%] -translate-y-1/2 flex flex-col gap-2">
        <button type="button" className="tombol-ikon" onClick={() => setSudut(sudut - Math.PI / 6)} aria-label="Putar ke kiri 30 derajat"><Ikon nama="putarKiri" /></button>
        <button type="button" className="tombol-ikon" onClick={() => setSudut(sudut + Math.PI / 6)} aria-label="Putar ke kanan 30 derajat"><Ikon nama="putarKanan" /></button>
      </div>
    </>
  )
}

export function SudutPandang({ kontrolRef }) {
  const sudut = useNgefit((s) => s.sudut)
  const setSudut = useNgefit((s) => s.setSudut)
  const keSudut = (v) => {
    // ambil putaran terdekat supaya avatar tidak berputar berkali-kali
    setSudut(v + 2 * Math.PI * Math.round((sudut - v) / (2 * Math.PI)))
    kontrolRef.current?.reset?.()
  }
  return (
      <div className="flex justify-center">
        <div className="kaca-kecil flex gap-1 rounded-full p-1" role="group" aria-label="Sudut pandang">
          {SUDUT.map((s) => {
            const aktif = Math.abs(((sudut % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - s.nilai) < 0.01
            return (
              <button key={s.label} type="button" onClick={() => keSudut(s.nilai)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${aktif ? 'bg-tinta text-white' : 'hover:bg-white/70'}`}>
                {s.label}
              </button>
            )
          })}
        </div>
      </div>
  )
}
