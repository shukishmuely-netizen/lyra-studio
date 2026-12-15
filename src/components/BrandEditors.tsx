import { Plus, Trash2, Upload, PenTool, X } from 'lucide-react'
import { useRef } from 'react'
import type { Brand } from '../types'
import { drawSimpleLogo, extractColors, READY_PALETTES, readFile, shrinkImage, photoSrc } from '../brand'
import { FONT_PAIRS } from '../fonts'

export function ColorsEditor({ colors, onChange, extracted }: { colors: string[]; onChange: (c: string[]) => void; extracted?: string[] | null }) {
  const palettes = extracted?.length ? [{ name: 'מהלוגו שלך', colors: extracted }, ...READY_PALETTES] : READY_PALETTES
  return (
    <div>
      <div className="flex gap-2 items-end mb-4">
        {colors.map((c, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <label className="w-14 h-14 rounded-2xl ring-1 ring-black/10 relative cursor-pointer shadow-sm" style={{ background: c }}>
              <input type="color" value={c} onChange={(e) => { const n = colors.slice(); n[i] = e.target.value.toUpperCase(); onChange(n) }} className="opacity-0 absolute inset-0 cursor-pointer" />
            </label>
            <span className="text-[11px] text-slate-500 font-mono" dir="ltr">{c}</span>
            {colors.length > 3 && (
              <button onClick={() => onChange(colors.filter((_, j) => j !== i))} className="text-slate-400 hover:text-rose-500"><X size={13} /></button>
            )}
          </div>
        ))}
        {colors.length < 5 && (
          <button onClick={() => onChange([...colors, '#CCCCCC'])} className="w-14 h-14 mb-[38px] rounded-2xl border-2 border-dashed border-slate-300 grid place-items-center text-slate-400 hover:text-violet-500 hover:border-violet-400"><Plus size={18} /></button>
        )}
      </div>
      <p className="text-xs text-slate-500 mb-2">פלטות להשראה</p>
      <div className="grid grid-cols-2 gap-2">
        {palettes.map((p) => (
          <button key={p.name} onClick={() => onChange(p.colors.slice(0, 5))} className="flex items-center gap-2 p-1.5 rounded-xl bg-white/80 hover:bg-white ring-1 ring-black/5 text-right">
            <div className="flex rounded-lg overflow-hidden h-7 w-28 shrink-0">{p.colors.map((c) => <div key={c} className="flex-1" style={{ background: c }} />)}</div>
            <span className="text-[12px] text-slate-600">{p.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function LogoEditor({ brand, onChange, onExtracted }: { brand: Brand; onChange: (b: Brand) => void; onExtracted: (c: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="flex items-center gap-4">
      <div className="w-28 h-28 rounded-2xl bg-white ring-1 ring-black/5 p-3 grid place-items-center shadow-sm">
        <img src={brand.logo} className="max-w-full max-h-full object-contain" alt="" />
      </div>
      <div className="flex flex-col gap-2">
        <button onClick={() => input.current?.click()} className="h-10 px-4 rounded-xl grad-bg text-sm font-semibold flex items-center gap-2"><Upload size={16} />העלאת לוגו</button>
        <button
          onClick={async () => onChange({ ...brand, logo: await drawSimpleLogo(brand.name, brand.colors, brand.fontPair) })}
          className="h-10 px-4 rounded-xl bg-white/90 hover:bg-white ring-1 ring-black/5 text-sm flex items-center gap-2"
        >
          <PenTool size={16} />לוגו פשוט במקום
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0]
        if (!f) return
        const logo = await shrinkImage(await readFile(f), 800)
        const colors = await extractColors(logo).catch(() => [])
        onChange({ ...brand, logo, colors: colors.length ? colors : brand.colors })
        onExtracted(colors)
        e.target.value = ''
      }} />
    </div>
  )
}

export function FontPairs({ brand, onPick }: { brand: Brand; onPick: (id: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {FONT_PAIRS.map((p) => (
        <button
          key={p.id}
          onClick={() => onPick(p.id)}
          className={`rounded-xl p-3 text-right bg-white/85 hover:bg-white transition ring-1 ${brand.fontPair === p.id ? 'ring-2 ring-violet-500' : 'ring-black/5'}`}
        >
          <div className="truncate" style={{ fontFamily: p.heading, fontWeight: p.headingWeight, fontSize: 30 * p.headingScale, lineHeight: 1.1 }}>{brand.name || 'שם המותג'}</div>
          <div className="text-[13px] text-slate-600 truncate" style={{ fontFamily: p.body }}>{brand.slogan || 'סלוגן קצר'}</div>
          <div className="text-[10px] text-slate-400 mt-1" dir="ltr">{p.label} · {p.heading} + {p.body}</div>
        </button>
      ))}
    </div>
  )
}

export function PhotosEditor({ brand, onChange }: { brand: Brand; onChange: (b: Brand) => void }) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="grid grid-cols-4 gap-2">
      {brand.photos.map((_, i) => (
        <div key={i} className="relative aspect-square rounded-xl overflow-hidden ring-1 ring-black/5 group">
          <img src={photoSrc(`photo:${i}`, brand)} className="w-full h-full object-cover" alt="" />
          <button onClick={() => onChange({ ...brand, photos: brand.photos.filter((_, j) => j !== i) })} className="absolute top-1 left-1 w-6 h-6 rounded-full bg-white/90 text-slate-600 opacity-0 group-hover:opacity-100 grid place-items-center"><Trash2 size={12} /></button>
        </div>
      ))}
      {brand.photos.length < 8 && (
        <button onClick={() => input.current?.click()} className="aspect-square rounded-xl border-2 border-dashed border-slate-300 grid place-items-center text-slate-400 hover:text-violet-500 hover:border-violet-400"><Plus size={20} /></button>
      )}
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={async (e) => {
        const files = [...(e.target.files ?? [])].slice(0, 8 - brand.photos.length)
        const added = await Promise.all(files.map(async (f) => shrinkImage(await readFile(f))))
        onChange({ ...brand, photos: [...brand.photos, ...added].slice(0, 8) })
        e.target.value = ''
      }} />
    </div>
  )
}
