import { useMemo, useRef, useState } from 'react'
import Modal from './Modal.jsx'
import { useNgefit } from '../store/useNgefit.js'
import { BAHAN, JENIS, KOLOM, MODEL } from '../data/baju.js'
import { bacaFoto } from '../lib/warnaDariFoto.js'
import Ikon from '../components/Ikon.jsx'

const barisKosong = (jenis, ukuran = '') => ({ ukuran, ...Object.fromEntries(KOLOM[jenis].map((k) => [k.id, ''])) })

function Pilihan({ label, opsi, nilai, onPilih, ket }) {
  return (
    <fieldset className="mt-4">
      <legend className="label-kecil mb-1.5">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {opsi.map((o) => (
          <button key={o.id} type="button" onClick={() => onPilih(o.id)} aria-pressed={nilai === o.id}
            className={`chip ${nilai === o.id ? 'chip-aktif' : ''}`} title={o.ket}>
            {o.label}
          </button>
        ))}
      </div>
      {ket && <p className="label-kecil mt-1.5">{ket}</p>}
    </fieldset>
  )
}

// Tambah atau ganti baju: foto, jenis & model, bahan, size chart, toleransi.
export default function PopupTambahBaju() {
  const editId = useNgefit((s) => s.editBajuId)
  const lemari = useNgefit((s) => s.lemari)
  const simpanBaju = useNgefit((s) => s.simpanBaju)
  const hapusBaju = useNgefit((s) => s.hapusBaju)
  const tutup = useNgefit((s) => s.tutupModal)
  const lama = useMemo(() => lemari.find((b) => b.id === editId), [lemari, editId])

  const [b, setB] = useState(() =>
    lama
      ? { ...lama, sizeChart: lama.sizeChart.map((r) => ({ ...r })) }
      : { id: `baju-${Date.now()}`, nama: '', jenis: 'celana', model: 'lurus', highWaist: true, bahan: 'tidakmelar', warna: '#8A9BB0', foto: null, toleransi: 2, sizeChart: [barisKosong('celana', 'S'), barisKosong('celana', 'M')], ukuranAktif: 'M' },
  )
  const [lebar, setLebar] = useState(false)
  const [memuat, setMemuat] = useState(false)
  const [galat, setGalat] = useState('')
  const [yakinHapus, setYakinHapus] = useState(false)
  const inputFoto = useRef(null)

  const ubah = (patch) => { setB((x) => ({ ...x, ...patch })); setGalat('') }
  const gantiJenis = (jenis) => {
    if (jenis === b.jenis) return
    ubah({
      jenis,
      model: MODEL[jenis][0].id,
      sizeChart: b.sizeChart.map((r) => {
        const baru = barisKosong(jenis, r.ukuran)
        for (const k of KOLOM[jenis]) if (r[k.id] !== undefined) baru[k.id] = r[k.id]
        return baru
      }),
    })
  }

  const ambilFoto = async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return setGalat('File harus berupa gambar (JPG atau PNG).')
    setMemuat(true)
    try {
      const { foto, warna } = await bacaFoto(file)
      ubah({ foto, warna })
    } catch (e) {
      setGalat(e.message)
    } finally {
      setMemuat(false)
    }
  }

  const ubahSel = (i, kol, v) => {
    const sc = b.sizeChart.map((r, j) => (j === i ? { ...r, [kol]: kol === 'ukuran' ? v : v.replace(',', '.').replace(/[^\d.]/g, '') } : r))
    ubah({ sizeChart: sc })
  }

  const kolom = KOLOM[b.jenis]

  const simpan = () => {
    const baris = b.sizeChart
      .map((r, i) => ({ ...r, ukuran: (r.ukuran || '').trim() || `Ukuran ${i + 1}` }))
      .filter((r) => kolom.some((k) => Number(r[k.id]) > 0))
    if (!baris.length) return setGalat('Isi minimal satu baris size chart, misalnya lingkar pinggang dan panjang.')
    const nama = new Set()
    for (const r of baris) {
      if (nama.has(r.ukuran)) return setGalat(`Nama ukuran "${r.ukuran}" dobel. Beri nama berbeda.`)
      nama.add(r.ukuran)
    }
    // kalau toko menulis lebar (LD, LP), lingkar = lebar × 2; panjang tidak dikali
    const sizeChart = baris.map((r) => {
      const o = { ...r }
      for (const k of kolom) {
        const v = Number(o[k.id])
        o[k.id] = v > 0 ? (lebar && k.area !== 'panjang' && k.area !== 'bahu' ? v * 2 : v) : ''
      }
      return o
    })
    const ukuranAktif = sizeChart.some((r) => r.ukuran === b.ukuranAktif) ? b.ukuranAktif : sizeChart[Math.floor(sizeChart.length / 2)].ukuran
    const jenisLabel = JENIS.find((j) => j.id === b.jenis).label
    simpanBaju({ ...b, nama: b.nama.trim() || jenisLabel, sizeChart, ukuranAktif }, true)
    tutup()
  }

  return (
    <Modal onTutup={tutup} label={lama ? 'Edit baju' : 'Tambah baju'} lebar="max-w-[880px]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-bold leading-tight">{lama ? 'Edit baju' : 'Tambah baju'}</h2>
          <p className="text-sm text-redup mt-1">Salin size chart dari halaman online shop. Baju akan langsung dipakaikan ke avatarmu.</p>
        </div>
        <button type="button" onClick={tutup} className="w-9 h-9 -mr-2 grid place-items-center rounded-full hover:bg-isian shrink-0" aria-label="Tutup"><Ikon nama="x" /></button>
      </div>

      <div className="grid md:grid-cols-[260px_minmax(0,1fr)] gap-6 mt-5">
        {/* kolom kiri: foto */}
        <div>
          <button
            type="button"
            onClick={() => inputFoto.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); ambilFoto(e.dataTransfer.files?.[0]) }}
            className="w-full aspect-[4/5] rounded-3xl bg-white/50 border-2 border-dashed border-black/15 hover:border-black/30 transition grid place-items-center overflow-hidden"
          >
            {b.foto ? (
              <img src={b.foto} alt="Foto baju" className="w-full h-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-2 text-sm font-semibold px-6 text-center">
                <Ikon nama="unggah" ukuran={26} />
                {memuat ? 'Memproses…' : 'Unggah foto baju'}
                <span className="label-kecil font-medium">Klik atau seret gambar ke sini</span>
              </span>
            )}
          </button>
          <input ref={inputFoto} type="file" accept="image/*" className="hidden" onChange={(e) => ambilFoto(e.target.files?.[0])} />
          <div className="flex items-center justify-between gap-2 mt-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="color" value={b.warna} onChange={(e) => ubah({ warna: e.target.value })} className="w-9 h-9 rounded-full border-0 bg-transparent cursor-pointer" aria-label="Warna baju" />
              <span className="label-kecil">Warna di avatar</span>
            </label>
            {b.foto && <button type="button" className="text-xs font-semibold text-redup hover:text-tinta" onClick={() => ubah({ foto: null })}>Hapus foto</button>}
          </div>

          <label className="block mt-4">
            <span className="label-kecil">Nama baju</span>
            <input className="input-ukuran mt-1" value={b.nama} onChange={(e) => ubah({ nama: e.target.value })} placeholder="Misal: Jeans biru toko A" maxLength={40} />
          </label>
        </div>

        {/* kolom kanan: detail */}
        <div className="min-w-0">
          <Pilihan label="Jenis" opsi={JENIS} nilai={b.jenis} onPilih={gantiJenis} />
          <Pilihan label="Model" opsi={MODEL[b.jenis]} nilai={b.model} onPilih={(model) => ubah({ model })} />
          {b.jenis === 'celana' && (
            <Pilihan
              label="Tinggi pinggang"
              opsi={[{ id: 'hw', label: 'High waist' }, { id: 'reg', label: 'Reguler' }]}
              nilai={b.highWaist ? 'hw' : 'reg'}
              onPilih={(v) => ubah({ highWaist: v === 'hw' })}
              ket={b.highWaist ? 'Dicocokkan dengan lingkar pinggang paling ramping.' : 'Dicocokkan dengan titik antara pinggang dan pinggul.'}
            />
          )}
          <Pilihan
            label="Bahan"
            opsi={BAHAN}
            nilai={b.bahan}
            onPilih={(bahan) => ubah({ bahan })}
            ket={BAHAN.find((x) => x.id === b.bahan)?.ket}
          />

          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="label-kecil">Size chart dari toko (cm)</span>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={lebar} onChange={(e) => setLebar(e.target.checked)} className="w-4 h-4 accent-tinta" />
                Toko menulis lebar, bukan lingkar (otomatis × 2)
              </label>
            </div>
            <div className="gulir overflow-x-auto -mx-1 px-1">
              <table className="w-full text-sm border-separate border-spacing-y-1.5">
                <thead>
                  <tr className="text-left">
                    <th className="label-kecil font-medium pr-2 w-[90px]">Ukuran</th>
                    {kolom.map((k) => (
                      <th key={k.id} className="label-kecil font-medium px-1 min-w-[92px]">
                        {k.label}{k.opsional && <span className="text-redup/70"> (ops.)</span>}
                      </th>
                    ))}
                    <th className="w-8" />
                  </tr>
                </thead>
                <tbody>
                  {b.sizeChart.map((r, i) => (
                    <tr key={i}>
                      <td className="pr-2"><input className="input-ukuran !px-3 !py-2 font-semibold" value={r.ukuran} onChange={(e) => ubahSel(i, 'ukuran', e.target.value)} placeholder="S" aria-label={`Nama ukuran baris ${i + 1}`} maxLength={10} /></td>
                      {kolom.map((k) => (
                        <td key={k.id} className="px-1"><input className="input-ukuran !px-3 !py-2 text-right" inputMode="decimal" value={r[k.id] ?? ''} onChange={(e) => ubahSel(i, k.id, e.target.value)} placeholder="–" aria-label={`${k.label} ukuran ${r.ukuran || i + 1}`} /></td>
                      ))}
                      <td>
                        <button type="button" disabled={b.sizeChart.length <= 1} onClick={() => ubah({ sizeChart: b.sizeChart.filter((_, j) => j !== i) })} className="w-8 h-8 grid place-items-center rounded-full hover:bg-isian disabled:opacity-25" aria-label="Hapus baris">
                          <Ikon nama="x" ukuran={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" className="tombol-garis !py-1.5 !text-xs mt-1" onClick={() => ubah({ sizeChart: [...b.sizeChart, barisKosong(b.jenis)] })}>+ Tambah ukuran</button>
            <p className="label-kecil mt-2">{b.jenis === 'celana' ? 'Panjang celana: dari pinggang sampai ujung bawah.' : b.jenis === 'rok' ? 'Panjang rok: dari pinggang sampai ujung bawah.' : 'Panjang: dari bahu sampai ujung bawah.'} Kolom yang dikosongkan tidak ikut dicek.</p>
          </div>

          <Pilihan
            label="Toleransi ukuran dari penjual"
            opsi={[0, 1, 2, 3].map((n) => ({ id: n, label: n ? `± ${n} cm` : 'Tidak ada' }))}
            nilai={Number(b.toleransi)}
            onPilih={(toleransi) => ubah({ toleransi })}
            ket="Biasanya tertulis di deskripsi produk, misal “toleransi 1–3 cm”."
          />
        </div>
      </div>

      {galat && <p className="text-sm text-sempit mt-4" role="alert">{galat}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
        <div>
          {lama && !yakinHapus && (
            <button type="button" className="text-sm font-semibold text-redup hover:text-sempit flex items-center gap-1.5" onClick={() => setYakinHapus(true)}><Ikon nama="sampah" ukuran={15} /> Hapus dari lemari</button>
          )}
          {lama && yakinHapus && (
            <span className="flex items-center gap-2 text-sm">Yakin hapus?
              <button type="button" className="tombol-garis !py-1.5 !text-sempit" onClick={() => { hapusBaju(lama.id); tutup() }}>Hapus</button>
              <button type="button" className="tombol-garis !py-1.5" onClick={() => setYakinHapus(false)}>Batal</button>
            </span>
          )}
        </div>
        <div className="flex gap-2 ml-auto">
          <button type="button" className="tombol-garis !py-3" onClick={tutup}>Batal</button>
          <button type="button" className="tombol-utama" onClick={simpan}>Simpan dan pakai</button>
        </div>
      </div>
    </Modal>
  )
}
