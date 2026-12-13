import { UKURAN_BY_ID } from '../data/ukuranTubuh.js'

// Memperkirakan ukuran yang dikosongkan dari tinggi & berat badan.
// Rumus kasar berbasis proporsi tubuh perempuan dewasa + IMT,
// cukup untuk prototype. Ukuran yang diisi sendiri selalu dipakai.

const PROPORSI = {
  //        × tinggi   + (IMT − 21) ×
  dada:     [0.52, 1.8],
  pinggang: [0.40, 2.3],
  pinggul:  [0.57, 2.0],
  bahu:     [0.235, 0.25],
  lengan:   [0.165, 0.9],
  paha:     [0.33, 1.5],
  betis:    [0.22, 0.7],
  kaki:     [0.455, 0],
}

export function imt(tinggi, berat) {
  if (!tinggi || !berat) return 21
  return berat / (tinggi / 100) ** 2
}

/**
 * @param {object} isian ukuran yang diisi pengguna (boleh kosong sebagian)
 * @returns {{nilai: object, perkiraan: Set<string>}}
 */
const wajar = (id, v) => {
  const u = UKURAN_BY_ID[id]
  return v > 0 && (!u || (v >= u.min && v <= u.max))
}

export function lengkapiUkuran(isian) {
  // angka yang belum wajar (misal sedang diketik) diabaikan dulu
  const tinggi = wajar('tinggi', Number(isian.tinggi)) ? Number(isian.tinggi) : 158
  const berat = wajar('berat', Number(isian.berat)) ? Number(isian.berat) : 52
  const b = imt(tinggi, berat) - 21
  const nilai = { tinggi, berat }
  const perkiraan = new Set()
  for (const [id, [k, m]] of Object.entries(PROPORSI)) {
    const diisi = Number(isian[id])
    if (wajar(id, diisi)) nilai[id] = diisi
    else {
      nilai[id] = Math.round(k * tinggi + m * b)
      perkiraan.add(id)
    }
  }
  return { nilai, perkiraan }
}

// Titik-titik ketinggian tubuh (cm dari lantai) untuk 3D & cek panjang.
export function titikTubuh(u) {
  const t = u.tinggi
  const selangkangan = u.kaki
  return {
    mataKaki: t * 0.045,
    betis: t * 0.19,
    lutut: t * 0.285,
    selangkangan,
    paha: selangkangan - 3,
    pinggul: selangkangan + t * 0.055,
    pinggang: t * 0.625,
    dada: t * 0.72,
    bahu: t * 0.815,
    leher: t * 0.845,
    puncak: t,
  }
}
