import { AlignCenter, AlignLeft, AlignRight, ArrowDownToLine, ArrowUpToLine, Bold, Copy, Minus, Plus, Trash2, Wand2, Upload, Loader2, Square, Circle, RectangleVertical } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import type { Brand, ColorRef, Design, El, ImageShape, TextEffect } from '../types'
import { paletteRoles, photoSrc, readFile, resolveColor, ROLES, shrinkImage } from '../brand'
import { FONT_PAIRS, fontPair } from '../fonts'
import { removeBackground } from '../bgremove'

const B = ({ on, title, onClick, children, disabled }: { on?: boolean; title?: string; onClick: () => void; children: ReactNode; disabled?: boolean }) => (
  <button
    title={title}
    disabled={disabled}
    onPointerDown={(e) => e.stopPropagation()}
    onClick={onClick}
    className={`h-9 min-w-9 px-2 rounded-lg flex items-center justify-center gap-1.5 text-[13px] transition disabled:opacity-40 ${on ? 'bg-violet-100 text-violet-700' : 'text-slate-700 hover:bg-white'}`}
  >
    {children}
  </button>
)
const Sep = () => <div className="w-px h-7 bg-slate-200 mx-1" />

function Swatches({ brand, value, onPick }: { brand: Brand; value?: ColorRef; onPick: (c: ColorRef) => void }) {
  const roles = paletteRoles(brand.colors)
  const opts: { ref: ColorRef; hex: string; label: string }[] = [
    ...ROLES.map((r) => ({ ref: r.role as ColorRef, hex: roles[r.role], label: r.label })),
    { ref: 'white', hex: '#FFFFFF', label: 'לבן' },
  ]
  const cur = value ? resolveColor(value, brand) : ''
  return (
    <div className="flex items-center gap-1">
      {opts.map((o) => (
        <button
          key={o.ref}
          title={o.label}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onPick(o.ref)}
          className={`w-6 h-6 rounded-full ring-1 ring-black/10 transition ${value === o.ref ? 'grad-ring' : 'hover:scale-110'}`}
          style={{ background: o.hex }}
        />
      ))}
      <label title="צבע אחר" className="w-6 h-6 rounded-full ring-1 ring-black/10 overflow-hidden relative cursor-pointer" style={{ background: 'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)' }} onPointerDown={(e) => e.stopPropagation()}>
        <input type="color" value={cur.startsWith('#') && cur.length === 7 ? cur : '#000000'} onChange={(e) => onPick(e.target.value.toUpperCase())} className="opacity-0 absolute inset-0 cursor-pointer" />
      </label>
    </div>
  )
}

const EFFECTS: { id: TextEffect; label: string }[] = [
  { id: 'none', label: 'רגיל' },
  { id: 'shadow', label: 'צל' },
  { id: 'outline', label: 'מתאר' },
  { id: 'neon', label: 'ניאון' },
  { id: 'gradient', label: 'גרדיאנט' },
]

export default function Toolbar({ design, brand, selected, onUpdate, onSnapshot, onBg, onLayer, onDuplicate, onDelete }: {
  design: Design; brand: Brand; selected: El | null
  onUpdate: (p: Partial<El>, push?: boolean) => void; onSnapshot: () => void
  onBg: (c: ColorRef) => void; onLayer: (d: 1 | -1) => void; onDuplicate: () => void; onDelete: () => void
}) {
  const file = useRef<HTMLInputElement>(null)
  const [bgPct, setBgPct] = useState<number | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [photos, setPhotos] = useState(false)
  const pair = fontPair(brand.fontPair)
  const el = selected

  const families = [...new Set(FONT_PAIRS.flatMap((p) => [p.heading, p.body]))]

  let body: ReactNode
  if (!el) {
    body = (
      <>
        <span className="text-[13px] text-slate-500 ml-1">רקע העמוד</span>
        <Swatches brand={brand} value={design.bg} onPick={onBg} />
      </>
    )
  } else {
    const common = (
      <>
        <Sep />
        <B title="שכבה קדימה" onClick={() => onLayer(1)}><ArrowUpToLine size={17} /></B>
        <B title="שכבה אחורה" onClick={() => onLayer(-1)}><ArrowDownToLine size={17} /></B>
        <B title="שכפול (Ctrl+D)" onClick={onDuplicate}><Copy size={17} /></B>
        <B title="מחיקה" onClick={onDelete}><Trash2 size={17} /></B>
      </>
    )
    if (el.kind === 'text') {
      const fontVal = el.fontFamily ?? `role:${el.font ?? 'body'}`
      body = (
        <>
          <select
            value={fontVal}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) => {
              const v = e.target.value
              if (v.startsWith('role:')) onUpdate({ fontFamily: undefined, font: v.slice(5) as El['font'] })
              else onUpdate({ fontFamily: v })
            }}
            className="h-9 rounded-lg bg-white/80 px-2 text-[13px] w-44 focus:outline-none"
          >
            <option value="role:heading">כותרת המותג · {pair.heading}</option>
            <option value="role:body">טקסט המותג · {pair.body}</option>
            {families.map((f) => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
          </select>
          <B title="הקטנה" onClick={() => onUpdate({ size: Math.max(8, Math.round((el.size ?? 40) * 0.9)) })}><Minus size={15} /></B>
          <input
            type="number"
            value={Math.round(el.size ?? 40)}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) => onUpdate({ size: Math.max(6, Number(e.target.value) || 6) })}
            className="w-14 h-9 rounded-lg bg-white/80 text-center text-[13px] focus:outline-none"
          />
          <B title="הגדלה" onClick={() => onUpdate({ size: Math.round((el.size ?? 40) * 1.1) })}><Plus size={15} /></B>
          <B title="מודגש" on={!!el.bold && el.bold !== undefined} onClick={() => onUpdate({ bold: !el.bold })}><Bold size={16} /></B>
          <Sep />
          <B title="ימין" on={(el.align ?? 'right') === 'right'} onClick={() => onUpdate({ align: 'right' })}><AlignRight size={16} /></B>
          <B title="מרכז" on={el.align === 'center'} onClick={() => onUpdate({ align: 'center' })}><AlignCenter size={16} /></B>
          <B title="שמאל" on={el.align === 'left'} onClick={() => onUpdate({ align: 'left' })}><AlignLeft size={16} /></B>
          <Sep />
          <Swatches brand={brand} value={el.color} onPick={(c) => onUpdate({ color: c })} />
          <Sep />
          {EFFECTS.map((f) => (
            <B key={f.id} on={(el.effect ?? 'none') === f.id} onClick={() => onUpdate({ effect: f.id })}>{f.label}</B>
          ))}
          {common}
        </>
      )
    } else if (el.kind === 'shape') {
      body = (
        <>
          <span className="text-[13px] text-slate-500 ml-1">צבע</span>
          <Swatches brand={brand} value={el.fill} onPick={(c) => onUpdate({ fill: c })} />
          <Sep />
          <span className="text-[13px] text-slate-500 ml-1">פינות</span>
          <input
            type="range" min={0} max={Math.round(Math.min(el.w, el.h) / 2)}
            value={el.radius === 999 ? Math.round(Math.min(el.w, el.h) / 2) : el.radius ?? 0}
            onPointerDown={(e) => { e.stopPropagation(); onSnapshot() }}
            onChange={(e) => onUpdate({ radius: Number(e.target.value) }, false)}
            className="w-28 accent-violet-500"
          />
          <span className="text-[13px] text-slate-500 mr-2 ml-1">שקיפות</span>
          <input
            type="range" min={10} max={100}
            value={Math.round((el.opacity ?? 1) * 100)}
            onPointerDown={(e) => { e.stopPropagation(); onSnapshot() }}
            onChange={(e) => onUpdate({ opacity: Number(e.target.value) / 100 }, false)}
            className="w-24 accent-violet-500"
          />
          {common}
        </>
      )
    } else if (el.kind === 'image') {
      const shapes: { id: ImageShape; label: string; Icon: typeof Square }[] = [
        { id: 'rect', label: 'מלבן', Icon: Square },
        { id: 'arch', label: 'קשת', Icon: RectangleVertical },
        { id: 'circle', label: 'עיגול', Icon: Circle },
      ]
      body = (
        <>
          <div className="relative">
            <B onClick={() => setPhotos((v) => !v)}><Upload size={16} />החלפה</B>
            {photos && (
              <div className="glass absolute top-11 right-0 p-2 w-64 grid grid-cols-4 gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
                {brand.photos.map((_, i) => (
                  <button key={i} onClick={() => { onUpdate({ src: `photo:${i}` }); setPhotos(false) }} className="aspect-square rounded-lg overflow-hidden ring-1 ring-black/5 hover:ring-2 hover:ring-violet-400">
                    <img src={photoSrc(`photo:${i}`, brand)} className="w-full h-full object-cover" alt="" />
                  </button>
                ))}
                <button onClick={() => { file.current?.click(); setPhotos(false) }} className="col-span-4 h-9 rounded-lg bg-white text-[13px] flex items-center justify-center gap-1.5"><Upload size={14} />מהמחשב</button>
              </div>
            )}
          </div>
          <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => {
            const f = e.target.files?.[0]
            if (f) onUpdate({ src: await shrinkImage(await readFile(f)) })
            e.target.value = ''
          }} />
          <Sep />
          {shapes.map(({ id, label, Icon }) => (
            <B key={id} on={(el.shape ?? 'rect') === id} onClick={() => onUpdate({ shape: id })}><Icon size={15} />{label}</B>
          ))}
          <Sep />
          <button
            disabled={bgPct !== null}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={async () => {
              setErr(null)
              setBgPct(0)
              try {
                const id = el.id
                const out = await removeBackground(photoSrc(el.src, brand), (p) => setBgPct(p))
                if (id === el.id) onUpdate({ src: out })
              } catch (e) {
                console.error(e)
                setErr('הסרת הרקע נכשלה')
              } finally {
                setBgPct(null)
              }
            }}
            className="grad-bg h-9 px-3 rounded-lg flex items-center gap-1.5 text-[13px] font-semibold disabled:opacity-80"
          >
            {bgPct !== null ? <Loader2 size={15} className="animate-spin" /> : <Wand2 size={15} />}
            {bgPct === null ? 'הסרת רקע' : bgPct < 100 ? `מוריד מודל ${bgPct}%` : 'מסיר רקע...'}
          </button>
          {err && <span className="text-[12px] text-rose-500 mr-2">{err}</span>}
          {common}
        </>
      )
    } else {
      body = (
        <>
          <span className="text-[13px] text-slate-500 ml-1">רקע התג</span>
          <Swatches brand={brand} value={el.fill} onPick={(c) => onUpdate({ fill: c })} />
          <B onClick={() => onUpdate({ fill: undefined })}>בלי רקע</B>
          {common}
        </>
      )
    }
  }

  return (
    <div
      className="glass fixed z-30 top-[92px] left-1/2 -translate-x-1/2 h-14 px-2.5 flex items-center gap-1 max-w-[calc(100vw-24px)] overflow-x-auto scroll-thin"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {body}
    </div>
  )
}
