import type { Cast, Stage } from '../../engine/contract'
import { BRASS, CODE, GOLD, MOUTH, ORANGE } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { across, becomes, blocks, box, change, clip, comes, copy, cut, disc, downward, drawn, everUntil, fade, gently, JOINED, move, outward, oval, put, ROUND, SETTLING, shadow, short, STAY, through, until, vanishes, within, written } from '../../kit/svg'
import type { Point } from '../../kit/time'
import { ALL, asOnStage, BUT_THE_WINDOW, framed, GLASS, HEIGHT, SPOTLIGHT } from '../../kit/where'

// The drawings of «La mia scrivania ha una scrivania». In the window, how hard a
// computer works. The screen on the desk shows the stage the desk stands on, as it is
// at that very moment: the room, the singer, the desk, and on it the screen. So the
// view can fall into it, and come out on the same stage. On the wall there is what is
// found in a computer: its fan, a hundred windows, and in the last of them somebody
// just like him.

export type Mark =
  | 'screenLights' | 'roomShows' | 'lampLights' | 'allHoldStill' | 'works' | 'mouseIsTaken' | 'cools' | 'sings' | 'screams' | 'calms'
  | 'windowsClose' | 'greets' | 'plays' | 'leaves' | 'allWait' | 'allGiveUp' | 'worksAgain'
type Now = Cast<Mark>

// The computer's case, its edge, its keyboard and its mouse; and the wood of the table.
const CASE = '#20232c'
const EDGE = '#454b5a'
const PALE = '#dfe4f0'
const PLANK = '#a9683f'
// The room is the place's, in a blue night of its own that lies over the wall and the
// floor: its colour, and how strong it is.
export const [NIGHT, DARKER] = ['#12284a', 0.55] as const

// The glass of the screen on the desk, and that glass all of one colour.
const DISPLAY = { x: 364, y: 99, w: 112, h: 63 } as const
const displayIn = (fill: string) => box(DISPLAY.x, DISPLAY.y, DISPLAY.w, DISPLAY.h, fill)

// One of a hundred windows, with nothing in it: its bar, with a red button and two grey
// ones, a small somebody and a title; and its border.
const WINDOW =
  box(0, 0, 134, 92, '#c4cfe4') + box(0, 0, 134, 13, '#eef2fa') +
  box(121, 0, 13, 13, '#e23b44') + '<path d="M125 4l5 5m0 -5l-5 5" stroke="#fff" stroke-width="1.6"/>' + drawn('M96 7h6M109 4h5v5h-5z', '#4a566e', 1.3) +
  box(4, 4, 5, 5, ORANGE) + drawn('M13 6.5h34', '#a7b2c8', 2.6) +
  cut('M.5 .5h133v91H.5z', 'none', ' stroke="#2c3a5c"')

const DEFS = `<defs>
${clip('scrivaniaCells', 'M612 40h84v52h-84z')}
<clipPath id="scrivaniaGlass"><rect x="${DISPLAY.x}" y="${DISPLAY.y}" width="${DISPLAY.w}" height="${DISPLAY.h}" rx="1.5"/></clipPath>
${across('scrivaniaBlue', [[0, '#0d1c4a'], [0.55, '#2450a8'], [1, '#5a9be6']], ' x2="0.4" y2="1"')}
${outward('scrivaniaGlow', [[0.35, '#6db4ff', 0.65], [1, '#6db4ff', 0]])}
${downward('scrivaniaWarm', [[0, '#ffd98a', 0.7], [1, '#ffd98a', 0.1]])}
${across('scrivaniaVelvet', [[0, '#4d0a18'], [0.45, '#7d1128'], [1, '#99182f']], ' gradientUnits="userSpaceOnUse" x2="10" spreadMethod="reflect"')}
<path id="scrivaniaBlade" d="M-4 -9C-9 -26 -5 -40 6 -47A47 47 0 0 1 29 -37C16 -30 7 -21 6 -8z"/>
<g id="scrivaniaBlades" fill="#3b4869" stroke="#586894">${[0, 1, 2, 3, 4, 5, 6].map(i => copy('scrivaniaBlade', 0, 0, ` transform="rotate(${short((360 / 7) * i, 1)})"`)).join('')}<circle r="11"/></g>
<g id="scrivaniaWindow">${WINDOW}</g>
${downward('scrivaniaCold', [[0, '#10143a'], [1, '#2b3372']])}
${clip('scrivaniaOverThere', 'M2 13h130v69H2z')}
</defs>`

// ---------- in the singer's hand ----------

// Its cord hangs over it, with the plug at the end: he may use all of his computer, so
// he has pulled it out.
export const MOUSE: Pixels = {
  pixels: [
    '....CCC..',
    '...C...C.',
    '...C....C',
    '...C....C',
    '.LLCLL..C',
    'LLLDLLL.D',
    'LLLWLLL.D',
    'LLLWLLL.P',
    'LLLDLLL..',
    'DDDDDDD..',
    'LLLLLLL..',
    'LLLLLLL..',
    'LLLLLLL..',
    'SLLLLLS..',
    '.SSSSS...',
  ],
  colors: { C: '#98a1b6', D: '#5a6378', L: '#eef0f6', W: '#3f8ff0', P: GOLD, S: '#b9bfd0' },
}

// ---------- the window: how hard the computer works ----------

// Green while it has little to do, red in the refrains, once he may use it all; and
// amber on the way from one to the other, which takes as long every time.
export const [CALM, HARD] = ['#4fd8a0', '#ff4f5e'] as const
const TAKES = 0.8
const blending = (at: number, from: string, to: string): Point<string>[] => [[at, from], [at + TAKES / 2, '#ffc857'], [at + TAKES, to]]
export const heats = ({ marks, tempo }: Now) =>
  [blending(marks.works, CALM, HARD), blending(marks.cools, HARD, CALM), blending(marks.worksAgain, CALM, HARD), blending(tempo.outroAt, HARD, CALM)]
const heated = (attribute: 'fill' | 'stroke', now: Now) => heats(now).map(points => change(attribute, points)).join('')

// Its eight hearts, each a column of so many cells, and so many behind the busiest.
export const CELLS = 10
export const LAGS = [1, 0, 2, 0, 1, 2, 0, 1] as const
// How many cells of the busiest are lit, at each moment that matters: a few in the
// verses, now two more and now two less; in the refrains as many as it takes for all to
// be full; at the end none.
export function work({ marks, tempo }: Now) {
  const stops: Point[] = [[0, 3]]
  const goes = (at: number, cells: number) => stops.push([at, stops.at(-1)?.[1] ?? 0], [at + TAKES, cells])
  const verse = (from: number, to: number) => {
    for (let i = 0; from + i * 2 * tempo.bar < to - 1; i++) goes(from + i * 2 * tempo.bar, i % 2 ? 3 : 5)
  }
  verse(tempo.bassAt, marks.allHoldStill)
  goes(marks.works, CELLS + 2)
  verse(marks.cools, marks.leaves)
  goes(marks.worksAgain, CELLS + 2)
  goes(tempo.outroAt, 0)
  return stops
}

// The columns go up and down in the meter, from its foot at 92 to its top at 40, and
// thin lines cut them into cells. Over them it says 100% as long as all are full.
const INSIDE = '#0b1020'
const TALL = 5.2
function hearts(now: Now) {
  const { marks, tempo } = now
  const columns = (color: string, top: (lag: number) => number, tall: number) =>
    blocks(color, ...LAGS.map((lag, i) => [Number(short(614.5 + 10.2 * i)), top(lag), 8, tall] as const))
  const lit = `<g>${through('translate', work(now).map(([at, cells]) => [at, `0 ${short(-cells * TALL)}`]))}${columns('inherit', lag => 92 + lag * TALL, 90)}</g>`
  const gaps = Array.from({ length: CELLS - 1 }, (_, i) => `M611 ${short(40 + (i + 1) * TALL)}h86`).join('')
  const whileFull = ([[marks.works, marks.cools], [marks.worksAgain, tempo.outroAt]] as const).map(([from, to]) => becomes('visibility', 'visible', from + TAKES, to)).join('')
  return (
    cut(GLASS, INSIDE) + written('CPU', 614, 33.5, 12.5, '#7fd4ff', CODE) +
    written(`100%${whileFull}`, 694.5, 33.5, 12.5, HARD, `${CODE} text-anchor="end" visibility="hidden"`) +
    columns('#1a2440', () => 40, 52) + within('scrivaniaCells', `${heated('fill', now)}${lit}`, ` fill="${CALM}"`) +
    `<path d="${gaps}" stroke="${INSIDE}" stroke-width="1.3"/>`
  )
}
const FRAME = framed(CASE)

// ---------- the desk ----------

// The table, with a drawer under its top.
const TABLE =
  blocks('#7d4a2e', [352, 180, 5, 36], [481, 180, 5, 36], [361, 183, 48, 13]) + box(357, 180, 124, 3, '#5a3423') + box(380, 188, 10, 2.5, BRASS) +
  box(343, 175, 150, 5, PLANK) + box(343, 175, 150, 1.2, '#c98a5a')
// The screen, dark, on its foot, and the keyboard in front of it.
const SCREEN =
  cut('M414 164h12v9h9v2h-30v-2h9z', EDGE) + box(DISPLAY.x - 3.5, DISPLAY.y - 3.5, DISPLAY.w + 7, DISPLAY.h + 7, CASE, ` rx="3" stroke="${EDGE}"`) +
  displayIn('#090b12') + box(390, 172.6, 42, 2.4, PALE)

// Under the table the computer: its fan, and round that a ring of light, as green or as
// red as its hearts.
const computer = (now: Now) =>
  box(438, 181, 31, 34, CASE, ` rx="2" stroke="${EDGE}"`) +
  put(453.5, 199, disc(0, 0, 10, '#0a0d15', ` stroke="${CALM}" stroke-width="2"`, heated('stroke', now)) + copy('scrivaniaBlades', 0, 0, ' transform="scale(0.18)"'))

// The lamp, lit when it is sung: its light falls on the table, behind the screen.
const lampLight = ({ marks }: Now) => comes(cut('M351 137L361 129L402 175H344z', 'url(#scrivaniaWarm)'), marks.lampLights, 1.2)
const lamp = ({ marks }: Now) =>
  box(343, 172.5, 17, 2.5, EDGE) + drawn('M351 173L345 150L352 129', '#c7ccd8', 2, JOINED) +
  `<g transform="translate(351 128) rotate(-40)">${disc(0, 8, 3, '#6b5a3a', '', becomes('fill', '#fff3c4', marks.lampLights))}${cut('M-3 -5h6l1.5 4L8 8H-8L-4.5 -1z', BRASS)}</g>`

// The mouse is on the table, until he takes it.
const mouse = ({ marks }: Now) => until(drawn('M449 173.5q-6 -3 -12 0', EDGE, 1) + cut('M448 175q0 -4.5 5 -4.5t5 4.5z', PALE), marks.mouseIsTaken)

// How bright the light of the screen gets on the wall behind it, from which moment, and
// in how long: it swells while they all hold still and look at it, and both times it
// goes down as they move again; and at the end it swells once more, when the other
// lights go out.
const LIT = 0.6
export const shines = ({ marks, tempo }: Now) => [
  [marks.screenLights, LIT, 0.8], [marks.allHoldStill, 1, 3], [marks.works, LIT, 1],
  [marks.allWait, 1, 1.6], [marks.allGiveUp, LIT, 0.6], [tempo.outroAt, 1, 3],
] as const
const halo = (now: Now) =>
  oval(420, 130, 105, 75, 'url(#scrivaniaGlow)', ' opacity="0"', shines(now).map(([at, to, took], i, all) => fade(`${all[i - 1]?.[1] ?? 0};${to}`, at, took)).join(''))

// ---------- the stage on its screen ----------

// The part of the stage that is seen on the glass goes from here down to the front
// edge; and how much smaller it is there.
const SEEN = { x: 328, y: 68 } as const
const SMALL = DISPLAY.h / (HEIGHT - SEEN.y)
// The one point that is in the same place on the stage, on its screen, and on the
// screen's screen; and how many times larger the screen has to be for its frame to be
// out of sight, on the left, which is the last side it leaves by.
const AIM = { x: (DISPLAY.x - SMALL * SEEN.x) / (1 - SMALL), y: (DISPLAY.y - SMALL * SEEN.y) / (1 - SMALL) } as const
const NEAR = (1.05 * AIM.x) / (AIM.x - DISPLAY.x)

// Something in another size, as seen from that point: `attrs` say which, or `motion`
// how it gets there.
const [THERE, BACK] = [1, -1].map(side => `${short(side * AIM.x, 4)} ${short(side * AIM.y, 4)}`)
const sized = (art: string, attrs: string, motion = '') => `<g transform="translate(${THERE})"><g${attrs}>${motion}<g transform="translate(${BACK})">${art}</g></g></g>`
const onGlass = (art: string) => within('scrivaniaGlass', art)

// The stage's own parts, by the names it gives them; and the desk, without its picture.
const parts = (...names: string[]) => names.map(name => copy(`part-${name}`)).join('')
const DESK = copy('scrivaniaDesk')

// What is seen of the stage on the glass, `deep` screens one in the other: the room,
// the desk, and him in his light. A screen shines, so the wall in it is brighter than
// the stage's, and he and his desk stand out. In the last one there are only that wall,
// a table, and he.
const SHINE = cut(ALL, '#7f74ff', ' opacity="0.4"')
const HIS_LIGHT = cut(SPOTLIGHT, 'url(#beamWhite)', ' opacity="0.8"')
const LAST = displayIn('#4d3779') + box(370, 139, 58, 6, PLANK) + box(431, 121, 32, 32, ORANGE)
const stageOnGlass = (deep: number): string => {
  const picture = deep > 1 ? stageOnGlass(deep - 1) : LAST
  return onGlass(sized(parts('room') + SHINE + HIS_LIGHT + DESK + picture + parts('singer'), ` transform="scale(${short(SMALL, 5)})"`))
}

// The screen lights up on a blue night, from when and in how long; then the night goes
// up, how far at each moment, and there is the room.
export const lightsUp = ({ marks }: Now) => [marks.screenLights, 0.5] as const
export const rises = ({ marks }: Now): Point[] => [[marks.roomShows, 0], [marks.roomShows + 0.7, 1]]
function desk(now: Now) {
  const goesUp = gently('translate', rises(now).map(([at, up]) => [at, `0 ${-DISPLAY.h * up}`]), SETTLING)
  const night = comes(`<g>${goesUp}${displayIn('url(#scrivaniaBlue)')}</g>`, ...lightsUp(now))
  return asOnStage(
    `<g id="scrivaniaDesk">${halo(now)}${shadow(419, 216, 78, 3)}${lampLight(now)}${computer(now)}${TABLE}${SCREEN}${mouse(now)}${lamp(now)}</g>` +
    `<g visibility="hidden">${becomes('visibility', 'visible', now.marks.roomShows)}${stageOnGlass(2)}</g>${onGlass(night)}`,
  )
}

// ---------- the fall ----------

// How far into the screen the view is, from 0 to 1, `k` of the way through the fall: at
// one pace, but for a moment as it lets go and as it lands.
const MOMENT = 0.18
export const paceOf = (k: number) => (k < MOMENT ? k ** 2 / (2 * MOMENT) : k > 1 - MOMENT ? 1 - MOMENT - (1 - k) ** 2 / (2 * MOMENT) : k - MOMENT / 2) / (1 - MOMENT)

// Around the stage on the screen, beyond its edges: below it the dark; above it and at
// its sides the velvet of its drapes, with a hole as large as the stage.
const DARK = cut('M-900 200H2000V900H-900z', '#1c0a18')
const DRAPES = cut('M-900 -700H2000V222H-900zM0 0V222H1080V0z', 'url(#scrivaniaVelvet)') + drawn('M-900 220H0M1080 220H2000', BRASS, 4)

// The stage, and in its screen the same stage. In each instant the screen gets as many
// times larger as in the one before, until its frame is out of sight; and so does what
// is in it, until it is as large as the stage: and then it is the stage. The letters
// grow as drawings do: setting them anew at every size would take most of the time.
const INSTANTS = 24
function fall({ at }: Now) {
  const took = at.settled - at.from
  const growing = (size: (deep: number) => number) =>
    through('scale', Array.from({ length: INSTANTS + 1 }, (_, i) => [at.from + (i / INSTANTS) * took, short(size(paceOf(i / INSTANTS)), 6)]))
  const band = parts('back', 'sign', 'lights', 'players', 'middle')
  const outside = parts('room') + band + DESK + parts('singer', 'crowd')
  // What the small screen leaves out comes in as it gets larger; and it shines less and
  // less, until it is no screen any more.
  const inside =
    DARK + parts('room') + vanishes(SHINE, at.from, took) + vanishes(HIS_LIGHT, at.from, 0.5) +
    comes(band, at.from, 0.5) + parts('piece', 'singer', 'crowd') + DRAPES
  const glass = onGlass(sized(inside, '', growing(deep => SMALL ** (1 - deep) / NEAR ** deep)))
  return `<g text-rendering="geometricPrecision">${sized(outside + glass, '', growing(deep => NEAR ** deep))}</g>`
}

// ---------- the fan ----------

// How many times it has gone round, at each moment that matters: at leisure while it
// sings, much faster while it screams, then slower again. And its ring, that goes from
// green to red as the scream begins.
export function turned({ at, marks }: Now): Point[] {
  const sung = 0.4 * (marks.screams - marks.sings)
  const screamed = sung + 2.4 * (marks.calms - marks.screams)
  return [[marks.sings, 0], [marks.screams, sung], [marks.calms, screamed], [at.to, screamed + 0.7 * (at.to - marks.calms)]]
}
export const reddens = ({ marks }: Now): Point<string>[] => [[marks.screams, CALM], [marks.screams + 0.3, HARD]]

// The computer's own, as large as somebody now that everybody is in there: the wall
// opens round it like an eye, and shuts again. It is dark on dark, so that however fast
// it goes nothing flashes.
export const opens = ({ at }: Now): Point[] => [[at.from, 0], [at.settled, 1]]
export const shuts = ({ at }: Now): Point[] => [[at.to - 0.4, 1], [at.to, 0]]
const GRILLE = `<g fill="none" stroke="#76829f" stroke-width="1.6"><path d="M-37 -37L37 37M37 -37L-37 37"/><circle r="26"/><circle r="40"/><circle r="11" fill="#2c3650"/></g>`
function fan(now: Now) {
  const eye = gently('scale', opens(now), SETTLING) + gently('scale', shuts(now), SETTLING)
  const blades = `<g>${through('rotate', turned(now).map(([at, turns]) => [at, short(360 * turns, 1)]))}${copy('scrivaniaBlades')}</g>`
  const ring = disc(0, 0, 55, 'none', ` stroke="${CASE}" stroke-width="8"`) + disc(0, 0, 50.5, 'none', ` stroke="${CALM}" stroke-width="3"`, change('stroke', reddens(now)))
  return put(138, 88,
    `<clipPath id="scrivaniaHole"><circle r="52" transform="scale(0)">${eye}</circle></clipPath>` +
    `${within('scrivaniaHole', `${disc(0, 0, 52, '#0a0d15')}${blades}${GRILLE}`)}<g transform="scale(0)">${eye}${ring}</g>`)
}

// ---------- a hundred windows ----------

// One window is dragged up along the wall, by the mouse he has in his hand, and leaves
// itself behind at every step, as when the computer cannot keep up. Then they all shut,
// the oldest first, but the last; and in that one there is a room, in a colder light.
// Like any screen it has a light of its own, so it stands before that of the lamps.
export const STEPS = 26
// When the one it left at a step shuts, all of them within half a second; and from
// when, and in how long, the room comes.
export const shutsAt = ({ marks }: Now, step: number) => marks.windowsClose + (step / STEPS) * 0.5
export const roomComes = ({ marks }: Now) => [marks.windowsClose + 0.2, 0.6] as const
// How far it still is from its place, across and down, `k` of the way there.
export const wayOf = (k: number) => [1 - k, (1 - k) ** 1.5] as const
const [LEFT, TOP] = [62, 25]
const placeOf = (step: number) => {
  const [right, down] = wayOf(step / STEPS)
  return [Number(short(LEFT + 244 * right, 1)), Number(short(TOP + 34 * down, 1))] as const
}
const COLD_ROOM =
  box(2, 13, 130, 77, 'url(#scrivaniaCold)') +
  `<path d="M8 26H132M20 42H132M8 58H132" stroke="#4350a0" stroke-width="3"${ROUND} stroke-dasharray="0 24" opacity="0.6"/>` +
  box(2, 82, 130, 8, '#4a4f86') + box(2, 82, 130, 1.5, '#7078b8')
function windows(now: Now) {
  const { at, marks } = now
  const took = at.settled - at.from
  const trail = Array.from({ length: STEPS }, (_, i) =>
    copy('scrivaniaWindow', ...placeOf(i), ' visibility="hidden"', becomes('visibility', 'visible', at.from + (i / STEPS) * took, shutsAt(now, i)))).join('')
  const last =
    `<g transform="translate(${LEFT} ${TOP})" visibility="hidden">${becomes('visibility', 'visible', at.settled)}` +
    `${copy('scrivaniaWindow')}${comes(COLD_ROOM, ...roomComes(now))}</g>`
  const goes = move('translate', Array.from({ length: STEPS + 1 }, (_, i) => placeOf(i).join(' ')).join(';'), at.from, took, STAY)
  const pointer = cut('M58 5v17l4 -3.8 2.8 6.3 3 -1.3 -2.8 -6.1h5.5z', '#fff', ' stroke="#10131c"', becomes('opacity', 0, marks.windowsClose))
  return { back: trail, middle: vanishes(last, at.to - 0.25, 0.25) + `<g>${goes}${pointer}</g>` }
}

// ---------- the other me ----------

// Whoever is in that window comes up from behind the desk, and goes down again: how
// much of him it hides, at each moment. He sways in time while he plays. In cells of
// nine, from the middle of the desk's edge.
export const hides = ({ at, marks }: Now): Point[] => [[at.from, 1], [at.settled, 0], [marks.leaves, 0], [marks.leaves + 0.4, 1]]
function overThere(now: Now, art: string) {
  const { marks, tempo } = now
  const comesUp = through('translate', hides(now).map(([at, much]) => [at, `0 ${9 * much}`]))
  const sways = move('rotate', '0;11;0', marks.plays + 2 * tempo.beat, 4 * tempo.beat, everUntil(marks.leaves))
  const him = put(0, 9, `${comesUp}<g>${sways}${art}</g>`)
  return put(LEFT, TOP, within('scrivaniaOverThere', put(67, 82, him, 9)))
}

// He has the singer's own face and his crown of flowers, in a colder light. He looks
// his way, puts up a hand, and smiles.
const HIM = '#b57783'
const HIS_HEAD = cut('M-4 -6H4V1H-4zM-5.6 -4h1.6v1.6h-1.6z', HIM) + '<path d="M-2.5 -5h1v1h-1zM2.5 -5h1v1h-1z"/>'
const HIS_CROWN =
  blocks('#3f8f8f', [-4, -6.3, 8, 0.3]) + blocks('#a78bff', [-3.6, -7.2, 1.2, 1], [2.4, -7.2, 1.2, 1]) + blocks('#eaf0ff', [-0.6, -7.2, 1.2, 1]) +
  blocks('#8fe3ff', [-3.2, -6.85, 0.4, 0.35], [-0.2, -6.85, 0.4, 0.35], [2.8, -6.85, 0.4, 0.35])
const [DOWN, UP] = ['M4 -4h1.6v1.6h-1.6z', 'M4 -7.6h1.6v5.2h-1.6z']
function otherMe(now: Now) {
  const { greets, plays } = now.marks
  const goes = (from: string, to: string, begin: number) => change('d', [[begin, from], [begin + 0.25, to]])
  const waves = move('rotate', [0, 18, -4, 18, -4, 0].map(a => `${a} 4.8 -2.6`).join(';'), greets + 0.2, 1.1)
  const hand = `<g>${waves}${cut(DOWN, HIM, '', goes(DOWN, UP, greets) + goes(UP, DOWN, plays - 0.25))}</g>`
  const mouth = cut('M-.5 -3h2v.5h-2z', MOUTH, '', becomes('d', 'M-1 -3.2h.5v.5h2v-.5h.5v1h-3z', greets))
  return overThere(now, hand + HIS_HEAD + mouth + HIS_CROWN)
}

// The bassist comes to the front, and he plays along on a small guitar, the other way
// round, as in a mirror.
const GUITAR =
  blocks('#1a2440', [-5.4, -0.3, 5, 0.6]) + blocks('#eaf0ff', [-6.4, -0.5, 1.1, 1]) +
  blocks('#2fb3c4', [-1.3, -0.9, 1.4, 1.8], [0, -0.6, 0.8, 1.2], [0.7, -1.2, 2, 2.4]) + blocks('#0e2a44', [-0.8, -0.4, 0.8, 0.8])
function littleGuitar(now: Now) {
  const strums = move('translate', '0 0;0 .6;0 0', now.marks.plays, now.tempo.beat, everUntil(now.marks.leaves))
  const hands = blocks(HIM, [-5.6, -2.9, 1.5, 1.3]) + `<g>${strums}${blocks(HIM, [2.6, -1.9, 1.6, 1.2])}</g>`
  return overThere(now, `<g transform="translate(0.3 -1) rotate(13)">${GUITAR}</g>${hands}`)
}

export const STAGE: Stage<'fanScreams' | 'hundredWindows' | 'meOverThere' | 'soloForTwo', Mark> = {
  defs: DEFS,
  window: hearts,
  frame: FRAME,
  piece: desk,
  setting: () => ({ back: cut(BUT_THE_WINDOW, NIGHT, ` opacity="${DARKER}"`) }),
  heart: now => ({ front: fall(now) }),
  events: {
    fanScreams: now => ({ back: fan(now) }),
    hundredWindows: windows,
    meOverThere: now => ({ middle: otherMe(now) }),
    soloForTwo: now => ({ middle: littleGuitar(now) }),
  },
}
