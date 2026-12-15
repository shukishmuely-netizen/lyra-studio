import type { Design, El, FormatId, StyleId, Theme } from './types'

export const FORMATS: Record<FormatId, { label: string; short: string; w: number; h: number }> = {
  post: { label: 'פוסט לאינסטגרם', short: 'פוסט', w: 1080, h: 1080 },
  story: { label: 'סטורי', short: 'סטורי', w: 1080, h: 1920 },
  whatsapp: { label: 'תמונה לוואטסאפ', short: 'וואטסאפ', w: 1080, h: 1350 },
  youtube: { label: 'תמונה ממוזערת ליוטיוב', short: 'יוטיוב', w: 1280, h: 720 },
}
export const FORMAT_ORDER: FormatId[] = ['post', 'story', 'whatsapp', 'youtube']

export const LIBRARY_STYLES: { id: StyleId; label: string }[] = [
  { id: 'product', label: 'תמונת מוצר' },
  { id: 'headline', label: 'כותרת גדולה' },
  { id: 'sale', label: 'מבצע' },
]

export const STYLE_LABEL: Record<StyleId, string> = {
  product: 'תמונת מוצר',
  headline: 'כותרת גדולה',
  sale: 'מבצע',
  quote: 'ציטוט',
  dayname: 'שם היום',
  bigtitle: 'כותרת ענקית',
}

export const DEFAULT_THEME: Record<StyleId, Theme> = {
  product: { bg: 'light', ink: 'dark', accent: 'primary', bar: 'light' },
  headline: { bg: 'light', ink: 'dark', accent: 'primary', bar: 'soft' },
  sale: { bg: 'primary', ink: 'light', accent: 'dark', bar: 'soft' },
  quote: { bg: 'dark', ink: 'light', accent: 'primary', bar: 'soft' },
  dayname: { bg: 'soft', ink: 'dark', accent: 'primary', bar: 'light' },
  bigtitle: { bg: 'accent', ink: 'light', accent: 'light', bar: 'dark' },
}

export type Content = Record<string, string>

export const COPY: Record<StyleId, Content> = {
  product: { headline: 'זר ורדי נייר בעבודת יד', sub: '12 ורדים בצבעים לבחירה · נשאר יפה לתמיד', price: '₪149', photo: 'photo:0' },
  headline: { kicker: 'חדש בסטודיו', headline: 'מתנה שמספרת סיפור', sub: 'עיצוב אישי בנייר, אפוקסי וקריקאט, לכל אירוע', cta: 'להזמנה בוואטסאפ 052-9519968', photo: 'photo:1' },
  sale: { kicker: 'רק השבוע', number: '20%', headline: 'הנחה על כל מארזי המתנה', cta: 'הזמנות עד יום חמישי 18:00' },
  quote: { kicker: 'יום ראשון', headline: 'ורד נייר אחד, אלף רגשות' },
  dayname: { day: 'ראשון', headline: 'פתוחים להזמנות 10:00-19:00' },
  bigtitle: { kicker: 'יום ראשון', headline: 'כל יצירה נולדת על שולחן העבודה שלנו' },
}

let counter = 0
export const uid = () => Math.random().toString(36).slice(2, 9) + (counter++).toString(36)

interface Frame {
  W: number
  H: number
  M: number
  top: number
  bot: number
  k: number
  land: boolean
  f: FormatId
}
function frame(f: FormatId): Frame {
  const { w, h } = FORMATS[f]
  const land = f === 'youtube'
  const M = land ? 64 : 88
  const story = f === 'story'
  return { W: w, H: h, M, top: story ? 250 : M, bot: story ? 1580 : h - M, k: story ? 1.2 : f === 'whatsapp' ? 1.08 : 1, land, f }
}

type P = Partial<El> & { kind: El['kind'] }
const mk = (p: P): El => ({ id: uid(), x: 0, y: 0, w: 100, h: 100, ...p }) as El

const T = (role: string, text: string | undefined, x: number, y: number, w: number, h: number, size: number, o: Partial<El> = {}): El | null =>
  text === undefined ? null : mk({ kind: 'text', role, text, x, y, w, h, size, font: 'body', align: 'right', lineHeight: 1.2, ...o })

const logoTag = (x: number, y: number, s: number): El => mk({ kind: 'logo', role: 'logo', x, y, w: s, h: s, fill: 'white', radius: Math.round(s * 0.22), pad: Math.round(s * 0.12) })
const brandName = (x: number, y: number, w: number, h: number, size: number, color: string, align: El['align'] = 'right'): El =>
  mk({ kind: 'text', role: 'brandname', text: '', x, y, w, h, size, font: 'body', bold: true, color, align, valign: 'bottom' })

function product(F: Frame, c: Content, t: Theme): El[] {
  const { W, H, M, top, bot, k } = F
  const els: (El | null)[] = []
  if (F.land) {
    els.push(mk({ kind: 'image', role: 'photo', src: c.photo, x: 0, y: 0, w: 560, h: H, shape: 'rect' }))
    els.push(logoTag(W - M - 96, M, 96))
    els.push(T('kicker', c.kicker, 624, M + 10, 470, 52, 30, { bold: true, color: t.accent }))
    els.push(T('headline', c.headline, 624, 180, W - M - 624, 260, 96, { font: 'heading', color: t.ink, lineHeight: 1.02, valign: 'bottom' }))
    els.push(T('sub', c.sub, 624, 456, W - M - 624, 110, 34, { color: t.ink, lineHeight: 1.35 }))
    els.push(mk({ kind: 'shape', role: 'badge', x: 380, y: 480, w: 190, h: 190, fill: t.accent, radius: 999 }))
    els.push(T('price', c.price, 380, 480, 190, 190, 60, { font: 'heading', color: 'white', align: 'center', valign: 'middle' }))
    els.push(brandName(624, H - M - 32, W - M - 624, 32, 24, t.accent))
    return els.filter(Boolean) as El[]
  }
  const photoH = { post: 600, whatsapp: 780, story: 1120, youtube: 0 }[F.f]
  els.push(mk({ kind: 'image', role: 'photo', src: c.photo, x: 0, y: 0, w: W, h: photoH, shape: 'rect' }))
  els.push(mk({ kind: 'shape', role: 'bar', x: 0, y: photoH, w: W, h: H - photoH, fill: t.bar }))
  els.push(logoTag(M, top, Math.round(112 * k)))
  if (c.kicker !== undefined) els.push(T('kicker', c.kicker, W - M - 320, top, 320, Math.round(72 * k), 30 * k, { bold: true, color: 'dark', fill: 'white', radius: 40, align: 'center', valign: 'middle', pad: 18 }))
  const b = Math.round(220 * k)
  els.push(mk({ kind: 'shape', role: 'badge', x: M, y: photoH - b - 30, w: b, h: b, fill: t.accent, radius: 999 }))
  els.push(T('price', c.price, M, photoH - b - 30, b, b, 70 * k, { font: 'heading', color: 'white', align: 'center', valign: 'middle', pad: 18 }))
  const hh = Math.round(150 * k)
  els.push(T('headline', c.headline, M, photoH + 60, W - 2 * M, hh, 92 * k, { font: 'heading', color: t.ink, lineHeight: 1.02 }))
  els.push(T('sub', c.sub, M, photoH + 60 + hh + 16, W - 2 * M, Math.round(100 * k), 36 * k, { color: t.ink, lineHeight: 1.35 }))
  els.push(brandName(M, bot - Math.round(40 * k), W - 2 * M, Math.round(40 * k), 26 * k, t.accent))
  return els.filter(Boolean) as El[]
}

function headline(F: Frame, c: Content, t: Theme): El[] {
  const { W, H, M, top, bot } = F
  const els: (El | null)[] = []
  if (F.land) {
    els.push(mk({ kind: 'image', role: 'photo', src: c.photo, x: M, y: 110, w: 440, h: H - 110, shape: 'arch' }))
    els.push(logoTag(580, M, 84))
    els.push(T('kicker', c.kicker, 690, M + 18, W - M - 690, 50, 30, { bold: true, color: t.accent }))
    els.push(T('headline', c.headline, 580, 150, W - M - 580, 290, 116, { font: 'heading', color: t.ink, lineHeight: 1.0, valign: 'bottom' }))
    els.push(T('sub', c.sub, 580, 456, W - M - 580, 70, 32, { color: t.ink }))
    els.push(T('cta', c.cta, W - M - 400, 540, 400, 72, 26, { bold: true, color: 'white', fill: t.accent, radius: 36, align: 'center', valign: 'middle', pad: 22 }))
    els.push(brandName(580, H - M - 30, W - M - 580, 30, 22, t.accent))
    return els.filter(Boolean) as El[]
  }
  const L = {
    post: { head: [158, 330, 124], sub: [500, 92, 36], arch: [620, 430], cta: 770 },
    whatsapp: { head: [160, 410, 136], sub: [590, 100, 38], arch: [760, 470], cta: 920 },
    story: { head: [340, 480, 156], sub: [840, 130, 44], arch: [1040, 520], cta: 1110 },
    youtube: { head: [0, 0, 0], sub: [0, 0, 0], arch: [0, 0], cta: 0 },
  }[F.f]
  els.push(mk({ kind: 'image', role: 'photo', src: c.photo, x: M, y: L.arch[0], w: L.arch[1], h: H - L.arch[0] + 2, shape: 'arch' }))
  els.push(logoTag(M, top, 104))
  els.push(T('kicker', c.kicker, W / 2, top + 10, W / 2 - M, 56, 32 * F.k, { bold: true, color: t.accent }))
  els.push(T('headline', c.headline, M, L.head[0], W - 2 * M, L.head[1], L.head[2], { font: 'heading', color: t.ink, lineHeight: 1.0, valign: 'bottom' }))
  els.push(T('sub', c.sub, M, L.sub[0], W - 2 * M, L.sub[1], L.sub[2], { color: t.ink, lineHeight: 1.35 }))
  const ctaW = Math.round(400 * F.k)
  els.push(T('cta', c.cta, W - M - ctaW, L.cta, ctaW, Math.round(110 * F.k), 30 * F.k, { bold: true, color: 'white', fill: t.accent, radius: 28, align: 'center', valign: 'middle', pad: 24, lineHeight: 1.25 }))
  els.push(brandName(W - M - 380, bot - 40, 380, 40, 26 * F.k, t.accent))
  return els.filter(Boolean) as El[]
}

function sale(F: Frame, c: Content, t: Theme): El[] {
  const { W, H, M, top, bot } = F
  const els: (El | null)[] = []
  els.push(mk({ kind: 'shape', role: 'decor', x: W - 330, y: -220, w: 600, h: 600, fill: t.bar, radius: 999, opacity: 0.28 }))
  els.push(mk({ kind: 'shape', role: 'decor2', x: -190, y: H - 340, w: 500, h: 500, fill: t.accent, radius: 999, opacity: 0.14 }))
  if (F.land) {
    els.push(logoTag(M, M, 84))
    els.push(T('number', c.number, M, 150, 560, 480, 360, { font: 'heading', color: t.ink, align: 'center', valign: 'middle', lineHeight: 0.9 }))
    els.push(T('kicker', c.kicker, 690, 150, W - M - 690, 56, 34, { bold: true, color: t.ink }))
    els.push(T('headline', c.headline, 690, 220, W - M - 690, 220, 84, { font: 'heading', color: t.ink, lineHeight: 1.02 }))
    els.push(T('cta', c.cta, W - M - 380, 470, 380, 80, 28, { bold: true, color: t.bg, fill: t.ink, radius: 40, align: 'center', valign: 'middle', pad: 22 }))
    els.push(brandName(690, H - M - 30, W - M - 690, 30, 22, t.ink))
    return els.filter(Boolean) as El[]
  }
  const L = {
    post: { kick: [200, 62, 40], num: [270, 400, 380], head: [690, 120, 62], cta: [830, 460, 90, 32] },
    whatsapp: { kick: [250, 66, 44], num: [330, 500, 460], head: [850, 150, 70], cta: [1030, 500, 96, 34] },
    story: { kick: [340, 76, 50], num: [440, 620, 560], head: [1090, 210, 84], cta: [1340, 560, 112, 40] },
    youtube: { kick: [0, 0, 0], num: [0, 0, 0], head: [0, 0, 0], cta: [0, 0, 0, 0] },
  }[F.f]
  els.push(logoTag(M, top, 104))
  els.push(T('kicker', c.kicker, M, L.kick[0], W - 2 * M, L.kick[1], L.kick[2], { bold: true, color: t.ink, align: 'center' }))
  els.push(T('number', c.number, M, L.num[0], W - 2 * M, L.num[1], L.num[2], { font: 'heading', color: t.ink, align: 'center', valign: 'middle', lineHeight: 0.9 }))
  els.push(T('headline', c.headline, M, L.head[0], W - 2 * M, L.head[1], L.head[2], { font: 'heading', color: t.ink, align: 'center', lineHeight: 1.02 }))
  els.push(T('cta', c.cta, (W - L.cta[1]) / 2, L.cta[0], L.cta[1], L.cta[2], L.cta[3], { bold: true, color: t.bg, fill: t.ink, radius: L.cta[2] / 2, align: 'center', valign: 'middle', pad: 24 }))
  els.push(brandName(M, bot - 40, W - 2 * M, 40, 26 * F.k, t.ink, 'center'))
  return els.filter(Boolean) as El[]
}

/** text-only designs used by "week in one click" */
function quote(F: Frame, c: Content, t: Theme): El[] {
  const { W, M, top, bot } = F
  const span = bot - top
  return [
    logoTag(M, top, 96),
    T('kicker', c.kicker, W / 2, top + 14, W / 2 - M, 56, 32 * F.k, { bold: true, color: t.accent }),
    T('mark', '”', M, top + span * 0.12, W - 2 * M, span * 0.26, 300 * F.k, { font: 'heading', color: t.accent, lineHeight: 1 }),
    T('headline', c.headline, M, top + span * 0.36, W - 2 * M, span * 0.44, (F.land ? 84 : 96) * F.k, { font: 'heading', color: t.ink, lineHeight: 1.08 }),
    mk({ kind: 'shape', role: 'rule', x: W - M - 120, y: bot - 92, w: 120, h: 8, fill: t.accent, radius: 4 }),
    brandName(M, bot - 40, W - 2 * M, 40, 26 * F.k, t.ink),
  ].filter(Boolean) as El[]
}

function dayname(F: Frame, c: Content, t: Theme): El[] {
  const { W, M, top, bot } = F
  const span = bot - top
  return [
    logoTag(M, top, 96),
    T('kicker', 'יום', M, top + span * 0.14, W - 2 * M, span * 0.1, 56 * F.k, { bold: true, color: t.accent, align: 'center' }),
    T('day', c.day, M, top + span * 0.22, W - 2 * M, span * 0.42, (F.land ? 260 : 330) * F.k, { font: 'heading', color: t.ink, align: 'center', valign: 'middle', lineHeight: 0.92 }),
    T('headline', c.headline, M, top + span * 0.66, W - 2 * M, span * 0.2, 50 * F.k, { color: t.ink, align: 'center', lineHeight: 1.25 }),
    brandName(M, bot - 40, W - 2 * M, 40, 26 * F.k, t.accent, 'center'),
  ].filter(Boolean) as El[]
}

function bigtitle(F: Frame, c: Content, t: Theme): El[] {
  const { W, M, top, bot } = F
  const span = bot - top
  return [
    logoTag(M, top, 96),
    T('kicker', c.kicker, W / 2, top + 14, W / 2 - M, 56, 32 * F.k, { bold: true, color: t.ink }),
    mk({ kind: 'shape', role: 'rule', x: W - M - 160, y: top + span * 0.2, w: 160, h: 12, fill: t.accent, radius: 6 }),
    T('headline', c.headline, M, top + span * 0.25, W - 2 * M, span * 0.6, (F.land ? 110 : 140) * F.k, { font: 'heading', color: t.ink, lineHeight: 1.0, valign: 'middle' }),
    brandName(M, bot - 40, W - 2 * M, 40, 26 * F.k, t.ink),
  ].filter(Boolean) as El[]
}

const BUILDERS: Record<StyleId, (F: Frame, c: Content, t: Theme) => El[]> = { product, headline, sale, quote, dayname, bigtitle }

export function buildDesign(format: FormatId, style: StyleId, opts: { content?: Content; theme?: Theme; name?: string } = {}): Design {
  const theme = opts.theme ?? DEFAULT_THEME[style]
  const content = { ...COPY[style], ...(opts.content ?? {}) }
  return {
    id: uid(),
    name: opts.name ?? `${STYLE_LABEL[style]} · ${FORMATS[format].short}`,
    format,
    style,
    bg: theme.bg,
    theme,
    elements: BUILDERS[style](frame(format), content, theme),
    updatedAt: Date.now(),
  }
}

const CARRY: (keyof El)[] = ['color', 'effect', 'fontFamily', 'bold', 'fill', 'shape', 'font', 'opacity']

/** the same design in another format: same style, texts, images and overrides */
export function convertDesign(d: Design, to: FormatId): Design {
  if (d.format === to) return d
  const content: Content = {}
  const byRole = new Map<string, El>()
  for (const e of d.elements) {
    if (!e.role) continue
    byRole.set(e.role, e)
    if (e.kind === 'text' && e.role !== 'brandname' && e.role !== 'mark') content[e.role] = e.text ?? ''
    if (e.kind === 'image' && e.role === 'photo') content.photo = e.src ?? ''
  }
  const out = buildDesign(to, d.style, { content, theme: d.theme, name: d.name })
  out.bg = d.bg
  out.elements = out.elements.map((e) => {
    const src = e.role ? byRole.get(e.role) : undefined
    if (!src) return e
    const carry: Partial<El> = {}
    for (const key of CARRY) if (src[key] !== undefined) (carry as Record<string, unknown>)[key] = src[key]
    if (e.role === 'brandname' && src.text) carry.text = src.text
    return { ...e, ...carry }
  })
  // free elements the user added: placed proportionally
  const A = FORMATS[d.format], B = FORMATS[to]
  const sx = B.w / A.w, sy = B.h / A.h, s = Math.min(sx, sy)
  for (const e of d.elements) {
    if (e.role) continue
    const w = e.w * s, h = e.h * s
    out.elements.push({ ...e, id: uid(), w, h, x: (e.x + e.w / 2) * sx - w / 2, y: (e.y + e.h / 2) * sy - h / 2, size: e.size ? e.size * s : e.size })
  }
  return out
}

// ---------------- week in one click ----------------
export const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']

export const WEEK_SAMPLE = [
  'ורד נייר אחד, אלף רגשות',
  'כל יצירה נולדת על שולחן העבודה שלנו',
  'מארז יום הולדת: ורדים, כרטיס ושם אישי',
  'סדנת ורדי נייר לקבוצות, בתיאום מראש',
  'תליון אפוקסי עם פרחים מיובשים אמיתיים',
  'הזמנות לסופ״ש עד יום שישי 12:00',
  'שבוע טוב! מה נכין לכם השבוע?',
]

const WEEK_PLAN: { style: StyleId; theme: Theme; photo: boolean }[] = [
  { style: 'product', photo: true, theme: { bg: 'light', ink: 'dark', accent: 'primary', bar: 'light' } },
  { style: 'quote', photo: false, theme: { bg: 'dark', ink: 'light', accent: 'primary', bar: 'soft' } },
  { style: 'headline', photo: true, theme: { bg: 'soft', ink: 'dark', accent: 'accent', bar: 'light' } },
  { style: 'dayname', photo: false, theme: { bg: 'primary', ink: 'light', accent: 'dark', bar: 'soft' } },
  { style: 'product', photo: true, theme: { bg: 'accent', ink: 'light', accent: 'dark', bar: 'accent' } },
  { style: 'bigtitle', photo: false, theme: { bg: 'light', ink: 'dark', accent: 'primary', bar: 'soft' } },
  { style: 'headline', photo: true, theme: { bg: 'light', ink: 'dark', accent: 'primary', bar: 'soft' } },
]

export function buildWeek(lines: string[], photoCount: number): Design[] {
  let photo = 0
  return DAYS.map((day, i) => {
    const plan = WEEK_PLAN[i]
    const text = (lines[i] ?? '').trim() || WEEK_SAMPLE[i]
    const usePhoto = plan.photo && photoCount > 0
    const style: StyleId = usePhoto || !plan.photo ? plan.style : 'bigtitle'
    const content: Content = { headline: text, kicker: `יום ${day}`, day }
    if (usePhoto) content.photo = `photo:${photo++ % photoCount}`
    if (style === 'product') { content.sub = 'בעבודת יד, באהבה · משלוחים לכל הארץ'; content.price = 'חדש' }
    if (style === 'headline') { content.sub = 'הזמנות בוואטסאפ 052-9519968'; content.cta = 'לפרטים והזמנות' }
    return buildDesign('post', style, { content, theme: plan.theme, name: `שבוע · ${i + 1} ${day}` })
  })
}
