import { useEffect, useRef } from 'react'

// Pembungkus pop-up: latar redup, tutup dengan Esc / klik luar.
export default function Modal({ onTutup, children, lebar = 'max-w-md', label, z = 'z-40', bisaDitutup = true }) {
  const ref = useRef(null)
  useEffect(() => {
    const prev = document.activeElement
    ref.current?.querySelector('input, button, select')?.focus()
    const esc = (e) => { if (e.key === 'Escape' && bisaDitutup) onTutup?.() }
    window.addEventListener('keydown', esc)
    return () => { window.removeEventListener('keydown', esc); prev?.focus?.() }
  }, [onTutup, bisaDitutup])
  return (
    <div className={`fixed inset-0 ${z} bg-black/20 backdrop-blur-sm grid place-items-center p-3 sm:p-6 overflow-y-auto gulir`} onMouseDown={(e) => { if (e.target === e.currentTarget && bisaDitutup) onTutup?.() }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className={`w-full ${lebar} kaca-pekat rounded-4xl p-5 sm:p-7 muncul my-auto`}>
        {children}
      </div>
    </div>
  )
}
