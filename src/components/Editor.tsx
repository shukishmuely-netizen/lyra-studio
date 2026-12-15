import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPE } from 'react'
import type { Brand, Design, El } from '../types'
import { DesignRender } from '../render/DesignRender'
import { FORMATS, uid } from '../templates'
import Toolbar from './Toolbar'

type Handle = 'nw' | 'ne' | 'sw' | 'se'
interface Guide { axis: 'x' | 'y'; pos: number }

const TOP = 160 // header + toolbar
const BOTTOM = 112 // dock

export default function Editor({ design, brand, onChange, onSnapshot, onUndo, onRedo }: {
  design: Design; brand: Brand; onChange: (d: Design, push?: boolean) => void; onSnapshot: () => void; onUndo: () => void; onRedo: () => void
}) {
  const { w: W, h: H } = FORMATS[design.format]
  const M = design.format === 'youtube' ? 64 : 88
  const [sel, setSel] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [guides, setGuides] = useState<Guide[]>([])
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight })
  const designRef = useRef(design)
  designRef.current = design

  useLayoutEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  useEffect(() => { setSel(null); setEditing(null) }, [design.id])

  const z = Math.min((vp.w - 80) / W, (vp.h - TOP - BOTTOM - 24) / H)
  const left = (vp.w - W * z) / 2
  const top = TOP + (vp.h - TOP - BOTTOM - H * z) / 2

  const selected = design.elements.find((e) => e.id === sel) ?? null

  /** blur first so the edited text commits before the editor closes */
  const stopEditing = () => {
    const a = document.activeElement as HTMLElement | null
    if (a?.isContentEditable) a.blur()
    setEditing(null)
  }

  const update = useCallback((id: string, patch: Partial<El>, push = true) => {
    const d = designRef.current
    onChange({ ...d, elements: d.elements.map((e) => (e.id === id ? { ...e, ...patch } : e)) }, push)
  }, [onChange])

  // ---------- snapping ----------
  const snap = (id: string, rect: { x: number; y: number; w: number; h: number }, edges: { x: ('l' | 'c' | 'r')[]; y: ('t' | 'm' | 'b')[] }) => {
    const thr = 7 / z
    const xs = [0, M, W / 2, W - M, W], ys = [0, M, H / 2, H - M, H]
    for (const e of designRef.current.elements) {
      if (e.id === id) continue
      xs.push(e.x, e.x + e.w / 2, e.x + e.w)
      ys.push(e.y, e.y + e.h / 2, e.y + e.h)
    }
    const val = { l: rect.x, c: rect.x + rect.w / 2, r: rect.x + rect.w, t: rect.y, m: rect.y + rect.h / 2, b: rect.y + rect.h }
    let dx = 0, dy = 0, bx = thr, by = thr
    const g: Guide[] = []
    let gx: number | null = null, gy: number | null = null
    for (const k of edges.x) for (const c of xs) { const d = c - val[k]; if (Math.abs(d) < bx) { bx = Math.abs(d); dx = d; gx = c } }
    for (const k of edges.y) for (const c of ys) { const d = c - val[k]; if (Math.abs(d) < by) { by = Math.abs(d); dy = d; gy = c } }
    if (gx !== null) g.push({ axis: 'x', pos: gx })
    if (gy !== null) g.push({ axis: 'y', pos: gy })
    return { dx, dy, g }
  }

  // ---------- drag to move ----------
  const startMove = (id: string, e: RPE<HTMLDivElement>) => {
    if (editing === id) return
    if (editing) stopEditing()
    setSel(id)
    const el = designRef.current.elements.find((x) => x.id === id)
    if (!el || e.button !== 0) return
    window.getSelection()?.removeAllRanges()
    const sx = e.clientX, sy = e.clientY
    let moved = false
    const move = (ev: PointerEvent) => {
      const ddx = (ev.clientX - sx) / z, ddy = (ev.clientY - sy) / z
      if (!moved && Math.hypot(ddx, ddy) * z < 3) return
      if (!moved) { moved = true; onSnapshot() }
      const r = { x: el.x + ddx, y: el.y + ddy, w: el.w, h: el.h }
      const s = ev.altKey ? { dx: 0, dy: 0, g: [] } : snap(id, r, { x: ['l', 'c', 'r'], y: ['t', 'm', 'b'] })
      setGuides(s.g)
      update(id, { x: Math.round(r.x + s.dx), y: Math.round(r.y + s.dy) }, false)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      setGuides([])
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  // ---------- resize from corners ----------
  const startResize = (h: Handle, e: RPE<HTMLDivElement>) => {
    e.stopPropagation()
    const el = selected
    if (!el) return
    onSnapshot()
    const sx = e.clientX, sy = e.clientY
    const ratio = el.w / el.h
    const keep = el.kind !== 'text'
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / z, dy = (ev.clientY - sy) / z
      let { x, y, w, h: hh } = el
      if (h.includes('e')) w = el.w + dx
      if (h.includes('w')) { w = el.w - dx; x = el.x + dx }
      if (h.includes('s')) hh = el.h + dy
      if (h.includes('n')) { hh = el.h - dy; y = el.y + dy }
      if (keep !== ev.shiftKey) {
        // keep proportions (default for images/shapes/logo, shift for text)
        const nh = w / ratio
        if (h.includes('n')) y = el.y + el.h - nh
        hh = nh
      }
      w = Math.max(24, w); hh = Math.max(24, hh)
      const s = snap(el.id, { x, y, w, h: hh }, { x: [h.includes('w') ? 'l' : 'r'], y: [h.includes('n') ? 't' : 'b'] })
      if (h.includes('w')) { x += s.dx; w -= s.dx } else w += s.dx
      if (!keep || ev.shiftKey) { if (h.includes('n')) { y += s.dy; hh -= s.dy } else hh += s.dy }
      setGuides(s.g)
      update(el.id, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(hh) }, false)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      setGuides([])
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  // ---------- element ops ----------
  const remove = useCallback(() => {
    if (!sel) return
    const d = designRef.current
    onChange({ ...d, elements: d.elements.filter((e) => e.id !== sel) })
    setSel(null)
  }, [sel, onChange])
  const duplicate = useCallback(() => {
    const d = designRef.current
    const el = d.elements.find((e) => e.id === sel)
    if (!el) return
    const copy: El = { ...el, id: uid(), role: undefined, x: el.x + 30, y: el.y + 30 }
    const i = d.elements.indexOf(el)
    const list = d.elements.slice()
    list.splice(i + 1, 0, copy)
    onChange({ ...d, elements: list })
    setSel(copy.id)
  }, [sel, onChange])
  const layer = (dir: 1 | -1) => {
    const d = designRef.current
    const i = d.elements.findIndex((e) => e.id === sel)
    const j = i + dir
    if (i < 0 || j < 0 || j >= d.elements.length) return
    const list = d.elements.slice()
    ;[list[i], list[j]] = [list[j], list[i]]
    onChange({ ...d, elements: list })
  }

  // ---------- keyboard ----------
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (editing || t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return
      const mod = e.metaKey || e.ctrlKey
      const k = e.key.toLowerCase()
      if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) onRedo(); else onUndo(); return }
      if (mod && k === 'y') { e.preventDefault(); onRedo(); return }
      if (mod && k === 'd') { e.preventDefault(); duplicate(); return }
      if (!sel) return
      if (k === 'delete' || k === 'backspace') { e.preventDefault(); remove() }
      if (k === 'escape') setSel(null)
      if (k === 'enter' && selected?.kind === 'text') { e.preventDefault(); setEditing(sel) }
      const step = e.shiftKey ? 10 : 1
      const nudge: Record<string, [number, number]> = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] }
      if (nudge[k] && selected) { e.preventDefault(); update(sel, { x: selected.x + nudge[k][0], y: selected.y + nudge[k][1] }) }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [editing, sel, selected, onUndo, onRedo, remove, duplicate, update])

  const handles: Handle[] = ['nw', 'ne', 'sw', 'se']
  const cursor: Record<Handle, string> = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize' }

  return (
    <div className="absolute inset-0" onPointerDown={() => { stopEditing(); setSel(null) }}>
      <Toolbar
        design={design}
        brand={brand}
        selected={selected}
        onUpdate={(patch, push) => selected && update(selected.id, patch, push)}
        onSnapshot={onSnapshot}
        onBg={(bg) => onChange({ ...design, bg })}
        onLayer={layer}
        onDuplicate={duplicate}
        onDelete={remove}
      />
      <div
        className="absolute rounded-[6px] shadow-[0_24px_60px_rgba(30,35,60,0.16),0_2px_6px_rgba(30,35,60,0.08)]"
        style={{ left, top, width: W * z, height: H * z }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, transform: `scale(${z})`, transformOrigin: 'top left', width: W, height: H, borderRadius: 6 / z, overflow: 'hidden' }}>
          <DesignRender
            design={design}
            brand={brand}
            editingId={editing}
            onBackgroundPointerDown={() => { stopEditing(); setSel(null) }}
            onElementPointerDown={startMove}
            onElementDoubleClick={(id) => {
              const el = designRef.current.elements.find((e) => e.id === id)
              if (el?.kind === 'text') { setSel(id); setEditing(id) }
            }}
            onTextCommit={(id, text) => {
              setEditing(null)
              const el = designRef.current.elements.find((e) => e.id === id)
              const cur = el?.role === 'brandname' && !el.text ? brand.name : el?.text
              if (el && cur !== text) update(id, { text })
            }}
          />
        </div>

        {/* guides */}
        {guides.map((g, i) => (
          <div
            key={i}
            className="absolute pointer-events-none"
            style={g.axis === 'x'
              ? { left: g.pos * z - 0.5, top: -4000, width: 1, height: 8000, background: '#ff4fa3' }
              : { top: g.pos * z - 0.5, left: -4000, height: 1, width: 8000, background: '#ff4fa3' }}
          />
        ))}

        {/* selection frame */}
        {selected && (
          <div
            className="absolute pointer-events-none"
            style={{ left: selected.x * z - 1, top: selected.y * z - 1, width: selected.w * z + 2, height: selected.h * z + 2, outline: editing ? '2px dashed #a35cf2' : '2px solid #8f6ef3', borderRadius: 2 }}
          >
            {!editing && handles.map((h) => (
              <div
                key={h}
                onPointerDown={(e) => startResize(h, e)}
                className="absolute w-3.5 h-3.5 bg-white rounded-full border-2 border-violet-500 pointer-events-auto shadow"
                style={{ cursor: cursor[h], top: h[0] === 'n' ? -7 : undefined, bottom: h[0] === 's' ? -7 : undefined, left: h[1] === 'w' ? -7 : undefined, right: h[1] === 'e' ? -7 : undefined }}
              />
            ))}
          </div>
        )}
      </div>
      <div className="absolute text-xs text-slate-400 pointer-events-none" style={{ left, top: top + H * z + 8 }}>
        {Math.round(z * 100)}% · נשמר אוטומטית
      </div>
    </div>
  )
}
