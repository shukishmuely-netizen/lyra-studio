import { Heading, Pilcrow, Upload, X } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import type { Brand, El, FormatId } from '../types'
import { photoSrc, readFile, shrinkImage } from '../brand'
import { fontPair } from '../fonts'
import { FORMATS } from '../templates'

function Shell({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="glass fixed z-30 bottom-28 left-1/2 -translate-x-1/2 w-[min(560px,calc(100vw-40px))] p-4">
      <div className="flex items-center mb-3">
        <h3 className="font-bold text-lg">{title}</h3>
        <div className="flex-1" />
        <button onClick={onClose} className="w-9 h-9 rounded-full hover:bg-white grid place-items-center text-slate-500"><X size={18} /></button>
      </div>
      {children}
    </div>
  )
}

export function TextPanel({ brand, format, onAdd, onClose }: { brand: Brand; format: FormatId; onAdd: (e: Omit<El, 'id'>) => void; onClose: () => void }) {
  const { w, h } = FORMATS[format]
  const pair = fontPair(brand.fontPair)
  return (
    <Shell title="טקסט" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onAdd({ kind: 'text', text: 'כותרת חדשה', font: 'heading', size: 110, color: 'dark', align: 'right', lineHeight: 1.05, x: w * 0.12, y: h * 0.38, w: w * 0.76, h: 150 })}
          className="h-24 rounded-2xl bg-white/90 hover:bg-white shadow-sm flex flex-col items-center justify-center gap-1"
        >
          <Heading size={18} className="text-violet-500" />
          <span style={{ fontFamily: pair.heading, fontSize: 30 * pair.headingScale, fontWeight: pair.headingWeight, lineHeight: 1 }}>הוספת כותרת</span>
        </button>
        <button
          onClick={() => onAdd({ kind: 'text', text: 'כאן כותבים פסקה קצרה על המוצר, המבצע או האירוע.', font: 'body', size: 40, color: 'dark', align: 'right', lineHeight: 1.4, x: w * 0.12, y: h * 0.55, w: w * 0.76, h: 130 })}
          className="h-24 rounded-2xl bg-white/90 hover:bg-white shadow-sm flex flex-col items-center justify-center gap-1"
        >
          <Pilcrow size={18} className="text-violet-500" />
          <span style={{ fontFamily: pair.body, fontSize: 17 }}>הוספת פסקה</span>
        </button>
      </div>
    </Shell>
  )
}

export function ImagesPanel({ brand, format, onAdd, onBrand, onClose }: {
  brand: Brand; format: FormatId; onAdd: (e: Omit<El, 'id'>) => void; onBrand: (b: Brand) => void; onClose: () => void
}) {
  const { w, h } = FORMATS[format]
  const input = useRef<HTMLInputElement>(null)
  const size = Math.min(w, h) * 0.5
  const add = (src: string) => onAdd({ kind: 'image', src, shape: 'rect', radius: 24, x: (w - size) / 2, y: (h - size) / 2, w: size, h: size })
  return (
    <Shell title="תמונות" onClose={onClose}>
      <p className="text-xs text-slate-500 mb-2">תמונות המותג</p>
      <div className="grid grid-cols-4 gap-2 mb-3">
        {brand.photos.map((_, i) => (
          <button key={i} onClick={() => add(`photo:${i}`)} className="aspect-square rounded-xl overflow-hidden ring-1 ring-black/5 hover:ring-2 hover:ring-violet-400">
            <img src={photoSrc(`photo:${i}`, brand)} className="w-full h-full object-cover" alt="" />
          </button>
        ))}
      </div>
      <button onClick={() => input.current?.click()} className="w-full h-11 rounded-xl bg-white/90 hover:bg-white shadow-sm flex items-center justify-center gap-2 text-sm">
        <Upload size={16} /> תמונה מהמחשב
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0]
          if (!f) return
          const src = await shrinkImage(await readFile(f))
          add(src)
          if (brand.photos.length < 8) onBrand({ ...brand, photos: [...brand.photos, src] })
          e.target.value = ''
        }}
      />
    </Shell>
  )
}
