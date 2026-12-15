import { LayoutTemplate, Type, Image as ImageIcon, Palette, CalendarDays } from 'lucide-react'

export type DockItem = 'templates' | 'text' | 'images' | 'brand' | 'week'

const ITEMS: { id: Exclude<DockItem, 'week'>; label: string; Icon: typeof Type }[] = [
  { id: 'templates', label: 'תבניות', Icon: LayoutTemplate },
  { id: 'text', label: 'טקסט', Icon: Type },
  { id: 'images', label: 'תמונות', Icon: ImageIcon },
  { id: 'brand', label: 'מותג', Icon: Palette },
]

export default function Dock({ active, onPick }: { active: DockItem | null; onPick: (i: DockItem) => void }) {
  return (
    <nav className="glass fixed bottom-4 left-1/2 -translate-x-1/2 z-40 px-2 py-2 flex items-center gap-1">
      {ITEMS.map(({ id, label, Icon }) => (
        <button
          key={id}
          onClick={() => onPick(id)}
          className={`w-[76px] h-[58px] rounded-2xl flex flex-col items-center justify-center gap-1 text-[12px] transition ${active === id ? 'bg-white shadow-sm text-violet-600' : 'text-slate-600 hover:bg-white/70'}`}
        >
          <Icon size={21} strokeWidth={1.8} />
          {label}
        </button>
      ))}
      <div className="w-px h-9 bg-slate-200 mx-1" />
      <button
        onClick={() => onPick('week')}
        className={`grad-bg h-[50px] px-4 rounded-2xl flex items-center gap-2 text-sm font-semibold shadow-md shadow-violet-300/40 hover:brightness-105 ${active === 'week' ? 'grad-ring' : ''}`}
      >
        <CalendarDays size={19} />
        שבוע בלחיצה
      </button>
    </nav>
  )
}
