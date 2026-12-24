import type { Cast, Stage } from '../../engine/contract'
import { CENTERED, CODE, GOLD } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import type { Motion } from '../../kit/svg'
import { box, change, clip, comes, copy, cut, disc, downward, drawn, during, eased, EVENLY, EVER, gently, inTurn, line, move, outward, oval, put, shadow, short, STAY, SWINGING, through, TO_AND_FRO, until, vanishes, within } from '../../kit/svg'
import { ASIDE, FLOOR, FOOT, framed, fromPiece, GLASS, HEIGHT, PANE, WIDTH } from '../../kit/where'

// Venerdì's drawings: the clock, that is the window; the balloon tied to a mug; a
// computer that has earned its rest; the office, grey from the ceiling to the floor, and
// the sea that has been behind it all along; the great wave that takes the one away and
// leaves the other; the evening on the beach, and the fire the ties end in.

export type Mark = 'halfPast' | 'fiveTo' | 'three' | 'two' | 'one' | 'six' | 'switchesOff' | 'sunset' | 'kindles' | 'three2' | 'two2' | 'one2' | 'midnight' | 'fed'
type Now = Cast<Mark>

const INK = '#1a1a1a'
const IRON = '#33363d'
const BARK = '#6b4230'
const AMBER = '#ffb02e'

// All there is above `foot`, but for the clock and the name of the band: these hang in
// front of the office, and then in front of the sky.
const HOLES = `M${PANE.x + ASIDE - 50} ${PANE.y - 45}v90h100v-90zM10 4v18h68v-18z`
const backdrop = (foot: number, fill: string) => cut(`M0 0H${WIDTH}V${foot}H0z${HOLES}`, fill, ' fill-rule="evenodd"')

// A palm, its foot at 0 0: the trunk with its rings, the fronds behind and those in front,
// each turned, so long, and with its teeth to one side or the other; and two coconuts.
const fronds = (fill: string, ...all: readonly (readonly [turn: number, long: number, side: number])[]) =>
  `<g fill="${fill}">${all.map(([turn, long, side]) => copy('venerdiFrond', 0, 0, ` transform="rotate(${turn})scale(${long} ${side})"`)).join('')}</g>`
const PALM =
  cut('M-7 0C-4 -40 0 -76 14 -114L21 -112C10 -74 8 -38 8 0z', '#8a5a3c') + drawn('M0 -4C2 -44 6 -78 17 -112', BARK, 13, ' stroke-dasharray="1.6 8"') +
  put(17, -114,
    fronds('#1e7a5a', [40, 0.9, 1], [-150, 0.9, -1], [-62, 0.75, 1], [-118, 0.75, -1]) +
    fronds('#2fae72', [8, 1, 1], [-28, 1, 1], [172, 1, -1], [-152, 0.95, -1], [-90, 0.6, 1]) +
    line('M-3 4h0M6 5h0', BARK, 10))
// A tie, that hangs from its knot: its colour is for whoever draws it to say.
const TIE = '<path d="M-9 -12H9L4 3H-4zM-4 5H4L13 48 0 64 -13 48z"/>' + cut('M-7.5 22L-8.5 27 6 15 5 10zM-11 40L-12.5 46 9 28 7.5 22z', '#fff', ' opacity=".7"')

const DEFS = `<defs>
${downward('venerdiSky', [[0, '#2a3a9c'], [0.3, '#6a55b4'], [0.56, '#cf74a4'], [0.78, '#ff9f78'], [1, '#ffe9ae']])}
${downward('venerdiNight', [[0, '#050a2a'], [0.5, '#3a4cae'], [1, '#b9c8ff']])}
${downward('venerdiSea', [[0, '#2a86b0'], [0.55, '#23aec0'], [1, '#8be4d6']])}
${downward('venerdiSand', [[0, '#ffe2ab'], [1, '#d79a66']])}
${outward('venerdiSun', [[0, '#fff3c0', 0.95], [0.35, '#ffe08a', 0.5], [1, GOLD, 0]])}
${outward('venerdiEmber', [[0, '#ffb35c', 0.85], [0.5, '#ff8f3c', 0.3], [1, '#ff7b39', 0]])}
${downward('venerdiDeep', [[0, '#1d7fb5'], [1, '#0b4580']])}
${downward('venerdiFace', [[0, '#c4f7e8'], [0.45, '#46cfd4'], [1, '#1c9fc4']])}
<path id="venerdiFrond" d="M0 0C14 -18 42 -22 62 4L55 2L57 13L48 2L48 16L39 1L37 17L30 -1L26 13L22 -3L16 8L13 -3L6 4z"/>
<g id="venerdiPalm">${PALM}</g>
<g id="venerdiTie">${TIE}</g>
</defs>`

// ---------- in the singer's hand ----------

export const SPRITZ: Pixels = {
  pixels: [
    '.....SSS.',
    '....SOFOS',
    '....SFFFS',
    '.W..SOFOS',
    '.WOOOSSS.',
    '.WOSOOOW.',
    '.WOOOSOW.',
    '.WOSOOOW.',
    '..WOOOW..',
    '...WWW...',
    '....W....',
    '....W....',
    '....W....',
    '....W....',
    '..WWWWW..',
  ],
  colors: { W: '#e8f4ff', O: '#ff6a1a', S: AMBER, F: '#fff0c8' },
}

// ---------- the clock in the window ----------

// What it says, and since when. It hardly moves for a whole verse, and then it runs.
export const hoursOf = ({ marks }: Now) =>
  [
    [0, '17:29'], [marks.halfPast, '17:30'], [marks.fiveTo, '17:55'], [marks.three, '17:57'], [marks.two, '17:58'], [marks.one, '17:59'],
    [marks.six, '18:00'], [marks.sunset, '20:30'], [marks.kindles, '22:00'], [marks.three2, '23:57'], [marks.two2, '23:58'], [marks.one2, '23:59'], [marks.midnight, '00:00'],
  ] as const

// Some hours, a figure at a time, as on a real one: each is there until it is another.
const figures = (hours: readonly (readonly [number, string])[]) =>
  [0, 1, 2, 3, 4]
    .map(i => {
      const changes = hours.filter(([, hour], nth) => hour[i] !== hours[nth - 1]?.[1][i])
      return inTurn(changes.map(([at, hour]) => ({ at, text: hour[i] ?? '', attrs: `x="${PANE.x + 16.5 * (i - 2)}" y="77"` })))
    })
    .join('')

// Grey as the office until it is six, and amber from then on. The song counts down to it,
// and the count is seen here and nowhere else.
function clock(now: Now) {
  const { six, midnight } = now.marks
  const hours = hoursOf(now)
  const grey = figures(hours.filter(([at]) => at < six))
  const amber = figures(hours.filter(([at]) => at >= six))
  const day = (at: number, text: string) => ({ at, text, attrs: `x="${PANE.x}" y="44"` })
  const days = inTurn([day(0, 'VEN'), day(midnight, 'SAB')])
  const shines = until(`<g fill="#c9ccd2">${grey}</g>`, six) + during(`<g fill="${AMBER}" filter="url(#neon)">${amber}</g>`, six)
  return `${cut(GLASS, '#14161b')}<g${CODE}${CENTERED}><g font-size="17" fill="#8b8f99">${days}</g><g font-size="28">${shines}</g></g>`
}

const FRAME = framed(IRON)

// ---------- the way of the wave ----------

// Where its lip is, in so many paces: from out of sight on the left to where its tail is
// out of sight on the right. It comes in fast, hangs over the singer, and is off again.
const [OUT, FAR] = [-350, 1480]
const PACES = 32
export const wayOf = ({ heart: { from, settled } }: Now) =>
  Array.from({ length: PACES + 1 }, (_, i) => {
    const turn = (2 * Math.PI * i) / PACES
    return [from + (i / PACES) * (settled - from), OUT + ((FAR - OUT) * (turn + Math.sin(turn) / 2)) / (2 * Math.PI)] as const
  })
const rolls = (now: Now) => through('translate', wayOf(now).map(([at, x]) => [at, `${short(x, 1)} 0`]))
// What goes with it, drawn as if its lip were at 0.
const rolling = (now: Now, art: string) => `<g transform="translate(${OUT} 0)">${rolls(now)}${art}</g>`

// ---------- the balloon ----------

// Where its knot is, in the frame of the piece and on the stage; and the mug it is tied to.
const KNOT = { x: 340, y: 520 } as const
const BALLOON = fromPiece(KNOT.x, KNOT.y).x
const MUG = cut('M314 508h52v37h-52zM366 514h8q12 0 12 11t-12 11h-8v-6h7q6 0 6 -5t-6 -5h-7z', '#8a8d95')
// When it bows: as the lip of the wave goes by.
export const bowsAt = (now: Now) => wayOf(now).find(([, x]) => x > BALLOON)![0]

// It hardly moves, but for that bow; and then it is up again.
function balloon(now: Now) {
  const at = bowsAt(now)
  const bows = through('rotate', [[at - 0.2, 0], [at + 0.4, 13], [at + 1.3, -4], [at + 2, 0]], STAY + eased('.3 0 .5 1', SWINGING, SWINGING))
  const sways = move('rotate', '-1.6;1.6;-1.6', 0, 9, EVER + TO_AND_FRO)
  const string = drawn('M0 0C-14 -40 10 -70 0 -116', '#e8e8f0', 3.5)
  const skin = cut('M-10 -112h20l-10 -14z', '#e0a800') + oval(0, -204, 78, 86, '#ffd23b') + line('M-56 -224C-52 -252 -36 -270 -18 -276', '#fff3b0', 10)
  const smile = line('M-24 -232v26M24 -232v26', INK, 15) + line('M-44 -188Q0 -138 44 -188', INK, 9)
  return shadow(KNOT.x, FOOT.y, 46, 6, 0.3) + put(KNOT.x, KNOT.y, `<g>${bows}<g>${sways}${string}${skin}${smile}</g></g>`) + MUG
}

// ---------- the computer ----------

// The middle of its foot at 0 0; and what is on its screen, which is a face.
const computer = (shell: string, face: string) => cut('M-31 -52q0 -4 4 -4h54q4 0 4 4v38q0 4 -4 4h-54q-4 0 -4 -4zM-8 -10h16v6h10v4h-36v-4h10z', shell) + face
const SCREEN = 'M-25 -50h50v32h-50z'

// In the office it looks straight ahead, until everybody looks at the clock.
function waiting({ marks }: Now) {
  const turns = move('translate', '0 0;6 -1', marks.three, 0.2, STAY)
  const bored = drawn('M-12 -40v7M12 -40v7', '#fff', 5) + drawn('M-6 -26h12', '#fff', 3)
  return computer('#a9adb6', `${cut(SCREEN, '#5f656f')}<g>${turns}${bored}</g>`)
}

// On the sand it cannot believe its eyes. It is told to go off, and off it goes.
function resting({ marks: { switchesOff } }: Now) {
  const goesDark = change('fill', [[switchesOff + 0.3, '#2f7bff'], [switchesOff + 0.9, '#1c2340']])
  const amazed = line('M-12 -40v4M12 -40v4', '#fff', 7) + line('M0 -25h0', '#fff', 7)
  return computer('#ece4d0', cut(SCREEN, '#2f7bff', '', goesDark) + until(amazed, switchesOff))
}

// ---------- the office ----------

// The room, with a darker line where the wall ends.
const ROOM = backdrop(FLOOR, '#50545d') + box(0, FLOOR, WIDTH, HEIGHT - FLOOR, '#3d4048') + drawn(`M0 ${FLOOR - 2}H${WIDTH}`, '#35383f', 4)

// Its windows: where each begins, and how wide it is. Under the blind, the roofs outside.
const ROOFS = 'M0 60V34H16V24H34V40H46V16H64V30H78V44H92V22H108V36H126V60z'
const WINDOWS = ([[56, 200], [264, 206], [612, 156], [776, 176]] as const)
  .map(([x, wide], i) => {
    const pane = `M${x} 40h${wide}v62h-${wide}z`
    const roofs = [0, 1].map(k => put(x - 20 + 122 * k - 13 * i, 42, cut(ROOFS, '#6f747e'))).join('')
    const blind = drawn(`M${x} 45h${wide}M${x} 51h${wide}M${x} 57h${wide}`, '#a4a8b0', 3.4)
    const bars = drawn(`${pane}M${x + wide / 2} 40v62`, IRON, 4)
    return `${clip(`venerdiPane${i}`, pane)}${cut(pane, '#868b94')}${within(`venerdiPane${i}`, roofs)}${blind}${bars}`
  })
  .join('')

// Its lamps: where each hangs, and whether it is still on, with its light down the wall.
const LAMPS = ([[110, true], [310, false], [660, true], [840, false]] as const)
  .map(([x, isOn]) => {
    const light = isOn ? cut(`M${x + 5} 24h100l40 ${FLOOR - 24}h-180z`, '#fff', ' opacity="0.06"') : ''
    return box(x, 14, 110, 7, '#2b2d33') + box(x + 5, 20, 100, 4, isOn ? '#f4f6f8' : '#5b5e66') + light
  })
  .join('')

// The desk the computer is on, and a pile of papers beside it.
const DESK = cut('M58 114H224V121H58zM66 121h6v40h-6zM210 121h6v40h-6z', '#8a8e97')
const PAPERS =
  cut('M150 90h54v24h-54z', '#c3c6cc') + drawn('M150 94h54M150 98h54M150 102h54M150 106h54M150 110h54', '#8f939c', 1) +
  cut('M150 90l14 -16h54l-14 16z', '#d8dade') + cut('M204 90l14 -16v24l-14 16z', '#a2a6ae')

// All of it that is still dry: the rest has gone with the wave (see `wave`).
const office = (now: Now) => within('venerdiDry', `${ROOM}${WINDOWS}${LAMPS}${DESK}${put(104, 114, waiting(now))}${PAPERS}`)

// ---------- the sea behind it ----------

// Where the sea begins; and where the sun goes down in it, with the wood of a fire below.
export const HORIZON = 114
const WEST = 372
const LOGS = line(`M${WEST - 18} 214l36 -8M${WEST - 16} 206l32 9M${WEST - 8} 216l14 -11`, BARK, 5)

// In the evening first the sun goes, and then the light: so long after it, for so long.
export const [AFTER, DUSK] = [1.5, 2.7]

const CLOUDS = line('M150 74h52M176 68h46M508 60h74M548 66h60M800 60h58M764 54h52', '#ffc4b0', 4, ' opacity="0.5"')
const COAST = cut('M700 115C742 102 780 106 814 100C852 94 884 106 932 107C962 109 990 112 1012 115z', '#7d5c9c')
// The light on the water: here and there, and in the way of the sun.
const RIPPLES = line('M20 122h40M214 128h30M470 121h36M598 134h40M690 140h30M820 124h44M930 136h30M130 142h36', '#bff0e8', 1.6, ' opacity="0.45"')
const GLITTER = line('M-26 117h52M-34 121h42M-18 125h50M-28 129h22M0 129h28M-22 134h44M-34 139h28M2 139h20M-18 144h36M-26 150h22', '#ffeebb', 2.2, ' opacity="0.85"')
const TIDE = cut(`M-60 156${'q30 -7 60 0t60 0'.repeat(10)}V176H-60z`, '#fff')
const shore = (y: number, fill: string) => cut(`M0 ${y}${'q45 -5 90 0t90 0'.repeat(6)}V${HEIGHT}H0z`, fill)

// What stands on the sand besides the computer: the post of the clock, and two palms.
const POST = cut(`M${PANE.x + ASIDE - 4} ${PANE.y + 45}h9v76h-9z`, IRON)
const PALMS = copy('venerdiPalm', 0, 0, ' transform="translate(926 168)scale(-.8 .8)"') + copy('venerdiPalm', 0, 0, ' transform="translate(92 187)scale(1.1)"')

// The sky and the sun, the sea and its foam, that comes and goes until the evening, the
// sand; and over it all a summer night, that keeps the violet of the sunset.
function beach(now: Now) {
  const { heart, marks: { sunset } } = now
  const sinks = gently('translate', [[sunset, '0 0'], [sunset + 2.8, '0 72']])
  const reddens = change('fill', [[sunset, '#fff6d0'], [sunset + 1, '#ffb04a'], [sunset + 2, '#ff6f3c']])
  const sun = disc(WEST, 78, 96, 'url(#venerdiSun)') + disc(WEST, 78, 31, '#fff6d0', '', reddens)
  const ebbs = move('translate', '0 0;0 3;0 0', heart.from, (sunset - heart.from) / 4, ' repeatCount="4"')
  const falls = (night: string, most: number) => comes(night, sunset + AFTER, DUSK, most)
  return (
    backdrop(HORIZON + 2, 'url(#venerdiSky)') + CLOUDS + falls(backdrop(HORIZON + 2, 'url(#venerdiNight)'), 0.85) +
    `<g>${sinks}${sun}</g>` + COAST + cut(`M0 ${HORIZON}H${WIDTH}V172H0z`, 'url(#venerdiSea)') + RIPPLES + put(WEST, 0, vanishes(GLITTER, sunset + 1, 1.6)) +
    `<g>${ebbs}${TIDE}</g>` + shore(161, '#e2b27c') + shore(166, 'url(#venerdiSand)') +
    POST + PALMS + `<g transform="translate(184 172)rotate(-9)scale(1.25)">${resting(now)}</g>` + LOGS + falls(backdrop(HEIGHT, '#45106b'), 0.68)
  )
}

// ---------- the wave ----------

// Its back, on the left, with lighter stripes down it; its face, that is thin and lets the
// office through, with streaks of light up it; the tip of its lip is at 120 108.
const BACK = 'M-400 224C-330 214 -280 176 -232 120C-196 78 -158 22 -84 8C-20 -4 50 4 92 40C118 64 124 88 120 108C110 70 84 40 40 36C-20 32 -72 62 -82 116C-90 162 -68 202 -18 224z'
const STRIPES = 'M-318 226C-262 200 -222 152 -186 106C-158 70 -128 40 -78 28M-246 226C-206 196 -176 152 -150 112C-130 78 -98 48 -44 34M-176 226C-150 200 -132 162 -118 120C-106 84 -78 54 -30 38'
const FACE = 'M116 106C108 90 88 72 56 68C10 64 -28 98 -30 142C-30 182 4 208 64 224H-20C-70 202 -92 162 -84 116C-74 62 -20 32 40 36C84 40 112 70 116 106z'
const STREAKS = 'M20 224C-46 196 -66 156 -58 116C-48 70 0 48 52 50M44 224C-28 198 -48 158 -42 122C-34 80 6 58 58 60'
// Its foam ends in claws, as in the great wave of Hokusai: where each has its root, how
// it is turned, how long it is.
const FOAM = 'M-206 82C-196 63 -176 36 -148 21C-118 7 -84 -1 -46 -2C-8 -3 36 1 64 14C92 27 112 54 120 94L104 104C100 80 88 62 68 50C46 38 18 36 -10 38C-40 28 -80 22 -112 32C-146 42 -176 60 -206 82z'
const CLAWS = [[38, 17, 2, 30], [70, 26, 20, 34], [96, 46, 40, 36], [110, 75, 62, 36], [110, 100, 88, 30], [88, 78, 104, 26], [66, 58, 98, 26], [42, 48, 98, 22], [18, 44, 100, 18]] as const
function claw([x, y, turn, long]: (typeof CLAWS)[number]) {
  const [c, s] = [long * Math.cos((turn * Math.PI) / 180), long * Math.sin((turn * Math.PI) / 180)]
  // So much of its length along it, and so much across.
  const at = (u: number, v: number) => `${short(x + u * c - v * s, 1)} ${short(y + u * s + v * c, 1)}`
  return `M${at(-0.35, -0.36)}C${at(0.3, -0.62)} ${at(0.98, -0.5)} ${at(1.02, 0.3)}C${at(0.86, -0.04)} ${at(0.66, -0.1)} ${at(0.5, 0.02)}C${at(0.4, 0.2)} ${at(0.15, 0.38)} ${at(-0.35, 0.36)}z`
}
const CREST = FOAM + CLAWS.map(claw).join('')
const DROPS = line('M150 60h0M160 96h0M142 128h0M172 78h0M126 146h0', '#fff', 7) + line('M166 44h0M152 114h0M180 104h0M138 156h0M116 138h0M158 140h0M184 60h0M146 34h0', '#fff', 4)
// The papers of the office are in it: where each is, and how it is turned.
const SHEETS = ([[-196, 122, 24], [-160, 78, -18], [-122, 142, 40], [-112, 58, 12], [-164, 170, -32], [-84, 96, -8]] as const)
  .map(([x, y, turn]) => cut('M-8 -10h16v20h-16z', '#f4f6fb', ` transform="translate(${x} ${y})rotate(${turn})"`))
  .join('')
const WAVE =
  cut(BACK, 'url(#venerdiDeep)') + drawn(STRIPES, '#41a6d6', 8) + cut(FACE, 'url(#venerdiFace)', ' opacity="0.86"') + drawn(STREAKS, '#e6fffa', 2.6) + SHEETS +
  put(-4, 6, cut(CREST, '#a5dbe9')) + cut(CREST, '#fff') + DROPS

// The office ends in the thick of it, this far behind its lip: all that is before it is
// still dry.
export const THICK = 100
const wave = (now: Now) =>
  `${clip('venerdiDry', `M-20 0L${-THICK} 60V${HEIGHT}H1800V0z`, ` transform="translate(${OUT} 0)"`, rolls(now))}${rolling(now, WAVE)}`

// And in front of everybody the water it comes with, up to their knees.
const SURF =
  cut('M-400 224C-340 216 -280 200 -200 190C-120 180 -30 182 22 199C56 210 76 218 96 224z', '#2cb6cc', ' opacity="0.7"') +
  cut('M-330 212C-280 198 -240 192 -200 189C-120 179 -34 181 20 196C54 206 78 216 100 228H72C48 218 28 211 6 205C-40 192 -120 189 -196 197C-240 202 -290 210 -330 212z', '#fff')

// ---------- the evening ----------

const STARS = line('M250 48h0M322 62h0M432 58h0M486 84h0M604 60h0M618 92h0M786 46h0M812 84h0M836 58h0M196 82h0', '#fff', 2.6)
const FLAMES =
  cut('M-19 0C-26 -12 -16 -20 -15 -32C-9 -28 -8 -24 -7 -20C-6 -34 2 -40 1 -54C12 -44 14 -32 12 -22C15 -24 17 -28 17 -32C24 -20 26 -10 18 0z', '#ff6a2b') +
  cut('M-12 0C-16 -10 -8 -14 -8 -22C-3 -18 -2 -14 -1 -12C1 -20 4 -24 3 -34C11 -24 14 -10 11 0z', '#ffb03b') +
  cut('M-6 0C-8 -8 -1 -10 0 -18C6 -10 8 -6 6 0z', '#fff0b0')

// How long the fire takes to catch.
export const CATCHES = 1.4

// The sun is down (see `beach`), a few stars are out, and there is one warm light: a
// fire on the sand, small, until it is given the ties. Its wood is drawn once more, over
// the night, which would darken it.
function evening({ at, marks: { kindles, fed } }: Now) {
  const burning = (small: number, large: number, art: string) =>
    put(WEST, 212, `<g transform="scale(0)">${through('scale', [[kindles, 0], [kindles + CATCHES, small], [fed, small], [fed + 0.6, large]])}${art}</g>`)
  const flickers = move('scale', '1 1;1.06 .93;.96 1.06;1 1', kindles, 1.7, EVER)
  return comes(STARS, at.from + 2.4, 1.6) + burning(1, 1.6, oval(0, -10, 150, 66, 'url(#venerdiEmber)')) + LOGS + burning(0.75, 1.4, `<g>${flickers}${FLAMES}</g>`)
}

// ---------- the ties ----------

// Where each is in the bunch, how it is turned, and its colour.
const [CORAL, BLUE] = ['#ff6b5e', '#6fd0ff']
const TIES = [[-58, -14, -34, CORAL], [-18, -26, 12, BLUE], [24, -20, -10, GOLD], [64, -10, 28, CORAL], [-22, 30, -12, GOLD], [14, 32, 16, BLUE]] as const
const tie = (size: number, color: string) => copy('venerdiTie', 0, 0, ` transform="scale(${size})" fill="${color}"`)

// When they are up, and when they begin to fall.
export const flightOf = ({ at, marks }: Now) => [at.from + 0.8, marks.fed - 0.5] as const
// How they go: thrown, slower and slower; and down, faster and faster.
const [THROWN, FALLING] = ['.2 .7 .5 1', '.6 0 .9 .6']
// Where something is, how it is turned, or how large it is.
type Pose = number | string

// Up from the first rows, all together; they open out over the fire, hang there for a
// moment, and go down in it. One has ended up round the neck of a palm.
function ties(now: Now) {
  const { at, marks: { fed } } = now
  const [up, falls] = flightOf(now)
  const flies = (type: Motion, low: Pose, high: Pose, down: Pose) => through(type, [[at.from, low], [up, high], [falls, high], [fed, down]], STAY + eased(THROWN, EVENLY, FALLING))
  const lands = (type: Motion, low: Pose, high: Pose, down: Pose) => through(type, [[at.from, low], [up, high], [up + 0.4, down]], STAY + eased(THROWN, FALLING))
  const sideways = through('translate', [[at.from, '-270 0'], [up, '0 0'], [falls, '0 0'], [fed, '-14 0']])
  const bunch = TIES.map(([x, y, turn, color]) => put(x, y, `<g>${flies('rotate', turn - 240, turn, turn + 90)}${tie(0.7, color)}</g>`)).join('')
  return (
    until(put(WEST + 14, 58, `<g>${sideways}<g>${flies('translate', '0 130', '0 0', '0 140')}<g>${flies('scale', 0.2, 1, 0.1)}${bunch}</g></g></g>`), fed) +
    put(105, 85, `<g>${lands('translate', '20 110', '0 -40', '0 0')}<g>${lands('rotate', -300, -20, 4)}${tie(0.8, CORAL)}</g></g>`)
  )
}

export const STAGE: Stage<'evening' | 'ties', Mark> = {
  defs: DEFS,
  window: clock,
  frame: FRAME,
  piece: balloon,
  setting: now => ({ back: beach(now) + office(now) }),
  heart: now => ({ back: wave(now), front: rolling(now, SURF) }),
  events: {
    evening: now => ({ back: evening(now) }),
    ties: now => ({ back: ties(now) }),
  },
}
