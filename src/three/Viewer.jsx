import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { loft, irisanPada } from './geometri.js'
import { bentukDalaman } from './bentuk.js'
import { useNgefit } from '../store/useNgefit.js'
import { useBentukDipakai } from './useBentukDipakai.js'

const WARNA_KULIT = '#D8CABD'

function Bagian({ irisan, opsi, warna, vertexColors }) {
  const geo = useMemo(() => loft(irisan, opsi), [irisan, opsi])
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial
        key={vertexColors ? 'peta' : 'polos'}
        color={vertexColors ? '#ffffff' : warna}
        vertexColors={vertexColors}
        roughness={0.85}
        metalness={0}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

function Elipsoid({ posisi, r, warna = WARNA_KULIT }) {
  return (
    <mesh position={posisi} scale={r} castShadow>
      <sphereGeometry args={[1, 32, 24]} />
      <meshStandardMaterial color={warna} roughness={0.85} />
    </mesh>
  )
}

function Lengan({ B, arah, children }) {
  const p = B.posLengan(arah)
  return (
    <group position={[p.x, p.y, 0]} rotation={[0, 0, p.rotZ]}>
      {children}
    </group>
  )
}

function Avatar({ B }) {
  const kulit = { warna: WARNA_KULIT, opsi: { tutupBawah: true, tutupAtas: true } }
  return (
    <group>
      <Bagian irisan={B.badan} {...kulit} />
      <Bagian irisan={B.leher} {...kulit} />
      {B.kaki.map((k, i) => (
        <Bagian key={i} irisan={k} {...kulit} />
      ))}
      {[-1, 1].map((arah) => (
        <group key={arah}>
          <Elipsoid posisi={[arah * B.kakiX * 0.78, B.telapak.y, B.telapak.z]} r={B.telapak.r} />
          <Lengan B={B} arah={arah}>
            <Bagian irisan={B.lengan} {...kulit} />
            <Elipsoid posisi={[0, -B.panjangLengan - B.tangan.r[1] * 0.85, 0]} r={B.tangan.r} />
          </Lengan>
        </group>
      ))}
      <Elipsoid posisi={[0, B.kepala.y, 0.6]} r={B.kepala.r} />
    </group>
  )
}

// Lapisan tipis di atas kulit (rambut / hijab), dibuat dari titik kepala yang dipilih.
function cangkang(A, pos, normal, pilih, tebal) {
  const peta = new Int32Array(A.NT).fill(-1)
  const p = []
  let n = 0
  for (let i = 0; i < A.NT; i++) {
    if (!pilih(i)) continue
    const t = typeof tebal === 'function' ? tebal(i) : tebal
    peta[i] = n++
    p.push(pos[i * 3] + normal[i * 3] * t, pos[i * 3 + 1] + normal[i * 3 + 1] * t, pos[i * 3 + 2] + normal[i * 3 + 2] * t)
  }
  const idx = []
  const S = A.segitiga
  for (let k = 0; k < S.length; k += 3) {
    const a = peta[S[k]], b = peta[S[k + 1]], c = peta[S[k + 2]]
    if (a >= 0 && b >= 0 && c >= 0) idx.push(a, b, c)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function Kepala({ avatar, geo }) {
  const gaya = useNgefit((s) => s.gayaRambut)
  const warnaRambut = useNgefit((s) => s.warnaRambut)
  const warnaHijab = useNgefit((s) => s.warnaHijab)
  const { A, hasil, B } = avatar
  const kp = B.kepala
  const s = B.s
  const bentuk = useMemo(() => {
    if (gaya === 'tanpa') return null
    const pos = geo.attributes.position.array
    const nor = geo.attributes.normal.array
    const L = A.label
    const y = (i) => pos[i * 3 + 1], z = (i) => pos[i * 3 + 2], x = (i) => pos[i * 3]
    if (gaya === 'hijab') {
      // hijab: lapisan kain yang mengikuti bentuk kepala, leher, bahu, dan dada (wajah terbuka)
      const T = B.T
      const wajah = (i) => z(i) > kp.zPusat + 1.2 * s && y(i) < kp.mataY + 3.4 * s && y(i) > kp.mataY - 11.5 * s && Math.abs(x(i)) < kp.lebar * 0.64
      const kain = cangkang(A, pos, nor, (i) => L[i] === 1 && !wajah(i), (i) => (y(i) > kp.mataY - 12 * s ? 1.5 : 2.2) * s)
      // kain yang jatuh dari leher menutup bahu & dada: dibuat dari elips yang membungkus badan, sedikit melebar di bawah
      const lebarBahu = Math.abs(hasil.sendi.bahuL[0]) * 0.95
      const iris = (yy, tambah, f = 1) => {
        const e = irisanPada(B.badan, yy)
        return { ...e, y: yy, rx: Math.min(e.rx * f + tambah, lebarBahu + tambah), rz: e.rz * f + tambah }
      }
      const leher = irisanPada(B.leher, T.leher)
      const drape = loft([
        iris(T.dada - 4 * s, 3.2 * s, 1.04),
        iris(T.dada + 2 * s, 2.6 * s),
        iris((T.dada + T.bahu) / 2, 2.4 * s),
        iris(T.bahu, 2.2 * s, 0.92),
        { ...leher, y: T.bahu + 3 * s, rx: leher.rx * 1.9, rz: leher.rz * 1.8 },
        { ...leher, y: T.leher, rx: leher.rx * 1.45 + 0.6, rz: leher.rz * 1.45 + 0.6 },
      ], { tutupBawah: false, tutupAtas: false })
      return { geos: [kain, drape], warna: warnaHijab }
    }
    const batasDepan = kp.mataY + 4.6 * s
    const batasBelakang = kp.mataY - (gaya === 'pendek' ? 10 : 5) * s
    const rambut = (i) => L[i] === 1 && (z(i) > kp.zPusat ? y(i) > batasDepan : y(i) > batasBelakang) && !(z(i) > kp.zPusat - 1 * s && y(i) < batasDepan)
    const geos = [cangkang(A, pos, nor, rambut, (i) => (gaya === 'pendek' && z(i) < kp.zPusat ? 1.1 : 0.6) * s)]
    if (gaya === 'sanggul') {
      const g = new THREE.SphereGeometry(4.3 * s, 28, 20)
      g.translate(0, kp.mataY + 4.5 * s, kp.zBelakang - 2.6 * s)
      geos.push(g)
    }
    return { geos, warna: warnaRambut }
  }, [gaya, geo, A, B, kp, s, warnaRambut, warnaHijab])
  useEffect(() => () => bentuk?.geos.forEach((g) => g.dispose()), [bentuk])
  if (!bentuk) return null
  return bentuk.geos.map((g, i) => (
    <mesh key={i} geometry={g} castShadow>
      <meshStandardMaterial color={bentuk.warna} roughness={gaya === 'hijab' ? 0.9 : 0.55} side={THREE.DoubleSide} />
    </mesh>
  ))
}

function Dalaman({ B, daftarBaju }) {
  // pakaian dalam hanya terlihat di bagian yang tidak tertutup baju
  const atas = !daftarBaju.some(({ baju }) => baju.jenis === 'atasan' || baju.jenis === 'dress')
  const bawah = !daftarBaju.some(({ baju }) => baju.jenis !== 'atasan')
  const d = useMemo(() => bentukDalaman(B, { atas, bawah }), [B, atas, bawah])
  return d.bagian.map((b, i) => <Bagian key={i} irisan={b.irisan} opsi={b.opsi} warna="#2F2E33" />)
}

// Avatar realistis (mesh MakeHuman yang sudah dicocokkan dengan ukuran pengguna)
let teksturMata = null
function AvatarMesh({ avatar, daftarBaju }) {
  const warnaKulit = useNgefit((s) => s.warnaKulit)
  const { A, hasil } = avatar
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(hasil.pos.slice(0, A.NT * 3), 3))
    g.setIndex(new THREE.BufferAttribute(A.segitiga, 1))
    g.computeVertexNormals()
    return g
  }, [A, hasil])
  const geoMata = useMemo(() => {
    const n = A.mata.titik.length
    const p = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const k = A.mata.titik[i] * 3
      p[i * 3] = hasil.pos[k]; p[i * 3 + 1] = hasil.pos[k + 1]; p[i * 3 + 2] = hasil.pos[k + 2]
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    g.setAttribute('uv', new THREE.BufferAttribute(A.mata.uv, 2))
    g.setIndex(new THREE.BufferAttribute(A.mata.index, 1))
    g.computeVertexNormals()
    return g
  }, [A, hasil])
  useEffect(() => () => { geo.dispose(); geoMata.dispose() }, [geo, geoMata])
  const tekstur = useMemo(() => {
    if (!teksturMata) {
      teksturMata = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL || './'}mata.png`)
      teksturMata.colorSpace = THREE.SRGBColorSpace
    }
    return teksturMata
  }, [])
  return (
    <group>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial color={warnaKulit} roughness={0.6} metalness={0} />
      </mesh>
      <Kepala avatar={avatar} geo={geo} />
      <Dalaman B={avatar.B} daftarBaju={daftarBaju} />
      <mesh geometry={geoMata}>
        <meshStandardMaterial map={tekstur} roughness={0.25} />
      </mesh>
    </group>
  )
}

function Baju({ B, bentuk, warna, peta }) {
  return (
    <group>
      {bentuk.bagian.map((b, i) =>
        b.lengan ? (
          [-1, 1].map((arah) => (
            <Lengan key={`${i}${arah}`} B={B} arah={arah}>
              <Bagian irisan={b.irisan} opsi={b.opsi} warna={warna} vertexColors={peta} />
            </Lengan>
          ))
        ) : (
          <Bagian key={i} irisan={b.irisan} opsi={b.opsi} warna={warna} vertexColors={peta} />
        ),
      )}
    </group>
  )
}

// Titik penanda digambar sebagai elemen HTML biasa di atas kanvas.
// Posisinya dihitung di sini setiap frame (proyeksi 3D → layar).
function ProyeksiPenanda({ penanda }) {
  const { camera, size } = useThree()
  const refs = useRef({})
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const azimut = Math.atan2(camera.position.x, camera.position.z)
    for (const p of penanda) {
      const obj = refs.current[p.id]
      const el = document.getElementById(`pn-${p.id}`)
      if (!obj || !el) continue
      obj.getWorldPosition(v)
      let rotY = 0
      obj.traverseAncestors((a) => { rotY += a.rotation.y })
      const hadap = Math.cos(rotY - azimut) > 0.08
      v.project(camera)
      const x = (v.x * 0.5 + 0.5) * size.width
      const y = (-v.y * 0.5 + 0.5) * size.height
      el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`
      el.style.opacity = hadap ? '1' : '0'
      el.style.pointerEvents = hadap ? 'auto' : 'none'
    }
  })
  return penanda.map((p) => (
    <object3D key={p.id} position={p.pos} ref={(o) => { if (o) refs.current[p.id] = o; else delete refs.current[p.id] }} />
  ))
}

function Panggung() {
  const { B, daftarBaju, penanda, avatar } = useBentukDipakai()
  const peta = useNgefit((s) => s.petaWarna)
  const sudut = useNgefit((s) => s.sudut)
  const grup = useRef()

  useFrame((_, dt) => {
    if (!grup.current) return
    const r = grup.current.rotation
    r.y += (sudut - r.y) * Math.min(1, dt * 6)
  })

  return (
    <group ref={grup}>
      <group scale={0.01} position={[0, -B.t * 0.005, 0]}>
        {avatar ? <AvatarMesh avatar={avatar} daftarBaju={daftarBaju} /> : <Avatar B={B} />}
        {daftarBaju.map(({ baju, bentuk }) => (
          <Baju key={baju.id} B={B} bentuk={bentuk} warna={baju.warna} peta={peta} />
        ))}
        <ProyeksiPenanda penanda={penanda} />
      </group>
      <ContactShadows position={[0, -B.t * 0.005, 0]} opacity={0.35} scale={3} blur={2.4} far={1.2} />
    </group>
  )
}

function KontrolKamera({ kontrolRef }) {
  const { camera } = useThree()
  const zoom = useNgefit((s) => s.zoom ?? 1)
  useFrame(() => {
    if (Math.abs(camera.zoom - zoom) > 0.001) {
      camera.zoom += (zoom - camera.zoom) * 0.2
      camera.updateProjectionMatrix()
    }
  })
  return (
    <OrbitControls
      ref={kontrolRef}
      enablePan={false}
      enableZoom
      minDistance={2.2}
      maxDistance={6}
      minPolarAngle={Math.PI * 0.3}
      maxPolarAngle={Math.PI * 0.62}
      target={[0, 0.02, 0]}
    />
  )
}

export default function Viewer({ kontrolRef }) {
  const setKartu = useNgefit((s) => s.setKartu)
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 0.12, 4.3], fov: 28 }}
      onPointerMissed={() => setKartu(null)}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
    >
      <ambientLight intensity={0.75} />
      <hemisphereLight args={['#ffffff', '#c9c4bb', 0.6]} />
      <directionalLight position={[2.5, 4, 3]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-3, 2, -2]} intensity={0.5} />
      <Panggung />
      <KontrolKamera kontrolRef={kontrolRef} />
    </Canvas>
  )
}
