import { memo, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE } from 'react'
import type { Brand, Design, El } from '../types'
import { paletteRoles, photoSrc, resolveColor } from '../brand'
import { fontPair } from '../fonts'
import { FORMATS } from '../templates'
import { useFontsVersion } from './fontsVersion'

export interface RenderProps {
  design: Design
  brand: Brand
  editingId?: string | null
  onElementPointerDown?: (id: string, e: RPE<HTMLDivElement>) => void
  onElementDoubleClick?: (id: string) => void
  onTextCommit?: (id: string, text: string) => void
  onBackgroundPointerDown?: (e: RPE<HTMLDivElement>) => void
  rootRef?: React.Ref<HTMLDivElement>
}

export function fontFor(el: El, brand: Brand) {
  const pair = fontPair(brand.fontPair)
  if (el.fontFamily) return { family: el.fontFamily, scale: 1, weight: el.bold ? 700 : 400 }
  if (el.font === 'heading') return { family: pair.heading, scale: pair.headingScale, weight: el.bold === false ? 400 : pair.headingWeight }
  return { family: pair.body, scale: pair.bodyScale, weight: el.bold ? 700 : 400 }
}

function effectStyle(el: El, brand: Brand, color: string): CSSProperties {
  const roles = paletteRoles(brand.colors)
  switch (el.effect) {
    case 'shadow':
      return { textShadow: '0 0.05em 0.14em rgba(0,0,0,0.35)' }
    case 'outline':
      return { WebkitTextStroke: `0.035em ${color}`, color: 'transparent', paintOrder: 'stroke fill' }
    case 'neon':
      return { color: '#FFFFFF', textShadow: `0 0 0.05em #fff, 0 0 0.12em ${color}, 0 0 0.3em ${color}, 0 0 0.55em ${color}` }
    case 'gradient':
      return {
        backgroundImage: `linear-gradient(135deg, ${roles.primary}, ${roles.accent})`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      }
    default:
      return {}
  }
}

/** text that shrinks until it fits its box, never clipped */
function TextBox({ el, brand, editing, onCommit }: { el: El; brand: Brand; editing: boolean; onCommit?: (t: string) => void }) {
  const fontsV = useFontsVersion()
  const f = fontFor(el, brand)
  const base = (el.size ?? 40) * f.scale
  const pad = el.pad ?? 0
  const innerRef = useRef<HTMLDivElement>(null)
  const [fs, setFs] = useState(base)
  const text = el.role === 'brandname' && !el.text ? brand.name : el.text ?? ''

  useLayoutEffect(() => {
    if (editing) return
    const node = innerRef.current
    if (!node) return
    let size = base
    node.style.fontSize = size + 'px'
    const maxH = el.h - pad * 2, maxW = el.w - pad * 2
    let guard = 0
    while ((node.scrollHeight > maxH + 1 || node.scrollWidth > maxW + 1) && size > 6 && guard++ < 80) {
      size *= 0.95
      node.style.fontSize = size + 'px'
    }
    setFs(size)
  }, [base, text, el.w, el.h, pad, f.family, f.weight, el.lineHeight, fontsV, editing, el.effect])

  const color = resolveColor(el.color, brand, '#222222')
  const justify = el.valign === 'middle' ? 'center' : el.valign === 'bottom' ? 'flex-end' : 'flex-start'
  const textStyle: CSSProperties = {
    fontFamily: `"${f.family}", "Heebo", sans-serif`,
    fontWeight: f.weight,
    fontSize: fs,
    lineHeight: el.lineHeight ?? 1.2,
    color,
    textAlign: el.align ?? 'right',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'normal',
    wordBreak: 'keep-all',
    direction: 'rtl',
    width: '100%',
    ...effectStyle(el, brand, color),
  }
  return (
    <div
      style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: justify,
        padding: pad, boxSizing: 'border-box',
        background: el.fill ? resolveColor(el.fill, brand) : undefined,
        borderRadius: el.radius ?? 0,
        overflow: editing ? 'visible' : 'hidden',
      }}
    >
      {editing ? (
        <EditableText text={text} style={textStyle} onCommit={onCommit} />
      ) : (
        <div ref={innerRef} style={{ ...textStyle, maxHeight: '100%' }}>{text}</div>
      )}
    </div>
  )
}

function EditableText({ text, style, onCommit }: { text: string; style: CSSProperties; onCommit?: (t: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const n = ref.current
    if (!n) return
    n.innerText = text // set once: the browser owns the caret afterwards, so it never jumps
    n.focus()
    const range = document.createRange()
    range.selectNodeContents(n)
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(range)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div
      ref={ref}
      dir="rtl"
      contentEditable={'plaintext-only' as unknown as boolean}
      suppressContentEditableWarning
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'Escape') (e.target as HTMLDivElement).blur()
      }}
      onBlur={(e) => onCommit?.(e.currentTarget.innerText.replace(/\n$/, ''))}
      style={{ ...style, minHeight: '1em', caretColor: '#a35cf2', cursor: 'text', userSelect: 'text', WebkitUserSelect: 'text' }}
    />
  )
}

function ElementView({ el, brand, editing, onCommit }: { el: El; brand: Brand; editing: boolean; onCommit?: (t: string) => void }) {
  if (el.kind === 'text') return <TextBox el={el} brand={brand} editing={editing} onCommit={onCommit} />
  if (el.kind === 'shape') {
    return (
      <div
        style={{
          position: 'absolute', inset: 0, background: resolveColor(el.fill, brand, '#ddd'),
          borderRadius: el.radius === 999 ? '50%' : el.radius ?? 0, opacity: el.opacity ?? 1,
        }}
      />
    )
  }
  if (el.kind === 'logo') {
    const pad = el.pad ?? 0
    return (
      <div style={{ position: 'absolute', inset: 0, padding: pad, boxSizing: 'border-box', background: el.fill ? resolveColor(el.fill, brand) : undefined, borderRadius: el.radius ?? 0, boxShadow: el.fill ? '0 6px 18px rgba(0,0,0,0.08)' : undefined }}>
        <img src={brand.logo} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
      </div>
    )
  }
  // image
  const r = el.shape === 'circle' ? '50%' : el.shape === 'arch' ? `${el.w / 2}px ${el.w / 2}px 0 0` : el.radius ?? 0
  return (
    <div style={{ position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', opacity: el.opacity ?? 1 }}>
      <img src={photoSrc(el.src, brand)} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
    </div>
  )
}

export const DesignRender = memo(function DesignRender(p: RenderProps) {
  const { design, brand } = p
  const { w, h } = FORMATS[design.format]
  return (
    <div
      ref={p.rootRef}
      dir="rtl"
      onPointerDown={p.onBackgroundPointerDown}
      style={{ width: w, height: h, position: 'relative', overflow: 'hidden', background: resolveColor(design.bg, brand, '#fff'), direction: 'rtl', userSelect: 'none', WebkitUserSelect: 'none' }}
    >
      {design.elements.map((el) => (
        <div
          key={el.id}
          data-el={el.id}
          onPointerDown={p.onElementPointerDown ? (e) => { e.stopPropagation(); p.onElementPointerDown!(el.id, e) } : undefined}
          onDoubleClick={p.onElementDoubleClick ? () => p.onElementDoubleClick!(el.id) : undefined}
          style={{ position: 'absolute', left: el.x, top: el.y, width: el.w, height: el.h }}
        >
          <ElementView el={el} brand={brand} editing={p.editingId === el.id} onCommit={(t) => p.onTextCommit?.(el.id, t)} />
        </div>
      ))}
    </div>
  )
})

/** a scaled, non-interactive preview that fills a given width */
export function Preview({ design, brand, width, className, style }: { design: Design; brand: Brand; width: number; className?: string; style?: CSSProperties }) {
  const { w, h } = FORMATS[design.format]
  const s = width / w
  return (
    <div className={className} style={{ width, height: h * s, position: 'relative', overflow: 'hidden', ...style }}>
      <div style={{ transform: `scale(${s})`, transformOrigin: 'top left', position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}>
        <DesignRender design={design} brand={brand} />
      </div>
    </div>
  )
}
