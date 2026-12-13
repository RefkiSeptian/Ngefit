import { useEffect, useMemo, useState } from 'react'
import { useNgefit, useUkuran } from '../store/useNgefit.js'
import { cocokkanAvatar, muatAvatar, strukturDariMesh } from './avatarMH.js'

let dataAvatar = null
let cache = { kunci: null, nilai: null }

// Avatar MakeHuman yang sudah dicocokkan dengan ukuran pengguna.
// null selama data masih dimuat (atau gagal): pemanggil memakai avatar sederhana.
export function useAvatarMH() {
  const { nilai } = useUkuran()
  const [A, setA] = useState(dataAvatar)
  const setTitik = useNgefit((s) => s.setTitikAvatar)

  useEffect(() => {
    if (A) return
    let batal = false
    muatAvatar().then((a) => { dataAvatar = a; if (!batal) setA(a) }).catch((e) => console.warn('Avatar realistis gagal dimuat', e))
    return () => { batal = true }
  }, [A])

  const hasil = useMemo(() => {
    if (!A) return null
    const kunci = JSON.stringify(nilai)
    if (cache.kunci === kunci) return cache.nilai
    const h = cocokkanAvatar(A, nilai)
    const B = strukturDariMesh(A, h, nilai)
    cache = { kunci, nilai: { A, hasil: h, B } }
    return cache.nilai
  }, [A, nilai])

  useEffect(() => { setTitik(hasil ? hasil.B.T : null) }, [hasil, setTitik])
  return hasil
}
