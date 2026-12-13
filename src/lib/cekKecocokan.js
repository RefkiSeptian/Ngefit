// Membandingkan ukuran baju (size chart) dengan ukuran tubuh, per bagian.
// Hasilnya bukan cuma "ukuran M cocok", tapi per area: pinggang pas,
// paha sempit, panjang lebih — sesuai pengalaman Nayla dengan jeans.

import { BAHAN_BY_ID, KOLOM, NAMA_AREA } from '../data/baju.js'
import { titikTubuh } from './estimasiUkuran.js'

// Kelonggaran maksimal (cm) sebelum dianggap longgar.
const BATAS_LONGGAR = { dada: 14, pinggang: 8, pinggul: 14, paha: 12, lengan: 10 }

const bulat = (n) => Math.round(Math.abs(n))

// Tinggi tali pinggang & ukuran tubuh yang dipakai sebagai acuan pinggang.
export function acuanPinggang(baju, u, titik) {
  if (baju.jenis === 'celana' && !baju.highWaist) {
    return {
      lingkar: u.pinggang + 0.4 * (u.pinggul - u.pinggang),
      tinggi: titik.pinggang - 0.4 * (titik.pinggang - titik.pinggul),
      ket: 'Celana reguler duduk di antara pinggang dan pinggul.',
    }
  }
  return {
    lingkar: u.pinggang,
    tinggi: titik.pinggang,
    ket: baju.jenis === 'celana' ? 'High waist: diukur di pinggang paling ramping.' : null,
  }
}

function cekLingkar(area, garmen, badan, baju, tol) {
  const bahan = BAHAN_BY_ID[baju.bahan] || BAHAN_BY_ID.tidakmelar
  const min = baju.bahan === 'melar' ? -0.05 * badan : bahan.kelonggaranMin
  let batas = BATAS_LONGGAR[area] ?? 12
  const s = garmen - badan
  const longgarSengaja =
    (baju.model === 'oversize' && (area === 'dada' || area === 'lengan')) ||
    (baju.model === 'wideleg' && area === 'paha') ||
    ((baju.model === 'aline' || baju.model === 'tutu') && area === 'pinggul')

  const dasar = { area, label: NAMA_AREA[area], garmen, badan: Math.round(badan), selisih: s }

  if (s < min) {
    const kurang = Math.max(1, bulat(min - s))
    return {
      ...dasar, status: 'sempit', teks: `Sempit ${kurang} cm`, skor: kurang * 3,
      detail: `Baju ${garmen} cm, badanmu ${Math.round(badan)} cm. Untuk bahan ${bahan.label.toLowerCase()}, butuh setidaknya ${kurang} cm lagi.`,
      mungkin: s + tol >= min ? `Dengan toleransi penjual ±${tol} cm, bisa jadi pas.` : null,
    }
  }
  if (s > batas) {
    if (longgarSengaja) {
      return {
        ...dasar, status: 'pas', teks: 'Longgar sesuai model', skor: 0,
        detail: `Ada ruang ${bulat(s)} cm. Untuk model ini, longgar memang disengaja.`, mungkin: null,
      }
    }
    return {
      ...dasar, status: 'longgar', teks: `Longgar ${bulat(s - batas)} cm`, skor: (s - batas),
      detail: `Baju ${garmen} cm, badanmu ${Math.round(badan)} cm: ada ruang ${bulat(s)} cm, ${bulat(s - batas)} cm lebih dari biasanya.`,
      mungkin: s - tol <= batas ? `Dengan toleransi penjual ±${tol} cm, bisa jadi pas.` : null,
    }
  }
  return {
    ...dasar, status: 'pas', teks: 'Pas', skor: 0,
    detail: s >= 0 ? `Ada ruang ${bulat(s)} cm dari badanmu.` : `Lebih kecil ${bulat(s)} cm dari badan, tapi bahannya melar.`,
    mungkin: s - tol < min ? `Toleransi ±${tol} cm: bisa jadi agak sempit.` : null,
  }
}

function cekBahu(garmen, badan, baju) {
  const s = garmen - badan
  const dasar = { area: 'bahu', label: 'Bahu', garmen, badan: Math.round(badan), selisih: s, mungkin: null }
  if (s < -1.5) return { ...dasar, status: 'sempit', teks: `Sempit ${bulat(s)} cm`, skor: bulat(s) * 2, detail: `Jahitan bahu ${bulat(s)} cm lebih sempit dari bahumu; bisa terasa tertarik saat bergerak.` }
  if (s > 3 && baju.model !== 'oversize') return { ...dasar, status: 'longgar', teks: `Turun ${bulat(s / 2)} cm`, skor: s / 2, detail: `Jahitan bahu jatuh sekitar ${bulat(s / 2)} cm di bawah ujung bahu.` }
  return { ...dasar, status: 'pas', teks: 'Pas', skor: 0, detail: 'Jahitan bahu jatuh di ujung bahu.' }
}

function posisiUjung(ujung, titik) {
  const d = (a) => Math.round(a)
  if (ujung <= 0) return { teks: 'Menyentuh lantai', detail: `Ujungnya menyentuh lantai, lebih ${d(-ujung)} cm.` }
  if (ujung < titik.mataKaki + 3) return { teks: 'Semata kaki', detail: 'Ujungnya jatuh di mata kaki.' }
  if (ujung < titik.betis - 3) return { teks: 'Di bawah betis', detail: `Ujungnya ${d(ujung - titik.mataKaki)} cm di atas mata kaki.` }
  if (ujung < titik.lutut - 3) return { teks: 'Di betis', detail: `Ujungnya ${d(titik.lutut - ujung)} cm di bawah lutut.` }
  if (ujung <= titik.lutut + 3) return { teks: 'Di lutut', detail: 'Ujungnya jatuh tepat di lutut.' }
  if (ujung < titik.selangkangan - 8) return { teks: `${d(ujung - titik.lutut)} cm di atas lutut`, detail: `Ujungnya ${d(ujung - titik.lutut)} cm di atas lutut.` }
  if (ujung < titik.selangkangan + 2) return { teks: 'Sampai pangkal paha', detail: 'Ujungnya jatuh di pangkal paha, menutupi bokong.' }
  if (ujung < titik.pinggul - 2) return { teks: 'Menutup bokong', detail: 'Ujungnya menutupi bokong.' }
  if (ujung < titik.pinggul + 4) return { teks: 'Di pinggul', detail: 'Ujungnya jatuh di pinggul.' }
  if (ujung < titik.pinggang - 3) return { teks: 'Antara pinggang–pinggul', detail: 'Ujungnya jatuh di antara pinggang dan pinggul.' }
  if (ujung <= titik.pinggang + 3) return { teks: 'Di pinggang', detail: 'Ujungnya jatuh di pinggang.' }
  return { teks: 'Crop', detail: `Ujungnya ${d(ujung - titik.pinggang)} cm di atas pinggang.` }
}

function cekPanjang(baju, panjang, u, titik) {
  const dasar = { area: 'panjang', label: 'Panjang', garmen: panjang, mungkin: null }
  if (baju.jenis === 'celana') {
    const pinggang = acuanPinggang(baju, u, titik)
    const target = pinggang.tinggi - titik.mataKaki
    const d = panjang - target
    const ujung = pinggang.tinggi - panjang
    if (Math.abs(d) <= 3) return { ...dasar, status: 'pas', teks: 'Pas di mata kaki', skor: 0, ujung, detail: 'Ujung celana jatuh di mata kaki.' }
    if (d > 3) return { ...dasar, status: 'panjang', teks: `Lebih ${bulat(d)} cm`, skor: d * 0.6, ujung, detail: `Ujung celana ${bulat(d)} cm di bawah mata kaki; bisa menumpuk atau perlu dipotong.` }
    return { ...dasar, status: 'panjang', teks: `Kurang ${bulat(d)} cm`, skor: -d * 0.4, ujung, detail: `Ujung celana ${bulat(d)} cm di atas mata kaki. Wajar kalau modelnya memang cropped.` }
  }
  const atas = baju.jenis === 'rok' ? acuanPinggang(baju, u, titik).tinggi : titik.bahu
  const ujung = atas - panjang
  const p = posisiUjung(ujung, titik)
  const status = ujung <= 0 ? 'panjang' : 'info'
  return { ...dasar, status, teks: p.teks, skor: ujung <= 0 ? -ujung * 0.6 : 0, ujung, detail: p.detail }
}

/** Cek satu baris size chart. */
export function cekBaris(baju, baris, u, titikAvatar = null) {
  const titik = titikAvatar || titikTubuh(u)
  const tol = Number(baju.toleransi) || 0
  const hasil = []
  for (const kol of KOLOM[baju.jenis]) {
    const nilai = Number(baris?.[kol.id])
    if (!nilai) continue
    if (kol.area === 'panjang') hasil.push(cekPanjang(baju, nilai, u, titik))
    else if (kol.area === 'bahu') hasil.push(cekBahu(nilai, u.bahu, baju))
    else {
      const badan = kol.area === 'pinggang' ? acuanPinggang(baju, u, titik).lingkar : u[kol.area]
      hasil.push(cekLingkar(kol.area, nilai, badan, baju, tol))
    }
  }
  return hasil
}

/** Cek semua ukuran, tandai yang paling cocok. */
export function cekBaju(baju, u, titikAvatar = null) {
  const per = baju.sizeChart.map((baris) => {
    const hasil = cekBaris(baju, baris, u, titikAvatar)
    return { ukuran: baris.ukuran, hasil, skor: hasil.reduce((a, h) => a + (h.skor || 0), 0) }
  })
  let terbaik = per[0]?.ukuran
  let min = Infinity
  for (const p of per) {
    // kalau skornya sama, utamakan ukuran yang sedang dipilih
    if (p.skor < min - 0.01 || (Math.abs(p.skor - min) <= 0.01 && p.ukuran === baju.ukuranAktif)) { min = Math.min(min, p.skor); terbaik = p.ukuran }
  }
  const aktif = per.find((p) => p.ukuran === baju.ukuranAktif) || per[0]
  return { per, terbaik, aktif }
}

export const WARNA_STATUS = {
  pas: '#2F9E6B', sempit: '#E0564A', longgar: '#3B7DD8', panjang: '#8A5CD6', info: '#141414',
}
