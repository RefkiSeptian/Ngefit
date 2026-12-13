// Menghitung irisan avatar & baju dari ukuran (cm).
import * as THREE from 'three'
import { elipsDariLingkar, irisanPada, lingkarElips } from './geometri.js'
import { titikTubuh } from '../lib/estimasiUkuran.js'
import { acuanPinggang, WARNA_STATUS } from '../lib/cekKecocokan.js'

const iris = (y, lingkar, rasio, extra = {}) => ({ y, ...elipsDariLingkar(lingkar, rasio), ...extra })

export function bentukTubuh(u) {
  const t = u.tinggi
  const T = titikTubuh(u)
  const s = t / 160
  const pinggul = elipsDariLingkar(u.pinggul, 0.72)
  const dada = elipsDariLingkar(u.dada, 0.7)
  const setBahu = u.bahu / 2

  const badan = [
    { y: T.selangkangan - 1.5, rx: pinggul.rx * 0.74, rz: pinggul.rz * 0.66 },
    { y: T.selangkangan + 2.5, rx: pinggul.rx * 0.95, rz: pinggul.rz * 0.9, z: -0.6 },
    iris(T.pinggul, u.pinggul, 0.72, { z: -0.8 }),
    iris((T.pinggul + T.pinggang) / 2, (u.pinggul + u.pinggang) / 2 + 1, 0.73, { z: -0.3 }),
    iris(T.pinggang, u.pinggang, 0.74),
    iris(t * 0.68, u.dada * 0.86, 0.7, { z: 0.3 }),
    iris(T.dada, u.dada, 0.72, { z: 0.9 }),
    { y: t * 0.775, rx: Math.max(dada.rx * 0.98, setBahu * 0.86), rz: dada.rz * 0.86, z: 0.2 },
    { y: T.bahu, rx: setBahu * 0.9, rz: dada.rz * 0.62 },
    { y: T.bahu + 2 * s, rx: setBahu * 0.58, rz: dada.rz * 0.5 },
    { y: T.leher, rx: 5.6 * s, rz: 5.2 * s },
  ]

  const leher = [
    { y: T.leher - 2, rx: 5.4 * s, rz: 5.0 * s },
    { y: t * 0.885, rx: 5.0 * s, rz: 4.8 * s },
  ]

  const kakiX = pinggul.rx * 0.47
  const kaki = (arah) => [
    iris(0.6, u.betis * 0.62, 0.9, { x: arah * kakiX * 0.78 }),
    iris(T.mataKaki, u.betis * 0.6, 0.9, { x: arah * kakiX * 0.78 }),
    iris(T.betis, u.betis, 0.95, { x: arah * kakiX * 0.82, z: -0.8 }),
    iris(T.lutut, u.paha * 0.64, 0.95, { x: arah * kakiX * 0.86 }),
    iris((T.lutut + T.paha) / 2, u.paha * 0.84, 0.95, { x: arah * kakiX * 0.94 }),
    iris(T.paha, u.paha, 0.95, { x: arah * kakiX }),
    iris(T.selangkangan + 4, u.paha * 1.02, 0.95, { x: arah * kakiX }),
    iris(T.pinggul, u.paha * 0.9, 0.95, { x: arah * kakiX * 0.9 }),
  ]

  const panjangLengan = t * 0.33
  const lengan = [
    iris(-panjangLengan, u.lengan * 0.56, 0.85),
    iris(-panjangLengan * 0.6, u.lengan * 0.82, 0.85),
    iris(-panjangLengan * 0.46, u.lengan * 0.76, 0.9),
    iris(-panjangLengan * 0.2, u.lengan, 0.95),
    iris(0, u.lengan * 1.05, 0.95),
    iris(3 * s, u.lengan * 0.82, 0.95),
  ]
  const rLenganAtas = elipsDariLingkar(u.lengan, 0.95).rx
  const posLengan = (arah) => ({
    x: arah * (setBahu - rLenganAtas * 0.75),
    y: T.bahu - 3.5 * s,
    rotZ: arah * 0.11,
  })

  return {
    t, s, T, badan, leher, kaki: [kaki(-1), kaki(1)], kakiX, lengan, panjangLengan, posLengan,
    kepala: { y: t * 0.935, r: [7.4 * s, 11.2 * s, 9.2 * s] },
    telapak: { y: 2.6 * s, r: [4.3 * s, 2.6 * s, 11 * s], z: 4.2 * s },
    tangan: { r: [3.3 * s, 8 * s, 2 * s] },
  }
}

// --- bantuan untuk baju ---------------------------------------------------

/** Garis luar badan pada ketinggian y (di bawah selangkangan: kedua kaki). */
function luarBadan(B, y) {
  if (y >= B.badan[0].y) return irisanPada(B.badan, y)
  const k = irisanPada(B.kaki[1], y)
  return { y, rx: Math.abs(k.x) + k.rx, rz: k.rz * 1.05, x: 0, z: k.z || 0 }
}

/** Skalakan elips badan supaya lingkarnya = target (min. sedikit di atas badan). */
function bungkus(el, target, ruang = 1.2) {
  const asli = lingkarElips(el.rx, el.rz)
  const f = Math.max(target || 0, asli + ruang) / asli
  return { ...el, rx: el.rx * f, rz: el.rz * f }
}

const warnaStatus = (st) => new THREE.Color(WARNA_STATUS[st] || '#999999')

/**
 * Bentuk 3D satu baju dan posisi penanda (titik) per bagian.
 * @returns {{bagian: Array<{irisan, opsi, lengan?: number}>, penanda: Array}}
 */
export function bentukBaju(baju, u, baris, hasil, B, petaWarna, lapisan = []) {
  const T = B.T
  const dasar = new THREE.Color(baju.warna || '#cccccc')
  const statusArea = Object.fromEntries(hasil.map((h) => [h.area, h.status]))
  const w = (area) => (petaWarna && statusArea[area] && statusArea[area] !== 'info' ? warnaStatus(statusArea[area]) : dasar.clone())
  const n = (k) => Number(baris?.[k]) || 0
  const bagian = []
  const penanda = []
  const tandai = (area, pos) => { if (statusArea[area]) penanda.push({ area, pos }) }

  if (baju.jenis === 'celana') {
    const P = acuanPinggang(baju, u, T)
    const panjang = n('panjang') || (P.tinggi - T.mataKaki)
    const ujung = P.tinggi - panjang
    const ujungTampak = Math.max(0.4, ujung)
    const gPaha = n('paha')
    // bagian panggul
    const atas = [
      { ...bungkus(luarBadan(B, T.selangkangan - 6), 0, 1.6), x: 0, z: 0, y: T.selangkangan - 6, warna: w('paha') },
      { ...bungkus(luarBadan(B, T.selangkangan + 1.5), 0, 1.5), y: T.selangkangan + 1.5, warna: w('paha') },
      { ...bungkus(irisanPada(B.badan, T.pinggul), n('pinggul'), 1.4), y: T.pinggul, warna: w('pinggul') },
      { ...bungkus(irisanPada(B.badan, P.tinggi), n('pinggang'), 1.0), y: P.tinggi, warna: w('pinggang') },
    ]
    bagian.push({ irisan: atas, opsi: { tutupBawah: false, tutupAtas: false } })
    // kaki celana
    for (let i = 0; i < 2; i++) {
      const kk = B.kaki[i]
      const lingkarPahaBadan = lingkarElips(irisanPada(kk, T.paha).rx, irisanPada(kk, T.paha).rz)
      const ys = [ujungTampak, ...kk.map((s) => s.y).filter((y) => y > ujungTampak + 1 && y < T.selangkangan + 5)]
      const irisan = ys.map((y) => {
        const b = irisanPada(kk, y)
        const cBadan = lingkarElips(b.rx, b.rz)
        let target
        if (y >= (T.lutut + T.paha) / 2) target = gPaha ? gPaha * (cBadan / lingkarPahaBadan) : cBadan + 4
        else if (baju.model === 'wideleg') target = Math.max(gPaha || lingkarPahaBadan + 10, cBadan + 12) * 1.02
        else if (baju.model === 'skinny') target = cBadan + 1.4
        else target = Math.max(cBadan + 7, (gPaha || lingkarPahaBadan + 6) * 0.74)
        let el = bungkus(b, target, 1.3)
        if (B.dariMesh && baju.model !== 'skinny' && y < (T.lutut + T.paha) / 2) {
          // potongan lurus / wide leg: tabung bulat yang jatuh lurus, tidak mengikuti lekuk betis
          const r = Math.max(target / (2 * Math.PI), Math.max(b.rx, b.rz) + 1.3)
          el = { ...b, rx: r, rz: r }
        }
        return { ...el, y, warna: y > T.lutut ? w('paha') : dasar.clone() }
      })
      if (ujung < 0) irisan[0] = { ...irisan[0], rx: irisan[0].rx * 1.18, rz: irisan[0].rz * 1.18, warna: w('panjang') }
      else if (statusArea.panjang === 'panjang') irisan[0].warna = w('panjang')
      bagian.push({ irisan, opsi: { tutupBawah: false, tutupAtas: true } })
      if (i === 1) {
        const pa = irisanPada(irisan, T.paha)
        tandai('paha', [pa.x, T.paha, (pa.z || 0) + pa.rz + 3])
        tandai('panjang', [irisan[0].x, ujungTampak + 3, (irisan[0].z || 0) + irisan[0].rz + 3])
      }
    }
    tandai('pinggang', [0, P.tinggi, (atas[atas.length - 1].z || 0) + atas[atas.length - 1].rz + 3])
    const pp = atas.find((a) => a.y === T.pinggul)
    tandai('pinggul', [-pp.rx * 0.55, T.pinggul, (pp.z || 0) + pp.rz + 2])
  }

  if (baju.jenis === 'rok') {
    const P = acuanPinggang(baju, u, T)
    const panjang = n('panjang') || 55
    const ujung = Math.max(0.5, P.tinggi - panjang)
    const bPinggul = irisanPada(B.badan, T.pinggul)
    const cPinggul = lingkarElips(bPinggul.rx, bPinggul.rz)
    const mengembang = baju.model === 'tutu' ? 1.55 : baju.model === 'aline' ? 1.18 : 1.0
    const ys = [ujung]
    for (const y of [T.lutut, T.selangkangan, T.pinggul]) if (y > ujung + 2 && y < P.tinggi - 2) ys.push(y)
    ys.push(P.tinggi - 4, P.tinggi)
    const irisan = ys.sort((a, b) => a - b).map((y) => {
      const luar = luarBadan(B, y)
      let target
      if (y >= P.tinggi - 0.1) target = n('pinggang')
      else if (y >= P.tinggi - 4.1) target = baju.model === 'tutu' ? cPinggul * 1.25 : 0
      else {
        const turun = (P.tinggi - y) / (P.tinggi - ujung || 1)
        const dasarC = Math.max(n('pinggul') || 0, cPinggul + 2)
        target = baju.model === 'pensil' ? Math.max(dasarC * (1 - 0.06 * turun), lingkarElips(luar.rx, luar.rz) + 2) : dasarC * (1 + (mengembang - 1) * Math.min(1, turun * 1.6))
      }
      const el = bungkus(luar, target, 1.4)
      if (el.rx < luar.rx + 1.2) el.rx = luar.rx + 1.2
      const area = y >= P.tinggi - 0.1 ? 'pinggang' : Math.abs(y - T.pinggul) < 1 ? 'pinggul' : null
      return { ...el, x: 0, y, warna: area ? w(area) : dasar.clone() }
    })
    bagian.push({ irisan, opsi: { tutupBawah: false, tutupAtas: false } })
    tandai('pinggang', [0, P.tinggi, (irisan[irisan.length - 1].z || 0) + irisan[irisan.length - 1].rz + 3])
    const rp = irisanPada(irisan, T.pinggul)
    tandai('pinggul', [-rp.rx * 0.55, T.pinggul, (rp.z || 0) + rp.rz + 3])
    tandai('panjang', [0, ujung + 3, (irisan[0].z || 0) + irisan[0].rz + 3])
  }

  if (baju.jenis === 'atasan' || baju.jenis === 'dress') {
    const dress = baju.jenis === 'dress'
    const panjang = n('panjang') || (dress ? 95 : 55)
    const ujung = Math.max(0.5, T.bahu - panjang)
    const bDada = irisanPada(B.badan, T.dada)
    const cDada = lingkarElips(bDada.rx, bDada.rz)
    const gDada = n('dada')
    const oversize = baju.model === 'oversize'
    const ys = new Set([ujung])
    const kandidat = dress
      ? [T.lutut, T.selangkangan, T.pinggul, T.pinggang, B.t * 0.68, T.dada, B.t * 0.775, T.bahu, T.bahu + 2 * B.s]
      : [T.selangkangan, T.pinggul, (T.pinggul + T.pinggang) / 2, T.pinggang, B.t * 0.68, T.dada, B.t * 0.775, T.bahu, T.bahu + 2 * B.s]
    for (const y of kandidat) if (y > ujung + 1.5) ys.add(y)
    if (B.dariMesh) {
      for (const e of B.badan) if (e.y > ujung + 1.5 && e.y < T.leher - 2) ys.add(e.y)
      for (let y = ujung + 4; y < B.badan[0].y; y += 4) ys.add(y)
    }
    ys.add(T.leher - 1.5)
    const urut = [...ys].sort((a, b) => a - b)
    const cPinggulBadan = lingkarElips(irisanPada(B.badan, T.pinggul).rx, irisanPada(B.badan, T.pinggul).rz)
    const irisan = urut.map((y) => {
      const luar = luarBadan(B, y)
      const cBadan = lingkarElips(luar.rx, luar.rz)
      let target = 0
      let area = null
      if (y >= T.leher - 2) target = 0
      else if (y >= T.bahu - 0.1) { target = 0; area = 'bahu' }
      else if (y >= T.dada - 0.1) { target = gDada ? gDada * (cBadan / cDada) : cBadan + 6; area = Math.abs(y - T.dada) < 0.2 ? 'dada' : null }
      else if (dress && y <= T.pinggang + 0.1) {
        if (Math.abs(y - T.pinggang) < 0.2) { target = n('pinggang'); area = 'pinggang' }
        else {
          const turun = (T.pinggang - y) / (T.pinggang - ujung || 1)
          const dasarC = Math.max(n('pinggul') || 0, cPinggulBadan + 4)
          target = baju.model === 'aline' ? dasarC * (1 + 0.3 * Math.min(1, turun * 1.4)) : Math.max(dasarC, cBadan + 4)
          if (Math.abs(y - T.pinggul) < 0.2) area = 'pinggul'
        }
      } else if (oversize) target = Math.max(gDada || cDada + 16, cBadan + 6)
      else target = Math.max(gDada ? gDada * (cBadan / cDada) * 0.97 : cBadan + 5, cBadan + 3)
      const el = bungkus(luar, target, 1.3)
      if (y < T.selangkangan) el.rx = Math.max(el.rx, luar.rx + 2)
      if (y >= T.bahu - 0.1 && n('bahu')) el.rx = Math.max(el.rx, n('bahu') / 2 * 0.95)
      // atasan dipakai di luar bawahan: jangan sampai tenggelam di dalam rok/celana
      for (const lp of lapisan) {
        if (y < lp[0].y || y > lp[lp.length - 1].y) continue
        const l = irisanPada(lp, y)
        el.rx = Math.max(el.rx, l.rx + 1.2)
        el.rz = Math.max(el.rz, l.rz + 1.2)
      }
      return { ...el, x: 0, y, warna: area ? w(area) : dasar.clone() }
    })
    bagian.push({ irisan, opsi: { tutupBawah: false, tutupAtas: false } })

    // lengan baju
    const model = dress ? 'tanpa' : baju.model
    const ujungLengan = { pendek: 0.27, panjang: 0.97, oversize: 0.45, tanpa: 0 }[model] ?? 0.27
    if (ujungLengan > 0 && B.lenganDunia) {
      // avatar mesh: lengan baju dibangun langsung mengikuti irisan lengan (koordinat dunia)
      const yUjung = T.bahu - B.panjangLengan * ujungLengan
      const gL = n('lengan')
      B.lenganDunia.forEach((arr, sisi) => {
        if (!arr.length) return
        const acuan = irisanPada(arr, T.bahu - B.panjangLengan * 0.2)
        const cAcuan = lingkarElips(acuan.rx, acuan.rz)
        const iris = [{ ...irisanPada(arr, yUjung), y: yUjung }, ...arr.filter((e) => e.y > yUjung + 0.5)]
        const lb = iris.map((e) => {
          const c = lingkarElips(e.rx, e.rz)
          const target = model === 'oversize' ? Math.max(c + 10, gL || 0) : Math.max(gL ? gL * (c / cAcuan) : c + 4, c + 2)
          return { ...bungkus(e, target, 1.2), y: e.y, warna: e.y > T.bahu - B.panjangLengan * 0.3 ? w('lengan') : dasar.clone() }
        })
        bagian.push({ irisan: lb, opsi: { tutupBawah: false, tutupAtas: false } })
        if (sisi === 1) {
          const a = lb[lb.length - 1] && irisanPada(lb, T.bahu - B.panjangLengan * 0.2)
          if (a) tandai('lengan', [a.x + a.rx + 3, a.y, a.z || 0])
        }
      })
    } else if (ujungLengan > 0) {
      const L = B.panjangLengan * ujungLengan
      const gL = n('lengan')
      const lenganBaju = B.lengan
        .filter((s) => s.y > -L + 0.5)
        .map((s) => ({ ...s }))
      lenganBaju.unshift({ ...irisanPada(B.lengan, -L), y: -L })
      const lb = lenganBaju.map((s) => {
        const c = lingkarElips(s.rx, s.rz)
        const target = model === 'oversize' ? Math.max(c + 10, gL || 0) : Math.max(gL ? gL * (c / lingkarElips(B.lengan[3].rx, B.lengan[3].rz)) : c + 4, c + 2)
        const el = bungkus(s, target, 1.2)
        return { ...el, y: s.y, warna: s.y > -B.panjangLengan * 0.3 ? w('lengan') : dasar.clone() }
      })
      bagian.push({ irisan: lb, opsi: { tutupBawah: false, tutupAtas: true }, lengan: true })
      const pl = B.posLengan(1)
      tandai('lengan', [pl.x + 6 * B.s, pl.y - B.panjangLengan * 0.2, 2])
    }
    const gd = irisanPada(irisan, T.dada)
    tandai('dada', [gd.rx * 0.4, T.dada, (gd.z || 0) + gd.rz + 4])
    tandai('bahu', [-(n('bahu') || u.bahu) / 2 * 0.9, T.bahu + 1, 2])
    if (dress) {
      const dg = irisanPada(irisan, T.pinggang)
      tandai('pinggang', [0, T.pinggang, (dg.z || 0) + dg.rz + 3])
      const dp = irisanPada(irisan, T.pinggul)
      tandai('pinggul', [-dp.rx * 0.55, T.pinggul, (dp.z || 0) + dp.rz + 3])
    }
    const uj = irisan[0]
    tandai('panjang', [uj.rx * 0.3, ujung + 2, (uj.z || 0) + uj.rz + 2])
  }

  return { bagian, penanda }
}

// Pakaian dalam netral untuk avatar realistis (seperti di ruang ganti).
export function bentukDalaman(B, { atas = true, bawah = true } = {}) {
  const T = B.T
  const bagian = []
  if (!atas && !bawah) return { bagian }
  const iris = (y, ruang) => ({ ...bungkus(irisanPada(B.badan, y), 0, ruang), y })
  // atasan dalam (sport bra): irisan rapat supaya benar-benar menutup
  const ysBra = []
  for (let y = B.t * 0.672; y <= T.dada + 4.5; y += 1.2) ysBra.push(y)
  if (atas) bagian.push({ irisan: ysBra.map((y) => iris(y, 1.4)), opsi: { tutupBawah: false, tutupAtas: false, halus: false } })
  // celana dalam: dari bawah pusar sampai selangkangan, bawahnya tertutup
  const batasAtas = (T.pinggul + T.pinggang) / 2 - 1
  const ysCd = [B.badan[0].y + 0.2]
  for (let y = T.selangkangan + 1; y < batasAtas; y += 2) ysCd.push(y)
  ysCd.push(batasAtas)
  if (bawah) bagian.push({ irisan: ysCd.map((y) => iris(y, 0.8)), opsi: { tutupBawah: true, tutupAtas: false, halus: false } })
  return { bagian }
}
