import { comes, cut, fade, move, passes, sec, short } from '../kit/svg'
import type { Standing } from '../kit/where'
import { BASSIST, beamOn, HEIGHT, KEYS, SINGER, SPOTLIGHT } from '../kit/where'
import type { Light } from './contract'
import { SOLO_WAY } from './players'
import { cycle, refrains, tuned } from './tuned'

// The lights over the band, how much of them there is, and the sign.

// As bright as the show asks: each change starts from where the one before it left.
function dimmed(changes: Light, art: string) {
  let level = 1
  const fades = changes.map(({ at, level: to, over }) => {
    const change = fade(`${short(level)};${short(to)}`, at, over)
    level = to
    return change
  })
  return fades.length ? `<g>${fades.join('')}${art}</g>` : art
}
// What shines in the place.
export const shining = (art: string) => dimmed(tuned().light, art)

// Where the light of a solo hangs, over the front of the stage, on the left.
const SOLO_X = BASSIST.x - 40
const SOLO_LIGHT = `M${SOLO_X - 14} 0H${SOLO_X + 14}L${SOLO_X + 96} ${HEIGHT}H${SOLO_X - 96}z`

// The two side beams, steady: the left one from when the bass comes in, the right
// one from when the drums do; at a party they take turns in the refrains. The
// singer's own light stays up when the others go down, unless the show wants it
// down too.
export function lights() {
  const { place: { beams }, mood, bassAt, drumsAt, solo, song, spot, spotAt } = tuned()
  const beam = (d: string, fill: string, moves: string) => cut(d, `url(#${fill})`, ' opacity="0"', moves)
  const side = (who: Standing, fill: string, values: string, from: number) =>
    beam(beamOn(who, 12, 62), fill, fade('0;.35', from, 1.5) + (mood === 'party' ? cycle('opacity', values, 2 * song.beat, refrains(), 'place') : ''))
  const inSolo = (values: string) => (solo ? fade(values, solo.start, solo.end - solo.start, ' keyTimes="0;.12;.88;1"') : '')
  // In a solo the singer's light goes down and one comes up on the front of the
  // stage, and follows the bassist's feet from where it hangs.
  const leans = SOLO_WAY.map(([x]) => short((Math.atan((BASSIST.x + x - SOLO_X) / SINGER.feet) * 180) / Math.PI, 0)).join(';')
  const front = solo ? beam(SOLO_LIGHT, 'beamWhite', inSolo('0;.9;.9;0') + move('skewX', leans, sec(solo.start), solo.end - solo.start)) : ''
  return (
    (beams ? shining(side(BASSIST, beams[0], '.6;.2', bassAt) + side(KEYS, beams[1], '.2;.6', drumsAt)) : '') +
    dimmed(spot, beam(SPOTLIGHT, 'beamWhite', fade('0;.8', spotAt, 1.5) + inSolo('.8;.2;.2;.8'))) + front
  )
}

// The sign on the wall: the song's own words, and in the closing bars others or none.
export function sign([first, last]: readonly [string, string?]) {
  const { place, closes, signOut, glow } = tuned()
  return dimmed(glow, passes(place.sign(first), [0.2, 1], [signOut, 0.6]) + (last ? comes(place.sign(last), closes, 1) : ''))
}
