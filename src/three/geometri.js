// Membangun bentuk 3D dari irisan-irisan elips ("loft").
// Satuan: sentimeter. Avatar & baju sama-sama dibuat dari irisan ini,
// sehingga baju selalu mengikuti bentuk badan pengguna.

import * as THREE from 'three'

/** Jari-jari elips (a = setengah lebar, b = setengah tebal) dari lingkar & rasio tebal/lebar. */
export function elipsDariLingkar(lingkar, rasio = 0.75) {
  const a = lingkar / (2 * Math.PI * Math.sqrt((1 + rasio * rasio) / 2))
  return { rx: a, rz: a * rasio }
}

export function lingkarElips(rx, rz) {
  return 2 * Math.PI * Math.sqrt((rx * rx + rz * rz) / 2)
}

const lerp = (a, b, t) => a + (b - a) * t

// Catmull-Rom supaya profil halus antar irisan
function cr(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
}

function haluskan(irisan, bagi = 4) {
  if (irisan.length < 3) return irisan
  const hasil = []
  const kunci = ['y', 'rx', 'rz', 'x', 'z']
  for (let i = 0; i < irisan.length - 1; i++) {
    const p0 = irisan[Math.max(0, i - 1)], p1 = irisan[i], p2 = irisan[i + 1], p3 = irisan[Math.min(irisan.length - 1, i + 2)]
    for (let s = 0; s < bagi; s++) {
      const t = s / bagi
      const o = {}
      for (const k of kunci) o[k] = cr(p0[k] ?? 0, p1[k] ?? 0, p2[k] ?? 0, p3[k] ?? 0, t)
      // y harus tetap naik; pakai linear agar tidak berbalik
      o.y = lerp(p1.y, p2.y, t)
      o.rx = Math.max(0.2, o.rx); o.rz = Math.max(0.2, o.rz)
      o.warna = p1.warna && p2.warna ? p1.warna.clone().lerp(p2.warna, t) : p1.warna
      hasil.push(o)
    }
  }
  hasil.push(irisan[irisan.length - 1])
  return hasil
}

/**
 * @param {Array<{y,rx,rz,x?,z?,warna?:THREE.Color}>} irisanAsli urut dari bawah ke atas
 */
export function loft(irisanAsli, { seg = 40, tutupBawah = true, tutupAtas = true, halus = true } = {}) {
  const irisan = halus ? haluskan(irisanAsli) : irisanAsli
  const pos = [], warna = [], idx = []
  const pakaiWarna = irisan.some((s) => s.warna)
  const putih = new THREE.Color(1, 1, 1)
  for (const s of irisan) {
    const c = s.warna || putih
    for (let j = 0; j < seg; j++) {
      const th = (j / seg) * Math.PI * 2
      pos.push((s.x || 0) + s.rx * Math.cos(th), s.y, (s.z || 0) + s.rz * Math.sin(th))
      warna.push(c.r, c.g, c.b)
    }
  }
  for (let i = 0; i < irisan.length - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * seg + j, b = i * seg + ((j + 1) % seg)
      const c = (i + 1) * seg + j, d = (i + 1) * seg + ((j + 1) % seg)
      idx.push(a, c, b, b, c, d)
    }
  }
  const tutup = (iIris, atas) => {
    const s = irisan[iIris]
    const pusat = pos.length / 3
    const c = s.warna || putih
    pos.push(s.x || 0, s.y, s.z || 0)
    warna.push(c.r, c.g, c.b)
    for (let j = 0; j < seg; j++) {
      const a = iIris * seg + j, b = iIris * seg + ((j + 1) % seg)
      if (atas) idx.push(pusat, b, a)
      else idx.push(pusat, a, b)
    }
  }
  if (tutupBawah) tutup(0, false)
  if (tutupAtas) tutup(irisan.length - 1, true)

  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  if (pakaiWarna) g.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/** Interpolasi irisan pada ketinggian y (irisan urut bawah→atas). */
export function irisanPada(irisan, y) {
  if (y <= irisan[0].y) return { ...irisan[0], y }
  for (let i = 0; i < irisan.length - 1; i++) {
    const a = irisan[i], b = irisan[i + 1]
    if (y <= b.y) {
      const t = (y - a.y) / (b.y - a.y || 1)
      return { y, rx: lerp(a.rx, b.rx, t), rz: lerp(a.rz, b.rz, t), x: lerp(a.x || 0, b.x || 0, t), z: lerp(a.z || 0, b.z || 0, t) }
    }
  }
  return { ...irisan[irisan.length - 1], y }
}
