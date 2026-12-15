import { useState, type ReactNode } from 'react'
import type { Brand } from '../types'
import { paletteRoles, ROLES, inkOn } from '../brand'
import { fontPair } from '../fonts'
import { ColorsEditor, FontPairs, LogoEditor, PhotosEditor } from './BrandEditors'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-6">
      <h4 className="text-sm font-bold text-slate-700 mb-2.5">{title}</h4>
      {children}
    </section>
  )
}

export default function BrandBoard({ brand, onChange, onRestart }: { brand: Brand; onChange: (b: Brand) => void; onRestart: () => void }) {
  const [extracted, setExtracted] = useState<string[] | null>(null)
  const roles = paletteRoles(brand.colors)
  const pair = fontPair(brand.fontPair)
  const hf = { fontFamily: `"${pair.heading}"`, fontWeight: pair.headingWeight }
  const bf = { fontFamily: `"${pair.body}"` }

  return (
    <div className="h-full flex gap-5 pt-24 pb-28 px-5">
      {/* the board, printed in the brand itself */}
      <div className="flex-1 overflow-y-auto scroll-thin">
        <div className="max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-[0_24px_60px_rgba(30,35,60,0.14)]" style={{ background: roles.light, color: roles.dark }}>
          <div className="p-10 flex items-center gap-8" style={{ background: roles.light }}>
            <div className="w-36 h-36 rounded-3xl bg-white p-4 shadow-sm grid place-items-center shrink-0"><img src={brand.logo} className="max-w-full max-h-full object-contain" alt="" /></div>
            <div className="min-w-0">
              <div className="text-xs tracking-widest mb-1" style={{ ...bf, color: roles.primary }}>זהות</div>
              <div style={{ ...hf, fontSize: 64 * pair.headingScale, lineHeight: 1.05 }}>{brand.name}</div>
              <div className="text-xl mt-2" style={{ ...bf, color: roles.accent }}>{brand.slogan}</div>
            </div>
          </div>

          <div className="px-10 pb-2 text-xs tracking-widest" style={{ ...bf, color: roles.primary }}>צבעים</div>
          <div className="flex h-72 px-10 gap-2">
            {ROLES.map(({ role, label }) => {
              const hex = roles[role]
              const ink = inkOn(hex) === 'dark' ? roles.dark : '#FFFFFF'
              return (
                <div key={role} className="flex-1 min-w-[110px] rounded-2xl flex flex-col justify-end p-4 ring-1 ring-black/5" style={{ background: hex, color: ink }}>
                  <div className="text-lg font-bold" style={bf}>{label}</div>
                  <div className="text-sm font-mono whitespace-nowrap" dir="ltr" style={{ textAlign: 'right' }}>{hex}</div>
                </div>
              )
            })}
          </div>

          <div className="p-10 grid grid-cols-2 gap-8 [&>div]:min-w-0">
            <div>
              <div className="text-xs tracking-widest mb-2" style={{ ...bf, color: roles.primary }}>כותרות · {pair.heading}</div>
              <div style={{ ...hf, fontSize: 46 * pair.headingScale, lineHeight: 1.1, wordBreak: 'break-all' }}>אבגדהוזחטי כלמנסעפצקרשת</div>
              <div style={{ ...hf, fontSize: 34 * pair.headingScale }} dir="ltr" className="text-right">0123456789 ₪</div>
            </div>
            <div>
              <div className="text-xs tracking-widest mb-2" style={{ ...bf, color: roles.primary }}>טקסט · {pair.body}</div>
              <p style={{ ...bf, fontSize: 18 * pair.bodyScale, lineHeight: 1.6 }}>
                {brand.name} מעצבת כל פוסט, סטורי ותמונה באותה שפה: אותם צבעים, אותם פונטים ואותו לוגו. כך כל מי שגולל בפיד מזהה אתכם מיד.
              </p>
              <p style={{ ...bf, fontSize: 18 * pair.bodyScale, fontWeight: 700 }} className="mt-2">טקסט מודגש לדגשים ולמחירים</p>
            </div>
          </div>
        </div>
      </div>

      {/* brand panel: change everything */}
      <aside className="glass w-[400px] shrink-0 overflow-y-auto scroll-thin p-5">
        <h3 className="font-bold text-lg mb-4">מותג</h3>
        <Section title="שם וסלוגן">
          <input value={brand.name} onChange={(e) => onChange({ ...brand, name: e.target.value })} className="w-full h-10 rounded-xl bg-white ring-1 ring-black/10 px-3 mb-2 focus:outline-none focus:ring-2 focus:ring-violet-400" />
          <input value={brand.slogan} onChange={(e) => onChange({ ...brand, slogan: e.target.value })} className="w-full h-10 rounded-xl bg-white ring-1 ring-black/10 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
        </Section>
        <Section title="לוגו"><LogoEditor brand={brand} onChange={onChange} onExtracted={setExtracted} /></Section>
        <Section title="צבעים"><ColorsEditor colors={brand.colors} onChange={(colors) => onChange({ ...brand, colors })} extracted={extracted} /></Section>
        <Section title="פונטים"><FontPairs brand={brand} onPick={(fontPair) => onChange({ ...brand, fontPair })} /></Section>
        <Section title={`תמונות המותג (${brand.photos.length}/8)`}><PhotosEditor brand={brand} onChange={onChange} /></Section>
        <button onClick={onRestart} className="text-sm text-slate-500 hover:text-violet-600">הקמת המותג מההתחלה</button>
      </aside>
    </div>
  )
}
