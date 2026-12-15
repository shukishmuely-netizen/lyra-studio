export type ColorRole = 'primary' | 'dark' | 'accent' | 'soft' | 'light'
/** a brand role, 'white', or a literal hex */
export type ColorRef = ColorRole | 'white' | string

export type FormatId = 'post' | 'story' | 'whatsapp' | 'youtube'
export type StyleId = 'product' | 'headline' | 'sale' | 'quote' | 'dayname' | 'bigtitle'
export type TextEffect = 'none' | 'shadow' | 'outline' | 'neon' | 'gradient'
export type ImageShape = 'rect' | 'arch' | 'circle'

export interface Brand {
  name: string
  slogan: string
  logo: string
  colors: string[]
  fontPair: string
  photos: string[]
}

export interface El {
  id: string
  kind: 'text' | 'image' | 'shape' | 'logo'
  /** semantic role, used to carry content between formats */
  role?: string
  x: number
  y: number
  w: number
  h: number
  // text
  text?: string
  font?: 'heading' | 'body'
  fontFamily?: string
  size?: number
  bold?: boolean
  align?: 'right' | 'center' | 'left'
  valign?: 'top' | 'middle' | 'bottom'
  color?: ColorRef
  lineHeight?: number
  effect?: TextEffect
  // shared fill (shape / text pill / logo tag)
  fill?: ColorRef
  radius?: number
  opacity?: number
  pad?: number
  // image
  src?: string
  shape?: ImageShape
}

export interface Theme {
  bg: ColorRef
  ink: ColorRef
  accent: ColorRef
  bar: ColorRef
}

export interface Design {
  id: string
  name: string
  format: FormatId
  style: StyleId
  bg: ColorRef
  theme: Theme
  elements: El[]
  updatedAt: number
}
