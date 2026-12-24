import { across, clip, cut, drawn, eased, everUntil, gently, glow, IN_STEPS, line, move, n1, oval, put, SOFT, within } from '../../kit/svg'
import { HEIGHT } from '../../kit/where'
import { ARCH } from '../../places/teatro/where'
import type { Now } from './times'
import { comesOf } from './times'

// The elephant behind the velvet. It is too large not to be seen, and it does its best: it
// comes behind the cloth a slow step at a time, stops dead on «silenzio» with two feet in
// the air, and goes back on tiptoe.

// It is seen between the columns of the arch, and its feet under the hem. The light on the
// cloth goes from one height down to another.
const [LEFT, RIGHT] = [ARCH.left + 7, ARCH.right - 7]
const lit = (top: number, foot: number) => ` gradientUnits="userSpaceOnUse" y1="${top}" x2="0" y2="${foot}"`
export const ELEPHANT_DEFS = `${clip('opusOpening', `M${LEFT} 0H${RIGHT}V${HEIGHT}H${LEFT}z`)}
${clip('opusUnder', 'M-200 159H200V200H-200z')}
${across('opusRelief', [[0, '#d23c50', 0.8], [0.55, '#a5182f', 0.78], [0.68, '#7c1024', 0.5], [1, '#2a0410', 0.45]], lit(30, 158))}
${across('opusRidge', [[0, '#ffb09c'], [1, '#ffb09c', 0]], lit(40, 84))}
${glow('opusSheen', '#ff9c86', 0.5)}`

// All of it, from the hem up over its back and its head and down its trunk; the line along
// the top of that; its ear.
const BULK = 'M78 158V100Q80 28 16 27Q-14 26-31 45Q-58 35-76 55Q-91 73-87 100Q-85 126-106 147L-88 154Q-65 137-62 112L-50 116V158z'
const RIDGE = 'M76 94Q76 31 16 30-13 29-30 49-57 39-73 57-87 74-84 98'
const EAR = 'M-47 66Q-34 48-13 56 7 65 6 86 3 112-14 121-25 124-33 110-46 98-47 66z'
// What the cloth shows of it, tight over its head, its back and its ear: along the top the
// light is softer the wider it is.
const RELIEF =
  cut(BULK, '#1a0208', ' transform="translate(6)" opacity=".4"') + cut(BULK, 'url(#opusRelief)') +
  oval(-58, 68, 24, 26, 'url(#opusSheen)') + oval(34, 60, 40, 30, 'url(#opusSheen)') +
  ([[13, 0.12], [7, 0.16], [2.4, 0.3]] as const).map(([wide, strong]) => drawn(RIDGE, 'url(#opusRidge)', wide, ` opacity="${strong}"`)).join('') +
  cut(EAR, '#2a0410', ' transform="translate(6 4)" opacity=".5"') + cut(EAR, 'url(#opusRelief)') + cut(EAR, 'url(#opusSheen)')

// What is seen of it under the hem: its feet, three nails to each; the tip of its trunk.
const HIDE = '#8f9fc4'
const feet = (...xs: readonly number[]) =>
  xs.map(x => cut(`M${x - 13} 150H${x + 13}V171q0 4-4 4H${x - 9}q-4 0-4-4z`, HIDE)).join('') +
  line(xs.map(x => `M${x - 7} 172h0M${x} 173h0M${x + 7} 172h0`).join(''), '#e9e4f2', 5)
const TRUNK = line('M-97 150q-1 18-18 15', HIDE, 10)

export function elephant(now: Now) {
  const { at, marks: { hush, sneaks } } = now
  const { step, gone, way } = comesOf(now)
  const [away, here] = [1064, 772]
  const goes = gently('translate', way.map(([then, come]) => [then, `${n1(away - (away - here) * come)} 0`]))
  // Two feet and then the other two: slowly as it comes, in haste as it goes; and all of it
  // on tiptoe by then, its trunk above all.
  const walks = (from: number) => move('translate', '0 0;0 -7;0 0', from, 2 * step, ` keyTimes="0;.3;1"${everUntil(hush)}${eased(SOFT, SOFT)}`)
  const waits = move('translate', '0 -7;0 -7', hush, sneaks - hush)
  const hurries = (values: string) => move('translate', values, sneaks, 0.3, everUntil(gone) + IN_STEPS)
  const rises = (high: number) => gently('translate', [[sneaks, '0 0'], [sneaks + 0.3, `0 ${-high}`]])
  const four = `<g>${walks(at.from)}${hurries('0 0;0 -6')}${feet(-36, 34)}</g><g>${walks(at.from + step)}${waits}${hurries('0 -6;0 0')}${feet(-4, 64)}</g>`
  return within('opusOpening', put(away, 0, `${goes}${within('opusUnder', four)}<g>${rises(5)}${RELIEF}</g><g>${rises(8)}${TRUNK}</g>`))
}
