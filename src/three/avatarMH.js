// Avatar realistis dari aset MakeHuman (CC0).
// Data (public/avatar.json) dibuat oleh scripts/build_avatar.py:
// mesh tubuh + "morph" untuk berat badan dan tiap ukuran tubuh.
// Di sini bobot morph dicari supaya ukuran mesh = ukuran pengguna.

import { imt } from '../lib/estimasiUkuran.js'

let janji = null

/** Memuat data avatar sekali saja. */
export function muatAvatar() {
  if (!janji) {
    const dasar = import.meta.env.BASE_URL || './'
    janji = fetch(`${dasar}avatar.json`)
      .then((r) => { if (!r.ok) throw new Error('avatar.json'); return r.json() })
      .then((meta) => {
        const teks = atob(meta.data)
        const bytes = new Uint8Array(teks.length)
        for (let i = 0; i < teks.length; i++) bytes[i] = teks.charCodeAt(i)
        return uraikan(meta, bytes.buffer)
      })
    janji.catch(() => { janji = null })
  }
  return janji
}

function uraikan(meta, buf) {
  const ambil = (nama, Tipe) => {
    const b = meta.blok[nama]
    return new Tipe(buf.slice(b.offset, b.offset + b.bytes))
  }
  const N = meta.jumlahTitik
  const posisi = ambil('posisi', Float32Array)
  // morph disimpan jarang (sparse), dibuka menjadi padat supaya cepat dijumlahkan
  const morph = {}
  for (const m of meta.morph) {
    const idx = ambil(`morph:${m.nama}:idx`, Uint16Array)
    const d = ambil(`morph:${m.nama}:d`, Float32Array)
    const padat = new Float32Array(N * 3)
    for (let i = 0; i < idx.length; i++) {
      padat[idx[i] * 3] = d[i * 3]
      padat[idx[i] * 3 + 1] = d[i * 3 + 1]
      padat[idx[i] * 3 + 2] = d[i * 3 + 2]
    }
    morph[m.nama] = padat
  }
  // titik paling atas & bawah (untuk tinggi badan)
  let atas = 0, bawah = 0
  for (let i = 0; i < meta.jumlahTubuh; i++) {
    if (posisi[i * 3 + 1] > posisi[atas * 3 + 1]) atas = i
    if (posisi[i * 3 + 1] < posisi[bawah * 3 + 1]) bawah = i
  }
  return {
    N, NT: meta.jumlahTubuh, posisi, morph,
    segitiga: ambil('segitiga', Uint32Array),
    label: ambil('label', Uint8Array),
    mata: { index: ambil('mataIndex', Uint16Array), titik: ambil('mataTitik', Uint16Array), uv: ambil('mataUV', Float32Array) },
    sendi: meta.sendi, cincin: meta.cincin, selangkangan: meta.selangkangan,
    atas, bawah, ujungBahu: 8274,
  }
}

// --- parameter yang dicocokkan ---
const PARAM = [
  { id: 'dada', morph: 'bust-circ', ukur: 'lingkar', cincin: 'bust-circ' },
  { id: 'pinggang', morph: 'waist-circ', ukur: 'lingkar', cincin: 'waist-circ' },
  { id: 'pinggul', morph: 'hips-circ', ukur: 'lingkar', cincin: 'hips-circ' },
  { id: 'paha', morph: 'thigh-circ', ukur: 'lingkar', cincin: 'thigh-circ' },
  { id: 'betis', morph: 'calf-circ', ukur: 'lingkar', cincin: 'calf-circ' },
  { id: 'lengan', morph: 'upperarm-circ', ukur: 'lingkar', cincin: 'upperarm-circ' },
  { id: 'bahu', morph: 'shoulder-dist', ukur: 'lebarBahu' },
  { id: 'kaki', morph: ['upperleg-height', 'lowerleg-height'], ukur: 'selangkangan' },
]

function bobotMorph(bobotParam, beratK, beratG) {
  const w = { kurus: beratK, gemuk: beratG }
  for (const p of PARAM) {
    const v = bobotParam[p.id] || 0
    for (const m of [].concat(p.morph)) {
      w[`${m}-incr`] = Math.max(0, v)
      w[`${m}-decr`] = Math.max(0, -v)
    }
  }
  // bawah dada ikut dada sebagian supaya bentuk tetap wajar
  const vd = (bobotParam.dada || 0) * 0.5
  w['underbust-circ-incr'] = Math.max(0, vd)
  w['underbust-circ-decr'] = Math.max(0, -vd)
  return w
}

function titikPada(A, w, i, out) {
  const k = i * 3
  let x = A.posisi[k], y = A.posisi[k + 1], z = A.posisi[k + 2]
  for (const nama in w) {
    const b = w[nama]
    if (!b) continue
    const d = A.morph[nama]
    if (!d) continue
    x += d[k] * b; y += d[k + 1] * b; z += d[k + 2] * b
  }
  out[0] = x; out[1] = y; out[2] = z
  return out
}

function skala(A, w, tinggi) {
  const a = titikPada(A, w, A.atas, [0, 0, 0])[1]
  const b = titikPada(A, w, A.bawah, [0, 0, 0])[1]
  return tinggi / (a - b)
}

function ukur(A, w, p, s) {
  const t = [0, 0, 0], u = [0, 0, 0]
  if (p.ukur === 'lingkar') {
    const r = A.cincin[p.cincin]
    let total = 0
    titikPada(A, w, r[0], u)
    for (let i = 1; i < r.length; i++) {
      titikPada(A, w, r[i], t)
      total += Math.hypot(t[0] - u[0], t[1] - u[1], t[2] - u[2])
      u[0] = t[0]; u[1] = t[1]; u[2] = t[2]
    }
    return total * s
  }
  if (p.ukur === 'lebarBahu') return Math.abs(titikPada(A, w, A.ujungBahu, t)[0]) * 2 * s
  if (p.ukur === 'selangkangan') {
    const lantai = titikPada(A, w, A.bawah, u)[1]
    return (titikPada(A, w, A.selangkangan, t)[1] - lantai) * s
  }
  return 0
}

/** Cari bobot morph supaya ukuran avatar = ukuran pengguna (cm). */
export function cocokkanAvatar(A, u) {
  const b = imt(u.tinggi, u.berat)
  const beratK = Math.min(1, Math.max(0, (21 - b) / 5))
  const beratG = Math.min(1.2, Math.max(0, (b - 21) / 11))
  const bp = {}
  for (let iter = 0; iter < 3; iter++) {
    for (const p of PARAM) {
      const target = u[p.id]
      if (!target) continue
      let lo = -1.6, hi = 1.6
      for (let k = 0; k < 16; k++) {
        const mid = (lo + hi) / 2
        bp[p.id] = mid
        const w = bobotMorph(bp, beratK, beratG)
        const nilai = ukur(A, w, p, skala(A, w, u.tinggi))
        if (nilai < target) lo = mid
        else hi = mid
      }
      bp[p.id] = (lo + hi) / 2
    }
  }
  const w = bobotMorph(bp, beratK, beratG)
  const s = skala(A, w, u.tinggi)

  // posisi akhir semua titik
  const pos = new Float32Array(A.N * 3)
  pos.set(A.posisi)
  for (const nama in w) {
    const bb = w[nama]
    const d = A.morph[nama]
    if (!bb || !d) continue
    for (let i = 0; i < pos.length; i++) pos[i] += d[i] * bb
  }
  const lantai = pos[A.bawah * 3 + 1]
  for (let i = 0; i < A.N; i++) {
    pos[i * 3] *= s
    pos[i * 3 + 1] = (pos[i * 3 + 1] - lantai) * s
    pos[i * 3 + 2] *= s
  }
  // geser supaya pusat pinggang ada di z = 0
  const cw = A.cincin['waist-circ']
  let zMin = Infinity, zMax = -Infinity
  for (const i of cw) { zMin = Math.min(zMin, pos[i * 3 + 2]); zMax = Math.max(zMax, pos[i * 3 + 2]) }
  const zGeser = (zMin + zMax) / 2
  for (let i = 0; i < A.N; i++) pos[i * 3 + 2] -= zGeser

  const sendi = {}
  for (const [nama, j] of Object.entries(A.sendi)) {
    const p = [...j.dasar]
    for (const m in w) {
      const d = j.morph[m]
      if (!d || !w[m]) continue
      p[0] += d[0] * w[m]; p[1] += d[1] * w[m]; p[2] += d[2] * w[m]
    }
    sendi[nama] = [p[0] * s, (p[1] - lantai) * s, p[2] * s - zGeser]
  }
  return { pos, sendi, bobot: bp, s }
}

// --- irisan untuk membangun baju di atas mesh ---

function rataY(pos, idx) {
  let t = 0
  for (const i of idx) t += pos[i * 3 + 1]
  return t / idx.length
}

/** Elips yang membungkus semua titik label tertentu di sekitar ketinggian y. */
function irisElips(pos, label, labels, y, tebal, NT) {
  let n = 0, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  const pilih = []
  for (let i = 0; i < NT; i++) {
    if (!labels.includes(label[i])) continue
    const py = pos[i * 3 + 1]
    if (Math.abs(py - y) > tebal) continue
    const px = pos[i * 3], pz = pos[i * 3 + 2]
    x0 = Math.min(x0, px); x1 = Math.max(x1, px); z0 = Math.min(z0, pz); z1 = Math.max(z1, pz)
    pilih.push(i)
    n++
  }
  if (n < 4) return null
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2
  let rx = Math.max(0.5, (x1 - x0) / 2), rz = Math.max(0.5, (z1 - z0) / 2)
  // perbesar sedikit supaya elips benar-benar membungkus mesh
  let k = 1
  for (const i of pilih) {
    const dx = (pos[i * 3] - cx) / rx, dz = (pos[i * 3 + 2] - cz) / rz
    k = Math.max(k, Math.sqrt(dx * dx + dz * dz))
  }
  k = Math.min(k, 1.6)
  return { y, x: cx, z: cz, rx: rx * k, rz: rz * k }
}

/** Struktur "B" (sama seperti bentukTubuh) yang diturunkan dari mesh. */
export function strukturDariMesh(A, hasil, u) {
  const { pos, sendi } = hasil
  const NT = A.NT
  const L = A.label
  const t = u.tinggi
  const yCincin = (nama) => rataY(pos, A.cincin[nama])
  const T = {
    mataKaki: (sendi.mataKakiL[1] + sendi.mataKakiR[1]) / 2,
    betis: yCincin('calf-circ'),
    lutut: (sendi.lututL[1] + sendi.lututR[1]) / 2,
    selangkangan: pos[A.selangkangan * 3 + 1],
    paha: yCincin('thigh-circ'),
    pinggul: yCincin('hips-circ'),
    pinggang: yCincin('waist-circ'),
    dada: yCincin('bust-circ'),
    bahu: pos[A.ujungBahu * 3 + 1],
    leher: yCincin('neck-circ'),
    puncak: t,
  }

  // badan: irisan tiap ~3 cm dari selangkangan sampai leher
  const badan = []
  for (let y = T.selangkangan - 1; y <= T.leher + 0.01; y += 3) {
    const e = irisElips(pos, L, [0, 1], y, 1.6, NT)
    if (e) badan.push(e)
  }
  const badanHalus = haluskanIrisan(badan, 1)
  badan.length = 0
  badan.push(...badanHalus)
  const leher = [T.leher - 2, T.leher + 4].map((y) => irisElips(pos, L, [1], y, 1.5, NT)).filter(Boolean)

  // kaki: label 4 = x positif, 5 = x negatif → urutkan [kiri(-x), kanan(+x)]
  const irisKaki = (lab) => {
    const arr = []
    for (let y = T.mataKaki + 2; y <= T.pinggul; y += 3) {
      const e = irisElips(pos, L, [lab], y, 1.6, NT)
      if (e) arr.push(e)
    }
    // di bawah mata kaki pakai ukuran pergelangan (tanpa telapak)
    if (arr.length) arr.unshift({ ...arr[0], y: 0.6 })
    return arr
  }
  const kaki = [haluskanIrisan(irisKaki(5), 3), haluskanIrisan(irisKaki(4), 3)]
  const kakiX = Math.abs(irisanY(kaki[1], T.paha)?.x ?? 9)

  // lengan: irisan horizontal (lengan hampir tegak), per sisi, dalam koordinat dunia
  const irisLengan = (lab, j) => {
    const arr = []
    const yBawah = sendi[`pergelangan${j}`][1]
    for (let y = yBawah; y <= T.bahu + 0.01; y += 2.5) {
      const e = irisElips(pos, L, [lab], y, 1.3, NT)
      if (e) arr.push(e)
    }
    return arr
  }
  const lenganDunia = [haluskanIrisan(irisLengan(3, 'R'), 2), haluskanIrisan(irisLengan(2, 'L'), 2)]
  const panjangLengan = T.bahu - (sendi.pergelanganL[1] + sendi.pergelanganR[1]) / 2

  // data kepala untuk rambut & hijab
  let mataY = 0
  for (const i of A.mata.titik) mataY += pos[i * 3 + 1]
  mataY /= A.mata.titik.length
  let hz0 = Infinity, hz1 = -Infinity, hx = 0
  for (let i = 0; i < NT; i++) {
    if (L[i] !== 1 || pos[i * 3 + 1] < mataY) continue
    hz0 = Math.min(hz0, pos[i * 3 + 2]); hz1 = Math.max(hz1, pos[i * 3 + 2]); hx = Math.max(hx, Math.abs(pos[i * 3]))
  }
  const kepala = { mataY, zPusat: (hz0 + hz1) / 2, zDepan: hz1, zBelakang: hz0, lebar: hx }

  return {
    t, s: t / 160, T, badan, leher, kaki, kakiX, lenganDunia, panjangLengan, kepala,
    lengan: lenganDunia[1].map((e) => ({ ...e })),
    posLengan: (arah) => ({ x: 0, y: 0, rotZ: 0, arah }),
    dariMesh: true,
  }
}

/** Haluskan irisan (rata-rata bergerak) supaya baju tidak bergelombang mengikuti tiap lekuk. */
function haluskanIrisan(arr, putaran = 2) {
  let a = arr
  for (let p = 0; p < putaran; p++) {
    a = a.map((e, i) => {
      if (i === 0 || i === a.length - 1) return e
      const o = { ...e }
      for (const k of ['rx', 'rz', 'x', 'z']) o[k] = (a[i - 1][k] + 2 * e[k] + a[i + 1][k]) / 4
      // jangan sampai lebih kecil dari aslinya (baju harus tetap membungkus)
      o.rx = Math.max(o.rx, e.rx); o.rz = Math.max(o.rz, e.rz)
      return o
    })
  }
  return a
}

function irisanY(arr, y) {
  if (!arr?.length) return null
  let terdekat = arr[0]
  for (const e of arr) if (Math.abs(e.y - y) < Math.abs(terdekat.y - y)) terdekat = e
  return terdekat
}
