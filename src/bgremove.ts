type Seg = (input: string) => Promise<unknown>
let pipe: Promise<Seg> | null = null

/** in-browser background removal; the model downloads once and is cached by the browser */
export async function removeBackground(src: string, onProgress: (pct: number) => void): Promise<string> {
  if (!pipe) {
    const files = new Map<string, { loaded: number; total: number }>()
    pipe = (async () => {
      const { pipeline } = await import('@huggingface/transformers')
      const p = await pipeline('background-removal', 'xrds/isnet-general-onnx-int8', {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: (e: { status: string; file?: string; loaded?: number; total?: number }) => {
          if (e.status === 'progress' && e.file && e.total) {
            files.set(e.file, { loaded: e.loaded ?? 0, total: e.total })
            let l = 0, t = 0
            files.forEach((f) => { l += f.loaded; t += f.total })
            onProgress(Math.min(99, Math.round((l / t) * 100)))
          }
        },
      })
      return p as unknown as Seg
    })()
    pipe.catch(() => { pipe = null })
  }
  const seg = await pipe
  onProgress(100)
  const out = (await seg(await toDataUrl(src))) as { toCanvas: () => HTMLCanvasElement | OffscreenCanvas } | { toCanvas: () => HTMLCanvasElement | OffscreenCanvas }[]
  const img = Array.isArray(out) ? out[0] : out
  const canvas = img.toCanvas()
  if ('toDataURL' in canvas) return canvas.toDataURL('image/png')
  const blob = await (canvas as OffscreenCanvas).convertToBlob({ type: 'image/png' })
  return await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(blob) })
}

/** svg and relative urls become a png data url the model can read */
async function toDataUrl(src: string): Promise<string> {
  if (src.startsWith('data:image/png') || src.startsWith('data:image/jpeg') || src.startsWith('data:image/webp')) return src
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = src
  await img.decode()
  const c = document.createElement('canvas')
  c.width = img.naturalWidth || 1200
  c.height = img.naturalHeight || 1200
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/png')
}
