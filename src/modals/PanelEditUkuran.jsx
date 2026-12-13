import { useEffect, useRef, useState } from 'react'
import { bacaFoto } from '../lib/warnaDariFoto.js'
import { useNgefit, useUkuran } from '../store/useNgefit.js'
import { KELOMPOK, UKURAN } from '../data/ukuranTubuh.js'
import Ikon from '../components/Ikon.jsx'

const KULIT = ['#F2D3BD', '#E4BC9C', '#D9AE8E', '#B9845F', '#8E5C3E', '#5E3B27']
const RAMBUT = ['#1C1512', '#2A1E17', '#4A3122', '#7A5233']
const HIJAB = ['#B98B82', '#D8C3A5', '#6E7F6B', '#2F3A4F', '#1F1F22', '#E9E4DE']
const GAYA = [
  { id: 'sanggul', label: 'Sanggul' },
  { id: 'pendek', label: 'Pendek' },
  { id: 'hijab', label: 'Hijab' },
  { id: 'tanpa', label: 'Tanpa rambut' },
]

// Panel samping: avatar tetap terlihat dan langsung berubah saat angka diganti.
export default function PanelEditUkuran() {
  const isian = useNgefit((s) => s.isian)
  const nama = useNgefit((s) => s.nama)
  const setNama = useNgefit((s) => s.setNama)
  const foto = useNgefit((s) => s.fotoProfil)
  const setFoto = useNgefit((s) => s.setFotoProfil)
  const inputFoto = useRef(null)
  const warnaKulit = useNgefit((s) => s.warnaKulit)
  const gayaRambut = useNgefit((s) => s.gayaRambut)
  const warnaRambut = useNgefit((s) => s.warnaRambut)
  const warnaHijab = useNgefit((s) => s.warnaHijab)
  const setTampilan = useNgefit((s) => s.setTampilan)
  const [galatFoto, setGalatFoto] = useState('')
  const gantiFoto = async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return setGalatFoto('File harus berupa gambar.')
    try { setFoto((await bacaFoto(file, 200)).foto); setGalatFoto('') } catch (e) { setGalatFoto(e.message) }
  }
  const setUkuran = useNgefit((s) => s.setUkuran)
  const tutup = useNgefit((s) => s.tutupModal)
  const bukaPanduan = useNgefit((s) => s.bukaPanduan)
  const ulang = useNgefit((s) => s.ulangDariAwal)
  const panduanTerbuka = useNgefit((s) => !!s.panduanId)
  const { nilai, perkiraan } = useUkuran()
  const [yakin, setYakin] = useState(false)

  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape' && !panduanTerbuka) tutup() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [tutup, panduanTerbuka])

  const ubah = (u, v) => {
    setUkuran(u.id, v.replace(',', '.').replace(/[^\d.]/g, ''))
  }

  const galat = (u) => {
    const v = Number(isian[u.id])
    if (isian[u.id] === '' || isian[u.id] == null) return u.kelompok === 'wajib' ? 'Wajib diisi.' : null
    if (v < u.min || v > u.max) return `Biasanya antara ${u.min}–${u.max} ${u.satuan}.`
    return null
  }

  const adaGalatWajib = UKURAN.filter((u) => u.kelompok === 'wajib').some((u) => galat(u))

  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      <div className="absolute inset-0 bg-black/10 pointer-events-auto lg:bg-transparent" onClick={() => !adaGalatWajib && tutup()} />
      <aside role="dialog" aria-modal="true" aria-label="Edit ukuran tubuh"
        className="pointer-events-auto absolute right-0 top-0 h-full w-full max-w-[440px] kaca-pekat flex flex-col geser-masuk sm:rounded-l-4xl">
        <div className="flex items-start justify-between gap-3 p-5 sm:p-6 pb-3">
          <div>
            <h2 className="text-[22px] font-bold leading-tight">Profil dan ukuran</h2>
            <p className="text-sm text-redup mt-1">Avatar langsung berubah saat angka diganti. Kosongkan kolom opsional untuk kembali ke perkiraan.</p>
          </div>
          <button type="button" onClick={tutup} disabled={adaGalatWajib} className="w-9 h-9 -mr-2 grid place-items-center rounded-full hover:bg-isian shrink-0 disabled:opacity-30" aria-label="Tutup"><Ikon nama="x" /></button>
        </div>

        <div className="gulir flex-1 overflow-y-auto overflow-x-hidden px-5 sm:px-6 pb-4">
          <section className="mt-1 mb-5">
            <h3 className="text-base font-semibold">Profil</h3>
            <div className="flex items-center gap-4 mt-2">
              <button type="button" onClick={() => inputFoto.current?.click()} className="relative w-16 h-16 rounded-full shrink-0 overflow-hidden group" aria-label="Ganti foto profil">
                {foto ? <img src={foto} alt="" className="w-full h-full object-cover" /> : (
                  <span className="w-full h-full bg-aksen grid place-items-center text-2xl font-extrabold">{(nama || 'K').trim().charAt(0).toUpperCase()}</span>
                )}
                <span className="absolute inset-0 bg-black/45 text-white text-[10px] font-semibold grid place-items-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition">Ganti</span>
              </button>
              <input ref={inputFoto} type="file" accept="image/*" className="hidden" onChange={(e) => { gantiFoto(e.target.files?.[0]); e.target.value = '' }} />
              <div className="flex-1 min-w-0">
                <label htmlFor="u-nama" className="label-kecil">Nama panggilan</label>
                <input id="u-nama" className="input-ukuran mt-1" value={nama} onChange={(e) => setNama(e.target.value.slice(0, 24))} placeholder="Misal: Nayla" />
                {foto && (
                  <button type="button" className="mt-1.5 text-xs font-semibold text-redup hover:text-sempit" onClick={() => setFoto(null)}>Hapus foto</button>
                )}
              </div>
            </div>
            {galatFoto && <p className="text-xs text-sempit mt-2">{galatFoto}</p>}
          </section>

          <section className="mb-5">
            <h3 className="text-base font-semibold">Tampilan avatar</h3>
            <p className="label-kecil mt-0.5">Supaya avatar terasa seperti dirimu. Tidak memengaruhi hasil cek ukuran.</p>
            <p className="label-kecil mt-3 mb-1.5">Warna kulit</p>
            <div className="flex gap-2">
              {KULIT.map((k) => (
                <button key={k} type="button" onClick={() => setTampilan({ warnaKulit: k })} aria-label={`Warna kulit ${k}`} aria-pressed={warnaKulit === k}
                  className={`w-9 h-9 rounded-full border-2 transition ${warnaKulit === k ? 'border-tinta scale-110' : 'border-white/80'}`} style={{ background: k }} />
              ))}
            </div>
            <p className="label-kecil mt-3 mb-1.5">Rambut atau penutup kepala</p>
            <div className="flex flex-wrap gap-1.5">
              {GAYA.map((g) => (
                <button key={g.id} type="button" onClick={() => setTampilan({ gayaRambut: g.id })} aria-pressed={gayaRambut === g.id}
                  className={`chip ${gayaRambut === g.id ? 'chip-aktif' : ''}`}>{g.label}</button>
              ))}
            </div>
            {gayaRambut === 'hijab' ? (
              <div className="flex gap-2 mt-2.5">
                {HIJAB.map((k) => (
                  <button key={k} type="button" onClick={() => setTampilan({ warnaHijab: k })} aria-label={`Warna hijab ${k}`} aria-pressed={warnaHijab === k}
                    className={`w-8 h-8 rounded-full border-2 transition ${warnaHijab === k ? 'border-tinta scale-110' : 'border-white/80'}`} style={{ background: k }} />
                ))}
              </div>
            ) : gayaRambut !== 'tanpa' && (
              <div className="flex gap-2 mt-2.5">
                {RAMBUT.map((k) => (
                  <button key={k} type="button" onClick={() => setTampilan({ warnaRambut: k })} aria-label={`Warna rambut ${k}`} aria-pressed={warnaRambut === k}
                    className={`w-8 h-8 rounded-full border-2 transition ${warnaRambut === k ? 'border-tinta scale-110' : 'border-white/80'}`} style={{ background: k }} />
                ))}
              </div>
            )}
          </section>

          {KELOMPOK.map((k) => (
            <section key={k.id} className="mt-4 first:mt-1">
              <div className="flex items-baseline justify-between">
                <h3 className="text-base font-semibold">{k.judul}</h3>
                <span className="label-kecil">{k.ket}</span>
              </div>
              <div className="mt-2 space-y-3">
                {UKURAN.filter((u) => u.kelompok === k.id).map((u) => {
                  const kira = perkiraan.has(u.id)
                  const g = galat(u)
                  return (
                    <div key={u.id}>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <label htmlFor={`u-${u.id}`} className="text-sm font-medium block">
                            {u.label}
                            {kira && <span className="ml-2 text-[10px] font-bold uppercase tracking-wide text-redup bg-isian rounded-full px-1.5 py-0.5 align-middle">perkiraan</span>}
                          </label>
                          <button type="button" onClick={() => bukaPanduan(u.id)} className="mt-0.5 text-xs font-semibold flex items-center gap-1 text-redup hover:text-tinta" aria-label={`Cara ukur ${u.label.toLowerCase()}`}>
                            <Ikon nama="tanya" ukuran={13} /> cara ukur
                          </button>
                        </div>
                        <div className="relative w-[116px] shrink-0">
                          <input
                            id={`u-${u.id}`}
                            className={`input-ukuran pr-10 text-right ${g ? 'ring-2 ring-sempit' : ''}`}
                            inputMode="decimal"
                            value={isian[u.id] ?? ''}
                            placeholder={kira ? `≈ ${nilai[u.id]}` : ''}
                            onChange={(e) => ubah(u, e.target.value)}
                            aria-invalid={!!g}
                          />
                          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 label-kecil">{u.satuan}</span>
                        </div>
                      </div>
                      {g && <p className="text-xs text-sempit text-right mt-1">{g}</p>}
                    </div>
                  )
                })}
              </div>
            </section>
          ))}

          <div className="mt-6 pt-4 border-t border-black/5">
            {!yakin ? (
              <button type="button" className="text-xs font-semibold text-redup hover:text-sempit flex items-center gap-1.5" onClick={() => setYakin(true)}>
                <Ikon nama="sampah" ukuran={14} /> Hapus semua data dan mulai ulang
              </button>
            ) : (
              <div className="bg-isian rounded-2xl p-3">
                <p className="text-sm">Semua ukuran dan baju di lemari akan dihapus dari browser ini.</p>
                <div className="flex gap-2 mt-2">
                  <button type="button" className="tombol-garis !text-sempit !border-sempit/40" onClick={() => { ulang(); }}>Ya, hapus</button>
                  <button type="button" className="tombol-garis" onClick={() => setYakin(false)}>Batal</button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6 pt-3 border-t border-black/5">
          <button type="button" className="tombol-utama w-full" onClick={tutup} disabled={adaGalatWajib}>Selesai</button>
        </div>
      </aside>
    </div>
  )
}
