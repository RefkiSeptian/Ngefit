import { useMemo } from 'react'
import { useHasilDipakai, useNgefit, useUkuran } from '../store/useNgefit.js'
import { bentukBaju, bentukTubuh } from './bentuk.js'
import { useAvatarMH } from './useAvatarMH.js'

// Bentuk avatar + baju yang sedang dipakai, dipakai bersama oleh
// kanvas 3D dan lapisan penanda HTML.
export function useBentukDipakai() {
  const { nilai } = useUkuran()
  const hasilDipakai = useHasilDipakai()
  const peta = useNgefit((s) => s.petaWarna)
  const avatar = useAvatarMH()
  const Bsederhana = useMemo(() => bentukTubuh(nilai), [nilai])
  const B = avatar?.B || Bsederhana
  return useMemo(() => {
    // bawahan dulu, supaya atasan bisa menutupinya (lapisan)
    const urut = [...hasilDipakai].sort((a, b) => (a.baju.jenis === 'atasan') - (b.baju.jenis === 'atasan'))
    const lapisan = []
    const daftarBaju = urut.map(({ baju, aktif }) => {
      const baris = baju.sizeChart.find((r) => r.ukuran === aktif?.ukuran) || baju.sizeChart[0]
      const bentuk = bentukBaju(baju, nilai, baris, aktif?.hasil || [], B, peta, lapisan)
      for (const bg of bentuk.bagian) if (!bg.lengan) lapisan.push(bg.irisan)
      return { baju, aktif, bentuk }
    })
    const banyak = daftarBaju.length > 1
    const penanda = daftarBaju.flatMap(({ baju, aktif, bentuk }) =>
      bentuk.penanda
        .map((p) => {
          const hasil = aktif?.hasil.find((x) => x.area === p.area)
          if (!hasil) return null
          return { id: `${baju.id}-${p.area}`, bajuId: baju.id, area: p.area, pos: p.pos, hasil, jenis: banyak ? baju.jenis : null }
        })
        .filter(Boolean),
    )
    return { B, daftarBaju, penanda, avatar }
  }, [hasilDipakai, nilai, B, peta, avatar])
}
