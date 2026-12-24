import type { Paint } from '../../engine/contract'
import { between, softly } from '../../kit/time'
import { standing } from '../../terminal/claudes'
import type { Mark } from './times'
import { comesOf } from './times'

// The elephant in a terminal: light and shade on the velvet, that is smooth where it is
// tight on something, and what is seen of it under the hem. A lower stage has a smaller
// one, but still as tall as the singer, or nobody would know it.
const BULK = [
  '.............LLLLLLLLLL......',
  '..........LLLLLLLLLLLLLLLL...',
  '...LLLLL.LLMMMMMMMMMMMMMMML..',
  '..LLLLLLLSMMMMMMMMMMMMMMMMML.',
  '.LLMMMMMEEEEEMMMMMMMMMMMMMMS.',
  '.LMMMMMEEEEEEESMMMMMMMMMMMMSS',
  'LMMSMMMEEEEEEESMMMMMMMMMMMMSS',
  'LMMMMMMEEEEEEESMMMMMMMMMMMMSS',
  'LMMMMMMEEEEEEESMMMMMMMMMMMMSS',
  'LMMMMMMMEEEEESSMMMMMMMMMMMMSS',
  'LMMSMMMMSEEESSMMMMMMMMMMMMMSS',
  'LMMS.SMMMSSSSMMMMMMMMMMMMMMSS',
  'LMMS..SMMMMMMMMMMMMMMMMMMMMSS',
  'LMMS..SMMMMMSSSSSSSMMMMMMMSS.',
  'LMMS..SMMMMMS.....SMMMMMMMSS.',
  'LMSS..SMMMMMS.....SMMMMMMMSS.',
  'MMS...SMMMMMS.....SMMMMMMMSS.',
]
const RELIEF: Readonly<Record<string, number>> = { L: 0xe8787a, E: 0xd04658, M: 0xae2238, S: 0x42081a }
const HIDE = 0x8f9fc4

export const elephant: Paint<Mark> = (c, view, cast) => {
  const { t, W, H, level } = view
  const { front, feet } = standing(H, level)
  const hem = feet - 1
  const k = Math.min(1, Math.max(front.body + front.legs, hem - 4) / BULK.length)
  const [wide, tall] = [Math.round(29 * k), Math.round(BULK.length * k)]
  // As far as it can come and not be behind the singer.
  const here = 0.645 * W
  const come = between(t, comesOf(cast).way, softly)
  const x = Math.round(W - (W - here) * come)
  for (let j = 0; j < tall; j++) {
    for (let i = 0; i < wide; i++) {
      const color = RELIEF[BULK[Math.floor(j / k)]?.[Math.floor(i / k)] ?? '.']
      if (color !== undefined) c.tint(x + i, hem - tall + j, color, tall - j > 3 ? 0.9 : 0.5)
    }
  }
  // Of its feet two are up by turns, and stay so as it stops.
  const tip = t >= cast.marks.sneaks ? Math.floor(3 * t) % 2 : Math.floor(4 * come) % 2
  for (const [i, left] of [7, 10, 20, 23].entries()) c.box(x + Math.round(left * k), hem, Math.max(2, Math.round(3 * k)), i % 2 === tip ? 1 : 2, HIDE)
  // The tip of its trunk.
  c.box(x, hem - 1, 2, 2, HIDE)
  c.box(x - 2, hem + 1, 3, 1, HIDE)
}
