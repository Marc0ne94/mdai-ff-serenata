import { cut, drawn, shadow, short } from './svg'

// Where everything is on the stage, in its units. The engine puts it there, the places
// leave it room, and a show that draws around it looks here. What only one place has is in
// that place's own where.ts.

// ---------- the room ----------

// The stage's size and its middle; the foot of the wall, where the floor begins; and all
// of it, in one shape.
export const WIDTH = 1080
export const HEIGHT = 224
export const CENTER = WIDTH / 2
export const FLOOR = 150
export const ALL = `M0 0H${WIDTH}V${HEIGHT}H0z`

// ---------- the window ----------

// Its glass and the middle of it; its frame, and the sill under it if it has one, as a
// show draws them. They hang further right on the stage: `aside` takes them there, and
// whatever goes with them.
const [LEFT, TOP, WIDE, HIGH] = [610, 20, 88, 78] as const
export const GLASS = `M${LEFT} ${TOP}h${WIDE}v${HIGH}h${-WIDE}z`
export const PANE = { x: LEFT + WIDE / 2, y: TOP + HIGH / 2 } as const
export const framed = (color: string, width = 4) => drawn(`M${LEFT - 2} ${TOP - 2}h${WIDE + 4}v${HIGH + 4}h${-WIDE - 4}z`, color, width)
export const sill = (color: string) => cut(`M${LEFT - 8} ${TOP + HIGH + 2}h${WIDE + 16}v5h${-WIDE - 16}z`, color)
export const ASIDE = 360
export const aside = (art: string, by = ASIDE) => `<g transform="translate(${by} 0)">${art}</g>`
// All of the stage but that glass, or but that frame too, or but any other box. The hole
// goes round the other way, which is what keeps it a hole.
export const butFor = (x: number, y: number, wide: number, high: number) => `${ALL}M${x} ${y}v${high}h${wide}v${-high}z`
export const BUT_THE_GLASS = butFor(LEFT + ASIDE, TOP, WIDE, HIGH)
export const BUT_THE_WINDOW = butFor(LEFT + ASIDE - 4, TOP - 4, WIDE + 8, HIGH + 8)
// The left edge of that frame: what goes along the wall goes no farther.
export const WALL_END = LEFT + ASIDE - 4

// ---------- the band ----------

// Where each of them stands while nobody moves: the middle of its body, the ground under
// its feet, and the side of its cells, eight to a body.
export type Standing = { readonly x: number; readonly feet: number; readonly u: number }
export const BASSIST: Standing = { x: 280, feet: 168, u: 7 }
export const SINGER: Standing = { x: CENTER, feet: 214, u: 10 }
export const DRUMMER: Standing = { x: 700, feet: 128, u: 7 }
export const KEYS: Standing = { x: 870, feet: 168, u: 7 }
// The four from the left: what goes through them one after the other goes in this order.
export const SEATS = [BASSIST, SINGER, DRUMMER, KEYS] as const
// Some boxes in the cells of some of them, the top left of the body at 0 0, in one shape.
export const inCells = (who: readonly Standing[], ...cells: readonly (readonly [x: number, y: number, w: number, h: number])[]) =>
  who.map(({ x, feet, u }) => cells.map(([cx, cy, w, h]) => `M${short(x + (cx - 4) * u)} ${short(feet + (cy - 8) * u)}h${short(w * u)}v${short(h * u)}h${short(-w * u)}z`).join('')).join('')
// The singer's free hand, and the side of the cells of the thing that comes to it.
export const HAND = { x: SINGER.x + 50, y: SINGER.feet - 56, u: 4 } as const
// The light that falls on one of them, down to a little below the singer's feet, whoever it
// is: so far to each side of him at the top, and at the foot.
export const beamOn = ({ x }: Standing, narrow: number, wide: number) => `M${x - narrow} 0H${x + narrow}L${x + wide} 218H${x - wide}z`
export const SPOTLIGHT = beamOn(SINGER, 14, 78)
// What is in the corner before the drums, an amplifier or an amphora, begins here, and is
// so wide.
export const CORNER = { x: 760, wide: 46 } as const
// The board where the things of an album's shows are left, before the drums as well, its
// top left corner; and where the last one stands on it, the one before, and so on.
export const SHELF = { x: 616, y: 176, wide: 104 } as const
export const onShelf = (nth: number) => SHELF.x + 15 + 25 * nth

// ---------- the wall over the singer ----------

// The middle of the sign, and its foot.
export const SIGN = { x: CENTER, foot: 46 } as const
// The middle of what a sentence is written on, a little to the left of him, so that the
// drummer stays in sight: there is room for 290 by 80.
export const TABLET = { x: 500, y: 60 } as const

// ---------- the piece beside the singer ----------

// A show draws its piece in a frame of its own, 400 wide, that stands on FOOT, with its
// shadow there; on the stage it is smaller, and stands on SPOT. PIECE takes the one to the
// other, and `fromPiece` a point of it; `asOnStage` undoes it, for a piece that is drawn in
// the stage's own units.
export const FOOT = { x: 300, y: 545 } as const
export const footShadow = (rx: number, ry: number, dark?: number) => shadow(FOOT.x, FOOT.y, rx, ry, dark)
export const SPOT = { x: 430, y: 216 } as const
const SHRUNK = 0.36
export const PIECE = `translate(${SPOT.x} ${SPOT.y}) scale(${SHRUNK}) translate(${-FOOT.x} ${-FOOT.y})`
export const fromPiece = (x: number, y: number) => ({ x: SPOT.x + SHRUNK * (x - FOOT.x), y: SPOT.y + SHRUNK * (y - FOOT.y) })
export const asOnStage = (art: string) => `<g transform="translate(${FOOT.x} ${FOOT.y}) scale(${(1 / SHRUNK).toFixed(4)}) translate(${-SPOT.x} ${-SPOT.y})">${art}</g>`
