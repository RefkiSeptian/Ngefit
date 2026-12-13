import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { useMemo } from 'react'
import { JENIS } from '../data/baju.js'
import { lengkapiUkuran } from '../lib/estimasiUkuran.js'
import { cekBaju } from '../lib/cekKecocokan.js'

// localStorage bisa tidak tersedia (mode privat / iframe): jangan sampai error.
const penyimpananAman = createJSONStorage(() => ({
  getItem: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { /* abaikan */ } },
  removeItem: (k) => { try { localStorage.removeItem(k) } catch { /* abaikan */ } },
}))

const slotDari = (jenis) => JENIS.find((j) => j.id === jenis)?.slot || 'atas'

const awal = {
  sudahMulai: false,
  nama: '',
  fotoProfil: null,
  warnaKulit: '#D9AE8E',
  gayaRambut: 'sanggul',
  warnaRambut: '#2A1E17',
  warnaHijab: '#B98B82',
  isian: { tinggi: '', berat: '' },
  lemari: [],
  dipakai: { atas: null, bawah: null },
}

export const useNgefit = create(
  persist(
    (set, get) => ({
      ...awal,

      // tampilan (tidak disimpan)
      modal: null, // 'tambah' | 'ukuran' | 'panduan'
      panduanId: null,
      editBajuId: null,
      kartu: null, // { bajuId, area }
      petaWarna: false,
      sudut: 0,
      zoom: 1,
      titikAvatar: null, // titik tinggi tubuh dari avatar 3D (lutut, pinggang, dll.)

      mulai: (nama, tinggi, berat) =>
        set((s) => ({ sudahMulai: true, nama, isian: { ...s.isian, tinggi, berat } })),

      setNama: (nama) => set({ nama }),
      setFotoProfil: (fotoProfil) => set({ fotoProfil }),
      setWarnaKulit: (warnaKulit) => set({ warnaKulit }),
      setTampilan: (patch) => set(patch),

      setUkuran: (id, nilai) => set((s) => ({ isian: { ...s.isian, [id]: nilai } })),

      simpanBaju: (baju, pakaiSekarang = true) => {
        set((s) => {
          const ada = s.lemari.some((b) => b.id === baju.id)
          const lemari = ada ? s.lemari.map((b) => (b.id === baju.id ? baju : b)) : [...s.lemari, baju]
          return { lemari }
        })
        if (pakaiSekarang) get().pakai(baju.id)
      },

      hapusBaju: (id) =>
        set((s) => ({
          lemari: s.lemari.filter((b) => b.id !== id),
          dipakai: {
            atas: s.dipakai.atas === id ? null : s.dipakai.atas,
            bawah: s.dipakai.bawah === id ? null : s.dipakai.bawah,
          },
          kartu: s.kartu?.bajuId === id ? null : s.kartu,
        })),

      // memakai baju mengganti baju lain di bagian yang sama
      pakai: (id) =>
        set((s) => {
          const baju = s.lemari.find((b) => b.id === id)
          if (!baju) return {}
          const slot = slotDari(baju.jenis)
          let { atas, bawah } = s.dipakai
          const lepasDress = (x) => {
            const b = s.lemari.find((l) => l.id === x)
            return b && b.jenis === 'dress' ? null : x
          }
          if (slot === 'penuh') { atas = id; bawah = id }
          else if (slot === 'atas') { atas = id; bawah = lepasDress(bawah) }
          else { bawah = id; atas = lepasDress(atas) }
          return { dipakai: { atas, bawah }, kartu: null }
        }),

      lepas: (id) =>
        set((s) => ({
          dipakai: {
            atas: s.dipakai.atas === id ? null : s.dipakai.atas,
            bawah: s.dipakai.bawah === id ? null : s.dipakai.bawah,
          },
          kartu: s.kartu?.bajuId === id ? null : s.kartu,
        })),

      setUkuranAktif: (id, ukuran) =>
        set((s) => ({ lemari: s.lemari.map((b) => (b.id === id ? { ...b, ukuranAktif: ukuran } : b)) })),

      bukaModal: (modal, extra = {}) => set({ modal, ...extra }),
      tutupModal: () => set({ modal: null, editBajuId: null }),
      bukaPanduan: (id) => set({ panduanId: id }),
      tutupPanduan: () => set({ panduanId: null }),
      setKartu: (kartu) => set({ kartu }),
      setPetaWarna: (v) => set({ petaWarna: v }),
      setSudut: (sudut) => set({ sudut }),
      setTitikAvatar: (t) => set((s) => (JSON.stringify(s.titikAvatar) === JSON.stringify(t) ? {} : { titikAvatar: t })),
      setZoom: (zoom) => set({ zoom: Math.min(1.8, Math.max(0.7, zoom)) }),

      ulangDariAwal: () => set({ ...awal, modal: null, kartu: null, sudut: 0 }),
    }),
    {
      name: 'ngefit-v2',
      storage: penyimpananAman,
      partialize: (s) => ({
        sudahMulai: s.sudahMulai, nama: s.nama, fotoProfil: s.fotoProfil, warnaKulit: s.warnaKulit, gayaRambut: s.gayaRambut, warnaRambut: s.warnaRambut, warnaHijab: s.warnaHijab, isian: s.isian, lemari: s.lemari, dipakai: s.dipakai, petaWarna: s.petaWarna,
      }),
    },
  ),
)

// Hook turunan: memoize supaya tidak membuat array/objek baru tiap render.
export function useBajuDipakai() {
  const dipakai = useNgefit((s) => s.dipakai)
  const lemari = useNgefit((s) => s.lemari)
  return useMemo(() => {
    const ids = [...new Set([dipakai.atas, dipakai.bawah].filter(Boolean))]
    return ids.map((id) => lemari.find((b) => b.id === id)).filter(Boolean)
  }, [dipakai, lemari])
}

export function useUkuran() {
  const isian = useNgefit((s) => s.isian)
  return useMemo(() => lengkapiUkuran(isian), [isian])
}

export function useHasilDipakai() {
  const baju = useBajuDipakai()
  const { nilai } = useUkuran()
  const titik = useNgefit((s) => s.titikAvatar)
  return useMemo(() => baju.map((b) => ({ baju: b, ...cekBaju(b, nilai, titik) })), [baju, nilai, titik])
}
