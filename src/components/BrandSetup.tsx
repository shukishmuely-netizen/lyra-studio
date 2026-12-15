import { useMemo, useState } from 'react'
import type { Brand } from '../types'
import { buildDesign } from '../templates'
import { Preview } from '../render/DesignRender'
import { ColorsEditor, LogoEditor } from './BrandEditors'
import { StudioMark } from './TopBar'

const STEPS = ['שם וסלוגן', 'לוגו', 'צבעים']

export default function BrandSetup({ initial, onDone, onSkip }: { initial: Brand; onDone: (b: Brand) => void; onSkip: () => void }) {
  const [b, setB] = useState<Brand>(initial)
  const [step, setStep] = useState(0)
  const [extracted, setExtracted] = useState<string[] | null>(null)
  const preview = useMemo(() => buildDesign('post', 'headline'), [])

  return (
    <div className="h-full w-full flex items-center justify-center gap-10 p-8" dir="rtl">
      <div className="glass w-[520px] p-8 bg-white/85">
        <div className="flex items-center gap-2.5 mb-6">
          <StudioMark size={30} />
          <span className="font-bold">סטודיו</span>
          <div className="flex-1" />
          <button onClick={onSkip} className="text-sm text-slate-500 hover:text-violet-600">דילוג</button>
        </div>
        <div className="flex gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1">
              <div className={`h-1.5 rounded-full ${i <= step ? 'grad-bg' : 'bg-slate-200'}`} />
              <div className={`text-xs mt-1.5 ${i === step ? 'text-violet-600 font-semibold' : 'text-slate-400'}`}>{i + 1}. {s}</div>
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold">איך קוראים לעסק?</h2>
            <label className="text-sm text-slate-600">שם המותג
              <input value={b.name} onChange={(e) => setB({ ...b, name: e.target.value })} className="mt-1 w-full h-12 rounded-xl bg-white ring-1 ring-black/10 px-4 text-lg focus:outline-none focus:ring-2 focus:ring-violet-400" />
            </label>
            <label className="text-sm text-slate-600">סלוגן
              <input value={b.slogan} onChange={(e) => setB({ ...b, slogan: e.target.value })} className="mt-1 w-full h-12 rounded-xl bg-white ring-1 ring-black/10 px-4 focus:outline-none focus:ring-2 focus:ring-violet-400" />
            </label>
          </div>
        )}
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold mb-1">הלוגו שלך</h2>
            <p className="text-sm text-slate-500 mb-5">מעלים קובץ, והסטודיו שולף ממנו את הצבעים הבולטים.</p>
            <LogoEditor brand={b} onChange={setB} onExtracted={setExtracted} />
            {extracted && extracted.length > 0 && (
              <div className="mt-5">
                <p className="text-xs text-slate-500 mb-1.5">הצבעים שנשלפו מהלוגו</p>
                <div className="flex rounded-xl overflow-hidden h-10 w-72">{extracted.map((c) => <div key={c} className="flex-1" style={{ background: c }} />)}</div>
              </div>
            )}
          </div>
        )}
        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold mb-1">צבעי המותג</h2>
            <p className="text-sm text-slate-500 mb-4">3 עד 5 צבעים. הראשון הוא הצבע הראשי, השני הכהה.</p>
            <ColorsEditor colors={b.colors} onChange={(colors) => setB({ ...b, colors })} extracted={extracted} />
          </div>
        )}

        <div className="flex gap-2 mt-8">
          {step > 0 && <button onClick={() => setStep(step - 1)} className="h-11 px-5 rounded-xl bg-white ring-1 ring-black/10 text-sm">הקודם</button>}
          <div className="flex-1" />
          {step < 2
            ? <button onClick={() => setStep(step + 1)} disabled={!b.name.trim()} className="h-11 px-6 rounded-xl grad-bg text-sm font-semibold disabled:opacity-50">הבא</button>
            : <button onClick={() => onDone(b)} className="h-11 px-6 rounded-xl grad-bg text-sm font-semibold">סיום, לוח המותג</button>}
        </div>
      </div>

      <div className="hidden lg:block">
        <p className="text-xs text-slate-500 mb-2">תצוגה חיה</p>
        <div className="rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(30,35,60,0.18)]">
          <Preview design={preview} brand={b} width={440} />
        </div>
      </div>
    </div>
  )
}
