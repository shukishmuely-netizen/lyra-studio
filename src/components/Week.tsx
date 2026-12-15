import { Download, Loader2, PencilLine, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { Brand, Design } from '../types'
import { buildWeek, DAYS, WEEK_SAMPLE } from '../templates'
import { Preview } from '../render/DesignRender'
import { downloadZip } from '../export'

export default function Week({ brand, onOpen }: { brand: Brand; onOpen: (d: Design) => void }) {
  const [text, setText] = useState(WEEK_SAMPLE.join('\n'))
  const [week, setWeek] = useState<Design[] | null>(null)
  const [busy, setBusy] = useState<number | null>(null)
  const lines = text.split('\n')

  return (
    <div className="h-full overflow-y-auto scroll-thin pt-28 pb-32 px-8">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-1">שבוע <span className="grad-text">בלחיצה</span></h2>
        <p className="text-slate-500 mb-5">שורה לכל יום, מראשון עד שבת. מקבלים 7 פוסטים לאינסטגרם במיתוג שלך.</p>

        <div className="glass p-5 mb-8 flex gap-5 items-stretch">
          <div className="flex flex-col pt-3 gap-[7px] text-[13px] text-slate-400 leading-[24px]">
            {DAYS.map((d) => <div key={d} className="h-[24px]">{d}</div>)}
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={7}
            className="flex-1 rounded-xl bg-white ring-1 ring-black/10 p-3 text-[15px] leading-[31px] resize-none focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
          <div className="flex flex-col gap-2 justify-end">
            <button onClick={() => setWeek(buildWeek(lines, brand.photos.length))} className="grad-bg h-12 px-6 rounded-xl flex items-center gap-2 font-semibold shadow-md shadow-violet-300/40">
              <Sparkles size={18} />יצירת השבוע
            </button>
            <span className="text-[11px] text-slate-400 text-center">{lines.filter((l) => l.trim()).length}/7 שורות</span>
          </div>
        </div>

        {week && (
          <>
            <div className="flex items-center mb-4">
              <h3 className="text-xl font-bold">השבוע שלך</h3>
              <div className="flex-1" />
              <button
                disabled={busy !== null}
                onClick={async () => {
                  setBusy(0)
                  try {
                    await downloadZip(week.map((d, i) => ({ design: d, name: `${i + 1}-${DAYS[i]}.png` })), brand, `${brand.name}-שבוע`, setBusy)
                  } finally { setBusy(null) }
                }}
                className="grad-bg h-11 px-5 rounded-xl flex items-center gap-2 text-sm font-semibold disabled:opacity-80"
              >
                {busy !== null ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />}
                {busy !== null ? `מכין ${busy + 1}/7...` : 'הורדת 7 הפוסטים כ-ZIP'}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-5">
              {week.map((d, i) => (
                <div key={d.id}>
                  <div className="rounded-2xl overflow-hidden ring-1 ring-black/5 shadow-[0_10px_30px_rgba(30,35,60,0.12)]">
                    <Preview design={d} brand={brand} width={250} />
                  </div>
                  <div className="flex items-center mt-2">
                    <span className="font-semibold text-sm">יום {DAYS[i]}</span>
                    <div className="flex-1" />
                    <button onClick={() => onOpen(d)} className="h-8 px-2.5 rounded-lg bg-white/90 hover:bg-white ring-1 ring-black/5 text-[12px] flex items-center gap-1"><PencilLine size={13} />לעורך</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
