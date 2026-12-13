import { useNgefit, useUkuran } from '../store/useNgefit.js'
import { UKURAN } from '../data/ukuranTubuh.js'

const TAMPIL = ['tinggi', 'berat', 'dada', 'pinggang', 'pinggul', 'paha']
const LABEL_PENDEK = { tinggi: 'Tinggi', berat: 'Berat', dada: 'Dada', pinggang: 'Pinggang', pinggul: 'Pinggul', paha: 'Paha' }

export default function PanelUkuran() {
  const { nilai, perkiraan } = useUkuran()
  const bukaModal = useNgefit((s) => s.bukaModal)
  const diisi = UKURAN.length - perkiraan.size
  const persen = Math.round((diisi / UKURAN.length) * 100)

  return (
    <section className="kartu" aria-labelledby="judul-ukuran">
      <div className="flex items-center justify-between mb-3">
        <h2 id="judul-ukuran" className="text-base font-semibold">Ukuran tubuhku</h2>
        <span className="label-kecil">{diisi} dari {UKURAN.length} diisi sendiri</span>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        {TAMPIL.map((id) => {
          const kira = perkiraan.has(id)
          const satuan = id === 'berat' ? 'kg' : 'cm'
          return (
            <div key={id} className="flex items-center justify-between gap-2">
              <span className="label-kecil">{LABEL_PENDEK[id]}</span>
              <span className={`pil-isian angka min-w-[76px] text-right ${kira ? 'text-redup' : ''}`} title={kira ? 'Perkiraan dari tinggi & berat' : 'Diisi sendiri'}>
                {kira ? '≈ ' : ''}{nilai[id]} {satuan}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-4">
        <div className="h-1.5 rounded-full bg-black/[0.07] overflow-hidden">
          <div className="h-full bg-tinta rounded-full transition-all" style={{ width: `${persen}%` }} />
        </div>
        <p className="label-kecil mt-1.5">
          {perkiraan.size ? 'Angka berawalan ≈ masih perkiraan. Makin lengkap, makin akurat.' : 'Semua ukuran diisi sendiri. Mantap!'}
        </p>
      </div>

      <button type="button" className="tombol-utama w-full mt-4" onClick={() => bukaModal('ukuran')}>
        Edit ukuran
      </button>
    </section>
  )
}
