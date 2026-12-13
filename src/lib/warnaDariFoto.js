// Mengecilkan foto baju & mengambil warna dominannya.
// Warna dominan foto dipakai untuk mewarnai template baju 3D.

export function bacaFoto(file, maks = 360) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Foto tidak bisa dibaca.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Format foto tidak didukung.'))
      img.onload = () => {
        const skala = Math.min(1, maks / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * skala))
        const h = Math.max(1, Math.round(img.height * skala))
        const c = document.createElement('canvas')
        c.width = w
        c.height = h
        const ctx = c.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(img, 0, 0, w, h)
        resolve({ foto: c.toDataURL('image/jpeg', 0.82), warna: warnaDominan(ctx, w, h) })
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

function warnaDominan(ctx, w, h) {
  const x0 = Math.floor(w * 0.2), y0 = Math.floor(h * 0.2)
  const data = ctx.getImageData(x0, y0, Math.max(1, Math.floor(w * 0.6)), Math.max(1, Math.floor(h * 0.6))).data
  const ember = new Map()
  for (let i = 0; i < data.length; i += 16) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3]
    if (a < 128) continue
    const maks = Math.max(r, g, b), min = Math.min(r, g, b)
    // lewati latar putih/abu terang yang biasa dipakai foto produk
    if (maks > 228 && maks - min < 18) continue
    const kunci = (r >> 4) << 8 | (g >> 4) << 4 | (b >> 4)
    const e = ember.get(kunci) || { n: 0, r: 0, g: 0, b: 0 }
    e.n++; e.r += r; e.g += g; e.b += b
    ember.set(kunci, e)
  }
  let top = null
  for (const e of ember.values()) if (!top || e.n > top.n) top = e
  if (!top) return '#D8D4CC'
  const hex = (v) => Math.round(v / top.n).toString(16).padStart(2, '0')
  return `#${hex(top.r)}${hex(top.g)}${hex(top.b)}`
}
