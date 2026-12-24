import type { Players } from '../../engine/contract'
import { ASH, GILT, POWDER } from '../../terminal/canvas'
import { bassist, BEHIND, drummer, keyboardist } from '../../terminal/claudes'

// The opera's orchestra: the double bass, the kettledrums, the harpsichord.

// The double bass, taller than the one who plays it, on its pin.
const CONTRABASS = {
  colors: { N: 0xb87a3c, K: 0x221111, B: 0x5a2210, L: 0xc8661e, H: 0xee9944, F: 0x994411 },
  small: ['.NN...', '..NK..', '..NK..', '..NK..', '..NK..', '.BNKB.', 'BHNKLB', '.BNKB.', 'BHNKLB', 'BHLLLB', 'BLLLLB', '.BBBB.'],
  middle: [
    '..NNN.....', '..N.NN....', '....NK....', '....NK....', '....NK....', '....NK....', '....NK....', '....NK....', '...BNKB...', '..BHNKLB..',
    '.BHLNKLLB.', '..BLNKLB..', '..BLNKLB..', '.BHLNKLLB.', 'BHLFNKFLLB', 'BHLFLLFLLB', 'BLLLKKLLLB', '.BBLLLLBB.', '..BBBBBB..',
  ],
}

// A kettledrum of copper: its skin, the brass round it, the light on its side.
const KETTLEDRUM = {
  colors: { S: 0xddcca0, G: GILT, L: 0xf0a060, C: 0xb8622e, D: 0x6e3216, K: 0x2a1410 },
  small: ['.SSSS.', 'GGGGGG', 'CLCCCD', '.CCCD.', '.K..K.'],
  middle: ['.SSSSSSS.', 'GGGGGGGGG', 'CLLCCCCCD', 'CLCCCCCDD', '.CCCCCDD.', '..CCDDD..', '..K...K..'],
}

// The harpsichord, white and gold on curved legs, its keys the colours of a
// piano's turned round; and its lid, open behind it, a sky painted inside.
const HARPSICHORD = {
  colors: { W: POWDER, A: ASH, G: GILT, K: 0x2a1418, B: 0x7fa8dd, C: 0xffd8e0 },
  small: ['WWWWWWWWWWWWWW', 'GKWKWKKGWWCCWG', 'AAAAAAAAAAAAAA', '.G.....G....G.', 'G......G.....G'],
  middle: [
    'WWWWWWWWWWWWWWWWWWWWWW', 'GKKWKKWKWKKWKGWWCCWWGW', 'WGGGGGGGGGGGGGGGCCGGGW', 'AAAAAAAAAAAAAAAAAAAAAA', '..GG......GG......GG..', '...G......G.......G...', '..GG......GG......GG..',
  ],
  lids: { small: ['..GGGG', '.GBBCG', '.GBCBG', 'GBBBG.', 'GGGGG.'], middle: ['...GGGGGGGG', '..GBBBBBBBG', '..GBBCCBBBG', '.GBBCCCCBG.', '.GBBBBBBBG.', 'GBBBBCCBG..', 'GGGGGGGGG..'] },
}

export const PLAYERS: Players = {
  bass: player => {
    const { c, s, feet } = player
    // It stands on the floor on the left of its player, and needs ten columns to the edge:
    // a hand on the neck, the other drives the bow to and fro.
    const { isBig, strum, x, y } = bassist({ ...player, cx: Math.max(player.cx, 10) })
    const art = isBig ? CONTRABASS.middle : CONTRABASS.small
    const [left, bow] = [x - (isBig ? 8 : 5), feet - (isBig ? 6 : 4)]
    c.art(left, feet - art.length, art, CONTRABASS.colors)
    c.dot(left + (isBig ? 4 : 2), feet, CONTRABASS.colors.K)
    c.box(left + (isBig ? 3 : 1), y + s.armY + 1 - strum, isBig ? 5 : 4, s.arm - 1, BEHIND)
    c.box(left - 1 + 2 * strum, bow, isBig ? 12 : 8, 1, 0xf0e0b8)
    c.box(left + (isBig ? 10 : 6) + 2 * strum, bow - 1, s.arm - 1, s.arm - 1, BEHIND)
  },
  drums: player => {
    const { c, s, cx, feet } = player
    const { isBig, half, hand, high, x, y } = drummer(player)
    // One at each side, a mallet for each: down on the skin, then up again.
    const art = isBig ? KETTLEDRUM.middle : KETTLEDRUM.small
    for (const [i, up] of [hand, -hand].entries()) {
      const left = Math.round(cx) + (i ? half - (art[0]?.length ?? 0) : -half)
      const tip = i ? left + (isBig ? 4 : 2) : left + (isBig ? 4 : 3)
      const skin = feet - art.length
      c.art(left, skin, art, { ...KETTLEDRUM.colors, S: up < 0 ? 0xffffff : KETTLEDRUM.colors.S })
      const [hx, hy] = [i ? x + s.w + s.arm - 1 : x - s.arm, y - high * up]
      c.line(hx, hy, tip, skin - 1 - (up > 0 ? 2 * high + 1 : 0), 0xefd9a7)
      c.box(tip, skin - 1 - (up > 0 ? 2 * high + 1 : 0), isBig ? 2 : 1, isBig ? 2 : 1, POWDER)
    }
  },
  keys: player => {
    const { c, room, s, cx, feet } = player
    const isBig = s.w > 8
    const [art, lid] = isBig ? [HARPSICHORD.middle, HARPSICHORD.lids.middle] : [HARPSICHORD.small, HARPSICHORD.lids.small]
    const wide = art[0]?.length ?? 0
    const [left, keys] = [Math.round(cx - wide / 2), feet - art.length]
    c.art(left + wide - (lid[0]?.length ?? 0), keys - lid.length, lid, HARPSICHORD.colors)
    // The one who plays it sits at its left end, a hand at a time on the keys.
    const seat = left + s.w / 2 + (isBig ? 1 : 2)
    const { isPlaying, step } = keyboardist({ ...player, cx: seat })
    c.art(left, keys, art, HARPSICHORD.colors)
    if (isPlaying) c.dot(left + 1 + ((step * 3) % (s.w - 2)), keys + 1, room.sign[0])
    c.box(step % 2 ? left + 1 + (step % 3) : seat + 1, keys, s.arm, 1, BEHIND)
  },
}
