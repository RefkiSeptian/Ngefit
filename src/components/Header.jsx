import { useNgefit } from '../store/useNgefit.js'

export default function Header() {
  const nama = useNgefit((s) => s.nama)
  const foto = useNgefit((s) => s.fotoProfil)
  const bukaModal = useNgefit((s) => s.bukaModal)
  return (
    <header className="flex items-center justify-between gap-4 px-1">
      <div className="flex items-baseline gap-3 min-w-0">
        <h1 className="text-[28px] font-extrabold tracking-[-0.02em] leading-none">Ngefit</h1>
        <p className="hidden sm:block text-sm text-redup truncate">Ngefit dulu di badanmu sendiri, baru checkout.</p>
      </div>
      <button type="button" onClick={() => bukaModal('ukuran')} className="kaca-kecil flex items-center gap-2 rounded-full pl-1.5 pr-4 py-1.5 text-sm font-semibold hover:bg-white/80 transition">
        {foto ? (
          <img src={foto} alt="" className="w-8 h-8 rounded-full object-cover" />
        ) : (
          <span className="w-8 h-8 rounded-full bg-aksen grid place-items-center font-extrabold">{(nama || 'K').trim().charAt(0).toUpperCase()}</span>
        )}
        <span className="max-w-[10rem] truncate">{nama || 'Kamu'}</span>
      </button>
    </header>
  )
}
