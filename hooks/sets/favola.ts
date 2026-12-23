import { chaosAt } from '../chaos'
import type { Scenery } from '../draw'
import { beatOf, dropLights, EVER, FONT, GOLD, inTurn, lap, lineAt, list, MONO, move, ORANGE, sec, STAY, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The scenery of «Fable 5.2», the first thing a new install sees: the cover of
// a book of fables, as wide as the stage, says «C'era una volta…» and opens on
// a night with a wood and a moon asleep. The tale's prompt comes in, a small
// screen with a face: it asks for help, for code and for stories; a star flies
// into the book on the lectern, and the prompt leaps in after it. At the first
// drop the book opens on its picture, the moon wakes up and a castle rises
// behind the band, a king and a princess waving from its tower; the stars draw
// 5.2 over the book, and when they sing to dance the castle does. A dragon
// flies by; when the tale says «Fine» it burns the word, since it does not end
// here. A knight rides in to dance, and the last drop has fireworks. In the
// window the version, 5.1 until the first drop, 5.2 from it; a magic wand for
// the singer's hand.

const SERIF = "Georgia, 'Times New Roman', serif"
const GREEN = '#39ff88'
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

// The castle's stone, lit and in shade; the book's cover.
const STONE = '#9a92e2'
const SHADE = '#786ec6'
const COVER = '#2b3a8f'

// A page of the open book, right (1) or left (-1) of its back at x 0.
const page = (side: 1 | -1) => `<path fill="${PAGE}" stroke="#c9b48a" stroke-width="2" d="M0 334Q${60 * side} 318 ${128 * side} 330V430Q${60 * side} 418 0 432Z"/>`

const DEFS = `<defs>
<radialGradient id="favolaGlow"><stop offset="0" stop-color="${GOLD}" stop-opacity="0.55"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
<linearGradient id="favolaNight" x2="0" y2="1"><stop stop-color="#12206e" stop-opacity=".3"/><stop offset="1" stop-color="#3a7fc0" stop-opacity=".8"/></linearGradient>
<pattern id="favolaWood" width="216" height="72" x="-38" y="-72" patternUnits="userSpaceOnUse"><path fill="#0f4550" d="M52 72L68 40H62L73 18H68L78 0L88 18H83L94 40H88L104 72ZM146 72L160 44H155L166 22H161L170 6L179 22H174L185 44H180L194 72Z"/><path fill="#0a2c3c" d="M-14 72L4 34H-2L12 10L26 34H20L38 72ZM98 72L112 44H107L118 22L129 44H124L138 72ZM202 72L220 34H214L228 10V72Z"/></pattern>
<clipPath id="favolaYard"><path d="M0 0H1080V150H0Z"/></clipPath>
<marker id="favolaStar" viewBox="-6 -6 12 12" markerWidth="17" markerHeight="17" markerUnits="userSpaceOnUse"><use href="#sparkle" fill="#ffe9a0"/></marker>
<g id="favolaTower"><path fill="${STONE}" d="M-18 0V-80H18V0Z"/><path fill="${SHADE}" d="M7 0V-80H18V0Z"/><path fill="#e0487f" d="M-24-78L0-120L24-78Z"/><path fill="#a82e60" d="M0-120V-78H24Z"/><path fill="${GOLD}" d="M-5-44V-56Q0-66 5-56V-44Z"/><path fill="#39ff88" d="M-1-118V-138L17-132L1-126V-118Z"/></g>
<g id="favolaSparks" fill="none"><circle r="8" stroke-width="7" stroke-dasharray=".7 3.489"/><circle r="14" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0 7.33"/></g>
<g id="favolaClaude"><path fill="${ORANGE}" d="M0 0h8v8h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1z"/><path d="M1 1h1v1h-1zM6 1h1v1h-1z"/></g>
<g id="favolaPrompt"><path d="M-15-9V0M15-9V0" stroke="#8d93b8" stroke-width="6"/><rect x="-35" y="-40" width="70" height="33" rx="6" fill="#10121c" stroke="#e9e4ff" stroke-width="3"/></g>
<g id="favolaWords">${page(1)}<path stroke="${INK}" stroke-width="4" opacity=".45" d="M14 354h96m-96 14h96m-96 14h96m-96 14h96m-96 14h60"/></g>
</defs>`

// ---------- how things move, here and in «Venerdì» ----------

// Every time a word is sung.
export function sung(song: Song, word: string) {
  const times: number[] = []
  for (let t = wordAt(song, word); t !== undefined; t = wordAt(song, word, times.length)) times.push(t)
  return times
}

// Where something is at each of its moments, one run after another: it goes
// straight from a point to the next, waits off the stage where the next run
// starts, and stays at the last point of all.
export function track(...runs: (readonly (readonly [number, string])[])[]) {
  const points = runs.flatMap((run, i) => {
    const before = runs[i - 1]?.at(-1)?.[0]
    const start = run[0]?.[1]
    return before === undefined || start === undefined ? run : [[before, start] as const, ...run]
  })
  const from = points[0]?.[0] ?? 0
  const took = (points.at(-1)?.[0] ?? 1) - from
  return move('translate', points.map(([, at]) => at).join(';'), took, sec(from), ` keyTimes="${points.map(([t]) => Number(((t - from) / took).toFixed(3))).join(';')}"${STAY}`)
}

// A text seen only from each of its moments to the end of it.
export const during = (text: string, from: readonly number[], to: readonly number[], look = '') =>
  `<text${look} opacity="0">${text}<set attributeName="opacity" to="1" begin="${list(from)}" end="${list(to)}"/></text>`

// A bubble with its point at 0 0 and `half` its width, popping up at each of
// its moments for `dur` seconds with the text that is seen then.
export const says = (half: number, dur: number, at: readonly number[], texts: string) =>
  `<g transform="scale(0)" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="17">${move('scale', '0;1.15;1;1;0', dur, list(at), ' keyTimes="0;.12;.2;.9;1"')}<path fill="#fff" d="M0 0l-6-9H-${half}v-24H${half}v24H6z"/><g transform="translate(0 -15)">${texts}</g></g>`

export const firstDrop = (song: Song) => partsOf(song, 'drop')[0]?.start ?? song.finaleAt

// ---------- the version in the window ----------

function version(song: Song) {
  const shown = inTurn([
    { at: 0, text: '5.1', attrs: 'fill="#8a8aa8"' },
    { at: firstDrop(song), text: '5.2', attrs: `fill="${GOLD}"` },
  ])
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#2a2140"/><rect x="610" y="20" width="88" height="78" fill="#0d0b24"/>` +
    `<g transform="translate(654)" text-anchor="middle" font-family="${SERIF}"><text y="38" font-style="italic" font-size="13" fill="#cfc6ea">Fable</text>` +
    `<g transform="translate(0 76)" font-weight="700" font-size="30" filter="url(#neon)">${shown}</g></g>`
  )
}

// ---------- the book of fables beside the singer ----------

function book(song: Song) {
  const six = firstDrop(song)
  const lit = dropLights(song)
  const stand = `<path d="M270 545h60L318 440h-36z" fill="#6b4524"/><rect x="180" y="430" width="240" height="14" rx="4" fill="#8a5a2e"/>`
  // Closed: a blue cover with its title in gold, until the first drop. It
  // jumps as the star flies into it, and trembles once the prompt is in.
  const tremble =
    move('rotate', '0 300 430;-7 300 430;5 300 430;0 300 430', 0.5, list(dust(song).slice(0, 1), FLIGHT)) +
    move('rotate', '-4 300 430;4 300 430;-4 300 430', 0.4, sec(leapAt(song) + 0.8), ` end="${sec(six)}"${EVER}`)
  const closed =
    `<g><set attributeName="visibility" to="hidden" begin="${sec(six)}" fill="freeze"/>${tremble}` +
    `<rect x="190" y="330" width="220" height="100" rx="6" fill="${COVER}" stroke="${GOLD}" stroke-width="4"/>` +
    `<g text-anchor="middle" font-family="${SERIF}" font-weight="700" fill="${GOLD}"><text x="300" y="377" font-size="40">Fable</text><text x="300" y="411" font-size="32">5.2</text></g></g>`
  // Open: on one side the prompt of the tale, happy ever after; on the other
  // words, a page of them turning over on every bar of the drops.
  const open =
    `<g visibility="hidden" transform="translate(300)"><set attributeName="visibility" to="visible" begin="${sec(six)}" fill="freeze"/>` +
    `${page(-1)}<use href="#favolaPrompt" transform="translate(-65 416)scale(1.4)"/><text x="-65" y="396" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="32" fill="${GREEN}">^_^</text>` +
    `<use href="#favolaWords"/><use href="#favolaWords">${move('scale', '1 1;1 1;0 1', song.bar, lit.on, ` keyTimes="0;.6;1" end="${lit.off}"${EVER}`)}</use></g>`
  // A warm glow through the drops.
  const glow = `<circle cx="300" cy="370" r="170" fill="url(#favolaGlow)" opacity="0"><set attributeName="opacity" to="0.8" begin="${lit.on}" end="${lit.off}"/></circle>`
  return glow + stand + closed + open
}

// ---------- how the tale starts ----------

// The cover, over the whole stage: how every fable starts, long enough to read
// it; then it is turned over from the right, its back following the edge. What
// is on it stands still as it goes, since letters sweeping by would flicker.
// The gold frame keeps clear of the edges, as the camera starts close, and the
// title of the red button, which stands before everything.
const OPENING =
  `<clipPath id="favolaCover"><rect x="-60" y="-40" width="1170" height="300"><animate attributeName="width" values="1170;1050;700;0" dur="1.1s" begin="1.1s"${STAY}/></rect></clipPath>` +
  `<g clip-path="url(#favolaCover)" fill="${GOLD}"><path fill="${COVER}" stroke="${GOLD}" stroke-width="6" d="M-9-40H1200V260H-9ZM108 48H972V206H108Z"/>` +
  `<use href="#sparkle" transform="translate(174 114)scale(5)"/><use href="#sparkle" transform="translate(906 114)scale(5)"/>` +
  `<text x="540" y="138" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-style="italic" font-size="76">C'era una volta…</text></g>` +
  `<path transform="translate(1090)" fill="${PAGE}" stroke="#c9b48a" stroke-width="4" d="M0-40Q26 110 0 260H40Q62 110 40-40Z">${move('translate', '1090 0;970 0;620 0;-80 0', 1.1, '1.1s', STAY)}</path>`

// The night behind the band, but for the picture and the window: stars, and a
// moon in a nightcap, asleep until the first drop. In the last it goes up and
// away, as the dragon comes to dance in its place.
function night(song: Song) {
  const six = sec(firstDrop(song))
  const last = partsOf(song, 'drop').at(-1)?.start ?? song.outroAt
  const seen = (to: string) => `<set attributeName="visibility" to="${to}" begin="${six}"${STAY}/>`
  return (
    `<path fill="url(#favolaNight)" fill-rule="evenodd" d="M0 24H1080V150H0ZM42 24V74H97V24ZM966 24V102H1062V24Z"/>` +
    `<path stroke="#fff6d8" stroke-width="3" stroke-linecap="round" d="M118 58h.1M232 82h.1M290 40h.1M352 74h.1M626 60h.1M784 38h.1M1022 122h.1M30 96h.1"/>` +
    `<g transform="translate(872 67)" stroke-linecap="round">${move('translate', '872 67;872 77;872 -50', 1.6, sec(last + 1.6), STAY)}<circle r="30" fill="#fff1b8"/><path d="M-19 14h.1M19 13h.1" stroke="#f7c98a" stroke-width="9"/>` +
    `<g fill="none" stroke="${INK}" stroke-width="4"><path d="M-17 0q5 5 10 0M7 0q5 5 10 0M0 13h.1">${seen('hidden')}</path><path visibility="hidden" d="M-12-2v4M12-2v4M-9 12q9 9 18 0">${seen('visible')}</path></g>` +
    `<path fill="#7a5cf0" d="M-30-8Q-26-46 14-44Q44-40 46-12L36-14Q30-26 24-18Q-4-24-30-8Z"/><circle cx="42" cy="-10" r="7" fill="${GOLD}"/></g>`
  )
}

// The wood, up from the ground as the cover opens, and down again where the
// castle comes.
const wood = (song: Song) =>
  `<g transform="translate(0 150)"><path transform="scale(1 0)" fill="url(#favolaWood)" d="M0-72H1080V0H0Z">${move('scale', '1 0;1 1.25;1 .9;1 1', 0.9, '1.2s', STAY)}${move('scale', '1 1;1 1.1;1 0', 0.7, sec(firstDrop(song)), STAY)}</path></g>`

// When the prompt leaps into the book: as everybody is called on the floor.
const leapAt = (song: Song) => wordAt(song, 'adesso') ?? firstDrop(song)

// The prompt the tale is about, a small screen on two legs, all alone in the
// night: in from the right as the tale starts, it stops by the singer and asks
// for help, for code and for stories, each as it is sung, watches the star go
// by, jumps for joy as 5.2 is here, takes a run-up and leaps over the singer's
// head into the book.
function prompt(song: Song) {
  const asks = ['aiuto', 'codice', 'storie'].flatMap(word => wordAt(song, word) ?? [])
  const [help] = asks
  const [star] = dust(song)
  if (help === undefined || asks.length < 3 || star === undefined) return ''
  const from = (song.lines[0]?.start ?? 0) - 0.6
  const here = star + FLIGHT
  const leap = leapAt(song)
  const way = track([[from, '1130 218'], [from + 4.2, '690 218'], [leap - 0.6, '690 218'], [leap, '716 218'], [leap + 0.2, '634 138'], [leap + 0.4, '540 113'], [leap + 0.6, '462 116'], [leap + 0.8, '430 148']])
  const faces = during('&gt;_', [0], [help]) + during('&gt;_&lt;', [help], [star]) + during('o_o', [star], [here]) + during('^_^', [here], [leap + 1])
  const said = ['Aiuto!', 'Codice!', 'Storie!'].map((text, i) => during(text, asks.slice(i, i + 1), asks.slice(i, i + 1).map(t => t + 1.2))).join('')
  return (
    `<g transform="translate(1130 218)" text-anchor="middle" font-weight="700">${way}<g>${move('scale', '1;1;1;.6;0', 0.8, sec(leap), STAY)}<g>${move('translate', '0 0;0 -13;0 0', 0.6, list([from, here]), ` end="${list([from + 4.2, leap - 0.6])}"${EVER}`)}` +
    `<use href="#favolaPrompt"/><g transform="translate(0 -16)" font-family="${MONO}" font-size="24" fill="${GREEN}">${faces}</g>` +
    `<g transform="translate(0 -46)">${says(42, 1.2, asks, said)}</g></g></g></g>`
  )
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

// The castle, up from behind the stage at the first drop, shaking as it rises;
// when they sing to dance it sways from the ground up, towers and all.
function castle(song: Song) {
  const beat = beatOf(song)
  const lit = dropLights(song)
  const tower = (x: number, y: number) => `<use href="#favolaTower" x="${x}" y="${y}"/>`
  // The king and the princess wave from their tower, and hop in the drops; a
  // heart beats over them when they are told to live happily ever after. They
  // duck behind the battlements while the chaos has a saucer over their heads.
  const happy = lineAt(song, 'vissero')
  const royals =
    `<g>${move('translate', '0 0;0 -6;0 0', 4 * beat, lit.on, ` end="${lit.off}"${EVER}`)}${move('translate', '0 0;0 52;0 52;0 0', 7.4, chaosAt(song)(1), ' keyTimes="0;.05;.94;1"')}<g transform="translate(130 64) scale(4.5)"><use href="#favolaClaude"/><use href="#favolaClaude" x="11"/>` +
    `<path fill="${GOLD}" d="M1 0V-2.4L2.6-1.2L4-2.8L5.4-1.2L7-2.4V0Z"/><path fill="#ff8ac4" d="M12.6 0L15-5.4L17.4 0Z"/><path fill="#ffe0ef" d="M15-5.4Q20-4 20 3H18.4Q18.6-2 15-5.4Z"/>` +
    `<g fill="${ORANGE}">${move('translate', '0 0;0 -1.4;0 0', 4 * beat, sec(firstDrop(song)), EVER)}<path d="M-1.5 0h1.5v3h-1.5zM19 0h1.5v3h-1.5z"/></g></g>` +
    (happy === undefined ? '' : `<g transform="translate(173 32)"><use href="#heart" fill="#ff4d78" transform="scale(0)">${move('scale', '0;2;1.6;2;1.6;2;0', 4.2, sec(happy + 0.6))}</use></g>`) +
    `</g>`
  const dances = sung(song, 'salta')
  return (
    `<g clip-path="url(#favolaYard)"><g transform="translate(0 150)">${move('translate', '0 150;3 118;-3 88;3 58;-3 28;2 8;0 -4;0 0', 2.4, sec(firstDrop(song)), STAY)}<g>${dances.length > 0 ? move('skewX', '0;7;0;-7;0', 4 * beat, list(dances), ' repeatCount="4"') : ''}` +
    `${tower(664, 156)}${tower(806, 160)}${tower(938, 174)}<path fill="${SHADE}" d="M100 150V108H980V150ZM478 150V84H602V150Z"/><path stroke="${SHADE}" stroke-width="9" stroke-dasharray="14 8" d="M100 104H980M478 80H602"/>` +
    `<path stroke="#6157ab" stroke-width="2" stroke-dasharray="18 24" d="M106 118H980M126 140H980"/><path stroke="${GOLD}" stroke-width="10" stroke-dasharray="5 59" d="M250 129H980"/>` +
    `${royals}<path fill="${STONE}" d="M122 150V88H226V150Z"/><path fill="${SHADE}" d="M204 150V88H226V150Z"/><path stroke="${STONE}" stroke-width="10" stroke-dasharray="17 12" d="M122 85H226"/><path fill="${GOLD}" d="M162 150V124Q174 106 186 124V150Z"/></g></g></g>`
  )
}

// 5.2 in stars over the book, out of it as it is first sung in a drop, and
// swelling each time it is sung again; it keeps clear of the closing sign.
function constellation(song: Song) {
  const [first, ...again] = sung(song, 'cinque').filter(t => t > firstDrop(song))
  if (first === undefined) return ''
  return (
    `<g transform="translate(430 140)">${move('translate', '430 140;374 83', 0.7, sec(first), STAY)}<g transform="scale(0)">${move('scale', '0;1.2;.9', 0.7, sec(first), STAY)}${again.length > 0 ? move('scale', '.9;1.2;.9', 0.6, list(again)) : ''}` +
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
    `<g transform="translate(540 92)"><g transform="scale(0)">${move('scale', '0 1;1.08 1;1 1', 0.6, sec(fine), STAY)}<animate attributeName="opacity" values="1;0" dur="0.7s" begin="${sec(burn + 1.2)}" fill="freeze"/>` +
    `<path fill="${PAGE}" stroke="#c9b48a" stroke-width="3" d="M-70-27H70V27H-70Z"><animate attributeName="fill" values="${PAGE};#d97b2e;#2a1712" dur="1.1s" begin="${sec(burn + 0.4)}" fill="freeze"/></path><text y="16" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-weight="700" font-size="48" fill="#8a2f3c">Fine</text></g></g>`
  const fire =
    `<g transform="translate(118 44)"><g transform="scale(0)">${move('scale', '0 .3;.5 .7;1 1;1.05 .9;1 1.1;1.05 1;1.1 1', 2.2, sec(burn - 0.2))}<animate attributeName="opacity" values="1;1;1;0" dur="2.2s" begin="${sec(burn - 0.2)}"/>` +
    `<path fill="#ff7a1a" d="M0 0Q30-18 62-14Q96-38 122-22Q156-36 172-4Q176 20 146 24Q118 40 92 24Q56 30 0 8Z"/><path fill="#ffd23b" d="M8 3Q40-8 70-4Q98-20 118-8Q142-14 146 4Q138 14 116 12Q90 22 66 12Q40 14 8 6Z"/></g></g>`
  return (
    card +
    `<g transform="translate(-150 70)">${way}<g>${move('translate', '0 0;0 -7;0 0', 4 * beat, sec(flight - 2), EVER)}<g>${move('rotate', '0 68 40;-7 68 40;0 68 40;7 68 40;0 68 40', 8 * beat, sec(last + 4), EVER)}<g transform="scale(4)" shape-rendering="crispEdges"><g transform="translate(18 10)"><path fill="#8a5cf6" stroke="#c4a8ff" stroke-width=".5" d="M0 1L-2-12L-16-13Q-12-9-14-5Q-9-5-9 0Q-5-3 0 1M-14-5L-2-12L-9 0">${move('scale', '1 1;1 -.5;1 1', 4 * beat, sec(flight - 2), EVER)}</path></g>${DRAGON}</g></g>${fire}</g></g>`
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
      `<defs><g id="favolaBurst${i}" opacity="0">${move('scale', '.2;1.7;2.2;2.3', dur, from, EVER)}<animate attributeName="opacity" values="0;1;.9;0" dur="${lap(dur)}" begin="${from}"${EVER}/><use href="#favolaSparks"/></g></defs>` +
      bursts.map(([x, y, color]) => `<use href="#favolaBurst${i}" x="${x}" y="${y}" stroke="${color}"/>`).join('')
    )
  }
  return volley(0, [[278, 54, '#39ff88'], [736, 50, '#ff5fdc']]) + volley(1, [[50, 112, GOLD], [540, 88, '#3fe0ff'], [1022, 128, '#39ff88']])
}

const tale = (song: Song) => night(song) + wood(song) + castle(song) + constellation(song) + fireworks(song) + dragon(song)

// ---------- what crosses the front of the stage ----------

// The knight on his horse: in from the left in the second drop as far as the
// amplifier, where the horse rears, and there they dance to the end.
function knight(song: Song) {
  const start = partsOf(song, 'drop')[1]?.start
  if (start === undefined) return ''
  const step = 2 * beatOf(song)
  const from = sec(start)
  const legs = (values: string, xs: readonly number[]) =>
    `<g>${move('translate', values, 2 * step, from, ` calcMode="discrete"${EVER}`)}<path stroke="#f4f1ff" stroke-width="1.6" d="${xs.map(x => `M${x} 9v3.4`).join('')}"/></g>`
  return (
    `<g transform="translate(-120 172)">${track([[start + 0.6, '-120 172'], [start + 4.4, '652 172']])}<g>${move('translate', '0 0;0 -5;0 0', step, from, EVER)}<g>${move('rotate', '0 10 46;-26 10 46;-22 10 46;0 10 46', 1.2, sec(start + 4.4), ' repeatCount="2"')}<g transform="scale(4)" shape-rendering="crispEdges">` +
    `<g transform="translate(3 -2.6)"><use href="#favolaClaude"/><path fill="#b9c2d0" d="M-.5-1.2h9v4h-1v-2h-7v2h-1z"/><path fill="#ff3b6e" d="M5-1.2q0-3.6-6-2.6q3.4.6 3 2.6z"/></g>` +
    `${legs('0 0;0 -1.3', [2.8, 12.4])}${legs('0 -1.3;0 0', [5, 10.2])}${HORSE}<path fill="#ff3fd8" d="M5 5h6v4h-6z"/><path stroke="#efd9a7" stroke-width=".8" d="M7 4L23-3"/><path fill="${GOLD}" d="M22.6-2.8l-5-.6l2.4-2.4z"/><path fill="${ORANGE}" d="M10 1h2.6v1.7h-2.6z"/></g></g></g></g>`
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
  wall: version,
  prop: book,
  backdrop: tale,
  overlay: song => stardust(song) + prompt(song) + knight(song) + OPENING,
  gadget: { pixels: WAND, colors: WAND_COLORS },
}
