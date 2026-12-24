// The letters and the colours every drawing of the stage has in common.

export const FONT = "-apple-system, 'Helvetica Neue', Helvetica, sans-serif"
export const NEON = "'Avenir Next Condensed', Futura, 'Helvetica Neue', sans-serif"
export const MONO = "Menlo, 'SF Mono', monospace"
export const SERIF = "'Trajan Pro', 'Times New Roman', Times, serif"
const DIDOT = "Didot, 'Times New Roman', serif"

// The hands things are written in, for `written` in kit/svg.ts: as on a screen, as on a
// poster, as on a stone, as at the opera; and from the middle of their place, not from
// its left.
const inked = (font: string, weight: number) => ` font-family="${font}" font-weight="${weight}"`
export const CODE = inked(MONO, 700)
export const POSTER = inked(NEON, 800)
export const CARVED = inked(SERIF, 700)
export const PLAYBILL = inked(DIDOT, 700)
export const CENTERED = ' text-anchor="middle"'

export const GOLD = '#ffd166'
export const BRASS = '#d9a441'
// A Claude, and the inside of his mouth.
export const ORANGE = '#cf7b5c'
export const MOUTH = '#1a0f14'

// The old world's materials: wood and its shade, bronze, gut.
export const WOOD = '#a8743a'
export const DARK_WOOD = '#7a4f24'
export const BRONZE = '#c9a24a'
export const STRING = '#efe6d2'

// Neon light.
export const GREEN = '#39ff88'
export const MAGENTA = '#ff3fd8'
export const CYAN = '#3fe0ff'
