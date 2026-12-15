import { X } from 'lucide-react'
import { useMemo } from 'react'
import type { Brand, Design, FormatId } from '../types'
import { buildDesign, FORMAT_ORDER, FORMATS, LIBRARY_STYLES } from '../templates'
import { Preview } from '../render/DesignRender'

export default function TemplatesPanel({ brand, filter, setFilter, onPick, onClose }: {
  brand: Brand; filter: FormatId | 'all'; setFilter: (f: FormatId | 'all') => void; onPick: (d: Design) => void; onClose: () => void
}) {
  const all = useMemo(() => FORMAT_ORDER.flatMap((f) => LIBRARY_STYLES.map((s) => buildDesign(f, s.id))), [])
  const shown = all.filter((d) => filter === 'all' || d.format === filter)
  const H = filter === 'all' ? 170 : 230
  return (
    <div className="glass !bg-white/95 fixed z-30 bottom-28 left-1/2 -translate-x-1/2 w-[min(1100px,calc(100vw-40px))] max-h-[calc(100vh-220px)] flex flex-col">
      <div className="flex items-center gap-2 p-4 pb-3">
        <h3 className="font-bold text-lg ml-3">תבניות</h3>
        {(['all', ...FORMAT_ORDER] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`h-9 px-3.5 rounded-full text-sm transition ${filter === f ? 'grad-bg font-semibold' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
          >
            {f === 'all' ? 'הכל' : FORMATS[f].label}
          </button>
        ))}
        <div className="flex-1" />
        <button onClick={onClose} className="w-9 h-9 rounded-full hover:bg-white grid place-items-center text-slate-500"><X size={18} /></button>
      </div>
      <div className="overflow-y-auto scroll-thin px-4 pb-5">
        {FORMAT_ORDER.filter((f) => filter === 'all' || f === filter).map((f) => (
          <div key={f} className="mb-4">
            {filter === 'all' && <div className="text-[13px] font-semibold text-slate-600 mb-2">{FORMATS[f].label}</div>}
            <div className="flex flex-wrap gap-4 items-end">
              {shown.filter((d) => d.format === f).map((d) => {
                const { w, h } = FORMATS[d.format]
                const width = Math.round((H * w) / h)
                return (
                  <button key={d.id} onClick={() => onPick({ ...d, updatedAt: Date.now() })} className="group text-right">
                    <div className="rounded-xl overflow-hidden ring-1 ring-black/5 shadow-sm group-hover:shadow-xl group-hover:-translate-y-0.5 transition" style={{ width, height: H }}>
                      <Preview design={d} brand={brand} width={width} />
                    </div>
                    <div className="mt-1.5 text-xs text-slate-500">{LIBRARY_STYLES.find((s) => s.id === d.style)?.label}</div>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
