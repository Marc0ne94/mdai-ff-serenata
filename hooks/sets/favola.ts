import type { Scenery } from '../draw'
import { dropLights, inTurn, lineAt, n1, ORANGE, sec, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The scenery of «Fable 5.2»: in the window a night sky full of stars and the
// version, 5.1 until the first drop, 5.2 from it; beside the singer a book of
// fables on a lectern, closed until the first drop, then open on «C'era una
// volta…», its pages turning on every bar of the drops, sparkling; a magic
// wand for the singer's hand. What it tells comes out of it: a trail of
// stardust flies into the closed book until it trembles, and at the first drop
// a castle rises behind the band, a king and a princess waving from its tower,
// and the stars draw 5.2 over the book. A dragon flies by; when the tale says
// «Fine» it burns the word, since it does not end here. A knight trots across
// the front, and in the last drop everybody dances under the fireworks.

const SERIF = "Georgia, 'Times New Roman', serif"
const GOLD = '#ffd166'
const PAGE = '#f6ecd2'
const INK = '#5a4632'

// Pixel art: rows of letters drawn as one path for each colour, a run of
// pixels at a time.
const art = (rows: readonly string[], colors: Readonly<Record<string, string>>) =>
  `<g transform="translate(0 .5)" stroke-width="1.05">` +
  Object.entries(colors)
    .map(([letter, color]) => `<path stroke="${color}" d="${rows.flatMap((row, y) => [...row.matchAll(new RegExp(`${letter}+`, 'g'))].map(run => `M${run.index} ${y}h${run[0].length}`)).join('')}"/>`)
    .join('') +
  `</g>`

const DRAGON = art(
  [
    '..........................Y...Y...',
    '..........................YY..YY..',
    '.........................GGGGGGG..',
    '........................GGGGGGGGG.',
    '..D.....................GWWGGGWWG.',
    '.DDD...................GGWKGGGWKGG',
    'DDDDD..............D...GGWKGGGWKGG',
    '..G............D..DD...GGGGGGGGGGG',
    '..GG.......D..DD.GGG..GGPGGKGGKGPG',
    '..GGG.....DD.GGGGGGGGGGGGGGGGGGGGG',
    '...GGGG..GGGGGGGGGGGGGGGGKRRRRRKG.',
    '....GGGGGGGGGGGGGGGGGGGGGGKKKKKG..',
    '.....GGGGGGGGGGGLLLLLLGGGGGGGGG...',
    '.......GGGGGGLLLLLLLLLLG..........',
    '..........GGGGLLLLLLLGG...........',
    '..........GGG.......GGG...........',
    '..........YYY.......YYY...........',
  ],
  { G: '#3fbf6a', D: '#1f8a48', L: '#d3f5a6', W: '#fff', K: '#10241a', Y: '#ffe0a0', R: '#ff5a6a', P: '#ff9db0' },
)
const HORSE = art(
  [
    '............M.W...',
    '...........MWWWW..',
    '...........MWKWWWW',
    '..........MMWWWWWW',
    'M........MMWWWW...',
    'MM.WWWWWWWWWWWW...',
    'MMWWWWWWWWWWWWW...',
    'M.WWWWWWWWWWWWW...',
    '..WWWWWWWWWWWW....',
  ],
  { W: '#f4f1ff', M: '#a98cff', K: '#1a1428' },
)

// The castle's stone, lit and in shade.
const STONE = '#4d4789'
const SHADE = '#37326a'

const DEFS = `<defs>
<radialGradient id="favolaGlow"><stop offset="0" stop-color="${GOLD}" stop-opacity="0.55"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
<clipPath id="favolaYard"><path d="M0 0H1080V150H0Z"/></clipPath>
<marker id="favolaStar" viewBox="-6 -6 12 12" markerWidth="17" markerHeight="17" markerUnits="userSpaceOnUse"><use href="#sparkle" fill="#ffe9a0"/></marker>
<g id="favolaTower"><path fill="${STONE}" d="M-18 0V-80H18V0Z"/><path fill="${SHADE}" d="M7 0V-80H18V0Z"/><path fill="#e0487f" d="M-24-78L0-120L24-78Z"/><path fill="#a82e60" d="M0-120V-78H24Z"/><path fill="${GOLD}" d="M-5-44V-56Q0-66 5-56V-44Z"/><path fill="#39ff88" d="M-1-118V-138L17-132L1-126V-118Z"/></g>
<g id="favolaSparks" fill="none"><circle r="8" stroke-width="7" stroke-dasharray=".7 3.489"/><circle r="14" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0 7.33"/></g>
<g id="favolaClaude"><path fill="${ORANGE}" d="M0 0h8v8h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1z"/><path d="M1 1h1v1h-1zM6 1h1v1h-1z"/></g>
</defs>`

const list = (times: readonly number[], after = 0) => times.map(t => sec(t + after)).join(';')
const move = (type: 'translate' | 'rotate' | 'scale', values: string, dur: number, begin: string, more = '') =>
  `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${sec(dur)}" begin="${begin}"${more}/>`
const LOOP = ' repeatCount="indefinite"'
const STAY = ' fill="freeze"'
const beatOf = (song: Song) => song.pulse ?? song.beat

// Where something is at each of its moments, one run after another: it goes
// straight from a point to the next, waits off the stage where the next run
// starts, and stays at the last point of all.
function track(...runs: (readonly (readonly [number, string])[])[]) {
  const points = runs.flatMap((run, i) => {
    const before = runs[i - 1]?.at(-1)?.[0]
    const start = run[0]?.[1]
    return before === undefined || start === undefined ? run : [[before, start] as const, ...run]
  })
  const from = points[0]?.[0] ?? 0
  const took = (points.at(-1)?.[0] ?? 1) - from
  return move('translate', points.map(([, at]) => at).join(';'), took, sec(from), ` keyTimes="${points.map(([t]) => Number(((t - from) / took).toFixed(3))).join(';')}"${STAY}`)
}

const firstDrop = (song: Song) => partsOf(song, 'drop')[0]?.start ?? song.finaleAt

// ---------- the sky and the version in the window ----------

// The stars drawn with the room's random numbers, as every wall is.
function sky(song: Song, r: () => number) {
  const six = firstDrop(song)
  let stars = ''
  for (let i = 0; i < 9; i++) {
    stars +=
      `<circle cx="${n1(614 + r() * 80)}" cy="${n1(22 + r() * 72)}" r="${n1(0.6 + r() * 0.8)}">` +
      `<animate attributeName="opacity" values="1;0.3;1" dur="${n1(2 + r() * 2)}s" repeatCount="indefinite"/></circle>`
  }
  const version = inTurn(
    [
      { at: 0, text: '5.1', color: '#8a8aa8' },
      { at: six, text: '5.2', color: GOLD },
    ].map(({ at, text, color }) => ({
      at,
      text,
      attrs: `x="654" y="76" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="30" fill="${color}" filter="url(#neon)"`,
    })),
  )
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#2a2140"/><rect x="610" y="20" width="88" height="78" fill="#0d0b24"/>` +
    `<g fill="#fff6d8">${stars}</g>` +
    `<text x="654" y="38" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-size="11" fill="#cfc6ea">Fable</text>` +
    version
  )
}

// ---------- the book of fables beside the singer ----------

function book(song: Song) {
  const six = firstDrop(song)
  const lit = dropLights(song)
  const stand =
    `<ellipse cx="300" cy="545" rx="80" ry="6" fill="#000" opacity="0.35"/>` +
    `<polygon points="270,545 330,545 318,440 282,440" fill="#6b4524"/><rect x="180" y="430" width="240" height="14" rx="4" fill="#8a5a2e"/>`
  // Closed: a blue cover with its title in gold, until the first drop. It
  // jumps as the stardust flies into it, and trembles through the break.
  const shut = partsOf(song, 'break')[0]?.start ?? six
  const tremble =
    move('rotate', '0 300 430;-7 300 430;5 300 430;0 300 430', 0.5, list(dust(song).slice(0, 1), FLIGHT)) +
    move('rotate', '-2 300 430;2 300 430;-2 300 430', 0.4, sec(shut), ` end="${sec(six)}"${LOOP}`)
  const closed =
    `<g><set attributeName="visibility" to="hidden" begin="${sec(six)}" fill="freeze"/><g>${tremble}` +
    `<rect x="190" y="330" width="220" height="100" rx="6" fill="#2b3a8f" stroke="${GOLD}" stroke-width="4"/>` +
    `<rect x="202" y="340" width="196" height="80" rx="3" fill="none" stroke="${GOLD}" stroke-width="1.5"/>` +
    `<text x="300" y="384" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="34" fill="${GOLD}">Fable</text>` +
    `<text x="300" y="410" text-anchor="middle" font-family="${SERIF}" font-size="18" fill="${GOLD}">5.2</text></g></g>`
  // Open: two pages, the first words on the left, lines of text on the right,
  // a page turning over on every bar of the drops.
  const lines = (x: number, from: number) =>
    [0, 1, 2, 3, 4].map(i => `<rect x="${x}" y="${from + i * 13}" width="${i === 4 ? 60 : 96}" height="3" fill="${INK}" opacity="0.45"/>`).join('')
  const turning =
    `<g transform="translate(300 0)"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 1;-1 1" keyTimes="0;0.6;1" dur="${sec(song.bar)}" begin="${lit.on}" end="${lit.off}" repeatCount="indefinite"/>` +
    `<rect x="0" y="330" width="122" height="98" fill="#efe2c2" stroke="#c9b48a" stroke-width="1.5"/>${lines(12, 352)}</g></g>`
  const open =
    `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${sec(six)}" fill="freeze"/>` +
    `<path d="M 300 334 Q 240 318 172 330 L 172 430 Q 240 418 300 432 Q 360 418 428 430 L 428 330 Q 360 318 300 334 Z" fill="${PAGE}" stroke="#c9b48a" stroke-width="2"/>` +
    `<line x1="300" y1="334" x2="300" y2="432" stroke="#c9b48a" stroke-width="2"/>` +
    `<text x="236" y="366" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-size="22" fill="${INK}">C'era</text>` +
    `<text x="236" y="396" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-size="22" fill="${INK}">una volta…</text>` +
    lines(312, 352) +
    turning +
    `</g>`
  // Sparkles over the open book, and a warm glow through the drops.
  let sparkles = ''
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * 2 * Math.PI + 0.5
    sparkles +=
      `<g transform="translate(${Math.round(300 + 150 * Math.cos(angle))} ${Math.round(330 + 90 * Math.sin(angle))})"><use href="#sparkle" fill="#fff3b0" transform="scale(0)">` +
      `${move('scale', '0;2.2;0', 2 * beatOf(song), sec(six + (i * beatOf(song)) / 1.5), LOOP)}</use></g>`
  }
  const glow =
    `<circle cx="300" cy="370" r="170" fill="url(#favolaGlow)" opacity="0">` +
    `<set attributeName="opacity" to="0.8" begin="${lit.on}" fill="freeze"/><set attributeName="opacity" to="0" begin="${lit.off}" fill="freeze"/></circle>`
  return glow + stand + closed + open + sparkles
}

// ---------- what comes out of the book ----------

// The stardust flies three seconds and lands in the book: as the fifth point
// two is told to have come, and as the last drop starts.
const FLIGHT = 3
function dust(song: Song) {
  const told = lineAt(song, 'cinque')
  const last = partsOf(song, 'drop').at(-1)
  return [...(told === undefined ? [] : [told]), ...(last ? [last.start] : [])].map(t => t - FLIGHT)
}

// A big star drawing a trail behind it, dot by dot.
function stardust(song: Song) {
  const from = dust(song)
  if (from.length === 0) return ''
  const time = `dur="${FLIGHT}s" begin="${list(from)}"`
  return (
    `<path id="favolaFlight" pathLength="1000" d="M1100 90C1000 0 820 10 720 40S620 108 540 92S420 20 320 36S170 96 250 108S400 60 430 140" fill="none" stroke="#ffe9a0" stroke-width="5" stroke-linecap="round" stroke-dasharray="${'0 13 '.repeat(12)}0 3000" stroke-dashoffset="156">` +
    `<animate attributeName="stroke-dashoffset" values="156;-1000" dur="${sec(FLIGHT * 1.156)}" begin="${list(from)}"/></path>` +
    `<g opacity="0"><set attributeName="opacity" to="1" ${time}/><use href="#sparkle" fill="#fff" transform="scale(3)"><animateMotion ${time}><mpath href="#favolaFlight"/></animateMotion></use></g>`
  )
}

// The castle, up from behind the stage at the first drop, shaking as it rises.
function castle(song: Song) {
  const beat = beatOf(song)
  const lit = dropLights(song)
  const tower = (x: number, y: number) => `<use href="#favolaTower" x="${x}" y="${y}"/>`
  // The king and the princess wave from their tower, and hop in the drops; a
  // heart beats over them when they are told to live happily ever after.
  const happy = [lineAt(song, 'vissero'), lineAt(song, 'vissero', 1)].filter(t => t !== undefined)
  const royals =
    `<g>${move('translate', '0 0;0 -6;0 0', 4 * beat, lit.on, ` end="${lit.off}"${LOOP}`)}<g transform="translate(130 64) scale(4.5)"><use href="#favolaClaude"/><use href="#favolaClaude" x="11"/>` +
    `<path fill="${GOLD}" d="M1 0V-2.4L2.6-1.2L4-2.8L5.4-1.2L7-2.4V0Z"/><path fill="#ff8ac4" d="M12.6 0L15-5.4L17.4 0Z"/><path fill="#ffe0ef" d="M15-5.4Q20-4 20 3H18.4Q18.6-2 15-5.4Z"/>` +
    `<g fill="${ORANGE}">${move('translate', '0 0;0 -1.4;0 0', 4 * beat, sec(firstDrop(song)), LOOP)}<path d="M-1.5 0h1.5v3h-1.5zM19 0h1.5v3h-1.5z"/></g></g>` +
    (happy.length > 0 ? `<g transform="translate(173 32)"><use href="#heart" fill="#ff4d78" transform="scale(0)">${move('scale', '0;2;1.6;2;1.6;2;0', 4.2, list(happy, 0.6))}</use></g>` : '') +
    `</g>`
  return (
    `<g clip-path="url(#favolaYard)"><g transform="translate(0 150)">${move('translate', '0 150;3 118;-3 88;3 58;-3 28;2 8;0 -4;0 0', 2.4, sec(firstDrop(song)), STAY)}` +
    `${tower(632, 156)}${tower(806, 160)}${tower(938, 174)}<path fill="${SHADE}" d="M100 150V108H980V150ZM478 150V84H602V150Z"/><path stroke="${SHADE}" stroke-width="9" stroke-dasharray="14 8" d="M100 104H980M478 80H602"/>` +
    `<path stroke="#2a2554" stroke-width="2" stroke-dasharray="18 24" d="M106 118H980M126 140H980"/><path stroke="${GOLD}" stroke-width="10" stroke-dasharray="5 59" d="M250 129H980"/>` +
    `${royals}<path fill="${STONE}" d="M122 150V88H226V150Z"/><path fill="${SHADE}" d="M204 150V88H226V150Z"/><path stroke="${STONE}" stroke-width="10" stroke-dasharray="17 12" d="M122 85H226"/><path fill="${GOLD}" d="M162 150V124Q174 106 186 124V150Z"/></g></g>`
  )
}

// 5.2 in stars over the book, out of it as it is first sung in a drop, and
// swelling each time it is sung again.
function constellation(song: Song) {
  const sung: number[] = []
  for (let t = wordAt(song, 'cinque'); t !== undefined; t = wordAt(song, 'cinque', sung.length)) sung.push(t)
  const [first, ...again] = sung.filter(t => t > firstDrop(song))
  if (first === undefined) return ''
  return (
    `<g transform="translate(430 140)">${move('translate', '430 140;398 76', 0.7, sec(first), STAY)}<g transform="scale(0)">${move('scale', '0;1.25;1', 0.7, sec(first), STAY)}${again.length > 0 ? move('scale', '1;1.3;1', 0.6, list(again)) : ''}` +
    `<g fill="none" stroke="#ffe9a0" stroke-opacity=".6" stroke-width="3" marker-start="url(#favolaStar)" marker-mid="url(#favolaStar)" marker-end="url(#favolaStar)"><path d="M-26-28H-42L-60-28V-14L-61-2L-44-6L-29 1L-25 14L-34 26L-50 28L-62 20M26-14L34-26L50-28L61-18L57-4L44 10L26 28H44L62 28"/></g><use href="#sparkle" fill="#fff" transform="translate(-3 24) scale(1.9)"/></g></g>`
  )
}

// The dragon: it flies across as the song answers in flight; it comes back
// when the tale says «Fine», burns the word with a slow puff of fire and goes
// on; and in the last drop it stays, over the keys, dancing.
function dragon(song: Song) {
  const beat = beatOf(song)
  const drops = partsOf(song, 'drop')
  const flight = wordAt(song, 'volo')
  const fine = wordAt(song, 'contenti')
  const back = lineAt(song, 'non finisce')
  const burn = wordAt(song, 'finisce')
  const away = drops.find(d => d.start > (burn ?? 0))?.start
  const last = drops.at(-1)?.start
  if (flight === undefined || fine === undefined || back === undefined || burn === undefined || away === undefined || last === undefined) return ''
  const way = track(
    [[flight - 2, '-150 70'], [flight + 1.4, '480 58'], [flight + 5, '1120 60']],
    [[back, '-150 70'], [back + 1.9, '318 38'], [away - 0.2, '318 38'], [away + 0.9, '600 60'], [away + 2.8, '1120 40']],
    [[last - 0.6, '-150 60'], [last + 1.8, '360 58'], [last + 4, '806 40']],
  )
  const card =
    `<g transform="translate(540 92)"><g transform="scale(0)">${move('scale', '0 1;1.08 1;1 1', 0.6, sec(fine), STAY)}<g><animate attributeName="opacity" values="1;0" dur="0.7s" begin="${sec(burn + 1.2)}" fill="freeze"/>` +
    `<path fill="${PAGE}" stroke="#c9b48a" stroke-width="3" d="M-70-27H70V27H-70Z"><animate attributeName="fill" values="${PAGE};#d97b2e;#2a1712" dur="1.1s" begin="${sec(burn + 0.4)}" fill="freeze"/></path><text y="16" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-weight="700" font-size="48" fill="#8a2f3c">Fine</text></g></g></g>`
  const fire =
    `<g transform="translate(118 44)"><g transform="scale(0)">${move('scale', '0 .3;.5 .7;1 1;1.05 .9;1 1.1;1.05 1;1.1 1', 2.2, sec(burn - 0.2))}<animate attributeName="opacity" values="1;1;1;0" dur="2.2s" begin="${sec(burn - 0.2)}"/>` +
    `<path fill="#ff7a1a" d="M0 0Q30-18 62-14Q96-38 122-22Q156-36 172-4Q176 20 146 24Q118 40 92 24Q56 30 0 8Z"/><path fill="#ffd23b" d="M8 3Q40-8 70-4Q98-20 118-8Q142-14 146 4Q138 14 116 12Q90 22 66 12Q40 14 8 6Z"/></g></g>`
  return (
    card +
    `<g transform="translate(-150 70)">${way}<g>${move('translate', '0 0;0 -7;0 0', 4 * beat, sec(flight - 2), LOOP)}<g>${move('rotate', '0 68 40;-7 68 40;0 68 40;7 68 40;0 68 40', 8 * beat, sec(last + 4), LOOP)}<g transform="scale(4)" shape-rendering="crispEdges"><g transform="translate(18 10)"><path fill="#8a5cf6" stroke="#c4a8ff" stroke-width=".5" d="M0 1L-2-12L-16-13Q-12-9-14-5Q-9-5-9 0Q-5-3 0 1M-14-5L-2-12L-9 0">${move('scale', '1 1;1 -.5;1 1', 4 * beat, sec(flight - 2), LOOP)}</path></g>${DRAGON}</g></g>${fire}</g></g>`
  )
}

// Fireworks all over the wall through the last drop, two volleys in turn, slow:
// each opens as the other goes out.
function fireworks(song: Song) {
  const last = partsOf(song, 'drop').at(-1)
  if (last === undefined) return ''
  const dur = 8 * beatOf(song)
  const volley = (i: number, bursts: readonly (readonly [number, number, string])[]) => {
    const from = sec(last.start + (i * dur) / 2)
    return (
      `<defs><g id="favolaBurst${i}" opacity="0">${move('scale', '.2;1.7;2.2;2.3', dur, from, LOOP)}<animate attributeName="opacity" values="0;1;.9;0" dur="${sec(dur)}" begin="${from}"${LOOP}/><use href="#favolaSparks"/></g></defs>` +
      bursts.map(([x, y, color]) => `<use href="#favolaBurst${i}" x="${x}" y="${y}" stroke="${color}"/>`).join('')
    )
  }
  return volley(0, [[278, 54, '#39ff88'], [736, 50, '#ff5fdc']]) + volley(1, [[50, 112, GOLD], [540, 88, '#3fe0ff'], [1022, 128, '#39ff88']])
}

const tale = (song: Song) => castle(song) + constellation(song) + fireworks(song) + dragon(song)

// ---------- what crosses the front of the stage ----------

// The knight on his horse: across the front in the second drop and in the last,
// then in again, to dance to the end at the foot of the princess's tower.
function knight(song: Song) {
  const [, second, third] = partsOf(song, 'drop')
  if (second === undefined || third === undefined) return ''
  const step = 2 * beatOf(song)
  const from = sec(second.start)
  const legs = (values: string, xs: readonly number[]) =>
    `<g>${move('translate', values, 2 * step, from, ` calcMode="discrete"${LOOP}`)}<path stroke="#f4f1ff" stroke-width="1.6" d="${xs.map(x => `M${x} 9v3.4`).join('')}"/></g>`
  const way = track([[second.start + 0.6, '-120 172'], [second.start + 7.4, '1100 172']], [[third.start + 1.2, '-120 172'], [third.start + 7, '1100 172']], [[third.start + 7.4, '-120 172'], [third.start + 9, '162 172']])
  return (
    `<g transform="translate(-120 172)">${way}<g>${move('translate', '0 0;0 -5;0 0', step, from, LOOP)}<g transform="scale(4)" shape-rendering="crispEdges">` +
    `<g transform="translate(3 -2.6)"><use href="#favolaClaude"/><path fill="#b9c2d0" d="M-.5-1.2h9v4h-1v-2h-7v2h-1z"/><path fill="#ff3b6e" d="M5-1.2q0-3.6-6-2.6q3.4.6 3 2.6z"/></g>` +
    `${legs('0 0;0 -1.3', [2.8, 12.4])}${legs('0 -1.3;0 0', [5, 10.2])}${HORSE}<path fill="#ff3fd8" d="M5 5h6v4h-6z"/><path stroke="#efd9a7" stroke-width=".8" d="M7 4L23-3"/><path fill="${GOLD}" d="M22.6-2.8l-5-.6l2.4-2.4z"/><path fill="${ORANGE}" d="M10 1h2.6v1.7h-2.6z"/></g></g></g>`
  )
}

// ---------- the wand for the singer's hand ----------

const WAND = [
  '....Y....',
  '...YWY...',
  '.YYYWYYY.',
  '..YYYYY..',
  '..YY.YY..',
  '....P....',
  '....P....',
  '....P....',
  '....P....',
  '....P....',
  '....P....',
  '....P....',
  '.........',
  '.........',
  '.........',
]
const WAND_COLORS: Record<string, string> = { Y: GOLD, W: '#ffffff', P: '#8a5cf6' }

export const FAVOLA: Scenery = {
  neon: ['FABLE 5.2', 'FELICI E CONTENTI'],
  defs: DEFS,
  wall: sky,
  prop: book,
  backdrop: tale,
  overlay: song => stardust(song) + knight(song),
  gadget: { pixels: WAND, colors: WAND_COLORS },
}
