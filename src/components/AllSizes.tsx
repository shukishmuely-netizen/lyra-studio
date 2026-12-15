import { ArrowRight, Download, Loader2, PencilLine } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Brand, Design, FormatId } from '../types'
import { convertDesign, FORMAT_ORDER, FORMATS } from '../templates'
import { Preview } from '../render/DesignRender'
import { downloadZip, fileName } from '../export'

export default function AllSizes({ design, brand, onBack, onOpen }: { design: Design; brand: Brand; onBack: () => void; onOpen: (f: FormatId) => void }) {
  const all = useMemo(() => FORMAT_ORDER.map((f) => convertDesign(design, f)), [design])
  const [busy, setBusy] = useState<number | null>(null)
  const H = Math.floor(Math.min(420, window.innerHeight - 330, (window.innerWidth - 260) / 4.15))
  return (
    <div className="h-full overflow-auto scroll-thin pt-28 pb-32 px-8">
      <div className="flex items-center gap-3 mb-6 max-w-[1500px] mx-auto">
        <button onClick={onBack} className="h-10 px-3 rounded-xl bg-white/80 hover:bg-white flex items-center gap-1.5 text-sm"><ArrowRight size={16} />לעורך</button>
        <h2 className="text-2xl font-bold">כל הגדלים</h2>
        <span className="text-sm text-slate-500">אותו עיצוב, אותם טקסטים ותמונות, בארבעה פורמטים</span>
        <div className="flex-1" />
        <button
          disabled={busy !== null}
          onClick={async () => {
            setBusy(0)
            try {
              await downloadZip(all.map((d) => ({ design: d, name: fileName(d, brand) })), brand, `${brand.name}-${design.name}-כל-הגדלים`, setBusy)
            } finally { setBusy(null) }
          }}
          className="grad-bg h-11 px-5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-md shadow-violet-300/40 disabled:opacity-80"
        >
          {busy !== null ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />}
          {busy !== null ? `מכין ${busy + 1}/4...` : 'הורדת הכל כ-ZIP'}
        </button>
      </div>
      <div className="flex gap-6 items-end justify-center flex-wrap">
        {all.map((d) => {
          const { w, h, label } = FORMATS[d.format]
          const width = Math.round((H * w) / h)
          return (
            <div key={d.format} className="text-right">
              <div className="rounded-2xl overflow-hidden shadow-[0_16px_40px_rgba(30,35,60,0.14)] ring-1 ring-black/5" style={{ width, height: H }}>
                <Preview design={d} brand={brand} width={width} />
              </div>
              <div className="flex items-center mt-3 gap-2">
                <div>
                  <div className="font-semibold text-sm">{label}</div>
                  <div className="text-xs text-slate-400">{w}x{h}</div>
                </div>
                <div className="flex-1" />
                <button onClick={() => onOpen(d.format)} className="h-9 px-3 rounded-lg bg-white/90 hover:bg-white ring-1 ring-black/5 text-[13px] flex items-center gap-1.5"><PencilLine size={14} />פתיחה בעורך</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
