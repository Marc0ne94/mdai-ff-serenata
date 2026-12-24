import type { Players } from '../../engine/contract'
import { bassist, BEHIND, drummer, keyboardist } from '../../terminal/claudes'
import { drumKit } from '../../terminal/shapes'

// The band's own orchestra: the bass, the drum with its cymbals, the keyboard.

// The bass, its neck up to the right.
const BASS = {
  colors: { P: 0x7c4dbd, L: 0xa67fe0, D: 0x1d1424, N: 0x4a3440, H: 0xb99aea },
  small: ['.............HH', '...........NN..', '.........NN....', '.......NN......', '.PPP.NN........', '.PLLPPP........', '.PLDLPP........', '..PPPP.........'],
  middle: [
    '....................HH', '..................NNH.', '................NN....', '..............NN......', '............NN........',
    '..PPP.....NN..........', '.PLLLP..NN............', '.PLLLPPNN.............', '.PLDLLPPP.............', '.PPLDLLPP.............', '..PPPPPP..............',
  ],
}

export const PLAYERS: Players = {
  bass: player => {
    const { c, s } = player
    const { isBig, strum, x, y } = bassist(player)
    c.art(x - (isBig ? 3 : 2), y, isBig ? BASS.middle : BASS.small, BASS.colors)
    c.box(x - (isBig ? 2 : 1), y + (isBig ? 6 : 4) + strum, 2, isBig ? 2 : 1, BEHIND)
    c.box(x + s.w + (isBig ? 1 : 0), y + (isBig ? 2 : 1), s.arm, s.arm, BEHIND)
  },
  // A stick in each hand.
  drums: player => {
    const { c, s } = player
    const at = drummer(player)
    const { hand, high, x, y } = at
    for (const [i, up] of [high * hand, -high * hand].entries()) {
      const hx = i ? x + s.w + s.arm - 1 : x - s.arm
      c.line(hx, y - up, hx + (i ? 2 : -2) * high, y - up - 2 * high, 0xefd9a7)
    }
    drumKit(player, at, 0xf0c75e, { R: 0xc2185b, W: 0xf1e6f7, H: 0xff6f91 })
  },
  keys: player => {
    const { c, room, s, cx, feet } = player
    const { isBig, isPlaying, step } = keyboardist(player)
    const wide = isBig ? 20 : 14
    const left = Math.round(cx - wide / 2)
    const board = feet - (isBig ? 6 : 4)
    c.box(left, board, wide, isBig ? 3 : 2, 0x1b1b22)
    for (let i = 1; i < wide - 1; i++) c.dot(left + i, board + 1, i % 3 === 0 ? 0x6a6a76 : 0xf4f1ea)
    // A key lights up under the fingers, a different one each time.
    if (isPlaying) c.box(left + 1 + ((step * 5) % (wide - 3)), board + 1, 2, 1, room.sign[0])
    if (isBig) {
      c.line(left + 3, feet - 1, left + wide - 4, board + 3, 0x55556a)
      c.line(left + wide - 4, feet - 1, left + 3, board + 3, 0x55556a)
    } else for (const leg of [left + 1, left + wide - 2]) c.box(leg, board + 2, 1, feet - board - 2, 0x55556a)
    // The hands go down on it by turns; the one that is up is not told from the body.
    const hand = isBig ? 3 : 2
    c.box(step % 2 ? cx - s.w / 2 : cx + s.w / 2 - hand, board, hand, 1, BEHIND)
  },
}
