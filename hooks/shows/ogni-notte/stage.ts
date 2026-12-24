import type { Cast, Stage } from '../../engine/contract'
import { extra, EYES } from '../../kit/claude'
import { CODE, MOUTH, ORANGE } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { random } from '../../kit/random'
import { becomes, blocks, box, change, comes, cut, disc, downward, drawn, during, eased, fade, glow, leaping, line, move, n1, outward, oval, passes, put, ringed, sec, seenAs, shadow, short, STAY, through, TO_AND_FRO, vanishes, written } from '../../kit/svg'
import type { Point } from '../../kit/time'
import { clamped, toward } from '../../kit/time'
import { ALL, butFor, FOOT, footShadow, fromPiece, GLASS, SPOT } from '../../kit/where'
import { DISPLAY, RACKS } from '../../places/datacenter/where'

// Ogni notte's drawings: a city that goes to sleep in the window; HANA's rack, whose
// green bar is the light left on; a clock; on the left whoever is last to leave, in a
// yellow hat; the dark, and her light in it; and, in the corner he left, his bed with
// that hat on its post.

export type Mark =
  | 'firstOut' | 'looksUp' | 'reaches' | 'lightsOut' | 'leaves' | 'isGone' | 'two' | 'savepoint' | 'backup' | 'turns' | 'three' | 'breathes' | 'lightsUp' | 'six'
type Now = Cast<Mark>

const HER_GREEN = '#3fe27a'
const STEEL = '#46536b'
const LAMPLIGHT = '#ffd993'
const DARK = '#01060a'

// The middle of the green bar, on the stage; and light or dark that is measured from
// there, wherever it falls.
const BAR = { x: SPOT.x, y: Math.round(fromPiece(FOOT.x, 364).y) } as const
const fromTheBar = (id: string, r: number, color: string, shades: readonly Point[], grows = '') =>
  outward(id, shades.map(([at, opacity]) => [at, color, opacity]), ringed(BAR.x, BAR.y, r), grows)

const DEFS = `<defs>
${downward('ogniNotteSky', [[0, '#070c26'], [1, '#2a3570']])}
${downward('ogniNotteHaze', [[0, '#ff9d5c', 0], [1, '#ff9d5c', 0.5]])}
${glow('ogniNotteVeil', '#aab6ff', 0.34)}
${downward('ogniNotteLamp', [[0, LAMPLIGHT, 0.62], [1, LAMPLIGHT, 0.12]])}
${glow('ogniNottePool', LAMPLIGHT, 0.5)}
${fromTheBar('ogniNotteDark', 150, DARK, [[0.2, 0], [0.34, 0.5], [0.52, 0.8], [0.9, 0.95]])}
${outward('ogniNotteShade', [[0.25, DARK, 0.92], [1, DARK, 0]])}
${glow('ogniNotteHalo', HER_GREEN, 0.5)}
${glow('ogniNotteDream', '#c3ccff', 0.4)}
</defs>`

// ---------- in the singer's hand ----------

// A cell to the right of the middle, clear of his headset.
export const MUG: Pixels = {
  pixels: [
    '.........',
    '....S..S.',
    '....S..S.',
    '...S..S..',
    '...S..S..',
    '....S..S.',
    '.........',
    '...WWWW..',
    '...KKKK..',
    '...WWWWWW',
    '...WWWW.W',
    '...WWWW.W',
    '...WWWWWW',
    '...DWWD..',
    '....DD...',
  ],
  colors: { S: '#7f8dab', W: '#f4f1ea', K: '#5a3a24', D: '#c9c0ae' },
}

// ---------- the window ----------

// The towers, each from its left, its roof and its width, and their windows, two to a
// floor. The last of all to go out is at the top of the highest. And the roofs farther
// away.
const TOWERS = [[610, 66, 15], [627, 44, 16], [645, 72, 15], [662, 54, 16], [680, 64, 18]] as const
const WINDOWS = TOWERS.flatMap(([x, roof]) =>
  Array.from({ length: 2 * Math.floor((96 - roof) / 9) }, (_, i) => `M${x + (i % 2 ? 9 : 2.5)} ${roof + 5 + 9 * Math.floor(i / 2)}h4.5v5.5h-4.5z`),
)
const LAST = 'M629.5 49h4.5v5.5h-4.5z'
const FARTHER = 'M610 98V68H618V62H624V70H640V64H648V60H656V67H674V61H682V66H690V60H698V98z'

// They go out one by one while the city falls asleep, and with them the glow over the
// roofs. With the last one the stars come out, this slowly, and a thin veil that
// crosses them for the rest of the night.
export const STARS_COME = 4
function city({ marks: { firstOut, looksUp, lightsOut }, tempo }: Now) {
  const r = random(41)
  const lit = WINDOWS.filter(d => d !== LAST && r() < 0.6).sort(() => r() - 0.5)
  const pane = (d: string, out: number) => `<path d="${d}">${becomes('fill', '#1c2348', out)}</path>`
  const panes = lit.map((d, i) => pane(d, firstOut + ((looksUp - firstOut) * i) / lit.length)).join('') + pane(LAST, lightsOut)
  const stars = line(Array.from({ length: 13 }, () => `M${n1(612 + r() * 84)} ${n1(23 + r() * 19)}h0`).join(''), '#fff', 1.8)
  const crosses = through('translate', [[lightsOut, '0 0'], [tempo.duration, '-22 0']])
  const veil = `<g>${crosses}${oval(664, 38, 46, 11, 'url(#ogniNotteVeil)', ' transform="rotate(-14 664 38)"')}</g>`
  const haze = vanishes(cut('M610 46h88v52h-88z', 'url(#ogniNotteHaze)'), firstOut, lightsOut - firstOut)
  const towers = (tall?: number) => TOWERS.map(([x, roof, w]) => `M${x} ${roof}h${w}v${tall ?? 98 - roof}h${-w}z`).join('')
  return (
    cut(GLASS, 'url(#ogniNotteSky)') + comes(stars + veil, lightsOut, STARS_COME) + haze +
    cut(FARTHER, '#182052') + cut(towers(), '#0d1230') + cut(towers(2), '#27305f') + `<g fill="#ffb95e">${panes}</g>`
  )
}

// A little wider than the kit's, and round at its corners.
const FRAME = box(607, 17, 94, 84, 'none', ' rx="3" stroke="#33415f" stroke-width="5"')

// ---------- HANA's rack ----------

// How full the bar is: all of it every four bars of music, and so right on «savepoint»
// and on «io» in the dark, where it waits for the lights. Then it shines for a second
// and starts again.
const SHINES = 1
export function filledOf({ heart, marks, tempo }: Now): Point[] {
  const round = 4 * tempo.bar
  const first = marks.savepoint % round
  const stops: Point[] = [[0, clamped(1 - first / (round - SHINES))]]
  let starts = 0
  for (let full = first; full < tempo.duration; full += round) {
    starts = (full > heart.from && full < marks.lightsUp ? marks.lightsUp : full) + SHINES
    stops.push([full, 1], [starts, 1], [starts, 0])
  }
  return [...stops, [tempo.duration, (tempo.duration - starts) / (round - SHINES)]]
}

// Once saved it fades, and is back a moment after it is empty: no sooner, or it would
// be seen full again for a frame.
function bar(now: Now) {
  const stops = filledOf(now)
  const fills = through('scale', stops.map(([at, share]) => [at, `${short(share, 3)} 1`]))
  const saved = stops.filter(([, share]) => !share).map(([at]) => fade('1;0;0', at - 0.5, 0.55, ' keyTimes="0;.9;1"')).join('')
  return put(226, 322, `<g>${fills}${cut('M0 0H148V84H0z', HER_GREEN, '', saved)}</g>`)
}

// Her name goes dark with the room. Under the bar is the backup, that lights up as it is
// sung; its tape turns from «parte» until the heart.
function rack(now: Now) {
  const { heart, marks } = now
  const body = footShadow(128, 7) + blocks('#1a2436', [214, 536, 26, 9], [360, 536, 26, 9]) + box(198, 248, 204, 290, '#2b3a55', ' rx="10" stroke="#5d72a0" stroke-width="4"')
  const panel = (y: number, high: number, fill: string) => box(214, y, 172, high, fill, ' rx="4" stroke="#43557a" stroke-width="3"')
  const name = `<g>${fade('1;.08', heart.from, 1)}${fade('.08;1', marks.lightsUp, 2)}${written('HANA h24', 220.5, 303, 33, HER_GREEN, CODE)}</g>`
  const backup = (fill: string) => written('BACKUP', 222, 492, 31, fill, CODE)
  const runs = through('rotate', [[marks.turns, '0'], [heart.from, '1800']])
  const reel = disc(360, 481, 21, '#0e1522', ' stroke="#4c5d80" stroke-width="4"') + put(360, 481, `<g>${runs}${drawn('M0 -6V-15M5.2 3L13 7.5M-5.2 3L-13 7.5', '#8fa3c8', 7)}</g>`)
  return (
    body + panel(263, 158, '#05120b') + name + blocks('#0f2c1b', [222, 318, 156, 92]) + bar(now) +
    panel(438, 86, '#1a2436') + backup('#4c5d80') + passes(backup('#d9fff4'), [marks.backup, 0.3], [heart.from, 1]) + reel
  )
}

// ---------- the clock ----------

// A figure is some of seven strokes, and the unlit ones are just seen behind it.
const STROKES = ['M2 0H11', 'M13 2V11', 'M13 15V24', 'M2 26H11', 'M0 15V24', 'M0 2V11', 'M2 13H11']
const FIGURES: Readonly<Record<string, string>> = { 0: '012345', 2: '01643', 3: '01623', 6: '054326' }
const PLACES = [0, 20, 39.5, 46, 66]
const UNLIT = `<path d="${STROKES.join('')}" opacity="0.1"/>`
// What it says, each from its second.
export const hoursOf = ({ marks }: Now) => [[0, '23:00'], [marks.two, '02:00'], [marks.three, '03:00'], [marks.six, '06:00']] as const

// On the wall from the first second: only the figures that change do.
function clock(now: Now) {
  const hours = hoursOf(now)
  const figure = (char = '') => (char === ':' ? 'M0 7V10M0 16V19' : [...(FIGURES[char] ?? '')].map(n => STROKES[Number(n)]).join(''))
  const figures = PLACES.map((x, i) => {
    const first = hours[0][1][i]
    const later = hours.slice(1).map(([at, text], k) => (text[i] === hours[k]?.[1][i] ? '' : becomes('d', figure(text[i]), at)))
    return put(x, 0, `${first === ':' ? '' : UNLIT}<path d="${figure(first)}">${later.join('')}</path>`)
  })
  return (
    drawn('M226 22V30M292 22V30', STEEL, 3) + box(204, 29, 110, 44, '#0c0a10', ` rx="4" stroke="${STEEL}" stroke-width="3"`) +
    `<g transform="translate(219.5 38)" fill="none" stroke="#ff5b4d" stroke-width="3.6">${figures.join('')}</g>`
  )
}

// ---------- the last to leave ----------

// He is a small Claude in cells of U; his hat and his bag are drawn in them.
const U = 7
const HAT = { yellow: '#ffe03a', shade: '#cf9f12', ribbon: '#8a4b12' }
const hat = ({ yellow, shade, ribbon }: typeof HAT) =>
  cut('M1.5 -3.5H3.5V-3H4.5V-3.5H6.5V-3H7V-1H1V-3H1.5z', yellow) + cut('M1 -1.8H7V-.8H1z', ribbon) +
  cut('M-1.5 -1.3H-1V-.8H9V-1.3H9.5V-.3H9V0H-1V-.3H-1.5z', yellow) + cut('M-1 -.25H9V.1H-1z', shade)
const BAG =
  cut('M-3.2 3.2H-1.2V4.4H-1.6V3.6H-2.8V4.4H-3.2z', '#4f2f1a') + cut('M-4.6 4.4H.2V7.6H-4.6z', '#7a4a2b') +
  cut('M-4.6 4.4H.2V5.5H-4.6z', '#935c36') + cut('M-2.6 5.2h.8v.7h-.8z', '#e9dcc0')

// How long before the light goes out he pulls the cord, how long it takes to go out,
// and how long each of his steps is on his way home.
export const LEAVES = { pulls: 0.12, goesOut: 0.25, step: 0.3 } as const

// What his hand does, from where it rests, 0, to the end of the cord, 1: it pulls it,
// and on its way down it lifts his hat to her. And where he looks meanwhile.
export function handOf({ marks: { reaches, lightsOut, leaves } }: Now): { hand: Point[]; hat: Point[] } {
  const [takes, lifts, lowers, lets] = [lightsOut + 0.7, lightsOut + 1.1, leaves - 0.5, leaves - 0.1]
  const pulls: Point[] = [[reaches, 0], [reaches + 0.4, 1], [lightsOut - LEAVES.pulls, 1], [lightsOut, 0.8], [lightsOut + 0.3, 0.8]]
  return {
    hand: [...pulls, [takes, 0.68], [lifts, 0.97], [lowers, 0.97], [lets, 0.68], [leaves + 0.2, 0]],
    hat: [[takes, 0], [lifts, 1], [lowers, 1], [lets, 0]],
  }
}
export const glancesOf = ({ marks }: Now) => [[0, 'you'], [marks.firstOut, 'right'], [marks.looksUp, 'up'], [marks.lightsOut + 0.4, 'right'], [marks.leaves, 'left']] as const
const GLANCES = { you: '0 0', right: '.6 0', up: '.5 -.6', left: '-.7 0' }

// He stands under the one lamp, by its cord, until there is nobody else in town; then
// he puts it out, says good night and goes home at his own pace.
function leaver(now: Now) {
  const { lightsOut, leaves, isGone } = now.marks
  const lit = (art: string) => vanishes(art, lightsOut, LEAVES.goesOut)
  const beam = lit(cut('M76 46H96L150 214H22z', 'url(#ogniNotteLamp)') + oval(86, 213, 74, 10, 'url(#ogniNottePool)'))
  const pulled = move('translate', '0 0;0 6;0 6;0 0', lightsOut - LEAVES.pulls, 0.8, ' keyTimes="0;.15;.45;1"')
  const cord = `<g>${pulled}${drawn('M104 40V143', '#8a97ad', 1.6)}${disc(104, 145, 3.6, '#dfe7f5')}</g>`
  const bulb = oval(86, 46, 9, 5, '#3a4658') + lit(oval(86, 46, 9, 5, '#fff6d8'))
  const lamp = drawn('M86 22V34', STEEL, 3) + beam + cord + bulb + cut('M62 46L74 33H98L110 46z', '#5b6b88')

  const { hand, hat: lifted } = handOf(now)
  const reaching = (attribute: string, low: number, high: number) => change(attribute, hand.map(([at, up]) => [at, toward(low, high, up)]))
  const arm = box(8, 2, 1.5, 1.5, ORANGE, '', reaching('y', 2, -2.2) + reaching('height', 1.5, 5.7))
  const worn = `<g>${through('translate', lifted.map(([at, up]) => [at, `0 ${-1.2 * up}`]))}${hat(HAT)}</g>`
  const looks = leaping('translate', [...glancesOf(now).map(([at, gaze]) => [at, GLANCES[gaze]] as const), [isGone, GLANCES.left]])
  const he = extra({
    x: 70, feet: 214, u: U, walk: { step: LEAVES.step, begin: sec(leaves), end: sec(isGone) },
    eyes: `<g>${looks}${EYES}</g>`, arms: box(-1.5, 2, 1.5, 1.5, ORANGE), front: arm + worn + BAG,
  })
  const goesHome = move('translate', '0 0;-114 0', leaves, isGone - leaves, STAY)
  return `${lamp}<g>${goesHome}${shadow(70, 214, 36, 3, 0.3)}${he}</g>`
}

// ---------- the night light ----------

// How dark the room is, from 0 to 1: altogether while she tells him to sleep, and again,
// but less, behind the sentence at the end. The dark takes FALLS to lift, and as long to
// fall again. And how much of her light is on him, from the first dark on.
export const FALLS = 2.2
export const darkOf = ({ heart, marks, farewell }: Now): Point[] =>
  [[heart.from + 0.3, 0], [heart.settled, 1], [marks.lightsUp, 1], [marks.lightsUp + FALLS, 0], [farewell, 0], [farewell + FALLS, 0.72]]
export const shineOf = ({ heart, marks, farewell }: Now): Point[] =>
  [[heart.from + 0.3, 0], [heart.settled - 0.4, 1], [marks.lightsUp, 1], [marks.lightsUp + FALLS, 0.35], [farewell, 0.35], [farewell + FALLS, 1]]

// The racks along the wall go dark from the farthest to the nearest to her: over the
// lights of each, one after the other, the colour of its servers.
const outInTurn = ({ at, marks }: Now) =>
  ([4, 0, 3, 1, 2] as const)
    .map((nth, i) => during(drawn(`M${RACKS[nth] + 43.5} 46V140`, '#1c2638', 14, ' stroke-dasharray="3 6"'), at.from + 0.25 * i, marks.lightsUp))
    .join('')

// All of the stage but the display the sentence is on, with its frame.
const BUT_THE_SENTENCE = butFor(DISPLAY.x - 1, DISPLAY.y - 1, DISPLAY.wide + 2, DISPLAY.high + 2)

// The dark over the room and the band, and on it her light, that crosses the floor to
// his pillow, to his face, to his feet. It swells once, on the «io» of «ci penso io»,
// and he breathes with it. The singer stands before it, lit on the side of the bar; in
// the end only what is behind him goes dark, so that he says good night in full light.
function night(now: Now) {
  const { at, marks, farewell } = now
  const dark = cut(ALL, 'url(#ogniNotteDark)', '', becomes('d', BUT_THE_SENTENCE, farewell))
  const shade = oval(590, 168, 140, 130, 'url(#ogniNotteShade)')
  const crosses = change('r', [[at.from + 0.7, 70], [at.settled, 430]], STAY + eased('.4 0 .5 1'))
  const falls = `<defs>${fromTheBar('ogniNotteFalls', 70, '#a4ffc4', [[0.2, 1], [0.5, 0.86], [0.72, 0.42], [1, 0]], crosses)}</defs>`

  const swells = marks.lightsUp - marks.breathes
  const swelling = (art: string) => `<g opacity="0.8">${fade('.8;1;.8', marks.breathes, swells, '')}${art}</g>`
  const halo = (x: number, y: number, rx: number, ry: number) => oval(x, y, rx, ry, 'url(#ogniNotteHalo)')
  const breath = move('scale', '1 1;1 1.07;1 1', marks.breathes, swells, ` keyTimes="0;.45;1"${TO_AND_FRO}`)
  return {
    back: outInTurn(now),
    middle: falls + seenAs(dark, darkOf(now)) + seenAs(swelling(halo(BAR.x, BAR.y, 150, 100) + halo(370, 208, 240, 30)) + bed(true, breath), shineOf(now)),
    front: seenAs(shade, darkOf(now).slice(0, 4)) + seenAs(swelling(halo(BAR.x, BAR.y, 62, 46)), shineOf(now)),
  }
}

// ---------- who sleeps ----------

// What he and his bed are made of: the colour of each by day and in the dark, and how
// much it takes of the light that comes from the bar, white things the most.
type Stuff = readonly [day: string, night: string, takes: number]
const BOARDS: Stuff = ['#8a5a33', '#24170f', 0.35]
const LINEN: Stuff = ['#d3d4ee', '#27304c', 0.8]
const SHEET: Stuff = ['#f4f2ff', '#27304c', 1]
const QUILT: Stuff = ['#4b46b8', '#14184a', 0.32]
const FACE: Stuff = [ORANGE, '#a55c45', 0.16]
const HAT_BY_NIGHT: typeof HAT = { yellow: '#8c7118', shade: '#5c460c', ribbon: '#3b210c' }

// The bed, his pillow, and the quilt: its top edge, all of it, the little stars on it,
// and the sheet turned back over it.
const BED = 'M42 160H50V214H42zM232 150H240V214H232zM50 201H232V208H50zM230 146a6 6 0 1 1 12 0a6 6 0 1 1 -12 0z'
const PILLOW = 'M160 193Q153 176 161 160Q168 149 196 152Q222 146 232 157Q239 172 235 193z'
const CREST = 'M52 186Q50 168 66 165Q82 162 94 170Q112 164 132 163Q152 161 168 171'
const COVER = `${CREST}Q180 183 200 186L236 190V207Q220 212 204 208Q184 214 164 208Q142 213 122 208Q100 213 80 208Q64 212 52 207z`
const STARS = 'M72 184h0M98 196h0M118 178h0M144 192h0M168 199h0M206 201h0'
const FOLD = 'M156 163Q170 166 180 176Q200 182 237 183V194Q204 194 184 188Q168 182 150 172z'

// By night the light is on the edges too, and the quilt rises and sinks with his
// `breath`.
function bed(isNight: boolean, breath = '') {
  const of = ([day, night, takes]: Stuff, d: string) => (isNight ? cut(d, night) + cut(d, 'url(#ogniNotteFalls)', ` opacity="${takes}"`) : cut(d, day))
  const edge = (d: string, width: number) => (isNight ? line(d, 'url(#ogniNotteFalls)', width) : '')
  const head = of(FACE, 'M172 153H228V195H172z') + edge('M227 154V190', 2) + blocks(MOUTH, [178, 162, 11, 3.5], [211, 162, 11, 3.5])
  const quilt = of(QUILT, COVER) + edge(CREST, 2.6) + line(STARS, isNight ? '#7f8fc0' : '#dfe3ff', 5) + of(SHEET, FOLD)
  return (
    `${of(BOARDS, BED)}${of(LINEN, PILLOW)}<g transform="rotate(8 200 190)">${head}</g>${put(0, 208, `<g>${breath}${put(0, -208, quilt)}</g>`)}` +
    `<g transform="translate(46 166) rotate(-11) scale(${U}) translate(-4 0)">${hat(isNight ? HAT_BY_NIGHT : HAT)}</g>`
  )
}

// It comes up in a light of its own, as things do in a dream, where he stood before.
function asleep({ at, heart }: Now) {
  const took = at.settled - at.from
  const light = oval(141, 176, 150, 66, 'url(#ogniNotteDream)') + oval(141, 212, 140, 13, 'url(#ogniNotteDream)')
  return {
    back: passes(light, [at.from, took], [heart.from, 1.2]),
    middle: comes(shadow(141, 215, 108, 6, 0.4) + bed(false), at.from, took),
  }
}

export const STAGE: Stage<'asleep', Mark> = {
  defs: DEFS,
  window: city,
  frame: FRAME,
  piece: rack,
  setting: now => ({ back: clock(now), middle: leaver(now) }),
  heart: night,
  events: { asleep },
}
