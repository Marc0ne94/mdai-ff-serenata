import type { Level, View } from '../../terminal/view'

// Where what a show may have to draw around is, in a house of Pompeii: its measures only,
// in the app and in a terminal.

// Where the wall is open, from a pilaster to the next, from under the lintel down to a
// marble sill.
export const OPENINGS = [[161, 459], [631, 919]] as const
export const [LINTEL, SILL] = [14, 118] as const
// Where the lamps hang.
export const LAMPS = [150, 930] as const

// In a terminal: where the pilasters stand and the lamps hang, clear of the singer, of the
// sign and of the window; how far the wall is open; and the rows of its sill and of the
// flames.
export const ALONG: Readonly<Record<Level, { posts: readonly number[]; lamps: readonly number[]; open: number }>> = {
  big: { posts: [0.135, 0.41, 0.59], lamps: [0.135, 0.79], open: 0.41 },
  middle: { posts: [0.035, 0.375, 0.615], lamps: [0.035, 0.785], open: 0.375 },
  small: { posts: [0.3, 0.5, 0.98], lamps: [0.48], open: 0.3 },
}
export const sillOf = ({ floor, level }: View) => floor - (level === 'small' ? 4 : 5)
export const flamesOf = ({ floor }: View) => Math.round(0.42 * floor)
