import '@fontsource/ibm-plex-sans-hebrew/hebrew-400.css'
import '@fontsource/ibm-plex-sans-hebrew/latin-400.css'
import '@fontsource/ibm-plex-sans-hebrew/hebrew-700.css'
import '@fontsource/ibm-plex-sans-hebrew/latin-700.css'
import '@fontsource/amatic-sc/hebrew-700.css'
import '@fontsource/amatic-sc/latin-700.css'
import '@fontsource/varela-round/hebrew-400.css'
import '@fontsource/varela-round/latin-400.css'
import '@fontsource/frank-ruhl-libre/hebrew-700.css'
import '@fontsource/frank-ruhl-libre/latin-700.css'
import '@fontsource/heebo/hebrew-400.css'
import '@fontsource/heebo/latin-400.css'
import '@fontsource/heebo/hebrew-700.css'
import '@fontsource/heebo/latin-700.css'
import '@fontsource/bellefair/hebrew-400.css'
import '@fontsource/bellefair/latin-400.css'
import '@fontsource/assistant/hebrew-400.css'
import '@fontsource/assistant/latin-400.css'
import '@fontsource/assistant/hebrew-700.css'
import '@fontsource/assistant/latin-700.css'
import '@fontsource/karantina/hebrew-700.css'
import '@fontsource/karantina/latin-700.css'
import '@fontsource/suez-one/hebrew-400.css'
import '@fontsource/suez-one/latin-400.css'
import '@fontsource/rubik/hebrew-400.css'
import '@fontsource/rubik/latin-400.css'
import '@fontsource/rubik/hebrew-700.css'
import '@fontsource/rubik/latin-700.css'
import '@fontsource/secular-one/hebrew-400.css'
import '@fontsource/secular-one/latin-400.css'

export interface FontPair {
  id: string
  label: string
  heading: string
  body: string
  headingWeight: number
  /** size coefficient for headings, tuned to how large the Hebrew letters of each face render */
  headingScale: number
  bodyScale: number
}

export const FONT_PAIRS: FontPair[] = [
  { id: 'handmade', label: 'ידני', heading: 'Amatic SC', body: 'Varela Round', headingWeight: 700, headingScale: 1.3, bodyScale: 0.95 },
  { id: 'craft', label: 'מלאכת יד', heading: 'Frank Ruhl Libre', body: 'Heebo', headingWeight: 700, headingScale: 1.0, bodyScale: 1 },
  { id: 'boutique', label: 'בוטיק', heading: 'Bellefair', body: 'Assistant', headingWeight: 400, headingScale: 1.08, bodyScale: 1.05 },
  { id: 'poster', label: 'פוסטר', heading: 'Karantina', body: 'Heebo', headingWeight: 700, headingScale: 1.32, bodyScale: 1 },
  { id: 'tradition', label: 'מסורת', heading: 'Suez One', body: 'Rubik', headingWeight: 400, headingScale: 0.9, bodyScale: 0.95 },
  { id: 'hood', label: 'שכונתי', heading: 'Secular One', body: 'Assistant', headingWeight: 400, headingScale: 0.9, bodyScale: 1.05 },
]

export const fontPair = (id: string) => FONT_PAIRS.find((f) => f.id === id) ?? FONT_PAIRS[0]

export const UI_FONT = '"IBM Plex Sans Hebrew", system-ui, sans-serif'

export async function fontsReady() {
  const loads = FONT_PAIRS.flatMap((p) => [
    `${p.headingWeight} 40px "${p.heading}"`,
    `400 40px "${p.body}"`,
    `700 40px "${p.body}"`,
  ]).map((f) => document.fonts.load(f, 'אבג abc').catch(() => []))
  await Promise.all(loads)
  await document.fonts.ready
}
