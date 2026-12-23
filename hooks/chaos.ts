import type { At, Chaos } from './draw'
import { box, extra, GOLD, NEON, ORANGE, sec, WIDTH } from './draw'
import type { AmbienceId, Song } from './song'
import { ambienceOf, partsOf } from './song'

// The red button nobody should press: ten seconds of chaos, a different one in
// each album's place (Ambience.chaos). It comes by itself once in a song, over
// the end of its last drop, and whenever the button is pressed. Drawn as SMIL,
// with no script: every piece begins on the press or at the song's moment.
export const CHAOS = 10

const CX = WIDTH / 2

// When it comes by itself: the last seconds of the last drop.
export function climaxAt(song: Song) {
  const last = partsOf(song, 'drop').at(-1)
  const end = last?.end ?? song.outroAt
  return Math.max(last?.start ?? song.finaleAt, end - CHAOS)
}

export const chaosAt = (song: Song): At => offset => `casino.click+${offset.toFixed(2)}s;${sec(climaxAt(song) + offset)}`

// What starts at once, with the press or at the song's moment.
const onPress = (song: Song) => `begin="casino.click;${sec(climaxAt(song))}"`

// The board of each ambience: the colours of its sign, as in Ambience.sign, and
// half its width, enough to hide the longest sign of its songs in any font. The
// ambiences take their times from this file, so it imports none of them.
const BOARDS: Record<AmbienceId, { fill: string; stroke: string; half: number }> = {
  club: { fill: '#ffe3f6', stroke: '#ff4fc3', half: 132 },
  datacenter: { fill: '#d9fff4', stroke: '#2ec4a0', half: 144 },
  antico: { fill: '#ffeec2', stroke: '#d4a24c', half: 176 },
  serata: { fill: '#ffe6ee', stroke: '#ff4f86', half: 212 },
  rave: { fill: '#ffe6fb', stroke: '#ff3fd8', half: 168 },
  roma: { fill: '#fff0d8', stroke: '#d8452f', half: 116 },
}

// The sign over the stage while it lasts, in the ambience's own colours: a
// board let down on two ropes over the song's sign, the lamps beside its words
// running in turn; it sways, and is pulled up again at the end. Its glow is a
// stroke, not the stage's filter, as it moves.
export function chaosSign(song: Song, chaos: Chaos) {
  const { fill, stroke, half } = BOARDS[ambienceOf(song)]
  const begin = onPress(song)
  const words = 8 * chaos.sign.length
  return (
    `<g transform="translate(${CX} -75)"><animateTransform attributeName="transform" type="translate" values="${[-75, 6, 0, 0, -75].map(y => `${CX} ${y}`).join(';')}" keyTimes="0;0.04;0.06;0.95;1" dur="${CHAOS}s" ${begin}/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0;1.5;0;-1.5;0" dur="2.5s" ${begin} repeatCount="4"/>` +
    `<path d="M-70 20V-70M70 20V-70" stroke="#8a8794" stroke-width="2"/>` +
    `<rect x="${-half}" y="19" width="${2 * half}" height="38" rx="5" fill="#0b0812" stroke="${stroke}" stroke-width="2"/>` +
    `<path d="M${12 - half} 38H${-words - 16}M${half - 12} 38H${words + 16}" stroke="${stroke}" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 32"><animate attributeName="stroke-dashoffset" values="0;16" dur="0.8s" calcMode="discrete" ${begin} repeatDur="${CHAOS}s"/></path>` +
    `<text y="47.5" textLength="${2 * words}" lengthAdjust="spacingAndGlyphs" font-family="${NEON}" font-weight="700" font-size="26" letter-spacing="4" text-anchor="middle" fill="${fill}" stroke="${stroke}" stroke-width="6" stroke-opacity="0.5" stroke-linejoin="round" paint-order="stroke">${chaos.sign}</text>` +
    `</g></g>`
  )
}

// Where the button stands: at the front, between the keyboard and the corner,
// where the songs put people of their own.
const BUTTON_X = 930
const FLOOR = 218

// The button itself, and what it does when pressed: big and red, on a box that
// says not to touch it, with a slow glow that says the opposite. A press squashes
// it and sends a wave over the whole stage; while the chaos lasts it stays down
// and lit, and the box says it had said so. For the ten seconds before the song's
// own moment a glass bell covers it, so one chaos never runs into the next,
// until a small Claude takes it off and does what nobody should.
export function button(song: Song) {
  const climax = climaxAt(song)
  const closed = Math.max(0, climax - CHAOS)
  const pressed = onPress(song)
  const dome = (height: number, fill: string) => `<path d="M-27 -40a27 ${height} 0 0 1 54 0z" fill="${fill}"/>`
  const label = (y: number, text: string) => `<text y="${y}" textLength="58" lengthAdjust="spacingAndGlyphs">${text}</text>`
  return (
    `<defs><radialGradient id="casinoGlow"><stop stop-color="#ff4a3c"/><stop offset="1" stop-color="#ff4a3c" stop-opacity="0"/></radialGradient></defs>` +
    `<g transform="translate(${BUTTON_X} ${FLOOR})"><g pointer-events="none" font-family="${NEON}" font-weight="800" font-size="14" text-anchor="middle"><ellipse rx="44" ry="3" opacity="0.4"/>` +
    `<ellipse cy="-48" rx="54" ry="40" fill="url(#casinoGlow)"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.4;1;0.4" dur="1s" ${pressed} repeatCount="${CHAOS}"/></ellipse>` +
    `<g><animateTransform attributeName="transform" type="scale" values="1;1.15 0.7;0.95 1.1;1" dur="0.6s" ${pressed}/>` +
    box(-32, -40, 64, 5, '#2b2833') + box(-38, -36, 76, 36, '#ffc928') +
    `<path d="M-65 -33h64M-33 -3h64" transform="skewX(-45)" stroke="#17141c" stroke-width="5" stroke-dasharray="7 7"/>` +
    dome(9, '#ff5a45') + label(-20, "TE L'AVEVO") + `<text y="-8.5">DETTO!</text>` +
    `<g><set attributeName="visibility" to="hidden" ${pressed} dur="${CHAOS}s"/>${dome(22, '#d91c2b')}<path d="M-18 -47q3 -8 12 -10" fill="none" stroke="#ffc9c9" stroke-width="3"/>` +
    `${box(-31, -31, 62, 25, '#ffc928')}<text y="-20">NON</text>${label(-8.5, 'TOCCARE')}</g></g>` +
    `<path transform="translate(0 -220)" d="M-34 -37v-8a34 28 0 0 1 68 0v8zM-4 -73a5 5 0 1 1 8 0" fill="#d8f0ff" fill-opacity="0.2" stroke="#eaf7ff" stroke-width="2"><animateTransform attributeName="transform" type="translate" values="0 -220;0 0;0 0;30 -220" keyTimes="0;0.04;0.95;1" dur="${sec(climax - 0.6 - closed)}" begin="${sec(closed)}"/></path>` +
    culprit(climax) +
    `<g transform="translate(0 -46)" fill="none"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="1;50" dur="1.3s" ${pressed}/><circle r="21.2" stroke="#ff5a45" stroke-opacity="0.22" stroke-width="1.4"/><circle r="22" stroke="${GOLD}" stroke-width="0.25"/></g></g></g>` +
    `<rect id="casino" x="-40" y="-64" width="80" height="66" opacity="0" cursor="pointer"><title>Non toccare!</title><set attributeName="visibility" to="hidden" begin="casino.click;${sec(closed)};${sec(climax)}" dur="${CHAOS}s"/></rect></g>`
  )
}

// The small Claude who presses it when nobody else does: in from the right on
// tiptoe, stopping at each step, asking for silence; a look over its shoulder, a
// hop and the bell is gone, a leap and it lands on the button at the song's
// moment; the button springs back and throws it off, head over heels, and it
// runs for it. Before and after it is out of sight, past the edge.
function culprit(climax: number) {
  const from = climax - 4.2
  const end = from + 5.6
  // Where it is every fifth of a second, from the button.
  const path = '178 0;160 -9;142 0;142 0;124 -9;106 0;106 0;84 -9;62 0;62 0;62 0;62 0;62 0;62 0;62 0;62 -9;62 0;62 0;62 0;40 -62;12 -84;0 -49;0 -34;0 -54;34 -92;58 -62;72 0;125 0;178 0'
  // The whites of its eyes, on the side away from where it looks.
  const whites = `<path d="M2 1h1v1H2zM7 1h1v1H7z" fill="#fff"><animateTransform attributeName="transform" type="translate" values="-2 0;0 0" dur="1s" begin="${sec(from + 1.9)}" calcMode="discrete"/></path>`
  return (
    `<g transform="translate(178 0)"><animateTransform attributeName="transform" type="translate" values="${path}" dur="${sec(end - from)}" begin="${sec(from)}"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0 0 -16;360 0 -16" dur="0.6s" begin="${sec(from + 4.6)}"/>` +
    extra({ x: 0, feet: 0, u: 4, arms: box(-1.5, 2, 11, 1.5, ORANGE), front: whites, walk: { step: 0.1, begin: `${sec(from)};${sec(from + 3.6)}`, end: `${sec(from + 1.6)};${sec(end)}` } }) + `</g>` +
    `<g><set attributeName="visibility" to="hidden" begin="${sec(from + 3)}"/><path d="M-27 -58h54v20h-23l-6 6v-6h-25z" fill="#fff"/><text y="-43" font-size="17">zitti…</text></g></g>`
  )
}
