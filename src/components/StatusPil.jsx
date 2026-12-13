import { WARNA_STATUS } from '../lib/cekKecocokan.js'

// Label status berbentuk pil: Pas / Sempit / Longgar / Panjang
export default function StatusPil({ status, children }) {
  const warna = WARNA_STATUS[status] || '#141414'
  const netral = status === 'info'
  return (
    <span
      className="status-pil"
      style={netral ? { background: '#F0F0EE', color: '#141414' } : { background: `${warna}1F`, color: warna }}
    >
      {children}
    </span>
  )
}

export const LEGENDA = [
  { status: 'pas', label: 'Pas' },
  { status: 'sempit', label: 'Sempit' },
  { status: 'longgar', label: 'Longgar' },
  { status: 'panjang', label: 'Panjang/pendek' },
]
