import type { Scenery } from '../draw'
import { box, dropLights, inTurn, kickSpans, lineAt, ORANGE, sec, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf, sectionsOf } from '../song'

// The scenery of «Cutover»: in the window a terminal on the production system
// at three in the morning, transports scrolling past, an import bar filling up
// to the first drop, its return code red in each break (RC 8, errors) and
// green in each drop (RC 0), LIVE in the last; beside the singer the switch to
// production, its lever thrown at the first drop, its lamps red until then and
// green after; a can of energy drink for the singer's hand. Behind the band the
// night itself: the transports are crates on a conveyor belt, one by one into
// production, jammed and red in each break, running green in each drop; a clock
// says how late it is; under the terminal a Claude sleeps on its desk among
// more and more coffee cups, and jumps up at each «Va' in produzione!»; at the
// end the last crates spell SIAMO LIVE and the shutter opens on the sunrise.

const MONO = "Menlo, 'SF Mono', monospace"
const GREEN = '#39ff88'
const RED = '#ff4d4d'
const PALE = '#cfd3e6'

const DEFS = `<defs>
<clipPath id="cutoverLog"><rect x="610" y="33" width="88" height="36"/></clipPath>
<radialGradient id="cutoverGlow"><stop offset="0" stop-color="${GREEN}" stop-opacity="0.5"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0"/></radialGradient>
<linearGradient id="cutoverDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a6e"/><stop offset="0.4" stop-color="#c2557f"/><stop offset="0.7" stop-color="#ffa35c"/></linearGradient>
<linearGradient id="cutoverLight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa35c" stop-opacity="0.45"/><stop offset="1" stop-color="#ffa35c" stop-opacity="0"/></linearGradient>
<clipPath id="cutoverDoor"><path d="M108 25H370V150H108z"/></clipPath>
<clipPath id="cutoverBelt"><path d="M0 0H930V150H0z"/></clipPath>
<g id="cutoverBox"><path d="M-18 -26H18V0H-18z"/><path d="M-18 -26H18V0H-18zM-18 -20H18M-18 -5H18" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="2"/></g>
<g id="cutoverRed"><use href="#cutoverBox" fill="#f0484a"/><text y="-8.5" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="12" fill="#2a0507">RC 8</text></g>
<pattern id="cutoverQueue" width="300" height="30" patternUnits="userSpaceOnUse"><g fill="#c08a4e" font-family="${MONO}" font-weight="700" font-size="13" text-anchor="middle">${[901, 902, 903, 904, 905].map((n, i) => `<use href="#cutoverBox" x="${270 - i * 60}" y="29"/><text x="${270 - i * 60}" y="20" fill="#2b1a08">${n}</text>`).join('')}</g></pattern>
<pattern id="cutoverJam" width="126" height="30" patternUnits="userSpaceOnUse"><use href="#cutoverRed" x="21" y="29"/><use href="#cutoverRed" x="63" y="29"/><use href="#cutoverRed" transform="translate(104 29) rotate(-7)"/></pattern>
<pattern id="cutoverRun" width="90" height="30" patternUnits="userSpaceOnUse"><use href="#cutoverBox" x="45" y="29" fill="#2fd673"/><path d="M37 15l6 6 11 -12" fill="none" stroke="#04301a" stroke-width="4"/></pattern>
<g id="cutoverCup"><path d="M-5 -10H5L4 0H-4z" fill="#f4f1ea"/><path d="M-4.7 -7.5H4.7L4.3 -3H-4.3z" fill="#8a5a3a"/><path d="M-5.6 -11.5H5.6V-9.5H-5.6z" fill="#d9d2c4"/></g>
</defs>`

const beatOf = (song: Song) => song.pulse ?? song.beat

// The first import that fails, in the words: from «otto!» until the next line,
// when it is tried again.
function failure(song: Song): readonly [number, number] | undefined {
  const at = wordAt(song, 'otto')
  const next = song.lines.find(line => at !== undefined && line.start > at)?.start
  return at === undefined || next === undefined ? undefined : [at, next]
}

// ---------- the terminal in the window ----------

function terminal(song: Song) {
  const beat = beatOf(song)
  const failed = failure(song)
  const drops = partsOf(song, 'drop')
  const live = drops.length > 1 ? drops.at(-1) : undefined
  // The transports, scrolling up for ever: twelve lines, twice over, so the loop has no seam.
  let log = ''
  for (let i = 0; i < 24; i++) {
    log += `<text x="614" y="${40 + i * 7}" font-family="${MONO}" font-size="6" fill="#3fae6a">DEVK9001${String(23 + (i % 12) * 7).padStart(2, '0')}  ${i % 5 === 3 ? 'RC 4' : 'OK'}</text>`
  }
  const scroll = `<g clip-path="url(#cutoverLog)"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -84" dur="${sec(24 * beat)}" repeatCount="indefinite"/>${log}</g></g>`
  // The import bar, from the first line to the first drop.
  const from = song.lines[0]?.start ?? 0
  const full = drops[0]?.start ?? song.finaleAt
  const bar =
    `<rect x="614" y="73" width="80" height="6" fill="none" stroke="${PALE}" stroke-width="1"/>` +
    `<rect x="615" y="74" width="0" height="4" fill="${GREEN}"><animate attributeName="width" from="0" to="78" begin="${sec(from)}" dur="${sec(full - from)}" fill="freeze"/></rect>`
  // The return code: importing in the verses, errors in the breaks, all green
  // in the drops, live in the last.
  const status: { at: number; text: string; color: string }[] = [{ at: 0, text: 'IMPORT…', color: PALE }]
  for (const section of sectionsOf(song)) {
    if (section.part === 'verse' && section.start > 0) status.push({ at: section.start, text: 'IMPORT…', color: PALE })
    if (failed && failed[0] > section.start && failed[0] < section.end) status.push({ at: failed[0], text: 'RC 8', color: RED }, { at: failed[1], text: 'IMPORT…', color: PALE })
    if (section.part === 'break') status.push({ at: section.start, text: 'RC 8', color: RED })
    if (section.part === 'drop') status.push({ at: section.start, text: section === live ? 'LIVE ✓' : 'RC 0 ✓', color: GREEN })
  }
  const codes = inTurn(
    status.map(({ at, text, color }) => ({
      at,
      text,
      attrs: `x="654" y="93" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="10" fill="${color}"`,
    })),
  )
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#22252e"/><rect x="610" y="20" width="88" height="78" fill="#03100a"/>` +
    `<text x="614" y="29" font-family="${MONO}" font-size="7" fill="#7fae8f">PRD · IMPORT</text>` +
    scroll +
    bar +
    codes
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
    `<rect x="200" y="330" width="200" height="215" rx="8" fill="#2a2d36" stroke="#4a4f5c" stroke-width="4"/>` +
    `<text x="300" y="362" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="20" fill="${PALE}">PRODUZIONE</text>` +
    `<rect x="288" y="378" width="24" height="104" rx="8" fill="#121318"/>`
  // The lever, up until the first drop, then thrown down.
  const handle =
    `<g transform="rotate(-32 300 470)"><animateTransform attributeName="transform" type="rotate" values="-32 300 470;38 300 470" dur="0.25s" begin="${sec(first)}" fill="freeze"/>` +
    `<line x1="300" y1="470" x2="300" y2="385" stroke="#9aa0ad" stroke-width="10" stroke-linecap="round"/>` +
    `<circle cx="300" cy="380" r="18" fill="#e0312e" stroke="#7a1110" stroke-width="3"/></g>` +
    `<circle cx="300" cy="470" r="10" fill="#5a5f6c"/>`
  // The lamps: red until the lever is thrown, then green, lit in turn on the
  // beat while the kick plays.
  const turns = ['1;0.35;0.35', '0.35;1;0.35', '0.35;0.35;1']
  let lamps = ''
  ;[250, 300, 350].forEach((x, i) => {
    lamps +=
      `<circle cx="${x}" cy="515" r="13" fill="${RED}"><set attributeName="fill" to="${GREEN}" begin="${sec(first)}" fill="freeze"/>` +
      `<animate attributeName="opacity" values="${turns[i]}" calcMode="discrete" dur="${sec(3 * beat)}" begin="${kick.begin}" end="${kick.end}" repeatCount="indefinite"/></circle>`
  })
  const glow =
    `<circle cx="300" cy="420" r="160" fill="url(#cutoverGlow)" opacity="0">` +
    `<set attributeName="opacity" to="0.7" begin="${lit.on}" fill="freeze"/><set attributeName="opacity" to="0" begin="${lit.off}" fill="freeze"/></circle>`
  return glow + panel + handle + lamps
}

// ---------- the night behind the band ----------

const shown = (begin: string, end = '') =>
  `<set attributeName="visibility" to="visible" begin="${begin}"${end ? ` end="${end}"` : ' fill="freeze"'}/>`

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
  const last = drops.at(-1)
  const failed = failure(song)
  const list = (times: number[]) => times.map(sec).join(';')
  const row = (fill: string, x: number) => `<path d="M${x} 0H1200V30H${x}z" fill="url(#${fill})"/>`
  const until = breaks[0]?.start ?? drops[0]?.start ?? song.outroAt
  // Red: in the breaks, and for a moment at the first «erre ci otto!».
  const stuck = [...(failed ? [failed] : []), ...breaks.map(b => [b.start, b.end] as const)]
  const queue =
    `<g><set attributeName="visibility" to="hidden" begin="${list([...(failed ? [failed[0]] : []), until])}" end="${list([...(failed ? [failed[1]] : []), song.duration])}"/>` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;60 0;60 0;120 0;120 0;180 0;180 0;240 0;240 0;300 0;300 0" keyTimes="0;0.06;0.2;0.26;0.4;0.46;0.6;0.66;0.8;0.86;1" dur="${sec(5 * song.bar)}" end="${sec(until)}" repeatCount="indefinite"/>${row('cutoverQueue', -300)}</g>`
  const jam =
    `<g visibility="hidden">${shown(list(stuck.map(s => s[0])), list(stuck.map(s => s[1])))}` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;2 0;0 0;-2 0;0 0" dur="${sec(2 * beat)}" repeatCount="indefinite"/>${row('cutoverJam', -126)}</g>`
  // Three bars before the last drop the end of the queue comes by.
  const tail = last && drops.length > 1 ? last.start - 3 * song.bar : song.outroAt
  const pace = song.bar / 3
  const run =
    `<g visibility="hidden">${shown(list(drops.filter(d => d.start < tail).map(d => d.start)), list(drops.filter(d => d.start < tail).map(d => Math.min(d.end, tail))))}` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;90 0" dur="${sec(pace)}" begin="${sec(drops[0]?.start ?? 0)}" end="${sec(tail)}" repeatCount="indefinite"/>${row('cutoverRun', -90)}</g>` +
    `<g visibility="hidden">${shown(sec(tail), sec(tail + 11 * pace))}<animateTransform attributeName="transform" type="translate" values="0 0;990 0" dur="${sec(11 * pace)}" begin="${sec(tail)}"/>${row('cutoverRun', 0)}</g>`
  // The pile that grows on the jam, flung up and apart as the drop starts.
  const kicks = breaks.map(b => b.end)
  let pile = ''
  ;[[150, 0, -3], [196, 0, 4], [242, 0, -2], [172, 1, 5], [221, 1, -6]].forEach(([x = 0, y = 0, tilt], i) => {
    const lands = breaks.map(b => b.start + ((i + 1) * (b.end - b.start - 1)) / 6)
    pile +=
      `<g transform="translate(${x} ${2 - y * 26}) rotate(${tilt})"><g visibility="hidden">${shown(list(lands), list(kicks.map(t => t + 0.6)))}` +
      `<animateTransform attributeName="transform" type="translate" values="0 -90;0 0;0 -5;0 0" keyTimes="0;0.55;0.78;1" dur="0.5s" begin="${list(lands)}"/>` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;${x - 196} -58;${(x - 196) * 2} -100" dur="0.6s" begin="${list(kicks)}"/><use href="#cutoverRed"/></g></g>`
  })
  // The letters, down on the empty belt with the syllables that are sung, then
  // hopping one group after the other.
  const hopping = sec(song.outroAt + 2)
  const letters = ([['SIA', 418, 'siamo live'], ['MO', 541, 'mo live'], ['LIVE', 778, 'live']] as const)
    .map(([text, from, words], k) => {
      const at = wordAt(song, words)
      if (at === undefined) return ''
      return (
        `<g visibility="hidden">${shown(sec(at - 0.2))}<animateTransform attributeName="transform" type="translate" values="0 -110;0 0;0 -9;0 0" keyTimes="0;0.55;0.78;1" dur="0.6s" begin="${sec(at - 0.2)}"/>` +
        `<animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0;0 0" keyTimes="0;0.17;0.34;1" dur="${sec(6 * beat)}" begin="${sec(at + 1.2 + k * beat)}" end="${hopping}" repeatCount="indefinite"/>` +
        [...text].map((c, i) => `<use href="#cutoverBox" transform="translate(${from + i * 41} 29) scale(1.1 1.3)"/><text x="${from + i * 41}" y="24" fill="#04301a">${c}</text>`).join('') +
        `</g>`
      )
    })
    .join('')
  const train = `<g fill="${GREEN}" font-family="${MONO}" font-weight="700" font-size="27" text-anchor="middle">${letters}</g>`
  const tread = (dur: number, begin: string, end: string) => `<animate attributeName="stroke-dashoffset" values="24;0" dur="${sec(dur)}" begin="${begin}" end="${end}" repeatCount="indefinite"/>`
  return (
    `<g clip-path="url(#cutoverBelt)"><path d="M0 107.5H930" stroke="#4b5060" stroke-width="7"/>` +
    `<path d="M0 107.5H930" stroke="#1a1c24" stroke-width="4" stroke-dasharray="16 8">${tread(pace * 0.27, list(drops.map(d => d.start)), list(drops.map(d => d.end)))}</path>` +
    `<g transform="translate(0 75)">${queue}${jam}${run}${pile}${train}</g></g>` +
    box(926, 66, 38, 47, '#22252e', ' stroke="#4a4f5c" stroke-width="2"') + box(926, 80, 6, 26, '#03100a') +
    `<text x="947" y="93" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="11" fill="${GREEN}">PRD</text>`
  )
}

// The clock on the wall: from three at night to seven in the morning.
function clock(song: Song) {
  const [night, late] = partsOf(song, 'break')
  const [first, second] = partsOf(song, 'drop')
  const morning = wordAt(song, 'buongiorno') ?? song.outroAt
  const hours: [number | undefined, string][] = [[0, '03:00'], [night?.start, '03:59'], [first?.start, '04:00'], [late?.start, '05:30'], [second?.start, '06:00'], [morning, '07:00']]
  const items = hours.flatMap(([at, text]) => (at === undefined ? [] : [{ at, text, attrs: 'x="855" y="56"' }]))
  return (
    `<path d="M812 16V28M898 16V28" stroke="#4a4f5c" stroke-width="2"/>${box(802, 27, 106, 37, '#0d0508', ' stroke="#4a4f5c" stroke-width="3"')}` +
    `<g font-family="${MONO}" font-weight="700" font-size="30" text-anchor="middle" fill="${RED}"><set attributeName="fill" to="#ffd166" begin="${sec(morning)}" fill="freeze"/>${inTurn(items)}</g>`
  )
}

// The Claude on duty, at its desk under the terminal: asleep on its arms, up
// with its own in the air at each «Va' in produzione!» until the next break, the
// second time for good; and the coffee cups, one more with each line.
function desk(song: Song) {
  const beat = beatOf(song)
  const calls = [wordAt(song, "va' in"), wordAt(song, "va' in", 1)].filter(t => t !== undefined)
  const naps = calls.map(t => (partsOf(song, 'break').find(b => b.start > t)?.start ?? song.duration - 1.5) + 1.5)
  const up = `begin="${calls.map(sec).join(';')}" end="${naps.map(sec).join(';')}"`
  const body = box(-4, 0, 8, 8, ORANGE)
  const asleep =
    `<g>${calls.length ? `<set attributeName="visibility" to="hidden" ${up}/>` : ''}<g transform="translate(975 119) rotate(-7) scale(5)"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 0.5;0 0" dur="3.2s" repeatCount="indefinite"/>` +
    `${body}${box(-3.2, 2, 1.7, 0.5, '#000')}${box(1.5, 2, 1.7, 0.5, '#000')}${box(-6.5, 3.4, 5, 1.8, '#e08f6e')}</g></g>` +
    `<g font-family="${MONO}" font-weight="700" fill="#cfd3e6"><animateTransform attributeName="transform" type="translate" values="-6 10;0 0;4 -6" dur="3.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="3.2s" repeatCount="indefinite"/><text x="938" y="131" font-size="11">z</text><text x="925" y="124" font-size="15">Z</text></g></g>`
  const awake = calls.length
    ? `<g visibility="hidden"><set attributeName="visibility" to="visible" ${up}/><g transform="translate(975 110) scale(5)"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -1.4;0 0" dur="${sec(2 * beat)}" ${up} repeatCount="indefinite"/>` +
      `${body}${box(-3, 1, 1.2, 1.4, '#000')}${box(1.8, 1, 1.2, 1.4, '#000')}${box(-1, 3, 2, 1.4, '#1a0f14')}${box(-5.6, -1.6, 1.6, 5, ORANGE)}${box(4, -1.6, 1.6, 5, ORANGE)}</g></g></g>`
    : ''
  // One cup for each of the first lines, in a pyramid; the top one tips over
  // when the words say the coffee is finished.
  const empty = wordAt(song, 'finito')
  const cups = [[1019, 0], [1031, 0], [1043, 0], [1025, 1], [1037, 1], [1031, 2]]
    .map(([x = 0, row = 0], i) => {
      const at = song.lines[i]?.start
      if (at === undefined) return ''
      const tip = row === 2 && empty !== undefined ? `<animateTransform attributeName="transform" type="rotate" values="0;14;-10;112" dur="1.4s" begin="${sec(empty)}" fill="freeze"/>` : ''
      return `<g transform="translate(${x} ${140 - row * 11.5})" visibility="hidden">${shown(sec(at))}<use href="#cutoverCup">${tip}</use></g>`
    })
    .join('')
  return `${asleep}${awake}${cups}${box(926, 140, 128, 5, '#6b4a33')}${box(932, 145, 5, 36, '#4a3324')}${box(1043, 145, 5, 36, '#4a3324')}`
}

// The shutter of the warehouse, at the left: down all night, it rolls up at
// «buongiorno» on the sun coming up behind the roofs, its light on the floor.
function sunrise(song: Song) {
  const at = lineAt(song, 'buongiorno') ?? song.outroAt
  const slide = (values: string, begin: number, dur: number) =>
    `<animateTransform attributeName="transform" type="translate" values="${values}" begin="${sec(begin)}" dur="${sec(dur)}" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.4 1"/>`
  return (
    `<g clip-path="url(#cutoverDoor)"><g visibility="hidden">${shown(sec(at))}<path d="M108 25H370V150H108z" fill="url(#cutoverDawn)"/>` +
    `<g>${slide('0 0;0 -62', at + 1, 6)}<circle cx="172" cy="150" r="44" fill="#ffd166" opacity="0.35"/><circle cx="172" cy="150" r="31" fill="#fff0b8"/></g>` +
    `<path d="M108 150V106H124V98H140V108H158V103H176V109H196V90H212V106H232V100H254V109H282V96H300V107H330V101H352V108H370V150z" fill="#33204f"/><path d="M116 118H366M122 130H360" stroke="#ffd166" stroke-width="4" stroke-dasharray="4 11 4 23"/></g>` +
    // Down, it lets the lasers of the drops through.
    `<g opacity="0.6"><set attributeName="opacity" to="1" begin="${sec(at)}" fill="freeze"/>${slide('0 0;0 -128', at, 4)}<path d="M108 20H370V150H108z" fill="#0c0914"/><path d="M239 25V143" stroke="#1f1a2e" stroke-width="262" stroke-dasharray="8 2"/><path d="M108 146.5H370" stroke="#ffd166" stroke-width="5" stroke-dasharray="12 9" opacity="0.6"/></g></g>` +
    `<path d="M107 24H371V150H107z" fill="none" stroke="#3a3450" stroke-width="3"/>` +
    `<path d="M108 152H370L450 224H20z" fill="url(#cutoverLight)" opacity="0"><animate attributeName="opacity" values="0;1" begin="${sec(at)}" dur="4s" fill="freeze"/></path>`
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
  backdrop: song => sunrise(song) + belt(song) + clock(song) + desk(song),
  gadget: { pixels: CAN, colors: CAN_COLORS },
}
