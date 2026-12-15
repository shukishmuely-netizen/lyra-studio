import { X, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, CheckCheck, Search } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import type { Brand, Design, FormatId } from '../types'
import { convertDesign } from '../templates'
import { Preview } from '../render/DesignRender'

const TABS: { id: FormatId; label: string }[] = [
  { id: 'post', label: 'פיד אינסטגרם' },
  { id: 'story', label: 'סטורי' },
  { id: 'whatsapp', label: 'וואטסאפ' },
  { id: 'youtube', label: 'יוטיוב' },
]
const PW = 300 // phone screen width

function Phone({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <div className="relative rounded-[52px] p-3 bg-[#1b1b1f] shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
      <div className={`relative rounded-[42px] overflow-hidden ${dark ? 'bg-black' : 'bg-white'}`} style={{ width: PW, height: 640 }}>
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-24 h-7 bg-black rounded-full z-20" />
        <div className={`h-11 flex items-end justify-between px-7 pb-1 text-[12px] font-semibold ${dark ? 'text-white' : 'text-black'} relative z-10`} dir="ltr">
          <span>9:41</span><span>●●● ▮</span>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function PhonePreview({ design, brand, onClose }: { design: Design; brand: Brand; onClose: () => void }) {
  const [tab, setTab] = useState<FormatId>(design.format)
  const d = useMemo(() => convertDesign(design, tab), [design, tab])
  const avatar = <div className="w-8 h-8 rounded-full bg-white ring-1 ring-black/10 p-0.5 shrink-0"><img src={brand.logo} className="w-full h-full object-contain rounded-full" alt="" /></div>

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center" onPointerDown={onClose}>
      <div className="flex flex-col items-center gap-5" onPointerDown={(e) => e.stopPropagation()}>
        <div className="glass flex gap-1 p-1.5">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`h-9 px-4 rounded-xl text-sm ${tab === t.id ? 'grad-bg font-semibold' : 'text-slate-600 hover:bg-white'}`}>{t.label}</button>
          ))}
          <button onClick={onClose} className="w-9 h-9 rounded-xl hover:bg-white grid place-items-center text-slate-500"><X size={18} /></button>
        </div>

        {tab === 'post' && (
          <Phone>
            <div className="flex items-center px-3 h-11 font-bold text-[20px]" style={{ fontFamily: 'cursive' }}>Instagram</div>
            <div className="flex items-center gap-2 px-3 py-2">{avatar}<div className="text-[13px] font-semibold flex-1">{brand.name}</div><MoreHorizontal size={18} /></div>
            <Preview design={d} brand={brand} width={PW} />
            <div className="flex items-center gap-3 px-3 py-2.5"><Heart size={22} /><MessageCircle size={22} /><Send size={22} /><div className="flex-1" /><Bookmark size={22} /></div>
            <div className="px-3 text-[12px]"><b>128 לייקים</b></div>
            <div className="px-3 text-[12px] mt-1"><b>{brand.name}</b> {brand.slogan}</div>
          </Phone>
        )}
        {tab === 'story' && (
          <Phone dark>
            <div className="absolute inset-0 top-0">
              <Preview design={d} brand={brand} width={PW} style={{ height: 640, overflow: 'hidden' }} />
            </div>
            <div className="absolute top-12 inset-x-3 z-10">
              <div className="h-0.5 bg-white/50 rounded-full mb-2"><div className="h-full w-1/3 bg-white rounded-full" /></div>
              <div className="flex items-center gap-2 text-white text-[12px] font-semibold">{avatar}{brand.name}<span className="opacity-70 font-normal">2 שע׳</span></div>
            </div>
            <div className="absolute bottom-4 inset-x-3 z-10 flex items-center gap-2">
              <div className="flex-1 h-10 rounded-full border border-white/70 text-white/80 text-[12px] flex items-center px-4">שליחת הודעה</div>
              <Heart size={22} className="text-white" /><Send size={22} className="text-white" />
            </div>
          </Phone>
        )}
        {tab === 'whatsapp' && (
          <Phone>
            <div className="bg-[#f0f2f5] flex items-center gap-2 px-3 h-14 border-b border-black/5">{avatar}<div><div className="text-[13px] font-semibold">{brand.name}</div><div className="text-[11px] text-slate-500">עסק</div></div></div>
            <div className="h-full p-3" style={{ background: '#efeae2' }}>
              <div className="bg-white rounded-xl rounded-tr-sm p-1 shadow-sm w-[250px]">
                <div className="rounded-lg overflow-hidden"><Preview design={d} brand={brand} width={242} /></div>
                <div className="px-1.5 py-1 text-[12px]">{brand.slogan}</div>
                <div className="text-[10px] text-slate-400 px-1.5 flex items-center gap-1 justify-end" dir="ltr">10:24 <CheckCheck size={13} className="text-sky-500" /></div>
              </div>
            </div>
          </Phone>
        )}
        {tab === 'youtube' && (
          <Phone>
            <div className="flex items-center gap-2 px-3 h-11"><span className="font-bold text-[16px]" dir="ltr"><span className="text-red-600">▶</span> YouTube</span><div className="flex-1" /><Search size={18} /></div>
            <div className="relative"><Preview design={d} brand={brand} width={PW} /><span className="absolute bottom-1.5 left-1.5 bg-black/80 text-white text-[10px] px-1 rounded" dir="ltr">8:42</span></div>
            <div className="flex gap-2 p-3">{avatar}<div><div className="text-[13px] font-semibold leading-tight">{d.elements.find((e) => e.role === 'headline')?.text ?? design.name}</div><div className="text-[11px] text-slate-500 mt-0.5">{brand.name} · 1.2 אלף צפיות · לפני יומיים</div></div></div>
            <div className="mx-3 h-36 rounded-xl bg-slate-100" />
          </Phone>
        )}
      </div>
    </div>
  )
}
