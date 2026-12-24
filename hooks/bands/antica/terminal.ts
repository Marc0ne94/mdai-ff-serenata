import type { Players } from '../../engine/contract'
import { BRONZE } from '../../terminal/canvas'
import { bassist, BEHIND, drummer, keyboardist } from '../../terminal/claudes'
import { drumKit } from '../../terminal/shapes'

// The orchestra of the ancients: the kithara, the drum played with the hands, the
// double pipe.

// The kithara, the lyre with a box.
const LYRE = {
  colors: { B: BRONZE, S: 0xefe6d2, W: 0xa8743a, D: 0x7a4f24 },
  small: ['BBBBBB', 'B.SS.B', 'B.SS.B', 'B.SS.B', 'WWWWWW', 'WDDDDW', '.WWWW.'],
  middle: ['BBBBBBBBB', '.B.....B.', '.B.S.S.B.', '.B.S.S.B.', '.B.S.S.B.', '.B.S.S.B.', '.WWWWWWW.', '.WDDDDDW.', '.WDDDDDW.', '..WWWWW..'],
}

export const PLAYERS: Players = {
  bass: player => {
    const { c, view, s } = player
    // One who is there from the start plays from the start. The kithara is on his left:
    // it needs ten columns to the edge.
    const { isBig, strum, x, y } = bassist({ ...player, cx: Math.max(player.cx, 10) }, view.asked.isAllThere ? view.keysAt : view.bassAt)
    const art = isBig ? LYRE.middle : LYRE.small
    c.art(x - (isBig ? 7 : 6), y, art, LYRE.colors)
    c.box(x - 1, y + s.armY + 1 + strum, s.arm, s.arm - 1, BEHIND)
    c.box(x + s.w, y + s.armY, s.arm, s.arm, BEHIND)
  },
  drums: player => drumKit(player, drummer(player), BRONZE, { R: 0xa8743a, W: 0xefe0c0 }),
  keys: player => {
    const { c, s } = player
    const { isBig, step, x, y } = keyboardist(player)
    // The aulos: two pipes from one mouth, a hand that goes up and down on each.
    const [mx, my] = [x + s.w / 2, y + s.mouthY]
    const [long, hand] = isBig ? [6, 2] : [4, 1]
    c.line(mx - 1, my, mx - 1 - long, my + long, BRONZE)
    c.line(mx, my, mx + long, my + long, BRONZE)
    c.box(mx - 1, my, 2, 1, 0x7a4f24)
    const [left, right] = [long - 2 + (step % 2), long - 1 - (step % 2)]
    c.box(mx - 1 - left, my + left - hand + 1, hand, hand, BEHIND)
    c.box(mx + right - hand + 1, my + right - hand + 1, hand, hand, BEHIND)
  },
}
