import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { getFontEmbedCSS, toBlob } from 'html-to-image'
import JSZip from 'jszip'
import type { Brand, Design } from './types'
import { DesignRender } from './render/DesignRender'
import { FORMATS } from './templates'
import { fontsReady } from './fonts'

let fontCSS: Promise<string> | null = null

async function renderToBlob(design: Design, brand: Brand): Promise<Blob> {
  await fontsReady()
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;z-index:-1;'
  document.body.appendChild(host)
  const root = createRoot(host)
  try {
    flushSync(() => root.render(createElement(DesignRender, { design, brand })))
    const node = host.firstElementChild as HTMLElement
    await Promise.all([...node.querySelectorAll('img')].map((i) => i.decode().catch(() => undefined)))
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    if (!fontCSS) fontCSS = getFontEmbedCSS(node)
    const { w, h } = FORMATS[design.format]
    const blob = await toBlob(node, { width: w, height: h, pixelRatio: 1, cacheBust: false, fontEmbedCSS: await fontCSS, style: { opacity: '1' } })
    if (!blob) throw new Error('export failed')
    return blob
  } finally {
    root.unmount()
    host.remove()
  }
}

const clean = (s: string) => s.replace(/[\\/:*?"<>|·]+/g, ' ').replace(/\s+/g, '-').replace(/^-|-$/g, '')

export function fileName(design: Design, brand: Brand) {
  const { w, h } = FORMATS[design.format]
  return `${clean(brand.name)}_${clean(design.name)}_${w}x${h}.png`
}

function save(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}

export async function downloadPng(design: Design, brand: Brand) {
  save(await renderToBlob(design, brand), fileName(design, brand))
}

export async function downloadZip(items: { design: Design; name: string }[], brand: Brand, zipName: string, onProgress?: (i: number) => void) {
  const zip = new JSZip()
  for (let i = 0; i < items.length; i++) {
    onProgress?.(i)
    zip.file(items[i].name, await renderToBlob(items[i].design, brand))
  }
  save(await zip.generateAsync({ type: 'blob' }), `${clean(zipName)}.zip`)
}
