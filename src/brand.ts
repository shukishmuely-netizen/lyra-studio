import type { Brand, ColorRef, ColorRole } from './types'
import { fontPair } from './fonts'
import lyraLogo from '../logo.png'

export const ROLES: { role: ColorRole; label: string }[] = [
  { role: 'primary', label: 'ראשי' },
  { role: 'dark', label: 'כהה' },
  { role: 'accent', label: 'משני' },
  { role: 'soft', label: 'רך' },
  { role: 'light', label: 'בהיר' },
]

// ---------- color utils ----------
export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
export function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase()
}
export function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a), B = hexToRgb(b)
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t)
}
export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function saturation(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255)
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
  if (mx === mn) return 0
  const l = (mx + mn) / 2
  return l > 0.5 ? (mx - mn) / (2 - mx - mn) : (mx - mn) / (mx + mn)
}
function dist(a: string, b: string) {
  const A = hexToRgb(a), B = hexToRgb(b)
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2])
}

/** fills a 3-5 color list up to the five roles */
export function paletteRoles(colors: string[]): Record<ColorRole, string> {
  const c = colors.length ? colors : ['#E87A4F']
  const primary = c[0]
  const dark = c[1] ?? mix(primary, '#1A1A22', 0.75)
  const accent = c[2] ?? mix(primary, dark, 0.5)
  const soft = c[3] ?? mix(primary, '#FFFFFF', 0.7)
  const light = c[4] ?? mix(primary, '#FFFFFF', 0.93)
  return { primary, dark, accent, soft, light }
}

export function resolveColor(ref: ColorRef | undefined, brand: Brand, fallback = '#000000'): string {
  if (!ref) return fallback
  if (ref === 'white') return '#FFFFFF'
  if (ref.startsWith('#')) return ref
  const roles = paletteRoles(brand.colors)
  return roles[ref as ColorRole] ?? fallback
}

/** the readable ink for a given background role */
export function inkOn(bg: string): 'dark' | 'light' {
  return luminance(bg) > 0.42 ? 'dark' : 'light'
}

export const READY_PALETTES: { name: string; colors: string[] }[] = [
  { name: 'ליירה', colors: ['#E87A4F', '#1E2C5F', '#6FA287', '#FBD2BF', '#FBF6EE'] },
  { name: 'קרמיקה', colors: ['#B4532A', '#2E2622', '#6E7B4E', '#E8D5BC', '#F7EFE4'] },
  { name: 'ים', colors: ['#1F7A8C', '#022B3A', '#E1A140', '#BFDBF7', '#F4F9FB'] },
  { name: 'פרחוני', colors: ['#D6457C', '#3A1830', '#8E7DBE', '#F6C6D8', '#FFF4F7'] },
  { name: 'יער', colors: ['#3E7C59', '#1B2A22', '#C9A227', '#CFE3D4', '#F5F8F2'] },
  { name: 'מונוכרום', colors: ['#222222', '#0B0B0B', '#9A9A9A', '#E2E2E2', '#FAFAFA'] },
]

// ---------- logo color extraction ----------
export async function extractColors(src: string, max = 5): Promise<string[]> {
  const img = await loadImage(src)
  const S = 80
  const cv = document.createElement('canvas')
  cv.width = S
  cv.height = S
  const ctx = cv.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, S, S)
  const data = ctx.getImageData(0, 0, S, S).data
  const buckets = new Map<string, { n: number; r: number; g: number; b: number }>()
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]]
    if (a < 200) continue
    if (r > 238 && g > 238 && b > 238) continue
    const key = `${r >> 4},${g >> 4},${b >> 4}`
    const o = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
    o.n++; o.r += r; o.g += g; o.b += b
    buckets.set(key, o)
  }
  const sorted = [...buckets.values()].sort((a, b) => b.n - a.n).map((o) => rgbToHex(o.r / o.n, o.g / o.n, o.b / o.n))
  const picked: string[] = []
  for (const c of sorted) {
    if (picked.every((p) => dist(p, c) > 70)) picked.push(c)
    if (picked.length >= max) break
  }
  if (!picked.length) return []
  // order: most vivid first as primary, darkest as dark
  const byVivid = [...picked].sort((a, b) => saturation(b) - saturation(a))
  const primary = byVivid[0]
  const rest = picked.filter((c) => c !== primary)
  const darkest = [...picked].sort((a, b) => luminance(a) - luminance(b))[0]
  const dark = darkest !== primary && luminance(darkest) < 0.15 ? darkest : mix(primary, '#16161C', 0.75)
  const accent = rest.find((c) => c !== dark) ?? mix(primary, dark, 0.45)
  return [primary, dark, accent, mix(primary, '#FFFFFF', 0.72), mix(primary, '#FFFFFF', 0.94)]
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })
}

export function readFile(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = rej
    r.readAsDataURL(file)
  })
}

/** downscale big uploads so IndexedDB and exports stay light */
export async function shrinkImage(dataUrl: string, maxSide = 1600): Promise<string> {
  const img = await loadImage(dataUrl)
  const k = Math.min(1, maxSide / Math.max(img.width, img.height))
  if (k === 1 && dataUrl.length < 1_500_000) return dataUrl
  const cv = document.createElement('canvas')
  cv.width = Math.round(img.width * k)
  cv.height = Math.round(img.height * k)
  cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height)
  return dataUrl.startsWith('data:image/png') ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 0.9)
}

/** a simple drawn logo: a monogram in the heading font */
export async function drawSimpleLogo(name: string, colors: string[], pairId: string): Promise<string> {
  const roles = paletteRoles(colors)
  const pair = fontPair(pairId)
  await document.fonts.load(`${pair.headingWeight} 200px "${pair.heading}"`, name)
  const S = 480
  const cv = document.createElement('canvas')
  cv.width = S
  cv.height = S
  const ctx = cv.getContext('2d')!
  ctx.fillStyle = roles.primary
  ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = roles.light
  ctx.lineWidth = 8
  ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2 - 28, 0, Math.PI * 2); ctx.stroke()
  ctx.fillStyle = roles.light
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.direction = 'rtl'
  const letter = (name.trim()[0] ?? 'ס')
  ctx.font = `${pair.headingWeight} ${Math.round(250 * pair.headingScale)}px "${pair.heading}"`
  ctx.fillText(letter, S / 2, S / 2 + 10)
  return cv.toDataURL('image/png')
}

// ---------- sample photos (used when the photos folder is empty) ----------
function flowerSvg(bg1: string, bg2: string, petal: string, petal2: string, center: string, n: number, extra: string) {
  const petals = Array.from({ length: n }, (_, i) => {
    const a = (360 / n) * i
    return `<ellipse cx="0" cy="-118" rx="62" ry="120" fill="${i % 2 ? petal2 : petal}" opacity=".93" transform="rotate(${a})"/>`
  }).join('')
  const inner = Array.from({ length: n }, (_, i) => {
    const a = (360 / n) * i + 180 / n
    return `<ellipse cx="0" cy="-66" rx="40" ry="72" fill="${petal2}" transform="rotate(${a})"/>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200"><defs><radialGradient id="g" cx=".3" cy=".25" r="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></radialGradient></defs><rect width="1200" height="1200" fill="url(#g)"/>${extra}<g transform="translate(600 640) scale(1.9)">${petals}${inner}<circle r="44" fill="${center}"/><circle r="22" fill="${petal}" opacity=".6"/></g></svg>`
}
const leaf = (x: number, y: number, r: number, c: string) =>
  `<path d="M0 0 C60 -80 180 -80 240 0 C180 80 60 80 0 0Z" fill="${c}" transform="translate(${x} ${y}) rotate(${r})" opacity=".9"/>`

export const SAMPLE_PHOTOS: string[] = [
  flowerSvg('#FFE5D5', '#F7B79B', '#E87A4F', '#F29A78', '#FBD2BF', 8, leaf(120, 1050, -30, '#6FA287') + leaf(900, 1120, -150, '#8DBBA2')),
  flowerSvg('#EEF5FC', '#BFD3EE', '#4A5A8A', '#7C8BB8', '#FBF6EE', 6, leaf(180, 200, 20, '#9BC3B0') + leaf(1000, 980, 200, '#6FA287')),
  flowerSvg('#FFF0E3', '#FBD2BF', '#D6457C', '#F08DB0', '#FFE5D5', 10, leaf(80, 300, 10, '#6FA287') + leaf(1050, 300, 170, '#6FA287')),
  flowerSvg('#EBF6F0', '#BFE0CF', '#E8A13C', '#F4C77A', '#FFFAF2', 7, leaf(150, 1100, -40, '#3E7C59') + leaf(1080, 150, 140, '#3E7C59')),
].map((s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s))

const folderPhotos = Object.values(
  import.meta.glob('../photos/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}', { eager: true, query: '?url', import: 'default' }),
) as string[]

export const HAS_FOLDER_PHOTOS = folderPhotos.length > 0
export const LOGO_FILE: string = lyraLogo

export const SAMPLE_BRAND: Brand = {
  name: 'ליירה',
  slogan: 'יצירות באהבה, בעבודת יד',
  logo: lyraLogo,
  colors: ['#E87A4F', '#1E2C5F', '#6FA287', '#FBD2BF', '#FBF6EE'],
  fontPair: 'boutique',
  photos: (HAS_FOLDER_PHOTOS ? folderPhotos : SAMPLE_PHOTOS).slice(0, 8),
}

export function photoSrc(src: string | undefined, brand: Brand): string {
  if (!src) return ''
  if (src.startsWith('photo:')) {
    const list = brand.photos.length ? brand.photos : SAMPLE_PHOTOS
    const i = parseInt(src.slice(6), 10) || 0
    return list[i % list.length]
  }
  return src
}
