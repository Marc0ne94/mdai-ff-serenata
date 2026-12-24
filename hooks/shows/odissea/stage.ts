import type { Cast, Stage } from '../../engine/contract'
import { extra } from '../../kit/claude'
import { GOLD, MOUTH, ORANGE } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { pixelArt } from '../../kit/pixels'
import type { Motion } from '../../kit/svg'
import { box, change, clip, comes, copy, cut, disc, downward, drawn, draws, during, eased, EVENLY, EVER, everUntil, fade, gently, inPixels, leaping, line, move, n1, outward, oval, put, sec, shadow, short, STAY, SWINGING, through, TO_AND_FRO, toggle, UNDRAWN, until, vanishes, within } from '../../kit/svg'
import type { Point } from '../../kit/time'
import { softly, toward } from '../../kit/time'
import { FOOT, framed, GLASS, sill } from '../../kit/where'

// Odissea's drawings: the sea in the window, and the night it goes through; the loom of
// who waits; the shore that the fog hides until its name is sung; the horse of Troy; the
// sea again, over all the stage, the colour of wine; and on it one ship, and the sirens.

export type Mark =
  | 'peeks' | 'leaves' | 'isWine' | 'sails' | 'isles' | 'isNight' | 'sirens' | 'leans' | 'isTied' | 'holds' | 'choice' | 'isFree' | 'toYou' | 'sleeps' | 'silence'
  | 'rises' | 'lands' | 'weaves' | 'undoes' | 'isDone' | 'goesAshore' | 'meet'
type Now = Cast<Mark>

// Her cloth, his sail and her veil are of one stuff: the loom and the mast have one name
// in that Greek, histós.
const [CLOTH, WINE] = ['#f1e6d0', '#a3283a']
const [TIMBER, PLANK, BLACK_SHIP] = ['#6b4526', '#8f6238', '#38211a']
const [FELT, MIST] = ['#2f8f8a', '#8d83a8']

const DEFS = `<defs>
${downward('odisseaSky', [[0, '#3d3478'], [0.6, '#b85a80'], [1, '#f7a860']])}
${downward('odisseaDeep', [[0, '#5a5aa0'], [1, '#251a4a']])}
${outward('odisseaSun', [[0, '#fff1b8', 0.9], [1, '#ffb35c', 0]])}
${outward('odisseaFire', [[0, '#ffc46b', 0.75], [1, '#ff9a3c', 0]])}
${outward('odisseaFog', [[0, MIST], [0.5, MIST, 0.9], [1, MIST, 0]])}
${downward('odisseaFall', [[0, '#3b2a5e'], [0.4, '#5a2358'], [1, '#7a3164']])}
<path id="odisseaWave" d="M-60 0${'q30 17 60 0'.repeat(28)}v99H-60z" stroke-width="2"/>
${clip('odisseaHatch', 'M5 11h4v3h-4z')}
</defs>`

// ---------- in the singer's hand ----------

export const LYRE: Pixels = {
  pixels: [
    'G.......G',
    '.G.....G.',
    '.GGGGGGG.',
    '.G.S.S.G.',
    '.G.S.S.G.',
    '.G.S.S.G.',
    '.G.S.S.G.',
    '..GS.SG..',
    '..GS.SG..',
    '..GS.SG..',
    '..DDDDD..',
    '..DDDDD..',
    '...DDD...',
    '.........',
    '.........',
  ],
  colors: { G: '#d4a24c', D: '#8a5a2b', S: '#f4f1ea' },
}

// ---------- the window ----------

// How the day ends, each from when and for how long: the sun turns red, sky and sea take
// the colour of wine, and the night comes down on them.
export const duskOf = ({ marks }: Pick<Now, 'marks'>) =>
  ({ red: [marks.isWine - 13, 12], wine: [marks.isWine - 8, 8], night: [marks.sails, marks.isNight + 1 - marks.sails] }) as const

// The sun goes down through the first forty seconds, slower than an eye can tell, red on
// «vino», gone on «stelle»; then the Bear he steers by, until one star is left, the
// morning's. The fog on the horizon goes when the other does: behind it there is a hill,
// and a house with a light in its door.
function sunset(now: Now) {
  const { heart, marks } = now
  const { red, wine, night } = duskOf(now)
  const goesDown = through('translate', [[0, '0 0'], [marks.isNight, '0 41']])
  const sun = disc(650, 40, 24, 'url(#odisseaSun)') + disc(650, 40, 8.5, '#ffe09a') + comes(disc(650, 40, 8.5, '#ff6a3c'), ...red)
  const glints = vanishes(drawn('M641 75h18M645 79h10M639 83h22M646 87h8M642 92h16', '#ffd0a0', 1.5), marks.isNight - 6, 6)
  const bear = line('M619 35h0M628 31h0M636 34h0M644 38h0M645 47h0M657 49h0M661 39h0M684 44h0M616 56h0M672 27h0', '#fff', 2.2)
  const star = cut('M633 24l1.3 3.7 3.7 1.3 -3.7 1.3 -1.3 3.7 -1.3 -3.7 -3.7 -1.3 3.7 -1.3z', '#fff')
  const home =
    cut('M652 72Q660 60 670 57Q680 50 689 57Q695 60 700 60V72z', '#4a4272') +
    cut('M676 45h11v9h-11zM674 45.5l7.5 -5 7.5 5z', '#b9adc4') + cut('M680 48.5h3.2v5.5h-3.2z', '#ffd27a')
  return (
    cut('M610 20h88v52h-88z', 'url(#odisseaSky)') + `<g>${goesDown}${sun}</g>` + cut('M610 72h88v26h-88z', 'url(#odisseaDeep)') + glints +
    comes(cut(GLASS, '#7a1f4a'), ...wine, 0.4) + comes(cut(GLASS, '#0b1030'), ...night, 0.86) + comes(home, heart.from, 0.8) +
    comes(vanishes(bear, marks.silence + 0.4, 4.5) + star, marks.isNight, 1.5) +
    lifting([[664, 70, 22, 9], [684, 62, 24, 15], [690, 72, 26, 9]], heart.from, 0.3)
  )
}

const FRAME = framed('#6e6474', 5) + sill('#a89db0')

// ---------- the loom ----------

// How much of her cloth there is, from 0 to 1: it grows by day, stays whole through the
// sirens, and is undone by night; a little more and a little less as she is sung about;
// and then it stops, for it is not needed.
const LEAST = 0.35
export const wovenOf = ({ marks }: Pick<Now, 'marks'>): Point[] => [
  [0, LEAST], [marks.isles, 1], [marks.choice, 1], [marks.silence, LEAST], [marks.weaves, LEAST], [marks.weaves + 1.2, 0.59], [marks.undoes, 0.59], [marks.isDone, LEAST],
]

// A row of wine between two threads of it: what she weaves, and what he sails with.
function band(x: number, y: number, wide: number, high: number) {
  const thread = (share: number) => `M${x} ${n1(y + share * high)}h${wide}v${n1(0.16 * high)}h${-wide}z`
  const stitches = ` stroke-dasharray="${n1(0.36 * high)} ${n1(0.5 * high)}"`
  return (
    cut(`M${x} ${y}h${wide}v${high}h${-wide}z${thread(-0.45)}${thread(1.3)}`, WINE) +
    drawn(`M${x + 0.2 * high} ${y + high / 2}H${x + wide}`, CLOTH, high * 0.36, stitches)
  )
}

// The upright loom of the time, its warp held straight by weights of clay. The cloth
// hangs from WARP, and is LONG when it is whole; a rod follows its edge.
const [WARP, LONG] = [326, 150]
function loom(now: Now) {
  const lengths = wovenOf(now).map(([at, woven]): Point => [at, LONG * woven])
  const woven = `<clipPath id="odisseaWoven"><rect x="150" y="${WARP}" width="216" height="${LONG * LEAST}">${change('height', lengths)}</rect></clipPath>`
  const posts = line('M128 545L146 290M388 545L370 290', TIMBER, 15)
  const threads = drawn(Array.from({ length: 15 }, (_, i) => `M${160 + 14 * i} ${WARP}V504`).join(''), '#d3c19c', 2.8)
  const weights = cut(Array.from({ length: 8 }, (_, i) => `M${151 + 28 * i} 502h17l5 25h-27z`).join(''), '#b5653a')
  const cloth = within('odisseaWoven', `${cut(`M150 ${WARP}h216v${LONG}h-216z`, CLOTH)}${band(150, WARP + 18, 216, 18)}${band(150, WARP + 104, 216, 18)}`)
  const rod = `<g>${through('translate', lengths.map(([at, long]) => [at, `0 ${n1(WARP + long)}`]))}${drawn('M144 0H372', '#b9a274', 5)}</g>`
  const beam = line(`M104 ${WARP - 10}H412`, PLANK, 18) + drawn(`M104 ${WARP - 14}H412`, '#b07f4c', 3)
  return shadow(258, FOOT.y, 150, 7, 0.3) + woven + posts + threads + line('M134 488H382', PLANK, 7) + weights + cloth + rod + beam
}

// ---------- who comes back, who waits ----------

// His felt cap, the same inside the horse, on the ship and on the shore; and her veil.
const CAP = cut('M-0.4 -0.2h8.8v0.9h-8.8zM0.8 -1.5h6.4v1.3h-6.4zM2.2 -2.6h3.6v1.1h-3.6z', FELT)
const VEIL = cut('M-1 6.2V-0.4Q-1 -1.4 0.2 -1.4H7.8Q9 -1.4 9 -0.4V6.2H7.5V0.6H0.5V6.2z', CLOTH) + cut('M0.5 -0.2h7v0.8h-7z', WINE)
// Eyes that look to one side, `side` of a cell off; `turns` takes them elsewhere, and
// `shuts` shuts them.
const looking = (side: number, turns = '', shuts = '') =>
  `<g transform="translate(${side} 0)">${turns}${put(0, 1.5, `<path d="M1-.5h1v1h-1zM6-.5h1v1h-1z">${shuts}</path>`)}</g>`

// ---------- the shore, and the fog before it ----------

// Soft banks of fog, each its middle and how far it goes to its sides.
type Bank = readonly [x: number, y: number, rx: number, ry: number]
const bank = (where: Bank, goes = '') => oval(...where, 'url(#odisseaFog)', '', goes)

// As it lifts it parts in two, to the left and to the right, and its banks are gone one
// by one; `far` is less than 1 for the fog that is seen from afar.
function lifting(banks: readonly Bank[], from: number, far = 1) {
  const middle = banks.reduce((sum, [x]) => sum + x, 0) / banks.length
  const half = (way: number) => {
    const parts = move('translate', `0 0;${short(way * far)} ${short(-14 * far)}`, from, 3, STAY)
    const those = banks.map((one, i) => (one[0] < middle === way < 0 ? bank(one, fade('1;.75;0', from + 0.18 * i, 2.3)) : ''))
    return `<g>${parts}${those.join('')}</g>`
  }
  return half(-80) + half(80)
}

// All that is seen of the shore until its name is sung: the fog, and a light in it.
const BANKS: readonly Bank[] = [[968, 190, 56, 26], [1000, 168, 62, 40], [1046, 150, 66, 40], [1040, 186, 84, 40], [990, 138, 44, 26], [1080, 170, 50, 46]]
const LIGHT = [1016, 146] as const
const GLEAM = disc(...LIGHT, 22, 'url(#odisseaFire)', ' opacity="0.55"')
const hidden = (now: Now) => comes(until(BANKS.map(one => bank(one)).join('') + GLEAM, now.heart.from), ...floodOf(now).fog)

// What the fog hides: she stands there under an olive tree, by a torch stuck in the sand,
// an arm out of her veil, and looks at the sea. It comes little by little, for in places the
// fog is thin; and the light that was seen in it goes as the torch comes through.
function shore(now: Now) {
  const [x, y] = LIGHT
  const sand =
    cut('M924 236C938 212 962 200 996 195C1030 190 1060 192 1090 189V236Z', '#cdb084') +
    cut('M924 236C938 212 962 200 996 195C980 206 962 216 952 236Z', '#a98a63')
  const olive =
    line('M1077 194C1072 178 1079 168 1070 150M1075 170C1070 160 1062 158 1056 152', '#5b4a3c', 6) +
    cut('M1036 146C1032 132 1044 124 1054 124C1060 114 1080 114 1088 122V158C1078 164 1066 160 1060 158C1050 162 1038 158 1036 146Z', '#6f8460') +
    cut('M1040 142C1040 132 1050 128 1056 128C1064 120 1080 120 1088 126V140C1076 146 1052 148 1040 142Z', '#93a57f')
  const flame = cut('M0 0C-7 -4 -4 -12 0 -20C4 -12 7 -4 0 0z', '#ff7b39') + cut('M0 0C-4 -3 -2 -8 0 -13C2 -8 4 -3 0 0z', GOLD)
  const torch =
    disc(x, y, 44, 'url(#odisseaFire)') + drawn(`M${x} 192V${y + 6}`, TIMBER, 3.5) + cut(`M${x - 5} ${y + 2}h10l-2.5 8h-5z`, '#8a5a2b') +
    put(x, y + 2, `<g>${move('scale', '1 1;1.08 .9;.94 1.1;1 1', 0, 1.9, EVER)}${flame}</g>`)
  const she = extra({ x: 1045, feet: 199, u: 5, front: VEIL, eyes: looking(-0.7), arms: cut('M-2 2.6h2v1.6h-2z', ORANGE) })
  return comes(sand + olive + torch + she, now.heart.from, 0.8) + walker(now)
}

// He goes to the prow and down from it, larger as he comes nearer, and stops where their
// hands meet.
function walker(now: Now) {
  const { marks: { goesAshore, meet } } = now
  const [prow, ashore] = [goesAshore + 1.3, goesAshore + 1.7]
  const goes = through('translate', [[goesAshore, `${wayOf(now).at(-1)![1]} 130`], [prow, '968 128'], [ashore, '972 192'], [meet, '987 200']])
  const nears = through('scale', [[goesAshore, '4'], [prow, '4'], [ashore, '4.7'], [meet, '5']])
  const man = extra({ x: 0, feet: 0, u: 1, eyes: looking(0.7), front: CAP, walk: { step: 0.24, begin: sec(goesAshore), end: sec(meet) } })
  return during(`<g>${goes}<g>${nears}${man}</g></g>`, goesAshore)
}

// ---------- Troy ----------

const HORSE: Pixels = {
  pixels: [
    '...........W.W......',
    '..........MWWW......',
    '.........MWWWWWWW...',
    '.........MWWKWWGWWW.',
    '........MWWWWWWGWWWW',
    '........MWWWWWWGWWDW',
    '.......MWWWWWWWGWWWW',
    '.......MWWWWWW..www.',
    'MM....MWWWWWW.......',
    'MMWWWWWWWWWWW.......',
    'M.wwwwwwwwwwww......',
    'M.WWWDDDDWWWWW......',
    'M.wwwDDDDwwwww......',
    '..WWWDDDDWWWWW......',
    '..wwwwwwwwwwww......',
    '..WWW......WWW......',
    '..www......www......',
    '..WWW......WWW......',
    'BBBBBBBBBBBBBBBB....',
  ],
  colors: { W: '#c08a4a', w: '#a8743a', D: '#22130b', M: WINE, K: '#1a1410', G: GOLD, B: '#6b4320' },
}

// It rolls in from the left behind the band and stops; a face comes up in the hatch,
// has a look, and goes down; and on «ritorno» Troy goes back where it came from.
function horse({ at, marks }: Now) {
  const [away, here, took] = [-52, 132, at.to - at.from]
  const share = (t: number) => short((t - at.from) / took, 3)
  const how = `${STAY} keyTimes="0;${share(marks.peeks - 0.15)};${share(marks.leaves)};1"${eased('.2 .3 .5 1', EVENLY, '.5 0 .8 .7')}`
  const rolls = (type: Motion, where: (x: number) => string) => move(type, [away, here, here, away].map(where).join(';'), at.from, took, how)
  const looksOut = through('translate', [[marks.peeks, '0 4'], [marks.peeks + 0.4, '0 0'], [marks.peeks + 2.2, '0 0'], [marks.peeks + 2.6, '0 4']])
  const face = cut('M5.3 12h3.4v2h-3.4z', ORANGE) + cut('M5.3 11.3h3.4v.8h-3.4z', FELT) + '<path d="M5.9 12.5h.5v.6h-.5zM7.7 12.5h.5v.6h-.5z"/>'
  const hatch = within('odisseaHatch', `<g transform="translate(0 4)">${looksOut}${face}</g>`)
  // Its wheels turn as much as it goes: 7.2 degrees a unit, on a wheel of 8.
  const turns = rolls('rotate', x => String(Math.round((x - away) * 7.2)))
  const wheel = (x: number) => put(x, -8, `<g>${turns}${disc(0, 0, 8, '#6b4320', ' stroke="#3a2412" stroke-width="2"')}${drawn('M-7 0H7M0 -7V7', '#c08a4a', 2)}</g>`)
  return (
    `<g transform="translate(${away} 171)">${rolls('translate', x => `${x} 171`)}` +
    `${shadow(-6, 0, 46, 4, 0.3)}${inPixels(-44, -90, 4.4, put(10, 19, pixelArt(HORSE)) + hatch)}${wheel(-34)}${wheel(16)}</g>`
  )
}

// ---------- the sea on the stage ----------

// How it comes in on «mare», each from when and for how long: the rows of it behind the
// band, the one in front of everybody, and the fog at its far end.
export const floodOf = ({ at }: Pick<Now, 'at'>) => ({ back: [at.from + 0.5, 3.4], front: [at.from + 0.9, 3], fog: [at.from + 1.5, 3] }) as const

// Something that comes up out of the water, from `depth` below, and goes down again if it
// `sinks`.
function rising(art: string, depth: number, from: number, took: number, sinks?: number) {
  const below = `0 ${depth}`
  const goesDown = sinks === undefined ? [] : [[sinks, '0 0'], [sinks + 1.5, below]] as const
  return `<g transform="translate(${below})">${through('translate', [[from, below], [from + 0.7 * took, '0 -3'], [from + took, '0 0'], ...goesDown])}${art}</g>`
}

// Out of the window and over its sill, until the stage is flooded.
function pouring({ at }: Now) {
  const fall = cut(`M970 0H1058V9Q1066 11 1066 22V104${'q-13 18-26 0'.repeat(4)}V22Q962 11 970 9Z`, 'url(#odisseaFall)')
  const runs = change('stroke-dashoffset', [[at.from, 70], [at.from + 0.9, 0]], everUntil(at.from + 5.5))
  const threads = Array.from({ length: 7 }, (_, i) => `M${977 + i * 12.5} ${8 - (i % 3) * 9}V112`).join('')
  const streaks = drawn(threads, '#e3b2ca', 3, ' stroke-dasharray="26 18 8 18" opacity="0.5"', runs)
  const comesDown = move('scale', '1 0;1 .3;1 1', at.from, 0.9, STAY)
  return put(0, 88, vanishes(`<g transform="scale(1 0)">${comesDown}${fall}${streaks}</g>`, at.from + 4, 1.2))
}

// A row of waves, all across the stage, and under it the water.
const row = (y: number, size: number, water: string, foam: string) =>
  copy('odisseaWave', 0, 0, ` transform="translate(0 ${y}) scale(${size})" fill="${water}" stroke="${foam}"`)

// Behind the band, the ship between the farthest row, which is still, and two that go by
// together, slow enough to be the calm of it: six waves of the one, five of the other.
function waters(now: Now) {
  const drifting = `<g>${move('translate', '0 0;-540 0', 0, 56, EVER)}${row(139, 1.5, '#4b1c44', '#955078')}${row(172, 1.8, '#5c2452', '#b06a91')}</g>`
  return rising(row(124, 1.5, '#3a1636', '#7c4166') + ship(now) + drifting, 96, ...floodOf(now).back)
}

// ---------- the ship ----------

// Its way, from out of the stage to the shore: slow by the sirens' rock, and the longest
// stretch while he sleeps and nobody plays.
export const wayOf = ({ heart, marks }: Pick<Now, 'heart' | 'marks'>): readonly [Point, ...Point[]] => [
  [marks.sails - 0.25, -78], [marks.sirens, 112], [marks.holds, 178], [marks.toYou, 372], [marks.sleeps, 455], [marks.silence, 650], [heart.from, 904], [marks.lands, 930],
]

// The same way in many small steps, as smooth as a ship goes: no stretch of it starts at
// another speed than the one before it ends.
function gliding(stops: ReturnType<typeof wayOf>): Point[] {
  const speed = stops.map(([t, x], i) => {
    const [before, after] = [stops[i - 1], stops[i + 1]]
    if (!after) return 0
    const next = (after[1] - x) / (after[0] - t)
    if (!before) return next
    const last = (x - before[1]) / (t - before[0])
    return (2 * last * next) / (last + next)
  })
  const [first, ...rest] = stops
  const steps = rest.flatMap(([to, x], i) => {
    const [from, start] = stops[i]!
    const many = Math.ceil(to - from)
    return Array.from({ length: many }, (_, k): Point => {
      const u = (k + 1) / many
      const bend = (to - from) * u * (1 - u) * ((speed[i] ?? 0) * (1 - u) - (speed[i + 1] ?? 0) * u)
      return [toward(from, to, u), toward(start, x, softly(u)) + bend]
    })
  })
  return [first, ...steps]
}

// He is alone on it, at the foot of the mast, the long tiller in his hand. He leans out
// to the sirens, and the rope holds; he leaves the tiller and falls asleep, and the ship
// knows the way; he wakes up on the name of the island.
function sailor({ heart, marks }: Now) {
  const turns = leaping('translate', [[marks.sails, '0.7 0'], [marks.sirens + 0.3, '-0.7 0'], [marks.holds + 0.2, '0.7 0']])
  const shuts = leaping('scale', [[marks.sleeps + 0.7, '1 .22'], [heart.from + 0.3, '1 1']])
  const man = extra({ x: 0, feet: -12, u: 4, eyes: looking(0.7, turns, shuts), front: CAP })
  const wound = drawn('M-19 -35L19 -31M-19 -28L19 -24M-19 -21L19 -17', '#ecd9ac', 2.6, UNDRAWN, draws(marks.isTied, 0.9))
  const rope = comes(vanishes(wound, marks.isFree, 0.6), marks.isTied, 0.1)
  // Round his feet: to the sirens, and as sleep takes him.
  const leans = through('rotate', [[marks.leans, '0 0 -12'], [marks.isTied, '-15 0 -12'], [marks.holds, '-15 0 -12'], [marks.holds + 0.35, '0 0 -12']])
  const nods = through('rotate', [[marks.sleeps + 0.4, '0 0 -12'], [marks.sleeps + 1.6, '9 0 -12'], [marks.rises, '9 0 -12'], [marks.rises + 0.4, '0 0 -12']])
  const sits = through('translate', [[marks.sleeps, '0 0'], [marks.sleeps + 0.7, '0 9'], [marks.rises, '0 9'], [marks.rises + 0.4, '0 0']])
  return until(`<g>${sits}<g>${nods}<g>${leans}${man}${rope}</g></g></g>`, marks.goesAshore)
}

// A black ship with a red prow, and an eye on it to see the way; it rocks until it lands,
// and then less and less.
const SAIL = 'M-35 -93H35C43 -79 42 -62 34 -47C15 -41 -15 -41 -33 -47C-30 -62 -28 -79 -35 -93Z'
const HULL = 'M-68 -46C-77 -48 -78 -36 -69 -34C-63 -20 -56 -13 -44 -13H44C56 -13 63 -21 66 -37L75 -41C75 -16 62 7 46 9H-40C-58 7 -70 -14 -68 -46Z'
const PROW = 'M49 -13C57 -14 63 -21 66 -37L75 -41C75 -22 69 -5 59 3C52 -1 48 -7 49 -13Z'
function ship(now: Now) {
  const { marks, tempo: { beat } } = now
  const goes = through('translate', gliding(wayOf(now)).map(([t, x]) => [t, `${n1(x)} 142`]))
  const rocks =
    move('rotate', '-1.8;1.8;-1.8', marks.sails, 6 * beat, everUntil(marks.lands) + TO_AND_FRO) +
    gently('rotate', [-1.8, 1, -0.4, 0].map((tilt, i) => [marks.lands + 3 * i * beat, short(tilt)]), SWINGING)
  const mast = drawn('M0 -102L68 -38M0 -102L-66 -42', '#d9c39a', 1, ' opacity="0.6"') + drawn('M0 -12V-104', TIMBER, 4.5)
  const sail =
    `${clip('odisseaSail', SAIL)}${cut(SAIL, CLOTH)}` +
    `${within('odisseaSail', band(-45, -75, 90, 11))}${line('M-40 -94H40', TIMBER, 4)}`
  // Nobody holds it any more, and it turns by itself.
  const sways = move('rotate', '0 -58 -12;5 -58 -12;-3 -58 -12;0 -58 -12', marks.sleeps + 0.7, 8 * beat, ' repeatCount="2"')
  const tiller = `<g>${sways}${line('M-19 -33L-80 10', PLANK, 3.2)}${cut('M-74 1l-15 13 8 9 14 -15z', PLANK)}</g>`
  const hull = cut(HULL, BLACK_SHIP) + cut(PROW, WINE) + drawn('M-60 -8C-54 -4 -48 -3 -42 -3H42C46 -3 49 -4 51 -6', '#d9a24a', 2.8)
  const eye = disc(60, -12, 4.6, '#fff') + '<circle cx="61.5" cy="-12" r="2.3"/>'
  return `<g transform="translate(-92 142)">${goes}<g>${rocks}${mast}${sail}${sailor(now)}${tiller}${hull}${eye}</g></g>`
}

// ---------- the sirens ----------

// Two of them, with the body of a bird, as they are painted on the vases: on their rock
// they look like two birds asleep, until they are named.
const FEATHERS: Pixels = {
  pixels: ['...FFFFFF...', '..FFfffFFF..', '.FFfffffFFF.', 'FFFfffffFF..', 'TTFFfffFF...', 'T..FFFFF....', '....L.L.....', '....L.L.....'],
  colors: { F: '#3d5f86', f: '#7fa9c9', T: '#2b4566', L: '#e0a54c' },
}
function siren({ marks, tempo }: Now) {
  const [up, down] = [marks.sirens, marks.holds]
  const hair = cut('M-.8 -1h7.8v5.4h-1.2v-3.6h-5.4v3.6h-1.2z', '#4a2338')
  const face = cut('M0 0h6v4.5h-6z', '#e08d68') + cut('M0 -.5h6v.7h-6z', GOLD) + '<path d="M1 1.2h1v1h-1zM4 1.2h1v1h-1z"/>'
  const mouth = box(2.3, 2.6, 1.5, 0.7, MOUTH, '', toggle('height', '1.5;.7', up + 0.3, tempo.beat, down))
  const looksUp = through('translate', [[up - 0.05, '-3 -6.5'], [up + 0.35, '-.5 -11.6'], [down + 0.3, '-.5 -11.6'], [down + 0.8, '-3 -6.5']])
  return inPixels(0, 0, 4.2, during(`<g>${looksUp}${hair}${face}${mouth}</g>`, up - 0.05, down + 0.8) + pixelArt(FEATHERS))
}

// Their rock comes up on «isole», and goes down so many seconds after «tiene».
export const SINKS = 0.9
function sirens(now: Now) {
  const { marks } = now
  const one = put(84, 193, `<g id="odisseaSiren">${siren(now)}</g>`)
  const other = copy('odisseaSiren', 0, 0, ' transform="translate(150 194) scale(-.86 .86)"')
  const rock =
    cut('M22 236C30 208 50 200 64 192C84 184 104 190 118 191C140 184 166 188 178 200C190 207 198 218 206 236Z', '#4d4460') +
    cut('M64 192C84 184 104 190 118 191C140 184 166 188 178 200C160 196 146 196 128 200C104 196 84 196 56 200Z', '#6f6485')
  return rising(one + other + rock, 100, marks.isles, 1.5, marks.holds + SINKS)
}

export const STAGE: Stage<'horse' | 'sea', Mark> = {
  defs: DEFS,
  window: sunset,
  frame: FRAME,
  piece: loom,
  heart: now => ({ back: shore(now) + lifting(BANKS, now.heart.from) + vanishes(GLEAM, now.heart.from + 0.4, 0.8) }),
  events: {
    horse: now => ({ back: horse(now) }),
    sea: now => ({
      back: pouring(now) + waters(now) + hidden(now),
      front: sirens(now) + rising(row(208, 1, '#74336a', '#e0a9c6'), 34, ...floodOf(now).front),
    }),
  },
}
