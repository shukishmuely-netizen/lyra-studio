import { Download, Redo2, Smartphone, Undo2, LayoutGrid, Loader2 } from 'lucide-react'
import type { Design } from '../types'
import { FORMATS } from '../templates'

interface Props {
  mode: 'editor' | 'other'
  design: Design | null
  onHome: () => void
  onRename: (n: string) => void
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  onPhone: () => void
  onSizes: () => void
  onDownload: () => void
  busy: string | null
}

export function StudioMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id="sm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3cc8f5" /><stop offset="1" stopColor="#a35cf2" /></linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#sm)" />
      <path d="M10 21c3-8 9-10 12-10-2 2-3 5-3 7s-2 4-5 4c-2 0-3-.5-4-1z" fill="#fff" />
    </svg>
  )
}

const btn = 'h-10 px-3.5 rounded-xl flex items-center gap-2 text-sm text-slate-700 hover:bg-white/90 transition disabled:opacity-35'

export default function TopBar(p: Props) {
  return (
    <header className="glass fixed top-3 inset-x-3 z-40 h-16 px-3 flex items-center gap-3">
      <button onClick={p.onHome} className="flex items-center gap-2.5 px-1.5 h-12 rounded-xl hover:bg-white/80" title="חזרה למסך הפתיחה">
        <StudioMark />
        <span className="font-bold text-lg tracking-tight">סטודיו</span>
      </button>

      {p.mode === 'editor' && p.design && (
        <>
          <div className="w-px h-8 bg-slate-200" />
          <input
            value={p.design.name}
            onChange={(e) => p.onRename(e.target.value)}
            className="bg-transparent rounded-lg px-2 h-10 text-sm font-medium w-56 hover:bg-white/80 focus:bg-white focus:outline-none"
          />
          <span className="text-xs text-slate-400">{FORMATS[p.design.format].label} · {FORMATS[p.design.format].w}x{FORMATS[p.design.format].h}</span>
          <div className="flex-1" />
          <button className={btn} onClick={p.onUndo} disabled={!p.canUndo} title="ביטול (Ctrl+Z)"><Undo2 size={18} /></button>
          <button className={btn} onClick={p.onRedo} disabled={!p.canRedo} title="חזרה (Ctrl+Shift+Z)"><Redo2 size={18} /></button>
          <div className="w-px h-8 bg-slate-200" />
          <button className={btn} onClick={p.onPhone}><Smartphone size={18} />בטלפון</button>
          <button className={btn} onClick={p.onSizes}><LayoutGrid size={18} />כל הגדלים</button>
          <button onClick={p.onDownload} disabled={!!p.busy} className="grad-bg h-10 px-5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-md shadow-violet-300/40 hover:brightness-105 disabled:opacity-70">
            {p.busy ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
            {p.busy ?? 'הורדה'}
          </button>
        </>
      )}
    </header>
  )
}
