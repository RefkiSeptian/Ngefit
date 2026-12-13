import { POSISI_PANDUAN } from '../data/ukuranTubuh.js'

const SEPARUH = 'M100,52 L108,52 L112,62 L140,72 Q150,78 151,95 L156,170 Q158,196 150,206 L144,204 Q142,190 141,172 L136,110 L130,112 Q124,135 122,150 Q132,172 134,192 Q134,240 128,300 L120,372 Q124,388 122,394 L104,394 Q104,380 106,372 L104,300 L102,205 L100,200 Z'

// Siluet sederhana dengan garis kuning di titik yang perlu diukur.
export default function SiluetPanduan({ id }) {
  const p = POSISI_PANDUAN[id] || {}
  const garis = []
  if (p.y != null) {
    const y = p.y * 400
    const w = p.lebar * 200
    const xs = p.x ? [100 - p.x * 200, 100 + p.x * 200] : [100]
    xs.forEach((cx, i) =>
      garis.push(
        p.tipe === 'lebar'
          ? <line key={i} x1={cx - w / 2} y1={y} x2={cx + w / 2} y2={y} stroke="#141414" strokeWidth="3" strokeLinecap="round" markerStart="url(#mk)" markerEnd="url(#mk)" />
          : <ellipse key={i} cx={cx} cy={y} rx={w / 2 + 3} ry={5} fill="none" stroke="#141414" strokeWidth="3" />,
      ),
    )
  }
  if (p.tipe === 'tinggi') garis.push(<line key="t" x1="178" y1="10" x2="178" y2="394" stroke="#141414" strokeWidth="3" markerStart="url(#mk)" markerEnd="url(#mk)" />)
  if (p.tipe === 'kaki') garis.push(<line key="k" x1="112" y1="206" x2="112" y2="394" stroke="#141414" strokeWidth="3" markerStart="url(#mk)" markerEnd="url(#mk)" />)

  return (
    <svg viewBox="0 0 200 400" className="h-full w-auto" role="img" aria-label="Siluet tubuh dengan titik ukur">
      <defs>
        <marker id="mk" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M1 1L9 5L1 9z" fill="#141414" />
        </marker>
      </defs>
      <g fill={p.tipe === 'berat' ? '#F7D93E' : '#E3DDD5'} stroke="#CFC7BD" strokeWidth="1.5">
        <circle cx="100" cy="30" r="20" />
        <path d={SEPARUH} />
        <path d={SEPARUH} transform="translate(200,0) scale(-1,1)" />
      </g>
      {p.y != null && p.tipe !== 'lebar' && (p.x ? [100 - p.x * 200, 100 + p.x * 200] : [100]).map((cx, i) => (
        <ellipse key={`b${i}`} cx={cx} cy={p.y * 400} rx={p.lebar * 100 + 3} ry={5} fill="none" stroke="#F7D93E" strokeWidth="7" opacity=".9" />
      ))}
      {garis}
    </svg>
  )
}
