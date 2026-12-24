import type { Players } from '../../engine/contract'
import { BRONZE } from '../../terminal/canvas'
import { bassist, BEHIND, drummer, keyboardist } from '../../terminal/claudes'
import { drumKit } from '../../terminal/shapes'

// Rome's orchestra: the round horn, the drum played with the hands, the water
// organ.

export const PLAYERS: Players = {
  bass: player => {
    const { c, view, s, feet } = player
    const at = bassist(player)
    const { isBig, isPlaying, x } = at
    // The cornu, a hoop of bronze around the player, its bell over the shoulder. It rests
    // on the floor, and stays as it is when he bows.
    const y = Math.min(at.y, feet - s.legs - s.body)
    c.ring(x + s.w / 2 - 0.5, y + s.body * 0.45, isBig ? 8 : 5.5, BRONZE)
    const bell = isPlaying && view.isDrop && view.beats % 1 < 0.5 ? 1 : 0
    for (let i = 0; i < 3 + bell; i++) c.box(x + s.w + i, y - 1 - i, 1, 2 + i, i > 1 ? 0xe6c36a : BRONZE)
    c.box(x - 1, y + s.armY + 1, s.arm, s.arm, BEHIND)
    c.box(x + s.w - s.arm + 1, y + s.armY + 1, s.arm, s.arm, BEHIND)
  },
  drums: player => drumKit(player, drummer(player), BRONZE, { R: 0x9c6b2a, W: 0xefe0c0 }),
  keys: player => {
    const { c, cx, feet } = player
    const { isBig, isPlaying, step } = keyboardist(player)
    const wide = isBig ? 20 : 14
    const left = Math.round(cx - wide / 2)
    const board = feet - (isBig ? 5 : 3)
    // The hydraulis: bronze pipes over a wooden chest, the tallest first and all of them
    // lower than his eyes; the one that sounds shines.
    const pipes = isBig ? 13 : 9
    for (let i = 0; i < pipes; i++) {
      const tall = (isBig ? 4 : 3) - Math.round(i * 0.2)
      const isSounding = isPlaying && i === (step * 5) % pipes
      c.box(left + (wide - pipes) / 2 + i, board - tall + 1, 1, tall, isSounding ? 0xfff0b8 : i % 2 ? 0x9a7630 : 0xdcb65a)
    }
    c.box(left, board + 1, wide, isBig ? 2 : 1, 0xa8743a)
    c.box(left + 2, board + (isBig ? 3 : 2), wide - 4, isBig ? 2 : 1, 0x7a4f24)
    c.box(cx - 2, feet - 1, 4, 1, BRONZE)
    c.box(left - 1, board - (step % 2), 3, 2, BEHIND)
    c.box(left + wide - 2, board - 1 + (step % 2), 3, 2, BEHIND)
  },
}
