import { BRASS, MOUTH, ORANGE } from '../../kit/colors'
import { cut, drawn, during, eased, everUntil, gently, line, moments, move, put, SOFT, until } from '../../kit/svg'
import { FOOT } from '../../kit/where'
import { DARK_BRASS, POWDER, WINE } from './kit'
import type { Now } from './times'
import { AGAINS, flightOf, HUSHES, largoOf } from './times'

// The conductor on his podium, his white hair in the wind; and one sheet of his score. He
// hushes the house, loses his patience as a line does not come right, has them take it
// from the top, and conducts the finale with both arms.

const [PAPER, BLACK] = ['#fff8e4', '#1c1424']
// He is drawn in cells of his own, so large; and so is all he has, but for the sheet.
const CELL = 14

// ---------- what stands still ----------

// His stand, the score open on it and the ledge under that; the podium.
const PAGES = cut('M-8-6.2l-2.8-.8v-2.8l2.8.8 2.8-.8V-7z', PAPER)
const STAND = drawn('M-8 0v-9M-9.4-.2h2.8M-10.2-8.6l1.6.45M-10.2-7.9l1.6.45M-5.8-8.6l-1.6.45M-5.8-7.9l-1.6.45', DARK_BRASS, 0.32)
const LEDGE = cut('M-11-7l3 .8 3-.8v1l-3 .8-3-.8z', BRASS)
const PODIUM = cut('M-5.2-2.6H5.2V0H-5.2z', '#8a1426') + cut('M-5.8-3.1H5.8v.7H-5.8zM-5.6-.5H5.6V0H-5.6z', BRASS)

// His hair, that a wind of its own blows to a side, and the shade in it.
const HAIR =
  cut(
    'M-4.9-3C-6.3-4.4-6.2-6.8-5-7.9C-5.4-9.9-3.4-11.5-1.4-10.8C.4-12.3 3-11.8 3.9-10.7C5.4-11.4 6.6-11.2 8.2-12C7.8-10.7 7.1-10.1 6.4-9.7' +
      'C7.5-9.6 8.3-9.7 9.2-10.2C8.7-8.6 7.6-7.9 6.4-7.7C7.3-7.3 8-7.2 8.9-7.4C7.9-6 6.6-5.6 5.4-5.7C5.6-4.6 5.4-3.7 4.9-3z',
    POWDER,
  ) + drawn('M-3.6-8.8C-1.4-10.4 2-9.9 5.4-10.2M-4.4-6.7C-2-8.9 2-8.4 5.6-8.7', '#cfc8dc', 0.4)

// The tails of his coat behind him, his body, the coat, his shirt and bow tie; and the
// hair on his forehead.
const FIGURE =
  cut('M-.5 5l-.8 3.7L2 7.6V5zM8.5 5l.8 3.7L6 7.6V5z', '#120c18') + cut('M0 0h8v6h-1v2h-1v-2h-1v2h-1v-2H3v2H2v-2H1v2H0z', ORANGE) +
  cut('M-.3 3.8h8.6v2.5H-.3z', BLACK) + cut('M3 3.8h2L4 6.1zM4 4.4L2 5.2V3.6zM4 4.4l2-.8v1.6z', '#fff') +
  cut('M-.4 .3V-1.2H8.4V.3L6.6-.2 5 .3 3.4-.2 1.6.3.4-.1z', POWDER)

// An arm from the shoulder on: a sleeve, its cuff, the hand.
const ARM = cut('M.6-.9h-3.2v1.8H.6z', BLACK) + cut('M-2.6-1h-.7v2h.7z', '#fff') + cut('M-3.3-.95h-1.7v1.9h1.7z', ORANGE)

// ---------- what he does ----------

// A gesture has its poses, each so many seconds from a moment; an arm is straight out at 0
// and up at 90.
type Gesture = readonly [from: number, ...poses: (readonly [late: number, angle: number])[]]
const gestures = (...all: readonly Gesture[]) => gently('rotate', all.flatMap(([from, ...poses]) => poses.map(([late, angle]) => [from + late, angle] as const)))

export function conductor(now: Now) {
  const { marks, tempo } = now
  const { hush, throws, finale } = marks
  const agains = AGAINS.map(again => marks[again])
  const { from, to } = largoOf(now)
  const largo = move('rotate', '6;66;6', from, tempo.bar, everUntil(to) + eased(SOFT, SOFT))

  // Two taps on the stand before he hushes them; and a beat for each «da capo!».
  const beats = gestures(
    [hush, [-1.1, 18], [-0.85, -14], [-0.7, 4], [-0.5, -14], [-0.2, 30], [2, 30], [2.6, 18]],
    [throws, [-0.3, 18], [0.15, 80], [0.8, 60]],
    ...agains.map((again): Gesture => [again, [-0.12, 34], [0.2, -16], [0.45, 34]]),
    [finale, [-0.5, 34], [0, 6]],
  )
  const baton = `<g transform="rotate(18)">${beats}${largo}${line('M-4.4 0H-10.4', '#fff6dc', 0.5)}${ARM}</g>`
  // The other hand goes to his mouth, throws the sheet up in the air, joins in the finale.
  const signs = gestures(
    [hush, [-0.3, -58], [0, -176], [HUSHES, -176], [HUSHES + 0.5, -58]],
    [throws, [-0.3, -58], [0.15, 78], [0.7, 78], [1.2, -58]],
    [finale, [-0.5, -58], [0, 6]],
  )
  const hand = `<g transform="rotate(-58)">${signs}${largo}${ARM}</g>`
  const finger = during(cut('M3.6 1h.9V3h-.9z', '#e08d68'), hush, hush + HUSHES)

  // His eyes, shut from the finale on; his eyebrows; his mouth.
  const face =
    until(cut('M1 1.3h1.1v1.1H1zM5.9 1.3H7v1.1H5.9z', MOUTH), finale) + during(drawn('M.9 2h1.4M5.7 2h1.4', MOUTH, 0.5), finale) +
    drawn('M.5.5l1.9.3M7.5.5l-1.9.3', POWDER, 0.7) + drawn('M3.2 3.2h1.6', '#5a2418', 0.45)

  // A page that turns at each «da capo!», and is not there in between.
  const page =
    `<path fill="#fff" stroke="${DARK_BRASS}" stroke-width=".12"><animate attributeName="d" values="M-8-6.2v-2.8l2.8-.8v2.8z;M-8-6.2v-2.8l-.4-1.4v2.8z;` +
    `M-8-6.2v-2.8l-2.8-.8v2.8z" dur=".4s" begin="${moments(...agains)}"/></path>`
  const him = FIGURE + face + put(0, 3.4, baton) + `<g transform="translate(8 3.4) scale(-1 1)">${hand}</g>${finger}`
  return put(FOOT.x - 8, FOOT.y, PAGES + STAND + page + LEDGE + PODIUM + put(0, -3.1, HAIR + put(-4, -8, him)), CELL)
}

// ---------- the sheet ----------

// It goes up from the stand as a line does not come right, and takes its time to come
// down: it is back there as the refrain begins. PAGE is the middle of the open score, on
// the stage.
const PAGE = { x: 387, y: 174 } as const
export function sheet(now: Now) {
  const { throws, lands } = now.marks
  const flies = gently('translate', flightOf(now).map(([then, off, high]) => [then, `${PAGE.x + off} ${PAGE.y - high}`]))
  const leans = gently('rotate', flightOf(now).map(([then, , , angle]) => [then, angle]))
  const paper = cut('M-9-12H9V12H-9z', PAPER) + drawn('M-6-7H6M-6-3H6M-6 3H6M-6 7H6', WINE, 1.2)
  return during(`<g transform="translate(${PAGE.x} ${PAGE.y})">${flies}<g>${leans}${paper}</g></g>`, throws, lands)
}
