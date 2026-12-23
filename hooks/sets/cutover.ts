import type { Scenery } from '../draw'
import { beatOf, dropLights, extra, inTurn, kickSpans, lap, lineAt, list, MONO, ORANGE, sec, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf, sectionsOf } from '../song'

// The scenery of «Cutover»: in the window a terminal on the production system
// at three in the morning, transports scrolling past, an import bar filling up
// to the first drop, its return code red in each break (RC 8, errors) and
// green in each drop (RC 0), LIVE in the last; beside the singer the switch to
// production, its lever thrown at the first drop, its lamps red until then and
// green after; a can of energy drink for the singer's hand. Behind the band the
// night itself: the transports are crates on a conveyor belt, one by one into
// production, jammed and red in each break, running green in each drop, with
// somebody riding on them; a clock says how late it is; under the terminal a
// Claude sleeps on its desk, beside a tower of coffee cups one higher with each
// line, and jumps up at each «Va' in produzione!»; at the end the last crates
// spell SIAMO LIVE and the shutter opens on the sunrise.

const LETTERS = `font-family="${MONO}" font-weight="700" text-anchor="middle"`
const GREEN = '#39ff88'
const RED = '#ff4d4d'
const PALE = '#cfd3e6'
const STEEL = '#4a4f5c'
const DAWN = '#ffd166'

const DEFS = `<defs>
<clipPath id="cutoverLog"><path d="M610 33h88v36h-88z"/></clipPath>
<clipPath id="cutoverDoor"><path d="M108 25H370V150H108z"/></clipPath>
<clipPath id="cutoverBelt"><path d="M0 0H930V150H0z"/></clipPath>
<radialGradient id="cutoverGlow"><stop stop-color="${GREEN}" stop-opacity="0.5"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0"/></radialGradient>
<linearGradient id="cutoverDawn" x2="0" y2="1"><stop stop-color="#3a2a6e"/><stop offset="0.4" stop-color="#c2557f"/><stop offset="0.7" stop-color="#ffa35c"/></linearGradient>
<linearGradient id="cutoverLight" x2="0" y2="1"><stop stop-color="#ffa35c" stop-opacity="0.45"/><stop offset="1" stop-color="#ffa35c" stop-opacity="0"/></linearGradient>
<path id="cutoverBox" d="M-18 -26H18V0H-18zM-18 -20H18M-18 -5H18" stroke="#000" stroke-opacity="0.35" stroke-width="2"/>
<g id="cutoverRed" fill="#f0484a"><use href="#cutoverBox"/><text y="-8.5" ${LETTERS} font-size="12" fill="#2a0507">RC 8</text></g>
<pattern id="cutoverQueue" width="300" height="30" patternUnits="userSpaceOnUse"><g fill="#c08a4e" ${LETTERS} font-size="13">${[901, 902, 903, 904, 905].map((n, i) => `<use href="#cutoverBox" x="${270 - i * 60}" y="29"/><text x="${270 - i * 60}" y="20" fill="#2b1a08">${n}</text>`).join('')}</g></pattern>
<pattern id="cutoverJam" width="126" height="30" patternUnits="userSpaceOnUse"><use href="#cutoverRed" x="21" y="29"/><use href="#cutoverRed" x="63" y="29"/><use href="#cutoverRed" transform="translate(104 29) rotate(-7)"/></pattern>
<pattern id="cutoverRun" width="90" height="30" patternUnits="userSpaceOnUse"><use href="#cutoverBox" x="45" y="29" fill="#2fd673"/><path d="M37 15l6 6 11 -12" fill="none" stroke="#04301a" stroke-width="4"/></pattern>
<pattern id="cutoverLetter" width="41" height="34" y="-5" patternUnits="userSpaceOnUse"><use href="#cutoverBox" transform="translate(20.5 34) scale(1.1 1.3)" fill="${GREEN}"/></pattern>
<pattern id="cutoverCups" x="-6.5" width="13" height="12" patternUnits="userSpaceOnUse"><path d="M1 3h11l-1.5 9h-8z" fill="#f4f1ea"/><path d="M1.6 5.5h9.8l-.7 4h-8.4z" fill="#8a5a3a"/><path d="M.4 1h12.2v2.4H.4z" fill="#d9d2c4"/></pattern>
</defs>`

const shape = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`
const move = (type: 'translate' | 'rotate' | 'scale', values: string, dur: number, ...rest: string[]) =>
  `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${sec(dur)}" ${rest.join(' ')}/>`
const from = (...times: number[]) => `begin="${list(times)}"`
const LOOP = 'repeatCount="indefinite"'
const STAY = 'fill="freeze"'
const EASED = `${STAY} calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.4 1"`
// Seen, or hidden, between two begin and end lists, or from then on.
const seen = (to: 'visible' | 'hidden', begin: string, end = '') => `<set attributeName="visibility" to="${to}" begin="${begin}" ${end ? `end="${end}"` : STAY}/>`

// The first import that fails, in the words: from «otto!» until the next line,
// when it is tried again.
function failure(song: Song): readonly [number, number][] {
  const at = wordAt(song, 'otto')
  const next = song.lines.find(line => at !== undefined && line.start > at)?.start
  return at === undefined || next === undefined ? [] : [[at, next]]
}

// ---------- the terminal in the window ----------

function terminal(song: Song) {
  const beat = beatOf(song)
  const drops = partsOf(song, 'drop')
  const live = drops.length > 1 ? drops.at(-1) : undefined
  // The transports, scrolling up for ever: six lines, twice over, so the loop has no seam.
  const log = Array.from({ length: 6 }, (_, i) => `<text x="614" y="${42 + i * 11}">DEVK9001${23 + i * 7} ${i === 3 ? 'RC 4' : 'OK'}</text>`).join('')
  const scroll = `<g clip-path="url(#cutoverLog)" fill="#3fae6a"><g>${move('translate', '0 0;0 -66', 20 * beat, LOOP)}<g id="cutoverLines">${log}</g><use href="#cutoverLines" y="66"/></g></g>`
  // The import bar, from the first line to the first drop.
  const start = song.lines[0]?.start ?? 0
  const full = drops[0]?.start ?? song.finaleAt
  const bar =
    `<path d="M614 73h80v6h-80z" fill="none" stroke="${PALE}"/>` +
    `<rect x="615" y="74" width="0" height="4" fill="${GREEN}"><animate attributeName="width" from="0" to="78" ${from(start)} dur="${sec(full - start)}" ${STAY}/></rect>`
  // The return code: importing in the verses, errors in the breaks, all green
  // in the drops, live in the last.
  const codes: [number, string, string][] = [[0, 'IMPORT…', PALE]]
  for (const [at, next] of failure(song)) codes.push([at, 'RC 8', RED], [next, 'IMPORT…', PALE])
  for (const section of sectionsOf(song)) {
    if (section.part === 'break') codes.push([section.start, 'RC 8', RED])
    if (section.part === 'drop') codes.push([section.start, section === live ? 'LIVE ✓' : 'RC 0 ✓', GREEN])
  }
  return (
    shape('M606 16h96v86h-96z', '#22252e') + shape('M610 20h88v78h-88z', '#03100a') +
    `<g font-family="${MONO}" font-size="9"><text x="614" y="30" fill="#7fae8f">PRD · IMPORT</text>${scroll}</g>${bar}` +
    `<g transform="translate(654 93)" ${LETTERS} font-size="11">${inTurn(codes.map(([at, text, color]) => ({ at, text, attrs: `fill="${color}"` })))}</g>`
  )
}

// ---------- the switch to production beside the singer ----------

function lever(song: Song) {
  const beat = beatOf(song)
  const first = partsOf(song, 'drop')[0]?.start ?? song.finaleAt
  const lit = dropLights(song)
  const kick = kickSpans(song)
  const panel =
    `<ellipse cx="300" cy="545" rx="115" ry="6" fill="#000" opacity="0.35"/>` +
    `<rect x="200" y="330" width="200" height="215" rx="8" fill="#2a2d36" stroke="${STEEL}" stroke-width="4"/>` +
    `<text x="300" y="363" ${LETTERS} font-size="25" fill="${PALE}">PRODUZIONE</text>` +
    `<rect x="288" y="378" width="24" height="104" rx="8" fill="#121318"/>`
  // The lever, up until the first drop, then thrown down.
  const handle =
    `<g transform="rotate(-32 300 470)">${move('rotate', '-32 300 470;38 300 470', 0.25, from(first), STAY)}` +
    `<path d="M300 470V385" stroke="#9aa0ad" stroke-width="10"/><circle cx="300" cy="380" r="18" fill="#e0312e" stroke="#7a1110" stroke-width="3"/></g><circle cx="300" cy="470" r="10" fill="#5a5f6c"/>`
  // The lamps: red until the lever is thrown, then green, lit in turn on the
  // beat while the kick plays.
  const lamps = ['1;0.35;0.35', '0.35;1;0.35', '0.35;0.35;1']
    .map((turns, i) => `<circle cx="${250 + i * 50}" cy="515" r="13"><animate attributeName="opacity" values="${turns}" calcMode="discrete" dur="${lap(3 * beat)}" begin="${kick.begin}" end="${kick.end}" ${LOOP}/></circle>`)
    .join('')
  return (
    `<circle cx="300" cy="420" r="160" fill="url(#cutoverGlow)" opacity="0"><set attributeName="opacity" to="0.7" begin="${lit.on}" end="${lit.off}"/></circle>${panel}${handle}` +
    `<g fill="${RED}"><set attributeName="fill" to="${GREEN}" ${from(first)} ${STAY}/>${lamps}</g>`
  )
}

// ---------- the night behind the band ----------

// The conveyor belt along the wall, into the terminal at the right. In the
// verses the queue moves up one crate a bar; in the drops it runs, three
// crates a bar and no more, or it would flash as it goes by; in the breaks
// it stands still, red, while more crates come down on top of it, until the
// drop's first kick sends them flying. Before the last drop the queue is over;
// and at «siamo live» nine crates come down on the empty belt, a letter each.
function belt(song: Song) {
  const beat = beatOf(song)
  const breaks = partsOf(song, 'break')
  const drops = partsOf(song, 'drop')
  const first = drops[0]?.start ?? song.outroAt
  const until = breaks[0]?.start ?? first
  const failed = failure(song)
  if (!breaks.length || !drops.length) return ''
  const row = (fill: string, x: number, more = '') => `<rect x="${x}" width="2000" height="30" fill="url(#${fill})">${more}</rect>`
  const queue =
    `<g>${failed.map(([at, next]) => seen('hidden', sec(at), sec(next))).join('')}${seen('hidden', sec(until))}` +
    `${move('translate', '0 0;60 0;60 0', song.bar, `keyTimes="0;0.3;1" accumulate="sum" end="${sec(until)}"`, LOOP)}${row('cutoverQueue', -900)}</g>`
  // Red: in the breaks, and for a moment at the first «erre ci otto!».
  const stuck = [...failed, ...breaks.map(b => [b.start, b.end] as const)]
  const jam = `<g visibility="hidden">${seen('visible', list(stuck.map(s => s[0])), list(stuck.map(s => s[1])))}${move('translate', '0 0;2 0;0 0;-2 0;0 0', 2 * beat, LOOP)}${row('cutoverJam', -126)}</g>`
  // Three bars before the last drop the end of the queue comes by, a crate's
  // way with each turn of the pattern.
  const pace = song.bar / 3
  const tail = (drops.at(-1)?.start ?? song.outroAt) - 3 * song.bar
  const gone = tail + 11 * pace
  const running = drops.filter(d => d.start < tail)
  const [runs, ends] = [list(running.map(d => d.start)), list(running.map(d => (d.end > tail ? gone : d.end)))]
  const run =
    `<g visibility="hidden">${seen('visible', runs, ends)}${move('translate', '0 0;90 0', pace, from(first), `end="${sec(gone)}"`, LOOP)}` +
    row('cutoverRun', -90, `<animate attributeName="x" values="${Array.from({ length: 11 }, (_, i) => i * 90).join(';')}" calcMode="discrete" dur="${sec(11 * pace)}" ${from(tail)} ${STAY}/>`) + `</g>`
  // «Va' in produzione!»: somebody does, on a crate of the first drop, ducking
  // under the clock on the way.
  const rider = `<g transform="translate(-60 3)">${move('translate', '-45 3;945 3', 11 * pace, from(first))}<g>${move('scale', '1 1;1 1;1 0.45;1 0.45', 11 * pace, 'keyTimes="0;0.81;0.83;1"', from(first))}${extra({ x: 0, feet: 0, u: 3.8, arms: shape('M-1.6 -1.6h1.6v5h-1.6zM8 -1.6h1.6v5h-1.6z', ORANGE), front: shape('M3 3h2v1.8h-2z', '#1a0f14') })}</g></g>`
  // The pile that grows on the jam, blown up and apart as the drop starts.
  const [jams, kicks] = [breaks.map(b => b.start), breaks.map(b => b.end)]
  const crates = [[-46, 0, -3], [0, 0, 4], [46, 0, -2], [-24, -26, 5], [25, -26, -6]]
    .map(([x = 0, y = 0, tilt], i) => {
      const falls = 0.1 + i * 0.17
      const times = [falls, falls + 0.06, falls + 0.09, falls + 0.11].map(t => t.toFixed(2)).join(';')
      return `<g>${move('translate', `${x} -200;${x} -200;${x} ${y};${x} ${y - 5};${x} ${y};${x} ${y}`, 5, `keyTimes="0;${times};1"`, from(...jams), STAY)}<use href="#cutoverRed" transform="rotate(${tilt})"/></g>`
    })
    .join('')
  const pile =
    `<g transform="translate(196 2)"><g visibility="hidden">${seen('visible', list(jams), list(kicks.map(t => t + 1.2)))}${move('translate', '0 0;0 -50;0 -240', 1.2, from(...kicks))}` +
    `<g>${move('scale', '1;2.4', 1.2, from(...kicks))}${crates}</g></g></g>`
  // The words, down on the empty belt as they are sung, then hopping in turn.
  const words = ([['SIAMO', 398, 'siamo live'], ['LIVE', 758, 'live']] as const)
    .map(([word, x, sung], k) => {
      const at = wordAt(song, sung)
      if (at === undefined) return ''
      return (
        `<g transform="translate(${x} 0)"><g transform="translate(0 -110)">${move('translate', '0 -110;0 0;0 -9;0 0', 0.6, 'keyTimes="0;0.55;0.78;1"', from(at - 0.2), STAY)}` +
        move('translate', '0 0;0 -8;0 0;0 0', 6 * beat, 'keyTimes="0;0.17;0.34;1"', from(at + 1.2 + k * beat), `end="${sec(song.outroAt + 2)}"`, LOOP) +
        `<rect y="-5" width="${word.length * 41}" height="34" fill="url(#cutoverLetter)"/><text x="${[...word].map((_, i) => 20.5 + i * 41).join(' ')}" y="24">${word}</text></g></g>`
      )
    })
    .join('')
  const tread = `<animate attributeName="stroke-dashoffset" values="24;0" dur="${lap(pace * 0.27)}" begin="${runs}" end="${ends}" ${LOOP}/>`
  return (
    `<g clip-path="url(#cutoverBelt)"><path d="M0 107.5H930" stroke="#4b5060" stroke-width="7"/><path d="M0 107.5H930" stroke="#1a1c24" stroke-width="4" stroke-dasharray="16 8">${tread}</path>` +
    `<g transform="translate(0 75)" font-size="27" fill="#04301a">${queue}${jam}${run}${rider}${pile}${words}</g></g>` +
    // The gate, tall enough for the one who rides in with his arms up.
    `<path d="M926 38h38v75h-38z" fill="#22252e" stroke="${STEEL}" stroke-width="2"/>${shape('M931 60h28v48h-28z', '#03100a')}<text x="945" y="54" font-size="13" fill="${GREEN}">PRD</text>`
  )
}

// The clock on the wall: from three at night to seven in the morning.
function clock(song: Song) {
  const [night] = partsOf(song, 'break')
  const [first, second] = partsOf(song, 'drop')
  const morning = wordAt(song, 'buongiorno') ?? song.outroAt
  const hours: [number | undefined, string][] = [[0, '03:00'], [night?.start, '03:59'], [first?.start, '04:00'], [second?.start, '06:00'], [morning, '07:00']]
  return (
    `<g transform="translate(855 56)" font-size="30" fill="${RED}"><set attributeName="fill" to="${DAWN}" ${from(morning)} ${STAY}/>` +
    `<path d="M-43 -40V-28M43 -40V-28M-53 -29H53V8H-53z" fill="#0d0508" stroke="${STEEL}" stroke-width="3"/>` +
    `${inTurn(hours.flatMap(([at, text]) => (at === undefined ? [] : [{ at, text, attrs: '' }])))}</g>`
  )
}

// The Claude on duty, at its desk under the terminal: asleep on its arm, up
// with both in the air at each «Va' in produzione!» until the next break, the
// second time until the show is over; and the tower of coffee cups beside it,
// one more with each line, which nearly falls when the words say the coffee is
// finished.
function desk(song: Song) {
  const calls = [0, 1].flatMap(nth => wordAt(song, "va' in", nth) ?? [])
  const naps = calls.map(t => (partsOf(song, 'break').find(b => b.start > t)?.start ?? song.duration - 1.5) + 1.5)
  if (!calls.length) return ''
  const [up, down] = [list(calls), list(naps)]
  const awake = `begin="${up}" end="${down}" ${LOOP}`
  const claude =
    `<g transform="translate(975 119) scale(5)"><g transform="rotate(-7)">${move('rotate', '0;0', 1, awake)}<g>${move('translate', '0 0;0 0.5;0 0', 3.2, LOOP)}${move('translate', '0 -1.8;0 -3.2;0 -1.8', 2 * beatOf(song), awake)}` +
    shape('M-4 0h8v8h-8z', ORANGE) +
    `<g>${seen('hidden', up, down)}${shape('M-3.2 2h1.7v.5h-1.7zM1.5 2h1.7v.5h-1.7z', '#000')}${shape('M-6.5 3.4h5v1.8h-5z', '#e08f6e')}</g>` +
    `<g visibility="hidden">${seen('visible', up, down)}${shape('M-3 1h1.2v1.4h-1.2zM1.8 1h1.2v1.4h-1.2zM-1 3h2v1.4h-2z', '#000')}${shape('M-5.6 -1.6h1.6v5h-1.6zM4 -1.6h1.6v5h-1.6z', ORANGE)}</g></g></g></g>`
  const snore = `<g fill="${PALE}">${seen('hidden', up, down)}<g>${move('translate', '-6 10;0 0;4 -6', 3.2, LOOP)}<animate attributeName="opacity" values="0;1;0" dur="3.2s" ${LOOP}/><text x="941" y="131" font-size="11">z</text><text x="929" y="124" font-size="16">Z</text></g></g>`
  const CUP = 12
  const lines = song.lines.map(line => line.start)
  const tall = lines.length * CUP
  const left = [0, ...lines].map((_, i) => tall - i * CUP)
  const empty = wordAt(song, 'finito')
  const cups =
    `<g transform="translate(1066 176)"><g>${move('rotate', '0;1.2;0;-1.2;0', 3.2, LOOP)}${empty === undefined ? '' : move('rotate', '0;-15;7;-9;3;0', 2.4, from(empty))}` +
    `<path d="M0 0V${-tall}" stroke="url(#cutoverCups)" stroke-width="13" stroke-dasharray="${tall}" stroke-dashoffset="${tall}"><animate attributeName="stroke-dashoffset" values="${left.join(';')};0" ` +
    `keyTimes="${[0, ...lines.map(t => +(t / song.duration).toFixed(3))].join(';')};1" calcMode="discrete" dur="${sec(song.duration)}" ${STAY}/></path></g></g>`
  return `${claude}${snore}${cups}${shape('M926 140h94v5h-94z', '#6b4a33')}${shape('M932 145h5v36h-5zM1009 145h5v36h-5z', '#4a3324')}`
}

// The shutter of the warehouse, at the left: down all night, it rolls up at
// «buongiorno» on the sun coming up behind the roofs, its light on the floor.
function sunrise(song: Song) {
  const at = lineAt(song, 'buongiorno') ?? song.outroAt
  const then = from(at)
  return (
    `<g clip-path="url(#cutoverDoor)"><g visibility="hidden">${seen('visible', sec(at))}<path d="M108 25H370V150H108z" fill="url(#cutoverDawn)"/>` +
    `<g>${move('translate', '0 0;0 -62', 6, from(at + 1), EASED)}<circle cx="172" cy="150" r="44" fill="${DAWN}" opacity="0.35"/><circle cx="172" cy="150" r="31" fill="#fff0b8"/></g>` +
    `${shape('M108 150V106H124V98H140V108H158V103H176V109H196V90H212V106H232V100H254V109H282V96H300V107H330V101H352V108H370V150z', '#33204f')}<path d="M116 118H366M122 130H360" stroke="${DAWN}" stroke-width="4" stroke-dasharray="4 11 4 23"/></g>` +
    // Down, it lets the lasers of the drops through.
    `<g opacity="0.6"><set attributeName="opacity" to="1" ${then} ${STAY}/>${move('translate', '0 0;0 -128', 4, then, EASED)}${shape('M108 20H370V150H108z', '#0c0914')}<path d="M239 25V143" stroke="#1f1a2e" stroke-width="262" stroke-dasharray="8 2"/><path d="M108 146.5H370" stroke="${DAWN}" stroke-width="5" stroke-dasharray="12 9" opacity="0.6"/></g></g>` +
    `<path d="M107 24H371V150H107z" fill="none" stroke="#3a3450" stroke-width="3"/>` +
    `<path d="M108 152H370L450 224H20z" fill="url(#cutoverLight)" opacity="0"><animate attributeName="opacity" values="0;1" ${then} dur="4s" ${STAY}/></path>`
  )
}

// ---------- the can for the singer's hand ----------

const CAN = [
  '.........',
  '.........',
  '.........',
  '.........',
  '..SSSSS..',
  '..BBBBB..',
  '..BBLLB..',
  '..BBLBB..',
  '..BLLLB..',
  '..BBLBB..',
  '..BLBBB..',
  '..BBBBB..',
  '..SSSSS..',
  '.........',
  '.........',
]
const CAN_COLORS: Record<string, string> = { S: PALE, B: '#1f4fff', L: '#c8ff00' }

export const CUTOVER: Scenery = {
  neon: ['CUTOVER', 'TUTTO VERDE ✓'],
  defs: DEFS,
  wall: terminal,
  prop: lever,
  backdrop: song => `<g ${LETTERS}>${sunrise(song)}${belt(song)}${clock(song)}${desk(song)}</g>`,
  gadget: { pixels: CAN, colors: CAN_COLORS },
}
