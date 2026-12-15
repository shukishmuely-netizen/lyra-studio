import type { Brand, Design, FormatId } from '../types'
import { Preview } from '../render/DesignRender'
import { buildDesign, FORMAT_ORDER, FORMATS } from '../templates'
import { useMemo } from 'react'

export default function Home({ brand, designs, onFormat, onOpen }: { brand: Brand; designs: Design[]; onFormat: (f: FormatId) => void; onOpen: (d: Design) => void }) {
  const samples = useMemo(() => FORMAT_ORDER.map((f) => buildDesign(f, 'headline')), [])
  const recommended = useMemo(() => [buildDesign('post', 'product'), buildDesign('story', 'sale'), buildDesign('whatsapp', 'headline')], [])
  const recent = [...designs].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8)
  const H = 210

  return (
    <div className="h-full overflow-y-auto scroll-thin pt-28 pb-36">
      <div className="max-w-6xl mx-auto px-8">
        <p className="text-slate-500 mb-2">שלום, {brand.name}</p>
        <h1 className="text-5xl font-bold tracking-tight mb-10">מה <span className="grad-text">מעצבים</span> היום?</h1>

        <div className="flex gap-5 items-end mb-14 flex-wrap">
          {samples.map((d) => {
            const { w, h } = FORMATS[d.format]
            const width = Math.round((H * w) / h)
            return (
              <button key={d.format} onClick={() => onFormat(d.format)} className="group text-right">
                <div className="rounded-2xl overflow-hidden shadow-[0_10px_30px_rgba(30,35,60,0.12)] ring-1 ring-black/5 transition group-hover:-translate-y-1 group-hover:shadow-[0_18px_40px_rgba(30,35,60,0.18)]" style={{ width, height: H }}>
                  <Preview design={d} brand={brand} width={width} />
                </div>
                <div className="mt-3 font-semibold text-[15px]">{FORMATS[d.format].label}</div>
                <div className="text-xs text-slate-400">{w}x{h}</div>
              </button>
            )
          })}
        </div>

        <h2 className="text-xl font-bold mb-1">העיצובים האחרונים</h2>
        {!recent.length && <p className="text-sm text-slate-500 mb-5">עוד אין עיצובים. הנה שלוש תבניות מומלצות להתחלה:</p>}
        <div className="flex gap-5 flex-wrap mt-4">
          {(recent.length ? recent : recommended).map((d) => {
            const { w, h } = FORMATS[d.format]
            const width = Math.round((180 * w) / h)
            return (
              <button key={d.id} onClick={() => onOpen(d)} className="group text-right">
                <div className="rounded-xl overflow-hidden ring-1 ring-black/5 shadow-sm group-hover:shadow-lg transition bg-white" style={{ width, height: 180 }}>
                  <Preview design={d} brand={brand} width={width} />
                </div>
                <div className="mt-2 text-sm font-medium max-w-[220px] truncate">{d.name}</div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
