// Where what a show may have to draw around is, in a data center: its measures only.

// The racks along the wall, each from its left side, clear of the window; how wide one is;
// how far each rolls aside when the place opens, and in how many seconds.
export const RACKS = [130, 330, 470, 610, 760] as const
export const RACK_WIDE = 56
export const ROLLS = [0, 0, -74, 80, 0] as const
export const ROLLING = 2.4

// The display a sentence is written on, hung from the tray of the cables.
export const DISPLAY = { x: 355, y: 24, wide: 290, high: 78 } as const
