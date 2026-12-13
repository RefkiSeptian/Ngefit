import { useState } from 'react'
import Modal from './Modal.jsx'
import { useNgefit } from '../store/useNgefit.js'
import { UKURAN_BY_ID } from '../data/ukuranTubuh.js'

// Hanya tinggi & berat: biar tidak ribet di awal (masukan Nadine).
export default function PopupAwal() {
  const mulai = useNgefit((s) => s.mulai)
  const [nama, setNama] = useState('')
  const [tinggi, setTinggi] = useState('')
  const [berat, setBerat] = useState('')
  const [galat, setGalat] = useState({})

  const kirim = (e) => {
    e.preventDefault()
    const g = {}
    const t = UKURAN_BY_ID.tinggi, b = UKURAN_BY_ID.berat
    if (!(Number(tinggi) >= t.min && Number(tinggi) <= t.max)) g.tinggi = `Isi tinggi antara ${t.min}–${t.max} cm.`
    if (!(Number(berat) >= b.min && Number(berat) <= b.max)) g.berat = `Isi berat antara ${b.min}–${b.max} kg.`
    setGalat(g)
    if (Object.keys(g).length) return
    mulai(nama.trim(), Number(tinggi), Number(berat))
  }

  return (
    <Modal label="Mulai Ngefit" bisaDitutup={false} lebar="max-w-[440px]">
      <form onSubmit={kirim} noValidate>
        <p className="text-[28px] font-extrabold tracking-[-0.02em] leading-none">Ngefit</p>
        <h2 className="text-[22px] font-bold leading-tight mt-5">Halo! Isi dulu tinggi dan berat badanmu</h2>
        <p className="text-sm text-redup mt-1.5">Dari dua angka ini kami bentuk avatar awalmu. Ukuran lain bisa dilengkapi nanti.</p>

        <label className="block mt-5">
          <span className="label-kecil">Nama panggilan (opsional)</span>
          <input className="input-ukuran mt-1" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Misal: Nayla" maxLength={24} />
        </label>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <label className="block">
            <span className="label-kecil">Tinggi badan</span>
            <div className="relative mt-1">
              <input className="input-ukuran pr-10" inputMode="decimal" value={tinggi} onChange={(e) => { setTinggi(e.target.value); setGalat((g) => ({ ...g, tinggi: null })) }} placeholder="158" aria-invalid={!!galat.tinggi} />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 label-kecil">cm</span>
            </div>
            {galat.tinggi && <span className="block text-xs text-sempit mt-1">{galat.tinggi}</span>}
          </label>
          <label className="block">
            <span className="label-kecil">Berat badan</span>
            <div className="relative mt-1">
              <input className="input-ukuran pr-10" inputMode="decimal" value={berat} onChange={(e) => { setBerat(e.target.value); setGalat((g) => ({ ...g, berat: null })) }} placeholder="52" aria-invalid={!!galat.berat} />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 label-kecil">kg</span>
            </div>
            {galat.berat && <span className="block text-xs text-sempit mt-1">{galat.berat}</span>}
          </label>
        </div>
        <button type="submit" className="tombol-utama w-full mt-6">Mulai coba</button>
        <p className="label-kecil text-center mt-3">Datamu hanya tersimpan di browser ini.</p>
      </form>
    </Modal>
  )
}
