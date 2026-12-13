import { Suspense, lazy, useRef } from 'react'
import { useBajuDipakai, useNgefit } from './store/useNgefit.js'
import Header from './components/Header.jsx'
import PanelUkuran from './components/PanelUkuran.jsx'
import PanelDipakai from './components/PanelDipakai.jsx'
import Lemari from './components/Lemari.jsx'
import KartuDetail from './components/KartuDetail.jsx'
import LapisanPenanda from './components/LapisanPenanda.jsx'
import { KontrolAtas, KontrolSamping, SudutPandang } from './components/KontrolViewer.jsx'
import PopupAwal from './modals/PopupAwal.jsx'
import PanelEditUkuran from './modals/PanelEditUkuran.jsx'
import PopupPanduan from './modals/PopupPanduan.jsx'
import PopupTambahBaju from './modals/PopupTambahBaju.jsx'

const Viewer = lazy(() => import('./three/Viewer.jsx'))

export default function App() {
  const sudahMulai = useNgefit((s) => s.sudahMulai)
  const modal = useNgefit((s) => s.modal)
  const panduanId = useNgefit((s) => s.panduanId)
  const editBajuId = useNgefit((s) => s.editBajuId)
  const dipakai = useBajuDipakai()
  const jumlahBaju = useNgefit((s) => s.lemari.length)
  const kontrolRef = useRef(null)

  return (
    <div className="min-h-full p-3 sm:p-5">
      <div className="max-w-[1400px] mx-auto flex flex-col gap-4">
        <Header />

        <main className="grid lg:grid-cols-[minmax(0,1fr)_390px] gap-4">
          {/* ruang coba: avatar 3D + lemari */}
          <section className="relative rounded-4xl kaca !bg-white/35 overflow-hidden h-[78vh] min-h-[560px] lg:h-[calc(100vh-108px)] lg:min-h-[640px]" aria-label="Ruang coba avatar 3D">
            <div className="absolute inset-x-0 top-0 bottom-[196px]">
              <Suspense fallback={<div className="h-full grid place-items-center text-sm text-redup">Menyiapkan avatar…</div>}>
                <Viewer kontrolRef={kontrolRef} />
              </Suspense>
              <LapisanPenanda />
            </div>
            <KontrolAtas />
            <KontrolSamping />
            {dipakai.length === 0 && (
              <p className="absolute top-14 left-1/2 -translate-x-1/2 bg-white/90 rounded-full px-4 py-2 text-sm font-semibold shadow-sm whitespace-nowrap">{jumlahBaju ? 'Pilih baju dari lemari di bawah' : 'Tambah baju pertamamu dari lemari di bawah'}</p>
            )}
            <KartuDetail />
            <div className="absolute inset-x-3 bottom-3 flex flex-col gap-3">
              <SudutPandang kontrolRef={kontrolRef} />
              <Lemari />
            </div>
          </section>

          <aside className="flex flex-col gap-4 lg:h-[calc(100vh-108px)] lg:min-h-[640px]">
            <PanelUkuran />
            <PanelDipakai />
          </aside>
        </main>

      </div>

      {!sudahMulai && <PopupAwal />}
      {modal === 'ukuran' && <PanelEditUkuran />}
      {modal === 'tambah' && <PopupTambahBaju key={editBajuId || 'baru'} />}
      {panduanId && <PopupPanduan />}
    </div>
  )
}
