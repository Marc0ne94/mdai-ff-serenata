import { climaxAt } from './chaos'
import { sec } from './draw'
import type { Section, Song } from './song'
import { ambienceOf, partsOf, sectionsOf } from './song'

// The camera: how the stage is framed while the song goes. Three planes, far
// (the room), mid (the band) and near (what passes in front), each moved by an
// amount of its own, so a move has depth. The song opens close and the camera
// pulls back through the intro; it closes in on the singer through each verse,
// goes over to the bassist while nobody sings, drifts towards the drums in a
// long break, and pulls back just before the drop, whose downbeat gives it a
// knock, as the red button does. In the drops and in the outro it is at rest,
// the planes aligned.
export type Plane = 'far' | 'mid' | 'near'

// How much of a move each plane takes. The room hardly any, or the sign in its
// corner would be cut; what stands in front the most, but for the curtain of an
// evening, which has to stay in sight at both sides.
const depthOf = (song: Song, plane: Plane) => (plane === 'mid' ? 1 : plane === 'far' ? 0.1 : ambienceOf(song) === 'serata' ? 0.35 : 1.2)
// What every move closes in on, which stays put: the singer's face, and in front
// the floor before him, or whoever stands there would lose their feet.
const pivotOf = (plane: Plane) => ({ x: 540, y: plane === 'near' ? 200 : 160 })
// How much closer the band comes, at most: as the song opens and on the bassist,
// and on the singer or in a drift.
const CLOSE = 0.15
const VERSE = 0.1
// And at most this much for each second it has, so a short move is a small one.
const PACE = 0.025
// How far to one side it goes, of the 540 that would show a plane's edge.
const BASSIST = 440
const DRUMS = -200
// The knock, gone in a beat: the band and the room jump, not what stands in front.
const KNOCK = [1.015, 1.005, 1] as const

// When it takes a knock: as each drop starts, and as the chaos comes by itself.
const knocksOf = (song: Song) => [...new Set([...partsOf(song, 'drop').map(({ start }) => start), climaxAt(song)])]

// Where the camera is at a moment of the song: how much closer, how far aside.
type Pose = { at: number; closer: number; aside: number }

function poses(song: Song): Pose[] {
  const { bar, beat, lines } = song
  const sections = sectionsOf(song)
  // The time it takes to go over or to come back: a bar, or one and a half where bars are short.
  const turn = bar < 2 ? 1.5 * bar : bar
  const out: Pose[] = [{ at: 0, closer: CLOSE, aside: 0 }]
  const go = (at: number, closer = 0, aside = 0) => out.push({ at, closer, aside })
  const lasts = (s: Section, time: number) => s.end - s.start > time - 0.01
  const sung = (s: Section) => lines.some(line => line.start < s.end - beat && line.end > s.start + beat)
  // From the end of the intro, or of a drop, to the next drop.
  let from = sections[0]?.end ?? 0
  go(from)
  for (const { start, end } of partsOf(song, 'drop')) {
    const back = start - turn
    if (back > from) {
      const between = sections.filter(s => s.start > from - 0.01 && s.end < start + 0.01)
      const solo = between.find(s => s.part === 'verse' && lasts(s, 2 * turn) && !sung(s))
      const aside = solo ?? between.find(s => s.part === 'break' && lasts(s, 4 * bar))
      const until = aside?.start ?? back
      if (until - from > bar - 0.01) go(until, Math.min(VERSE, PACE * (until - from)))
      if (solo) go(solo.start + turn, VERSE, BASSIST)
      if (aside) go(Math.min(back, aside.end), solo ? CLOSE : VERSE, solo ? BASSIST : DRUMS)
      go(start)
    }
    from = end
    go(from)
  }
  // At rest between two rests says nothing.
  return out.filter(({ closer }, i) => closer || out[i - 1]?.closer || out[i + 1]?.closer)
}

// Where each pose puts a plane: its scale, and how far aside it is moved, which
// is less than what the scale takes out of the stage at that side. The room only
// comes closer: sideways it would move too little to be seen.
const framesOf = (song: Song, plane: Plane) =>
  poses(song).map(({ at, closer, aside }) => {
    const more = closer * depthOf(song, plane)
    return { at, scale: 1 + more, shift: plane === 'far' ? 0 : aside * more }
  })
type Frame = ReturnType<typeof framesOf>[number]

// The framing at a second: a plane's point p is seen at scale × p + (x, y).
export function framing(song: Song, plane: Plane, second: number) {
  const frames = framesOf(song, plane)
  const next = frames.findIndex(({ at }) => at > second)
  const [a, b] = [frames[next - 1], frames[next]]
  let [scale, shift] = [1, 0]
  if (a && b) {
    const u = (second - a.at) / (b.at - a.at)
    const done = u * u * (3 - 2 * u)
    scale = a.scale + (b.scale - a.scale) * done
    shift = a.shift + (b.shift - a.shift) * done
  }
  const knock = knocksOf(song).findLast(at => at <= second)
  if (knock !== undefined && plane !== 'near') {
    const u = Math.min(1, (second - knock) / song.beat) * (KNOCK.length - 1)
    const [from = 1, to = 1] = KNOCK.slice(Math.floor(u))
    scale *= from + (to - from) * (u % 1)
  }
  const { x, y } = pivotOf(plane)
  return { scale, x: x * (1 - scale) + shift, y: y * (1 - scale) }
}

// A number in as few characters as it takes: the camera is drawn four times.
const short = (x: number) => String(+x.toFixed(4)).replace(/^0\./, '.')

// From frame to frame, slow at both ends of each move: the curve is 3u² − 2u³, as in framing().
function eased(frames: readonly Frame[], value: (frame: Frame) => string) {
  const from = frames[0]?.at ?? 0
  const dur = (frames.at(-1)?.at ?? 0) - from
  return (
    `${from ? `begin="${short(from)}s" ` : ''}dur="${short(dur)}s" calcMode="spline" values="${frames.map(value).join(';')}" ` +
    `keyTimes="${frames.map(({ at }) => short((at - from) / dur)).join(';')}" keySplines="${frames.slice(1).map(() => '.33 0 .67 1').join(';')}"/>`
  )
}

// A plane as the camera sees it, all song long. A knock comes on top of
// whatever move it finds, as the button may be pressed at any moment.
export function shot(song: Song, plane: Plane, content: string) {
  const { x, y } = pivotOf(plane)
  const frames = framesOf(song, plane)
  const sideways = frames.filter(({ shift }, i) => shift || frames[i - 1]?.shift || frames[i + 1]?.shift)
  const scale = '<animateTransform attributeName="transform" type="scale" '
  return (
    `<g transform="translate(${x} ${y})"><g>` +
    scale + eased(frames, frame => short(frame.scale)) +
    (plane === 'near' ? '' : scale + `additive="sum" begin="casino.click;${knocksOf(song).map(sec).join(';')}" dur="${sec(song.beat)}" values="${KNOCK.join(';')}"/>`) +
    (sideways.length ? `<animateMotion ${eased(sideways, frame => `${short(frame.shift)},0`)}` : '') +
    `<g transform="translate(${-x} ${-y})">${content}</g></g></g>`
  )
}
