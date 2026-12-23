import type { Scenery } from '../draw'
import { box, extra, grow, lap, MONO, n1, NEON, ORANGE, random, sec, shift, wordAt } from '../draw'
import type { Song } from '../song'

// The scenery of work well done: a monitor where code is written line by line
// until a green check, a kanban board whose notes move to "done", and a cup of
// coffee for the singer. The code is typed big on the wall too, a line with
// each line sung, and stamped when it is done; a small Claude sweeps the last
// bug off the stage and rests when the song tells him to, and the bug comes back.
// In the last line the monitor turns into a rocket: he runs, jumps on and rides
// it across the stage into the board. The wall opens on the night, and there he
// is, on the moon.

const GREEN = '#3fb950'

const DEFS = `<defs>
<radialGradient id="codiceGlow"><stop offset="0" stop-color="#7ee787" stop-opacity="0.85"/><stop offset="1" stop-color="#7ee787" stop-opacity="0"/></radialGradient>
<linearGradient id="codiceScreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1117"/><stop offset="1" stop-color="#161b22"/></linearGradient>
<radialGradient id="codiceMoon"><stop offset="0" stop-color="#fff3c4" stop-opacity="0.75"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
<g id="codiceRocket">
<g><animateTransform attributeName="transform" type="scale" values="1 1;1.35 1.1;0.9 0.9;1.2 1" dur="0.16s" repeatCount="indefinite"/><path d="M -19 -5 L -36 0 L -19 5 Z" fill="#ffd166"/><path d="M -19 -3 L -28 0 L -19 3 Z" fill="#ff7b39"/></g>
<path d="M -13 -7 L -22 -15 L -17 -7 Z" fill="#ff6f91"/><path d="M -13 7 L -22 15 L -17 7 Z" fill="#ff6f91"/>
<path d="M -20 -7 L 10 -7 Q 24 -7 27 0 Q 24 7 10 7 L -20 7 Z" fill="#ece9f5" stroke="#b9b3cc" stroke-width="1"/>
<path d="M 15 -6.6 Q 24 -6 27 0 Q 24 6 15 6.6 Z" fill="#ff6f91"/>
<circle r="5" fill="#0d1117" stroke="#8b8fa3" stroke-width="1.5"/><path d="M -2.6 0 L -0.8 1.9 L 2.7 -2.1" stroke="#3fb950" stroke-width="1.5" fill="none" stroke-linecap="round"/>
</g>
<g id="codiceHelmet"><circle cx="4" cy="2.2" r="5.3" fill="#cfe8ff" fill-opacity="0.14" stroke="#f2f7ff" stroke-width="0.6"/><path d="M 0.5 0.2 Q 1.6 -1.8 4 -2" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round"/></g>
<g id="codiceAstronaut">${box(-1.6, 2.6, 1.8, 3.4, '#ece9f5')}<use href="#codiceFriend"/><use href="#codiceHelmet"/>${box(-1.6, 3, 1.6, 1.5, ORANGE)}
<g><animateTransform attributeName="transform" type="rotate" values="0 8 3;-24 8 3;0 8 3" dur="0.9s" repeatCount="indefinite"/><path d="M 7.6 3.6 L 10.6 -0.6 L 11.8 0.4 L 8.8 4.6 Z" fill="${ORANGE}"/></g></g>
</defs>`

// ---------- the rocket's timeline ----------

// The monitor turns into the rocket at the last line, which runs its engine for
// two beats and flies into the board as the closing words light up.
const launchAt = (song: Song) => song.lines[5]?.start ?? song.outroAt - 8 * song.beat
const takeOffAt = (song: Song) => launchAt(song) + 2 * song.beat
const boomAt = (song: Song) => song.outroAt

// ---------- the kanban board on the right-hand wall ----------

const NOTE_W = 16
const NOTE_H = 13
const NOTE_COLORS = ['#ffd166', '#ff6f91', '#7dd3fc', '#a7f3d0', '#c4b5fd']
// Where each note waits, and where it ends up once done.
const TODO = [[614, 31], [634, 31], [614, 49], [634, 49], [614, 67]] as const
const DONE = [[660, 31], [680, 31], [660, 49], [680, 49], [660, 67]] as const

// One note moves to "done" in each of the first five lines of the song.
function doneAt(song: Song) {
  return song.lines.slice(0, 5).map((line, i) => (i < 3 ? line.start + 2 : line.start))
}

function board(song: Song) {
  const label = (x: number, text: string) =>
    `<text x="${x}" y="29" text-anchor="middle" font-family="${NEON}" font-weight="800" font-size="11.5" fill="#c9b8ff">${text}</text>`
  const times = doneAt(song)
  const notes = TODO.map(([x, y], i) => {
    const [dx, dy] = [(DONE[i]?.[0] ?? x) - x, (DONE[i]?.[1] ?? y) - y]
    const t = times[i] ?? song.finaleAt
    const color = NOTE_COLORS[i % NOTE_COLORS.length] ?? '#ffd166'
    // A small hop on the way across, then it stays; a green tick once there.
    const move = `<animateTransform attributeName="transform" type="translate" values="0 0;${n1(dx / 2)} ${n1(dy / 2 - 8)};${dx} ${dy}" dur="0.6s" begin="${sec(t)}" fill="freeze"/>`
    const tick =
      `<path d="M ${x + 10} ${y + 9} l 2 2 l 4 -5" stroke="${GREEN}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0">` +
      `<set attributeName="opacity" to="1" begin="${sec(t + 0.6)}" fill="freeze"/></path>`
    return (
      `<g>${move}<rect x="${x}" y="${y}" width="${NOTE_W}" height="${NOTE_H}" fill="${color}"/>` +
      box(x + 3, y + 3, 9, 1.2, '#00000055') +
      box(x + 3, y + 6, 6, 1.2, '#00000055') +
      `${tick}</g>`
    )
  }).join('')
  const gone = `<animate attributeName="opacity" to="0" begin="${sec(boomAt(song) + 0.05)}" dur="0.15s" fill="freeze"/>`
  return (
    `<g>${gone}<rect x="606" y="16" width="96" height="86" fill="#3a2a55"/><rect x="610" y="20" width="88" height="78" fill="#1c1830"/>` +
    `${label(632, 'DA FARE')}${label(677, 'FATTO')}<rect x="654" y="20" width="2" height="78" fill="#3a2a55"/>${notes}</g>`
  )
}

// ---------- the monitor beside the singer ----------

// The code typed on the screen: each line its indent and colored words (color, width).
const CODE: readonly (readonly [number, readonly (readonly [string, number])[]])[] = [
  [0, [['#ff7b72', 26], ['#d2a8ff', 40], ['#c9d1d9', 18]]],
  [12, [['#ff7b72', 20], ['#79c0ff', 34], ['#c9d1d9', 30]]],
  [12, [['#d2a8ff', 46], ['#a5d6ff', 52]]],
  [24, [['#ff7b72', 16], ['#c9d1d9', 28], ['#7ee787', 40]]],
  [24, [['#79c0ff', 38], ['#a5d6ff', 44]]],
  [12, [['#ff7b72', 30], ['#7ee787', 24]]],
  [0, [['#c9d1d9', 8]]],
]
const SCREEN = { x: 220, y: 314, w: 160, h: 110 }
const CODE_X = SCREEN.x + 8
const CODE_Y = SCREEN.y + 10
const LINE_STEP = 12

function code(song: Song) {
  // Typed from the first second until just before the bloom, as the song builds.
  const step = (song.bloomAt - 2.5) / (CODE.length - 1)
  let out = ''
  CODE.forEach(([indent, words], i) => {
    const begin = 1 + i * step
    let x = CODE_X + indent
    words.forEach(([color, width], j) => {
      out +=
        `<rect x="${x}" y="${CODE_Y + i * LINE_STEP}" width="0" height="5" rx="1" fill="${color}">` +
        `<animate attributeName="width" from="0" to="${width}" begin="${sec(begin + j * 0.25)}" dur="0.3s" fill="freeze"/></rect>`
      x += width + 4
    })
  })
  // The cursor blinks where the last line ends, until the check.
  const last = CODE[CODE.length - 1]
  const cursorX = CODE_X + (last?.[0] ?? 0) + (last?.[1].reduce((sum, [, w]) => sum + w + 4, 0) ?? 0)
  out +=
    `<rect x="${cursorX}" y="${CODE_Y + (CODE.length - 1) * LINE_STEP - 1}" width="4" height="7" fill="#c9d1d9">` +
    `<animate attributeName="opacity" values="1;0" dur="0.8s" calcMode="discrete" repeatCount="indefinite" end="${sec(song.finaleAt)}"/>` +
    `<set attributeName="visibility" to="hidden" begin="${sec(song.finaleAt)}" fill="freeze"/></rect>`
  return out
}

// The progress bar fills from the bloom to the finale.
function progress(song: Song) {
  const x = SCREEN.x + 12
  const y = SCREEN.y + SCREEN.h - 14
  const w = SCREEN.w - 24
  return (
    `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${sec(song.bloomAt)}" dur="0.4s" fill="freeze"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="none" stroke="#30363d" stroke-width="1.5"/>` +
    `<rect x="${x}" y="${y}" width="0" height="6" rx="3" fill="${GREEN}">` +
    `<animate attributeName="width" from="0" to="${w}" begin="${sec(song.bloomAt + 0.3)}" dur="${sec(song.finaleAt - song.bloomAt - 0.6)}" fill="freeze"/></rect></g>`
  )
}

// At the finale the code dims, the screen flashes green and a check appears.
function check(song: Song) {
  const cx = SCREEN.x + SCREEN.w / 2
  const cy = SCREEN.y + SCREEN.h / 2
  return (
    `<rect x="${SCREEN.x}" y="${SCREEN.y}" width="${SCREEN.w}" height="${SCREEN.h}" fill="${GREEN}" opacity="0">` +
    `<animate attributeName="opacity" values="0;0.45;0.12" dur="0.8s" begin="${sec(song.finaleAt)}" fill="freeze"/></rect>` +
    `<g transform="translate(${cx} ${cy})"><g transform="scale(0)">${grow(song.finaleAt + 0.1, 0.6)}` +
    `<animateTransform attributeName="transform" type="scale" values="1;1.12;1" dur="${lap(2 * song.beat)}" begin="${sec(song.finaleAt + 0.8)}" end="${sec(song.outroAt)}" repeatCount="indefinite"/>` +
    `<path d="M -30 2 L -10 22 L 32 -24" stroke="${GREEN}" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`
  )
}

function monitor(song: Song) {
  const glow =
    `<circle cx="300" cy="370" r="120" fill="url(#codiceGlow)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.5" begin="${sec(song.finaleAt)}" dur="1.5s" fill="freeze"/>` +
    `<animate attributeName="opacity" values="0.4;0.75;0.4" dur="${lap(2 * song.beat)}" begin="${sec(song.finaleAt + 1.5)}" end="${sec(launchAt(song))}" repeatCount="indefinite"/>` +
    `<animate attributeName="opacity" to="0" begin="${sec(launchAt(song))}" dur="0.3s" fill="freeze"/></circle>`
  const desk =
    `<ellipse cx="300" cy="545" rx="125" ry="7" fill="#000" opacity="0.3"/>` +
    `<rect x="196" y="476" width="12" height="69" fill="#5a3d30"/><rect x="392" y="476" width="12" height="69" fill="#5a3d30"/>` +
    `<rect x="180" y="466" width="240" height="12" rx="3" fill="#7a5442"/>`
  const stand = `<rect x="286" y="436" width="28" height="24" fill="#3b3b4a"/><rect x="252" y="458" width="96" height="9" rx="3" fill="#4a4a5c"/>`
  const body =
    `<rect x="${SCREEN.x - 16}" y="${SCREEN.y - 14}" width="${SCREEN.w + 32}" height="${SCREEN.h + 30}" rx="10" fill="#2b2b38"/>` +
    `<rect x="${SCREEN.x}" y="${SCREEN.y}" width="${SCREEN.w}" height="${SCREEN.h}" rx="3" fill="url(#codiceScreen)"/>` +
    `<circle cx="300" cy="${SCREEN.y + SCREEN.h + 8}" r="2.5" fill="${GREEN}"/>`
  // The code fades back for the check.
  const screen =
    `<g><animate attributeName="opacity" from="1" to="0.15" begin="${sec(song.finaleAt)}" dur="0.4s" fill="freeze"/>${code(song)}${progress(song)}</g>`
  // The monitor nods to the beat through the finale.
  const nod = `<animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="${lap(song.beat)}" begin="${sec(song.finaleAt)}" end="${sec(song.outroAt)}" repeatCount="indefinite"/>`
  // At the launch the monitor is gone in a flash, and the rocket stands in its place.
  const vanish = `<animate attributeName="opacity" to="0" begin="${sec(launchAt(song))}" dur="0.25s" fill="freeze"/>`
  const flash =
    `<circle cx="300" cy="370" r="0" fill="#fff6d8" opacity="0.9">` +
    `<animate attributeName="r" from="0" to="110" begin="${sec(launchAt(song))}" dur="0.5s" fill="freeze"/>` +
    `<animate attributeName="opacity" from="0.9" to="0" begin="${sec(launchAt(song))}" dur="0.5s" fill="freeze"/></circle>`
  return `${glow}${desk}<g>${nod}${vanish}${stand}${body}${screen}${check(song)}</g>${flash}`
}

// ---------- the code on the wall, behind the band ----------

// What the code says: a line of it for each line sung before the finale, its
// words in an editor's colors.
const [NAME, CALL, WORD, SIGNS, VALUE] = ['#79c0ff', '#d2a8ff', '#ff7b72', '#c9d1d9', '#7ee787']
const WALL_CODE: readonly (readonly (readonly [string, string])[])[] = [
  [['tutto', NAME], ['.pronto', CALL], [' = ', SIGNS], ['vero;', VALUE]],
  [['codice', NAME], ['.pulisci', CALL], ['();', SIGNS]],
  [['amico', NAME], ['.riposa', CALL], ['();', SIGNS]],
  [['finché', WORD], [' (ci sei) ', SIGNS], ['canto', CALL], ['(te);', VALUE]],
]
// The first letter's place, and how wide a letter is.
const WALL = { x: 112, y: 34, step: 20, size: 20, letter: 12.04 }

function typed(song: Song) {
  const lines = WALL_CODE.map((words, i) => {
    const line = song.lines[i]
    if (!line) return ''
    const y = WALL.y + i * WALL.step
    const letters = words.reduce((sum, [text]) => sum + text.length, 0)
    // A letter at a time: the same small step, added up; the cursor goes with it.
    const step = `by="${WALL.letter}" dur="0.09s" begin="${sec(line.start)}" repeatCount="${letters}" accumulate="sum" calcMode="discrete" fill="freeze"/>`
    let column = 0
    const texts = words
      .map(([text, color]) => {
        const x = WALL.x + (column + text.length - text.trimStart().length) * WALL.letter
        column += text.length
        return `<text x="${n1(x)}" y="${y}"${color === SIGNS ? '' : ` fill="${color}"`}>${text.trim()}</text>`
      })
      .join('')
    return (
      `<clipPath id="codiceLine${i}"><rect x="${WALL.x}" y="${y - 18}" width="0" height="24"><animate attributeName="width" ${step}</rect></clipPath>` +
      `<g clip-path="url(#codiceLine${i})">${texts}</g>` +
      `<rect x="${WALL.x}" y="${y - 16}" width="10" height="20" visibility="hidden"><animate attributeName="x" ${step}` +
      `<set attributeName="visibility" to="visible" begin="${sec(line.start)}" end="${sec(song.lines[i + 1]?.start ?? song.finaleAt)}"/></rect>`
    )
  }).join('')
  // Gone once it is stamped.
  const gone = `<animate attributeName="opacity" to="0" begin="${sec(song.finaleAt + 0.6)}" dur="0.5s" fill="freeze"/>`
  return `<g font-family="${MONO}" font-weight="700" font-size="${WALL.size}" fill="${SIGNS}" opacity="0.6">${gone}${lines}</g>`
}

// The two stamps of the finale, each as its word is sung: down on the wall from
// the front, on both sides of the band, until the launch. They are drawn in
// front, or what the chaos hangs on the wall would cover them.
function stamp(song: Song, word: string, nth: number, text: string, x: number, y: number, tilt: number, wide: number) {
  const t = wordAt(song, word, nth)
  if (t === undefined) return ''
  const w = wide + 72
  return (
    `<g transform="translate(${x} ${y}) rotate(${tilt})" visibility="hidden"><set attributeName="visibility" to="visible" begin="${sec(t)}" end="${sec(launchAt(song) + 0.5)}"/><g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${sec(t)}" dur="0.15s" fill="freeze"/>` +
    `<animate attributeName="opacity" to="0" begin="${sec(launchAt(song))}" dur="0.5s" fill="freeze"/>` +
    `<animateTransform attributeName="transform" type="scale" values="2.6;0.92;1" keyTimes="0;0.7;1" begin="${sec(t)}" dur="0.35s" fill="freeze"/>` +
    `<rect x="${-w / 2}" y="-27" width="${w}" height="54" rx="8" fill="#0d2416" fill-opacity="0.85" stroke="${GREEN}" stroke-width="4"/>` +
    `<path d="M ${-w / 2 + 14} 2 l 11 13 l 20 -29" stroke="#7ee787" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<text x="${-w / 2 + 56}" y="13" font-family="${NEON}" font-weight="800" font-size="36" letter-spacing="2" fill="#7ee787" textLength="${wide}" lengthAdjust="spacingAndGlyphs">${text}</text></g></g>`
  )
}

// ---------- the night the rocket opens in the wall ----------

// The moon rises where the board was, with the small Claude on top of it; the
// stars come out all along the wall, and some of them join up: it is a Claude.
const MOON = { x: 1002, y: 101, r: 38 }

function night(song: Song) {
  const at = boomAt(song) + 0.4
  const r = random(31)
  // Stars are dots of three paths, each path twinkling at its own pace.
  const stars = [2.2, 3, 4]
    .map((size, k) => {
      let dots = ''
      for (let i = 0; i < 20 - 4 * k; i++) dots += `M${Math.round(108 + r() * 850)} ${Math.round(24 + r() * 118)}h0`
      return `<path d="${dots}" stroke-width="${size}"><animate attributeName="opacity" values="1;0.4;1" dur="${n1(2.3 + k * 0.9)}s" repeatCount="indefinite"/></path>`
    })
    .join('')
  const bright = [[150, 104], [208, 36], [606, 66], [790, 40], [930, 122]].map(([x, y]) => `<use href="#sparkle" x="${x}" y="${y}"/>`).join('')
  const claude =
    `<g transform="translate(384 48) scale(9.5)"><path d="M0 0H8V2H10V4H8V8H7V6H6V8H5V6H3V8H2V6H1V8H0V4H-2V2H0Z" fill="none" stroke="#a9c8ff" stroke-width="0.16" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1">` +
    `<animate attributeName="stroke-dashoffset" from="1" to="0" begin="${sec(at + 1.2)}" dur="3s" fill="freeze"/></path>` +
    `<path d="M0 0h0M8 0h0M10 2h0M10 4h0M8 8h0M5 8h0M3 8h0M0 8h0M-2 4h0M-2 2h0" stroke-width="0.42"/><path d="M1.5 1.5h0M6.5 1.5h0" stroke="#ffd166" stroke-width="0.8"/></g>`
  const shooting =
    `<path d="M0 0L26 -9" stroke-width="2.4" opacity="0"><animateTransform attributeName="transform" type="translate" from="790 22" to="610 84" begin="${sec(at + 2.6)}" dur="0.9s"/>` +
    `<animate attributeName="opacity" values="0;1;0" begin="${sec(at + 2.6)}" dur="0.9s"/></path>`
  const { x, y, r: radius } = MOON
  const craters = [[-16, 2, 7], [12, 10, 5.5], [-4, 20, 4], [18, -12, 4]]
    .map(([cx = 0, cy = 0, cr]) => `<circle cx="${x + cx}" cy="${y + cy}" r="${cr}" fill="#e6d79a"/>`)
    .join('')
  const flag =
    `<path d="M ${x + 24} ${y - 26} v -34" stroke="#ece9f5" stroke-width="2.4"/>${box(x + 25, y - 60, 24, 15, GREEN)}` +
    `<path d="M ${x + 32} ${y - 53} l 3.5 4 l 6.5 -8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
  // Slow, as one hops up there.
  const hop = `<animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.2 0.6 0.5 1;0.5 0 0.8 0.4" dur="${lap(4 * song.beat)}" begin="${sec(at)}" repeatCount="indefinite"/>`
  return (
    `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${sec(at)}" dur="1.5s" fill="freeze"/>` +
    `<g stroke="#fff" stroke-linecap="round">${stars}${claude}${shooting}</g><g fill="#fff">${bright}</g>` +
    `<g><animateTransform attributeName="transform" type="translate" values="0 56;0 0" begin="${sec(at)}" dur="2s" calcMode="spline" keyTimes="0;1" keySplines="0.2 0.7 0.3 1" fill="freeze"/>` +
    `<circle cx="${x}" cy="${y}" r="${radius + 28}" fill="url(#codiceMoon)"/><circle cx="${x}" cy="${y}" r="${radius}" fill="#fdf3c4"/>${craters}${flag}` +
    `<g>${hop}<use href="#codiceAstronaut" transform="translate(${x - 22} ${y - radius - 31}) scale(4)"/></g></g></g>`
  )
}

// ---------- the small Claude in front of the stage ----------

// All of him inside what the camera sees when it is closest.
const FRIEND = { u: 4.6, feet: 216, rest: 684 }
// How long he takes to breathe in and out in his sleep.
const BREATH = 2.6

// He chases the last bug across the stage with a broom as the code comes out
// clean, sleeps on his feet while the song tells him to rest, wakes for the
// finale and jumps; at the launch he puts a helmet on and runs to the rocket.
// His body is the astronaut's too (see DEFS).
function friend(song: Song) {
  const clean = song.lines[1]?.start
  const rest = song.lines[2]?.start
  if (clean === undefined || rest === undefined) return ''
  const { u, feet, rest: stop } = FRIEND
  const [enter, sleep] = [clean - 0.4, rest - 0.2]
  const [launch, off] = [launchAt(song), takeOffAt(song)]
  const share = (t: number) => ((t - enter) / (off - enter)).toFixed(4)
  // Across to his place, then back to the rocket, low as he passes the singer's
  // mouth, the last steps a leap.
  const way =
    `<animateTransform attributeName="transform" type="translate" begin="${sec(enter)}" dur="${sec(off - enter)}" fill="freeze" ` +
    `values="-60 0;${stop} 0;${stop} 0;486 6;452 -62;426 -50" keyTimes="0;${share(sleep)};${share(launch + 0.15)};${share(off - 0.32)};${share(off - 0.14)};1"/>`
  const awake = `end="${sec(song.finaleAt)}"`
  const shown = (begin: number, end: number) => `<set attributeName="visibility" to="visible" begin="${sec(begin)}" end="${sec(end)}"/>`
  const jump = `<animateTransform attributeName="transform" type="translate" values="0 0;0 -3.4;0 0" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.2 0.6 0.5 1;0.5 0 0.8 0.4" dur="${lap(song.beat)}" begin="${sec(song.finaleAt)}" end="${sec(launch)}" repeatCount="indefinite"/>`
  const breath = `<animateTransform attributeName="transform" type="scale" values="1 0.86;1 0.96;1 0.86" dur="${BREATH}s" begin="${sec(sleep + 0.2)}" ${awake} repeatCount="indefinite"/>`
  const broom =
    `<g><set attributeName="visibility" to="hidden" begin="${sec(song.finaleAt)}"/>` +
    `<animateTransform attributeName="transform" type="rotate" values="12 9 2;-16 9 2;12 9 2" dur="${lap(song.beat)}" begin="${sec(enter)}" end="${sec(sleep)}" repeatCount="indefinite"/>` +
    `<path d="M 8.2 -1.4 L 12.4 6" stroke="#c98a5a" stroke-width="0.7"/><path d="M 11.4 5.6 L 13.4 4.6 L 16 8 H 11.2 Z" fill="#ffd166"/></g>`
  const arms = `<g>${shift('0 0;0 -2', song.beat, song.finaleAt, launch)}${box(-1.6, 2, 11.2, 1.6, ORANGE)}</g>`
  const closed = `<g visibility="hidden">${shown(sleep + 0.2, song.finaleAt)}${box(1, 0.9, 1, 0.8, ORANGE)}${box(6, 0.9, 1, 0.8, ORANGE)}</g>`
  const helmet = `<g visibility="hidden">${shown(launch, off)}<use href="#codiceHelmet"/></g>`
  const walk = { step: 0.14, begin: `${sec(enter)};${sec(launch + 0.15)}`, end: `${sec(sleep)};${sec(off)}` }
  // In the leap he gets as small as he is on the rocket.
  const farther = `<animateTransform attributeName="transform" type="scale" values="1;${(RIDER / u).toFixed(2)}" begin="${sec(off - 0.32)}" dur="0.32s"/>`
  const body =
    `<g transform="translate(0 ${feet}) scale(${u})"><g visibility="hidden">${shown(enter, off)}${jump}<g>${breath}${farther}` +
    `<g transform="translate(-4 -8)">${broom}${arms}<g id="codiceFriend">${extra({ x: 4, feet: 8, u: 1, walk, arms: '' })}</g>${closed}${helmet}</g></g></g></g>`
  const snore = [0, 1, 2]
    .map(k => {
      const time = `begin="${sec(sleep + 0.5 + k * 0.8)}" end="${sec(song.finaleAt - 0.4)}" dur="2.4s" repeatCount="indefinite"/>`
      return (
        `<text font-family="${NEON}" font-weight="800" font-size="${16 + 4 * k}" fill="#c9b8ff" opacity="0">Z` +
        `<animateTransform attributeName="transform" type="translate" values="${stop + 26} 177;${stop + 48} 151" ${time}` +
        `<animate attributeName="opacity" values="0;1;1;0" ${time}</text>`
      )
    })
    .join('')
  return `${bug(song, enter, sleep)}<g>${way}${body}</g>${snore}`
}

// The bug, a ladybird a broom ahead of him: it hops at every stroke, then it is
// off. Bugs come back: while he sleeps it hops in again, looks at him, gets up
// on his head and stays there, up and down with his breath, until he wakes with
// a jump and sends it flying.
function bug(song: Song, enter: number, sleep: number) {
  const { finaleAt, beat } = song
  const x = FRIEND.rest
  const gone = sleep + 1.8
  const again = (song.lines[3]?.start ?? finaleAt) - 1.5 * beat
  const there = again + 4 * beat
  const up = there + beat
  const way: [number, string][] = [
    [enter, '24 211'], [sleep, `${x + 84} 211`], [gone, '1110 211'], [again, '1110 211'], [there, `${x + 92} 211`],
    [up, `${x + 92} 211`], [up + 0.15, `${x + 70} 160`], [up + 0.28, `${x + 44} 143`], [up + 0.4, `${x + 16} 152`], [up + 0.5, `${x} 179`],
    [finaleAt, `${x} 179`], [finaleAt + 0.15, `${x + 28} 112`], [finaleAt + 0.35, `${x + 72} 68`], [finaleAt + 0.55, `${x + 116} 84`], [finaleAt + 0.75, `${x + 156} 146`], [finaleAt + 0.9, `${x + 186} 240`],
  ]
  const end = finaleAt + 0.9
  const legs = [-6, 0, 6].map(at => `M ${at} 0 v 4`).join(' ')
  return (
    `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${sec(enter)};${sec(again)}" end="${sec(gone)};${sec(end)}"/>` +
    `<animateTransform attributeName="transform" type="translate" values="${way.map(([, at]) => at).join(';')}" keyTimes="${way.map(([t]) => +((t - enter) / (end - enter)).toFixed(4)).join(';')}" begin="${sec(enter)}" dur="${sec(end - enter)}"/>` +
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -11;0 0;0 0" keyTimes="0;0.25;0.5;1" dur="${lap(beat)}" begin="${sec(enter + beat / 2)};${sec(again)}" end="${sec(gone)};${sec(there)}" repeatCount="indefinite"/>` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;0 3.6;0 0" dur="${BREATH}s" begin="${sec(sleep + 0.2 + BREATH / 2)}" end="${sec(finaleAt)}" repeatCount="indefinite"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0;540" begin="${sec(finaleAt)}" dur="0.9s"/>` +
    `<g transform="scale(1.35)"><animateTransform attributeName="transform" type="scale" values="-1.35 1.35;-1.35 1.35" begin="${sec(again)}" dur="0.1s" fill="freeze"/><path d="${legs}" stroke="#0d0a14" stroke-width="2"/><circle cx="11" cy="-4" r="5" fill="#0d0a14"/><path d="M -13 0 A 13 12 0 0 1 11 0 Z" fill="#f0484d"/>` +
    `<path d="M -7 -4 h 0 M 0 -8 h 0 M 5 -3 h 0" stroke="#0d0a14" stroke-width="4" stroke-linecap="round"/><circle cx="12.5" cy="-5" r="1.5" fill="#fff"/></g></g></g></g>`
  )
}

// ---------- the rocket's flight, over the whole stage ----------

// Stage coordinates: the screen's centre, where the rocket appears, and the board's.
const FROM = { x: 430, y: 152.6 }
const TO = { x: 1014, y: 59 }
const SAMPLES = 96
// The size of the small Claude on the rocket.
const RIDER = 3.4
// How far the flight bows up, how high its waves go, how many there are.
const ARC = 60
const WAVE = 18

// The flight as computed, not drawn by hand: a line from the screen to the
// board, bowed up over the band, with one wave every two beats it lasts; the
// first wave rises, so it clears the singer's arm as it leaves.
export function flight(song: Song) {
  const dur = boomAt(song) - takeOffAt(song)
  const waves = Math.max(1, Math.round(dur / (2 * song.beat)))
  const points: { x: number; y: number }[] = []
  for (let i = 0; i <= SAMPLES; i++) {
    const p = i / SAMPLES
    const x = FROM.x + (TO.x - FROM.x) * p
    const y = FROM.y + (TO.y - FROM.y) * p - ARC * Math.sin(Math.PI * p) - WAVE * Math.sin(2 * Math.PI * waves * p) * (1 - 0.4 * p)
    points.push({ x, y })
  }
  // Distance along the path at each point, for where the rocket is at a time.
  const along = [0]
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!
    const b = points[i]!
    along.push(along[i - 1]! + Math.hypot(b.x - a.x, b.y - a.y))
  }
  return { points, along, dur, start: takeOffAt(song), waves }
}

// It speeds up as it goes: the share of the path flown at a share of the time.
const ease = (t: number) => 0.3 * t + 0.7 * t * t

// Where the rocket is, `t` seconds into its flight.
function at(f: ReturnType<typeof flight>, t: number) {
  const total = f.along[f.along.length - 1] ?? 0
  const goal = ease(Math.min(1, Math.max(0, t / f.dur))) * total
  let i = 1
  while (i < f.along.length - 1 && (f.along[i] ?? 0) < goal) i++
  const a = f.points[i - 1]!
  const b = f.points[i]!
  const span = (f.along[i] ?? 0) - (f.along[i - 1] ?? 0)
  const k = span > 0 ? (goal - (f.along[i - 1] ?? 0)) / span : 0
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }
}

function rocket(song: Song) {
  const f = flight(song)
  const path = 'M ' + f.points.map(p => `${n1(p.x)} ${n1(p.y)}`).join(' L ')
  const steps = 12
  const keyTimes = Array.from({ length: steps + 1 }, (_, i) => (i / steps).toFixed(3)).join(';')
  const keyPoints = Array.from({ length: steps + 1 }, (_, i) => ease(i / steps).toFixed(3)).join(';')
  const first = f.points[1] ?? TO
  const tilt = n1((Math.atan2(first.y - FROM.y, first.x - FROM.x) * 180) / Math.PI)
  // Standing where the screen was, its engine running, until it takes off.
  const standing =
    `<g transform="translate(${FROM.x} ${FROM.y}) rotate(${tilt})" visibility="hidden">` +
    `<set attributeName="visibility" to="visible" begin="${sec(launchAt(song))}"/><set attributeName="visibility" to="hidden" begin="${sec(f.start)}"/>` +
    `<g transform="scale(0)">${grow(launchAt(song), 0.4)}<g>` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;0.9 0.4;-0.9 -0.4;0 0" dur="0.09s" begin="${sec(launchAt(song) + 0.4)}" repeatCount="indefinite"/>` +
    `<use href="#codiceRocket"/></g></g></g>`
  const flying =
    `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${sec(f.start)}"/><set attributeName="visibility" to="hidden" begin="${sec(boomAt(song))}"/>` +
    `<animateMotion path="${path}" begin="${sec(f.start)}" dur="${sec(f.dur)}" rotate="auto" calcMode="linear" keyTimes="${keyTimes}" keyPoints="${keyPoints}" fill="freeze"/>` +
    `<use href="#codiceAstronaut" transform="translate(-18 -19) scale(${RIDER})"/><use href="#codiceRocket"/></g>`
  // Puffs of smoke left behind where the rocket was, each fading where it is.
  let smoke = ''
  for (let t = 0.1; t < f.dur - 0.1; t += 0.14) {
    const p = at(f, t)
    const begin = sec(f.start + t)
    smoke +=
      `<circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="2" opacity="0"><animate attributeName="r" to="7" begin="${begin}" dur="1.1s"/>` +
      `<animate attributeName="opacity" values="0.55;0" begin="${begin}" dur="1.1s"/></circle>`
  }
  return `<g fill="#d8d3e8">${smoke}</g>${standing}${flying}`
}

// The rocket hits the board: a flash, a ring, and its notes flying out over
// the band, down to the floor.
function boom(song: Song) {
  const t = sec(boomAt(song))
  const r = random(41)
  let pieces = ''
  for (let i = 0; i < 15; i++) {
    const far = 70 - i * 40
    const up = 10 + r() * 50
    pieces +=
      `<rect x="-6" y="-5" width="${n1(8 + r() * 5)}" height="${n1(6 + r() * 4)}" fill="${NOTE_COLORS[i % NOTE_COLORS.length] ?? '#ffd166'}" opacity="0">` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;${n1(far * 0.6)} ${n1(-up)};${n1(far)} ${n1(90 + r() * 70)}" keyTimes="0;0.3;1" begin="${t}" dur="${n1(1.6 + r())}s"/>` +
      `<animate attributeName="opacity" values="1;1;0" keyTimes="0;0.7;1" begin="${t}" dur="1.6s"/></rect>`
  }
  return (
    `<g transform="translate(${TO.x} ${TO.y})">` +
    `<circle r="0" fill="#fff6d8" opacity="0"><animate attributeName="r" from="4" to="36" begin="${t}" dur="0.5s" fill="freeze"/>` +
    `<animate attributeName="opacity" values="1;0" begin="${t}" dur="0.5s" fill="freeze"/></circle>` +
    `<circle r="0" fill="none" stroke="#ffd166" stroke-width="3" opacity="0"><animate attributeName="r" from="6" to="52" begin="${t}" dur="0.7s" fill="freeze"/>` +
    `<animate attributeName="opacity" values="0.9;0" begin="${t}" dur="0.7s" fill="freeze"/></circle>` +
    `${pieces}</g>`
  )
}

// ---------- the coffee for the singer's hand ----------

const MUG = [
  '.........',
  '.........',
  '.........',
  '......W..',
  '.....W...',
  '......W..',
  '.....W.W.',
  '......W..',
  '.........',
  '....MMMMM',
  '..HHMMMMM',
  '..H.MOOOM',
  '..H.MMMMM',
  '..HHMMMMM',
  '....SMMMS',
]
const MUG_COLORS: Record<string, string> = { M: '#f4f1ea', H: '#e6e1d6', S: '#cfc8bd', O: '#cf7b5c', W: '#dcd8ee' }

export const CODICE: Scenery = {
  neon: ['TUTTO PRONTO', 'PER TE ♥'],
  defs: DEFS,
  wall: board,
  prop: monitor,
  gadget: { pixels: MUG, colors: MUG_COLORS },
  backdrop: song => typed(song) + night(song),
  overlay: song => stamp(song, 'fatto', 1, 'FATTO!', 232, 66, -7, 116) + stamp(song, 'pronto', 1, 'PRONTO!', 846, 62, 6, 146) + friend(song) + rocket(song) + boom(song),
}
