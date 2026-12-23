import type { Scenery } from '../draw'
import { dropLights, FONT, GOLD, lap, lineAt, MONO, move, n1, ORANGE, random, sec, STAY, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The scenery of «La mia scrivania ha una scrivania». On the wall a screen
// shows how hard the PC works, a bar for each of its cores: low and restless
// in the verses, all of them full and red in the drops, with 100% over them
// («tutto il mio PC»). Beside the singer a desk with a lamp and a drawer, the
// PC under it, and on it a screen that shows the desk, whose screen shows the
// desk again, smaller each time: the second desk comes up at the first
// «scrivania» of the first refrain, the third at the second, the fourth when
// the last refrain starts; in the drops the screens light up on the beat and
// the PC's light turns red. A small flying-V guitar for the singer's hand.
// Behind the band a screen as large as the wall does the same with the whole
// stage. It comes on with «accendo lo schermo», on a night and then on the
// room, its things larger than life as each is sung, and a giant who looks for
// the answer through a lens; in the drops the band plays in it before a screen
// where the band plays, and the view falls into it without end, while a mouse
// pointer selects the players: «posso usare tutto il mio PC». Between the drops
// the PC's fan sings and screams on the wall and blows the notes away, windows
// open all over, and the other me says hello from the screen and plays the
// solo. When the music stops the PC, used whole, gives up: a blue screen, a puff
// of smoke, its cores flat.

const DEFS = `<defs>
<clipPath id="scrivaniaWall"><rect x="610" y="20" width="88" height="78"/></clipPath>
<radialGradient id="scrivaniaGlow"><stop offset="0" stop-color="#5ab4ff" stop-opacity="0.55"/><stop offset="1" stop-color="#5ab4ff" stop-opacity="0"/></radialGradient>
</defs>`

const RED = '#ff4f5e'

// ---------- the PC's cores on the wall ----------

const CORES = 8
function cores(song: Song) {
  const r = random(173)
  const lit = dropLights(song)
  const shown = `<set attributeName="visibility" to="visible" begin="${lit.on}" end="${lit.off}"/>`
  // The last drop is more than they can take: flat for good.
  const dead = sec(song.outroAt + 1)
  let bars = ''
  for (let k = 0; k < CORES; k++) {
    // Restless and low, each its own way; drawn upside down, they grow from the line they stand on.
    const heights = Array.from({ length: 5 }, () => 6 + Math.round(r() * 18))
    bars +=
      `<rect x="${n1(614 + k * 10.5)}" width="8" height="${heights[0]}">` +
      `<animate attributeName="height" values="${heights.join(';')}" dur="${n1(1.6 + r())}s" end="${dead}" calcMode="discrete" repeatCount="indefinite"/></rect>`
  }
  // Full and red in the drops.
  const full = Array.from({ length: CORES }, (_, k) => `M${614 + k * 10.5} 36h8v56h-8z`).join('')
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#2a2d36"/>` +
    `<g clip-path="url(#scrivaniaWall)"><rect x="610" y="20" width="88" height="78" fill="#0b1020"/>` +
    `<g font-family="${MONO}" font-weight="700" font-size="12.5"><text x="614" y="32.5" fill="#7fd4ff">CPU</text>` +
    `<text x="694" y="32.5" text-anchor="end" fill="${RED}" visibility="hidden">100%${shown}</text></g>` +
    `<g transform="translate(0 92)scale(1 -1)" fill="#4fd8a0"><g>${move('scale', '1 1;1 .06', 0.5, dead, STAY)}${bars}</g></g><path d="${full}" fill="${RED}" visibility="hidden">${shown}</path></g>`
  )
}

// ---------- the desk in the desk ----------

// The desk as drawn at full size: from x 150 to 450, its screen at 200..400 × 290..410.
const SCREEN = { x: 208, y: 298, w: 184, h: 104 }
const SCENE = { x: 150, y: 290, w: 300, h: 255 }
// How much smaller each desk is in the screen of the one before it, and where it stands there.
const S = Math.min(SCREEN.w / SCENE.w, SCREEN.h / SCENE.h)
const INNER = {
  x: SCREEN.x + (SCREEN.w - SCENE.w * S) / 2 - SCENE.x * S,
  y: SCREEN.y + (SCREEN.h - SCENE.h * S) - SCENE.y * S,
}
const DEPTH = 4

// When each smaller desk comes up: at the first refrain's two «scrivania», and as the last refrain starts.
function shownAt(song: Song) {
  const refrain = song.lines.find(line => line.start >= song.finaleAt - 0.01)
  const words = (refrain?.syls ?? []).filter(s => s.text === 'scri').map(s => s.start)
  const last = dropLights(song).spans.at(-1)?.[0] ?? song.finaleAt
  return [words[0] ?? song.finaleAt, words[1] ?? song.finaleAt + 2 * song.beat, Math.max(last, (words[1] ?? 0) + song.beat)]
}

// When the PC has been used whole, and gives up: with the last beat of the last drop.
const crashAt = (song: Song) => song.outroAt + 0.1

// The desk itself, drawn once: every smaller one is the same.
function desk(song: Song) {
  const lit = dropLights(song)
  const top = 440
  // The screen, lit up on the beat in the drops.
  const screen =
    `<rect x="200" y="290" width="200" height="120" rx="6" fill="#1b1e26"/>` +
    `<rect x="${SCREEN.x}" y="${SCREEN.y}" width="${SCREEN.w}" height="${SCREEN.h}" fill="#0b1020">` +
    `<animate attributeName="fill" values="#24407a;#0b1020" dur="${lap(song.beat)}" begin="${lit.on}" end="${lit.off}" calcMode="discrete" repeatCount="indefinite"/></rect>` +
    `<rect x="292" y="410" width="16" height="26" fill="#2a2d36"/><rect x="262" y="434" width="76" height="6" rx="2" fill="#2a2d36"/>`
  // The desk: its top, its legs, a drawer, a lamp.
  const table =
    `<rect x="150" y="${top}" width="300" height="12" rx="2" fill="#8a5a3a"/>` +
    `<rect x="160" y="${top + 12}" width="14" height="93" fill="#6e4630"/><rect x="426" y="${top + 12}" width="14" height="93" fill="#6e4630"/>` +
    `<rect x="178" y="${top + 12}" width="92" height="30" fill="#7a4e34"/><rect x="214" y="${top + 24}" width="20" height="5" rx="2" fill="#d9b26a"/>` +
    `<rect x="160" y="${top - 6}" width="34" height="6" rx="2" fill="#3a3f4a"/><path d="M 177 ${top - 6} L 168 ${top - 60} L 196 ${top - 84}" stroke="#3a3f4a" stroke-width="5" fill="none"/>` +
    `<path d="M 186 ${top - 96} L 214 ${top - 78} L 200 ${top - 66} Z" fill="#ffd166"/>`
  // The PC under the desk, its light green, red in the drops.
  const pc =
    `<rect x="340" y="465" width="60" height="80" rx="3" fill="#23262e"/><circle cx="370" cy="500" r="16" fill="#15171c" stroke="#3a3f4a" stroke-width="2"/>` +
    `<circle cx="352" cy="476" r="3" fill="#4fd8a0"><set attributeName="fill" to="${RED}" begin="${lit.on}" end="${lit.off}"/></circle>`
  const smoke =
    `<g transform="translate(372 470)"><g fill="#b9aecb" opacity="0"><animate attributeName="opacity" values="0;.9;.7;0" dur="2.6s" begin="${sec(crashAt(song))}"/>` +
    `${move('translate', '0 0;16 -190', 2.6, sec(crashAt(song)), STAY)}${move('scale', '.5;2.2', 2.6, sec(crashAt(song)), ' additive="sum"')}<path d="M-34 0a18 18 0 0 1 20-24 20 20 0 0 1 36 0 18 18 0 0 1 14 26q-34 18-70-2z"/></g></g>`
  return `<defs><g id="scrivaniaDesk">${table}${pc}${screen}${smoke}</g></defs>`
}

// A desk with the next one inside its screen.
function desks(song: Song, depth: number): string {
  const at = shownAt(song)[depth - 1]
  const cx = SCREEN.x + SCREEN.w / 2
  const cy = SCREEN.y + SCREEN.h / 2
  const inner =
    depth < DEPTH && at !== undefined
      ? `<g transform="translate(${n1(cx)} ${n1(cy)})"><g transform="scale(0)">` +
        `<animateTransform attributeName="transform" type="scale" values="0;1.15;1" dur="0.5s" begin="${sec(at)}" fill="freeze"/>` +
        `<g transform="translate(${n1(INNER.x - cx)} ${n1(INNER.y - cy)}) scale(${S.toFixed(4)})">${desks(song, depth + 1)}</g></g></g>`
      : ''
  return `<use href="#scrivaniaDesk"/>${inner}`
}

function scene(song: Song) {
  const lit = dropLights(song)
  const glow =
    `<circle cx="300" cy="350" r="150" fill="url(#scrivaniaGlow)" opacity="0">` +
    `<set attributeName="opacity" to="0.7" begin="${lit.on}" end="${lit.off}"/></circle>`
  return `${glow}<ellipse cx="300" cy="545" rx="160" ry="6" fill="#000" opacity="0.3"/>${desk(song)}${desks(song, 1)}`
}

// ---------- the stage on the screen on the stage ----------

const path = (fill: string, d: string, extra = '') => `<path fill="${fill}" d="${d}"${extra}/>`
const set = (attribute: string, to: string | number, begin: number, end?: number) =>
  `<set attributeName="${attribute}" to="${to}" begin="${sec(begin)}"${end === undefined ? '' : ` end="${sec(end)}"`}/>`
const loop = (end: string, step = '') => ` end="${end}"${step} repeatCount="indefinite"`
const STEP = ' calcMode="discrete"'
const fade = (to: 0 | 1, begin: number, dur = 0.5) => `<animate attributeName="opacity" to="${to}" begin="${sec(begin)}" dur="${sec(dur)}" fill="freeze"/>`
// What is said on the screen and in its windows.
const lettered = (content: string) => `<g text-anchor="middle" font-family="${FONT}" font-weight="800">${content}</g>`

// The big screen has the stage's own shape, K of its size, and stands at (150, 24):
// the screen seen in it is K of that, and so on, closing in on one point, AIM.
const K = 0.56
const BIG = 'x="150" y="24" width="605" height="126"'
const AIM = [150 / (1 - K), 24 / (1 - K)] as const
const LEVELS = 5

// The eyes and the crown of every Claude on the screen, its feet at the origin, in cells.
const FACE = `<g id="scrivaniaFace">${path('#000', 'M-3-7h1v1h-1zM2-7h1v1h-1z')}${path('#ff6f91', 'M-3.6-9h1.2v1h-1.2zM-.6-9h1.2v1h-1.2zM2.4-9h1.2v1h-1.2z')}</g>`

function screenDefs(song: Song) {
  const lit = dropLights(song)
  const me = (x: number, feet: number, u: number) => `<use href="#scrivaniaMe" transform="translate(${x} ${feet})scale(${u})"/>`
  return (
    `<defs><clipPath id="scrivaniaBig"><rect ${BIG}/></clipPath>` +
    // They hop in the verses and headbang in the drops, as the band does.
    `<g id="scrivaniaMe">${move('translate', '0 0;0 -.6', song.beat, sec(song.bassAt ?? 0), loop(sec(song.outroAt + 1), STEP))}${move('scale', '1 .7;1 1', song.beat, lit.on, loop(lit.off, STEP))}${path(ORANGE, 'M-4-8h8v2h2v2h-2v4h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1v-4h-2v-2h2z')}${FACE}</g>` +
    // The room, framed in blue light: the floor, the riser, the heart and the cores on the wall.
    `<g id="scrivaniaRoom"><path d="M5 5h1070v214H5z" fill="#1c2456" stroke="#5ab4ff" stroke-width="10"/>${path('#11163c', 'M10 150h1060v64H10z')}${path('#2f3a7c', 'M628 128h144v22H628z')}` +
    `<use href="#heart" transform="translate(69 32)scale(2.6)" fill="#ff4f86"/>${path(RED, 'M972 30h84v66h-84z')}</g>` +
    // The band: drums, bass, keys, the desk, and the singer in front.
    `<g id="scrivaniaBand">${me(700, 128, 7)}<circle cx="700" cy="116" r="16" fill="#f1e6f7"/>${me(280, 168, 7)}${path('#9b6fd6', 'M253 141l19-4 13 7-4 11-26 2z')}` +
    `${me(870, 168, 7)}${path('#f4f1ea', 'M830 142h80v9h-80z')}${path('#8a5a3a', 'M376 174h108v5h-6v35h-5v-35h-88v35h-5v-35h-4z')}${path('#5ab4ff', 'M394 122h72v42h-72z')}${me(540, 214, 10)}</g></defs>`
  )
}

function bigScreen(song: Song) {
  const drops = partsOf(song, 'drop')
  const [first, last] = [drops[0], drops.at(-1)]
  const [on, room, what] = [wordAt(song, 'schermo'), wordAt(song, 'stanza'), wordAt(song, 'che cosa')]
  const [peek, again] = [lineAt(song, 'guarda bene'), lineAt(song, 'un altro schermo')]
  if (!first || !last || on === undefined || room === undefined || what === undefined || peek === undefined || again === undefined) return ''
  // It opens from a line, as an old screen does, and closes the same way.
  const power =
    move('scale', '0 .02;1 .02;1 1', 0.7, `${sec(on)};${sec(again)}`, STAY) + move('scale', '1 1;1 .02;0 .02', 0.6, `${sec(first.end)};${sec(crashAt(song) + 2.8)}`, STAY)
  // Each room has the next one on its wall; from the second on they come with the first refrain.
  const level = (k: number): string => {
    const next = k < LEVELS ? `<g transform="translate(150 24)scale(${K})">${level(k + 1)}</g>` : ''
    const shown = k === 1 ? `<g opacity="0">${set('opacity', 1, first.start)}${next}</g>` : next
    return `<use href="#scrivaniaRoom"/>${shown}<use href="#scrivaniaBand"/>`
  }
  // The fall into the screens: once one has grown to the size of the one around
  // it the picture is the same again, so the loop does not show.
  const steps = [0, 0.25, 0.5, 0.75, 1].map(t => (K ** -t).toFixed(3)).join(';')
  const turn = 2 * song.bar
  const fall = move('scale', steps, turn, [first.start, again, last.start].map(sec).join(';'), loop([first.end, again + turn, song.outroAt].map(sec).join(';')))
  // Before the room, the night; then a question, beside the singer's head, and a
  // giant who comes up to look for the answer: left, right, and through the lens
  // in his hand at the second «guarda bene».
  const night =
    `<g>${fade(0, room)}<rect ${BIG} fill="#0b1238"/><circle cx="222" cy="66" r="24" fill="#fdf3c4"/><circle cx="234" cy="59" r="20" fill="#0b1238"/>` +
    `${path('#fff', 'M300 48h3v3h-3zM352 84h3v3h-3zM604 78h3v3h-3zM640 112h3v3h-3zM690 44h3v3h-3zM180 116h3v3h-3zM480 82h3v3h-3z')}</g>`
  const ask = `<text x="614" y="114" font-size="74" fill="${GOLD}" stroke="#0b1238" stroke-width="7" paint-order="stroke" opacity="0">?${fade(1, what, 0.3)}${fade(0, peek, 0.3)}</text>`
  const lens =
    `<g transform="translate(60 -156)"><g transform="scale(0)">${move('scale', '0;1.2;1', 0.4, sec(wordAt(song, 'guarda', 1) ?? peek), STAY)}<path d="M20 20l34 36" stroke="#8a5a3a" stroke-width="13"/>` +
    `<circle r="32" fill="#e9a17f" stroke="#c9d2e6" stroke-width="7"/>${path('#000', 'M-19-19h38v38h-38z')}${path('#fff', 'M-12-12h12v12h-12z')}</g></g>`
  const giant =
    `<g transform="translate(430 246)"><g transform="translate(0 220)">${move('translate', '0 220;0 0;-36 0;-36 0;24 0;0 0;0 0;0 0;0 220', first.start + 0.2 - peek, sec(peek), STAY)}` +
    `<use href="#scrivaniaMe" transform="scale(24)"/>${lens}</g></g>`
  const [x, y] = AIM.map(n1)
  return (
    `<g transform="translate(452 87)"><g transform="scale(0)">${power}<g transform="translate(-452 -87)"><path d="M145 19h615v131h-615z" fill="#0b0d14"/><g clip-path="url(#scrivaniaBig)">` +
    `<g transform="translate(${x} ${y})"><g>${fall}<g transform="translate(-${x} -${y})translate(150 24)scale(${K})">${level(1)}</g></g></g>` +
    `${giant}${otherMe(song)}<rect ${BIG} fill="#0b1440" opacity=".22"/>${night}${inTheRoom(song)}${ask}${hello(song)}${crash(song)}</g></g></g></g>`
  )
}

// The things of the room, larger than life as each is sung, the room dimmed behind them.
function inTheRoom(song: Song) {
  const line = song.lines.find(l => l.start === lineAt(song, 'lampada'))
  if (!line) return ''
  const thing = (word: string, x: number, drawn: string) => {
    const at = wordAt(song, word)
    return at === undefined ? '' : `<g transform="translate(${x} 124)"><g transform="scale(0)">${move('scale', '0;1.25;1', 0.35, sec(at), STAY)}${drawn}</g></g>`
  }
  return (
    `<g opacity="0">${fade(1, line.start - 0.3)}${fade(0, line.end)}<rect ${BIG} fill="#0b1238" opacity=".8"/>` +
    thing('sedia', 196, path('#d98f5a', 'M-24-76h10v36h40v10h-4V0h-8v-30h-30V0h-8z')) +
    thing('lampada', 392, path('#ffd166', 'M14-56L-8 0h52z', ' opacity=".35"') + `<path d="M-22-3h28M-10-3l-10-34 26-26" fill="none" stroke="#c9d2e6" stroke-width="6"/>${path('#ff6f91', 'M-2-68l12-12 20 22-26 8z')}`) +
    thing('cassetto', 608, path('#8a5a3a', 'M-32-66h64V0h-64z') + path('#b77a4e', 'M-27-61h54v16h-54zM-27-19h54v14h-54z') + path('#d99a66', 'M-34-42h68v20h-68z') + path(GOLD, 'M-6-55h12v4h-12zM-6-34h12v5h-12zM-6-14h12v4h-12z')) +
    `</g>`
  )
}

// The other me, as tall as the screen: up from below at his line, waving; the
// solo is his, on a flying V held the other way round, as in a mirror; down
// again when the band calls.
function otherMe(song: Song) {
  const up = wordAt(song, 'un altro me')
  const solo = partsOf(song, 'verse').at(-1)
  if (up === undefined || !solo) return ''
  const skin = (d: string) => path(ORANGE, d, ' stroke="#11163c" stroke-width=".35"')
  const arm = `<g transform="translate(3.6 -5)"><g transform="rotate(62)">${move('rotate', '-52;-4;-52', 2 * song.beat, sec(up), loop(sec(solo.start)))}${skin('M-1-1h4v-.6h2.2v3.2h-2.2V1h-4z')}</g></g>`
  const bang = move('scale', '1 .84;1 1', 2 * song.beat, sec(solo.start), loop(sec(solo.end), STEP))
  const guitar =
    `<g transform="translate(.8 -1.9)" visibility="hidden">${set('visibility', 'visible', solo.start, solo.end + 0.6)}<g>${move('rotate', '-74;-60;-74', song.beat, sec(solo.start), loop(sec(solo.end + 0.6)))}` +
    `${path('#ffe3b0', 'M-.4-6.6h.8v7h-.8z')}${path('#ff2f62', 'M0-1L-2.6 4.6-1 5.2 0 2.6 1 5.2 2.6 4.6zM-.8-8h1.6v1.6h-1.6z')}</g></g>`
  return (
    `<g transform="translate(320 142)"><g transform="translate(0 140)">${move('translate', '0 140;0 -8;0 0', 0.7, sec(up), STAY)}${move('translate', '0 0;0 140', 0.6, sec(solo.end), STAY)}` +
    `<g transform="scale(13)"><g>${bang}${arm}${skin('M-4-8h8v8h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1v-4h-2v-2h2z')}<use href="#scrivaniaFace"/>${path('#1a0f14', 'M-1.5-5h3v1.4h-3z')}${guitar}</g></g></g></g>`
  )
}

// What he says.
function hello(song: Song) {
  const ciao = wordAt(song, 'ciao')
  const solo = partsOf(song, 'verse').at(-1)
  if (ciao === undefined || !solo) return ''
  return (
    `<g transform="translate(264 62)"><g transform="scale(0)">${move('scale', '0;1.15;1', 0.4, sec(ciao), STAY)}${move('scale', '1;0', 0.3, sec(solo.start - 0.2), STAY)}` +
    `${path('#fff', 'M0 6L-14-4V-20q0-8-8-8h-68q-8 0-8 8v28q0 8 8 8h68q8 0 8-7z')}<text x="-56" y="4" font-size="30" fill="#1c2456">ciao!</text></g></g>`
  )
}

// Used whole, it gives up as PCs do, beside the band that bows.
const crash = (song: Song) =>
  `<g visibility="hidden">${set('visibility', 'visible', crashAt(song))}<rect ${BIG} fill="#1748b0"/><g fill="#fff"><text x="196" y="112" font-size="88">:(</text><text x="334" y="78" font-size="28">PC esaurito</text></g></g>`

// ---------- the fan, the windows, the pointer ----------

// The PC's fan as large as the wall, a Claude at its hub: he sings with it, then
// screams. Its blades are dark on dark: spinning fast, they never flash.
function fan(song: Song) {
  const [at, screams, end] = [lineAt(song, 'ventola'), wordAt(song, 'urla'), lineAt(song, 'finestre')]
  if (at === undefined || screams === undefined || end === undefined) return ''
  const blades = [72, 144, 216, 288].map(a => `<use href="#scrivaniaBlade" transform="rotate(${a})"/>`).join('')
  return (
    `<g transform="translate(186 86)"><g transform="scale(0)">${move('scale', '0;1.1;1', 0.5, sec(at), STAY)}${move('scale', '1;1.2;1.12', 0.3, sec(screams), STAY)}${move('scale', '1.12;0', 0.4, sec(end), STAY)}` +
    `<g>${move('translate', '-2 1;2 -2;-1 -1;2 2', 0.16, sec(screams), loop(sec(end), STEP))}<rect x="-62" y="-62" width="124" height="124" rx="10" fill="#343b4d" stroke="#59647f" stroke-width="3"/><circle r="58" fill="#171c2b"/>` +
    `<g fill="#41547c">${move('rotate', '0;360', 1.8, sec(at), loop(sec(screams)))}${move('rotate', '0;360', 0.45, sec(screams), loop(sec(end + 0.4)))}<path id="scrivaniaBlade" d="M0-8C22-14 32-38 14-54 2-58-10-55-16-48 2-38-2-22-10-4z"/>${blades}</g>` +
    `<g fill="none" stroke="#7f8cab" stroke-width="3"><circle r="40"/><circle r="58"/></g>${path(ORANGE, 'M-24-18h48v36h-48z')}${path('#000', 'M-18-12h6v6h-6zM12-12h6v6h-6z')}` +
    `<rect x="-7" y="0" width="14" height="5" fill="#1a0f14">${set('height', 15, screams)}</rect></g></g></g>`
  )
}

// The wind of the scream, across the whole stage, under the sign and over the
// singer's head: it takes the notes with it.
function wind(song: Song) {
  const screams = wordAt(song, 'urla')
  if (screams === undefined) return ''
  const blow = (values: string, dur: number, content: string) => `<g transform="translate(-700)">${move('translate', values, dur, sec(screams), '')}${content}</g>`
  const note = (x: number, y: number, tilt: number, glyph: string) => `<text transform="translate(${x} ${y})rotate(${tilt})">${glyph}</text>`
  return (
    blow('240 0;1700 -10', 1.5, '<path d="M0 62h150M-90 88h120M60 112h170M-140 140h130M20 176h140M-420 74h150M-520 96h170M-380 126h130M-460 160h150" stroke="#cfe8ff" stroke-width="3" stroke-linecap="round" opacity=".6"/>') +
    blow('240 0;700 -12;1200 -30', 1.4, `<g font-size="36" fill="${GOLD}">${note(0, 118, 14, '♫')}${note(90, 98, -18, '♪')}${note(170, 126, 24, '♪')}${note(250, 104, -10, '♫')}</g>`)
  )
}

// A hundred windows, or as many as the wall holds, stack upon stack; by «aperte»
// there is one more, to say it.
const STACKS = [[106, 22], [646, 70], [312, 58], [792, 34], [200, 70], [540, 66], [222, 3], [846, 72], [424, 64]] as const
function windows(song: Song) {
  const [at, full, close] = [lineAt(song, 'finestre'), wordAt(song, 'aperte'), lineAt(song, 'un altro schermo')]
  if (at === undefined || full === undefined || close === undefined) return ''
  const shown = (t: number) => `visibility="hidden">${set('visibility', 'visible', t)}`
  return (
    `<defs><g id="scrivaniaWindow"><path d="M0 0h92v58H0z" fill="#c3d2ea" stroke="#16223f" stroke-width="2"/>${path('#2f6fd0', 'M1 1h90v13H1z')}${path(RED, 'M76 3h11v9H76z')}${path('#7d93b8', 'M8 22h56v5H8zM8 32h74v5H8zM8 42h40v5H8z')}</g>` +
    `<g id="scrivaniaStack"><use href="#scrivaniaWindow"/><use href="#scrivaniaWindow" x="11" y="8"/><use href="#scrivaniaWindow" x="22" y="16"/></g></defs>` +
    `<g>${fade(0, close, 0.4)}${STACKS.map(([x, y], i) => `<use href="#scrivaniaStack" x="${x}" y="${y}" ${shown(at + 0.2 + i * 0.15)}</use>`).join('')}` +
    `<g ${shown(full)}<path d="M655 8h230v62H655z" fill="#fff" stroke="#16223f" stroke-width="2"/>${path(RED, 'M656 9h228v14H656zM665 46a13 13 0 1 1 26 0a13 13 0 1 1-26 0')}` +
    `<text x="678" y="53" font-size="20" fill="#fff">!</text><text x="768" y="52" font-size="18" fill="#16223f">Troppe finestre!</text></g></g>`
  )
}

// «Posso usare tutto il mio PC»: a mouse pointer as tall as a head clicks on the
// players, one on each stressed word of the first refrain, and selects them all.
function pointer(song: Song) {
  const clicks = [wordAt(song, 'sare'), wordAt(song, 'sare', 1), wordAt(song, 'tutto il mio'), wordAt(song, 'pc')]
  const [from, to] = [clicks[0], clicks[3]]
  if (from === undefined || to === undefined || clicks.includes(undefined)) return ''
  const start = from - 0.8
  const dur = to + 1.4 - start
  // Where it clicks, and what that selects: the bass, the drums, the keys, the
  // singer, on the arm, clear of the face; it waits there a moment.
  const spots = ['404 150', '824 104', '944 140', '698 176']
  const frames = ['M236 100h112v76h-112z', 'M642 60h118v90h-118z', 'M826 102h90v76h-90z', 'M474 122h132v98h-132z']
  const stops: [number, string][] = [[start, '1200 260'], ...clicks.flatMap((t, i): [number, string][] => [[(t ?? 0) - 0.12, spots[i]!], [(t ?? 0) + (i === 3 ? 0.8 : 0.3), spots[i]!]]), [start + dur, '700 330']]
  const at = clicks.map(t => sec(t ?? 0)).join(';')
  return (
    `<g fill="none" stroke="#9fdcff" stroke-width="3" stroke-dasharray="10 6"><animate attributeName="stroke-dashoffset" values="16;0" dur="0.8s" begin="${sec(from)}" end="${sec(start + dur)}" repeatCount="indefinite"/>${frames.map((d, i) => `<path d="${d}" visibility="hidden">${set('visibility', 'visible', clicks[i] ?? 0, start + dur)}</path>`).join('')}</g>` +
    `<g transform="translate(-100)"><g>${move('translate', stops.map(s => s[1]).join(';'), dur, sec(start), ` keyTimes="${stops.map(([t]) => +((t - start) / dur).toFixed(3)).join(';')}"`)}` +
    `<circle fill="none" stroke="${GOLD}" stroke-width="5" opacity="0"><animate attributeName="r" values="6;38" dur="0.4s" begin="${at}"/><animate attributeName="opacity" values="1;0" dur="0.4s" begin="${at}"/></circle>` +
    `<path d="M0 0v48l11-10 9 20 10-4-9-20h15z" fill="#fff" stroke="#0b0d14" stroke-width="3" stroke-linejoin="round"/></g></g>`
  )
}

// ---------- a flying-V guitar for the singer's hand ----------

const FLYING_V = [
  'R.......R',
  'RR.....RR',
  '.RR...RR.',
  '..RRWRR..',
  '...RWR...',
  '....N....',
  '....N....',
  '....N....',
  '....N....',
  '....N....',
  '....N....',
  '....N....',
  '....H....',
  '.........',
  '.........',
]
const FLYING_V_COLORS: Record<string, string> = { R: '#d81b4f', W: '#f4f1ea', N: '#8a5a3a', H: '#2a2a2a' }

export const SCRIVANIA: Scenery = {
  neon: ['LA MIA SCRIVANIA', 'HA UNA SCRIVANIA'],
  defs: DEFS,
  wall: cores,
  prop: scene,
  backdrop: song => lettered(screenDefs(song) + bigScreen(song) + fan(song) + windows(song)),
  overlay: song => lettered(pointer(song) + wind(song)),
  gadget: { pixels: FLYING_V, colors: FLYING_V_COLORS },
}
