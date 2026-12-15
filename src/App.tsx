import { useCallback, useEffect, useRef, useState } from 'react'
import type { Brand, Design, El, FormatId } from './types'
import { SAMPLE_BRAND } from './brand'
import { loadBrand, loadDesigns, loadOnboarded, saveBrand, saveDesigns, saveOnboarded } from './db'
import { buildDesign, convertDesign, FORMATS, uid } from './templates'
import { downloadPng } from './export'
import TopBar from './components/TopBar'
import Dock, { type DockItem } from './components/Dock'
import Home from './components/Home'
import TemplatesPanel from './components/TemplatesPanel'
import { ImagesPanel, TextPanel } from './components/AddPanels'
import Editor from './components/Editor'
import BrandSetup from './components/BrandSetup'
import BrandBoard from './components/BrandBoard'
import AllSizes from './components/AllSizes'
import PhonePreview from './components/PhonePreview'
import Week from './components/Week'

export type View = { kind: 'home' } | { kind: 'editor'; id: string } | { kind: 'brand' } | { kind: 'week' } | { kind: 'sizes'; id: string }

export default function App() {
  const [ready, setReady] = useState(false)
  const [brand, setBrand] = useState<Brand>(SAMPLE_BRAND)
  const [onboarded, setOnboarded] = useState(true)
  const [designs, setDesigns] = useState<Design[]>([])
  const [view, setView] = useState<View>({ kind: 'home' })
  const [panel, setPanel] = useState<DockItem | null>(null)
  const [filter, setFilter] = useState<FormatId | 'all'>('all')
  const [phone, setPhone] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const hist = useRef<{ past: Design[]; future: Design[] }>({ past: [], future: [] })
  const [, force] = useState(0)

  useEffect(() => {
    ;(async () => {
      const [b, d, o] = await Promise.all([loadBrand(), loadDesigns(), loadOnboarded()])
      if (b) setBrand(b)
      setDesigns(d)
      setOnboarded(o)
      setReady(true)
    })()
  }, [])

  // autosave
  useEffect(() => { if (ready) { const t = setTimeout(() => saveDesigns(designs), 500); return () => clearTimeout(t) } }, [designs, ready])
  useEffect(() => { if (ready) saveBrand(brand) }, [brand, ready])

  const current = view.kind === 'editor' || view.kind === 'sizes' ? designs.find((d) => d.id === view.id) ?? null : null

  const put = useCallback((d: Design) => {
    setDesigns((list) => {
      const i = list.findIndex((x) => x.id === d.id)
      const next = { ...d, updatedAt: Date.now() }
      if (i < 0) return [next, ...list]
      const copy = list.slice()
      copy[i] = next
      return copy
    })
  }, [])

  /** change the open design; push=true records an undo step */
  const change = useCallback((next: Design, push = true) => {
    if (push && current) {
      hist.current.past.push(current)
      if (hist.current.past.length > 100) hist.current.past.shift()
      hist.current.future = []
      force((n) => n + 1)
    }
    put(next)
  }, [current, put])

  const snapshot = useCallback(() => {
    if (!current) return
    hist.current.past.push(current)
    hist.current.future = []
    force((n) => n + 1)
  }, [current])

  const undo = useCallback(() => {
    const prev = hist.current.past.pop()
    if (!prev || !current) return
    hist.current.future.push(current)
    put(prev)
    force((n) => n + 1)
  }, [current, put])

  const redo = useCallback(() => {
    const nxt = hist.current.future.pop()
    if (!nxt || !current) return
    hist.current.past.push(current)
    put(nxt)
    force((n) => n + 1)
  }, [current, put])

  const open = useCallback((d: Design) => {
    put(d)
    hist.current = { past: [], future: [] }
    setPanel(null)
    setView({ kind: 'editor', id: d.id })
  }, [put])

  const addElement = useCallback((el: Omit<El, 'id'>) => {
    let d = current
    if (!d) {
      d = buildDesign('post', 'headline')
      open(d)
      put({ ...d, elements: [...d.elements, { ...el, id: uid() } as El] })
      return
    }
    change({ ...d, elements: [...d.elements, { ...el, id: uid() } as El] })
  }, [current, change, open, put])

  const download = useCallback(async () => {
    if (!current) return
    setBusy('מכין PNG...')
    try { await downloadPng(current, brand) } finally { setBusy(null) }
  }, [current, brand])

  const onDock = (item: DockItem) => {
    if (item === 'week') { setPanel(null); setView({ kind: 'week' }); return }
    if (item === 'brand') { setPanel(null); setView({ kind: 'brand' }); return }
    setPanel((p) => (p === item ? null : item))
  }

  if (!ready) return null

  if (!onboarded) {
    return (
      <BrandSetup
        initial={brand}
        onDone={(b) => { setBrand(b); setOnboarded(true); saveOnboarded(true); setView({ kind: 'brand' }) }}
        onSkip={() => { setBrand(SAMPLE_BRAND); setOnboarded(true); saveOnboarded(true); setView({ kind: 'home' }) }}
      />
    )
  }

  const editor = view.kind === 'editor' && current
  return (
    <div className="h-full w-full relative" dir="rtl">
      <TopBar
        mode={editor ? 'editor' : 'other'}
        design={editor ? current : null}
        onHome={() => { setPanel(null); setView({ kind: 'home' }) }}
        onRename={(name) => current && change({ ...current, name }, false)}
        canUndo={hist.current.past.length > 0}
        canRedo={hist.current.future.length > 0}
        onUndo={undo}
        onRedo={redo}
        onPhone={() => setPhone(true)}
        onSizes={() => current && setView({ kind: 'sizes', id: current.id })}
        onDownload={download}
        busy={busy}
      />

      <main className="absolute inset-0">
        {view.kind === 'home' && (
          <Home brand={brand} designs={designs} onFormat={(f) => { setFilter(f); setPanel('templates') }} onOpen={open} />
        )}
        {editor && (
          <Editor design={current} brand={brand} onChange={change} onSnapshot={snapshot} onUndo={undo} onRedo={redo} />
        )}
        {view.kind === 'brand' && <BrandBoard brand={brand} onChange={setBrand} onRestart={() => setOnboarded(false)} />}
        {view.kind === 'sizes' && current && (
          <AllSizes
            design={current}
            brand={brand}
            onBack={() => setView({ kind: 'editor', id: current.id })}
            onOpen={(f) => {
              if (f === current.format) { setView({ kind: 'editor', id: current.id }); return }
              open({ ...convertDesign(current, f), id: uid(), name: `${current.name} · ${FORMATS[f].short}` })
            }}
          />
        )}
        {view.kind === 'week' && <Week brand={brand} onOpen={(d) => open({ ...d, id: uid() })} />}
      </main>

      {panel === 'templates' && (
        <TemplatesPanel brand={brand} filter={filter} setFilter={setFilter} onPick={(d) => open(d)} onClose={() => setPanel(null)} />
      )}
      {panel === 'text' && <TextPanel brand={brand} format={current?.format ?? 'post'} onAdd={(el) => addElement(el)} onClose={() => setPanel(null)} />}
      {panel === 'images' && (
        <ImagesPanel brand={brand} format={current?.format ?? 'post'} onAdd={(el) => addElement(el)} onBrand={setBrand} onClose={() => setPanel(null)} />
      )}

      <Dock active={view.kind === 'week' ? 'week' : view.kind === 'brand' ? 'brand' : panel} onPick={onDock} />

      {phone && current && <PhonePreview design={current} brand={brand} onClose={() => setPhone(false)} />}
    </div>
  )
}
