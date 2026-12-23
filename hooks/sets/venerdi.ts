import type { Scenery } from '../draw'
import { dropLights, inTurn, kickSpans, lineAt, n1, NEON, ORANGE, random, sec, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The scenery of «Venerdì»: in the window a clock on Friday, two minutes on
// with each line until it strikes 18:00 at the first drop, WEEKEND in the
// last, a sun rising beneath it; beside the singer a big smiling balloon,
// bouncing with the kick, winking at each drop, in dark glasses for the last;
// confetti over the whole stage through the last drop; a spritz for the
// singer's hand. The countdown is big on the wall, and at the first drop a
// wave with a Claude surfing on it washes the warehouse away: behind it a
// beach, palms, a hammock, and a sun that puts its dark glasses on. The
// computer flies into the sea, the mail flies away, a spritz as big as the
// amplifier lands on the sand, two beach balls go from head to head.

const MONO = "Menlo, 'SF Mono', monospace"
const AMBER = '#ffb347'
const GREEN = '#39ff88'
const YELLOW = '#ffd23b'
const PINK = '#ff4d9d'

// A palm leaf from its root, pointing left, turned by `turn` degrees.
const leaf = (turn: number) => {
  const a = (turn * Math.PI) / 180
  const at = (x: number, y: number) => `${Math.round(x * Math.cos(a) - y * Math.sin(a))} ${Math.round(x * Math.sin(a) + y * Math.cos(a))}`
  return `M0 0C${at(-14, -16)} ${at(-36, -18)} ${at(-50, -8)}C${at(-36, 4)} ${at(-16, 6)} 0 0`
}

// The beach's sky leaves out the picture and the clock, which stay on the wall.
const DEFS = `<defs>
<clipPath id="venerdiWindow"><rect x="610" y="20" width="88" height="78"/></clipPath>
<radialGradient id="venerdiGlow"><stop offset="0" stop-color="${YELLOW}" stop-opacity="0.5"/><stop offset="1" stop-color="${YELLOW}" stop-opacity="0"/></radialGradient>
<clipPath id="venerdiAir"><path clip-rule="evenodd" d="M0 24H1080V134H0ZM42 24V74H97V24ZM966 24V102H1062V24Z"/></clipPath>
<radialGradient id="venerdiSky" gradientUnits="userSpaceOnUse" cx="540" cy="140" r="560"><stop offset=".1" stop-color="#ff935a"/><stop offset=".18" stop-color="#c22f78"/><stop offset=".5" stop-color="#5a2790"/><stop offset="1" stop-color="#1d124a"/></radialGradient>
<linearGradient id="venerdiSand" x2="0" y2="1"><stop stop-color="#d8a868"/><stop offset="1" stop-color="#7d5148"/></linearGradient>
<g id="venerdiFan" fill="#1d7f4c"><path d="${leaf(-42)}${leaf(38)}"/><path d="${leaf(-6)}" fill="#2fae66"/></g>
<g id="venerdiPalm"><g fill="none" stroke-width="9"><path stroke="#8a5a34" d="M0 0Q-8-46 8-88"/><path stroke="#5a3620" stroke-dasharray="2 9" d="M0 0Q-8-46 8-88"/></g><g transform="translate(8 -88)"><use href="#venerdiFan"/><use href="#venerdiFan" transform="scale(-1 1)"/><circle cy="7" r="6" fill="#5a3620"/></g></g>
<path id="venerdiClaude" fill="${ORANGE}" d="M0 0h8v8h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1z"/>
</defs>`

const beatOf = (song: Song) => song.pulse ?? song.beat

// ---------- the clock in the window ----------

function clock(song: Song) {
  const drops = partsOf(song, 'drop')
  const six = drops[0]?.start ?? song.finaleAt
  const weekend = drops.length > 1 ? drops.at(-1)?.start : undefined
  // Two minutes on with each line before the first drop, so the last one
  // before it reads 17:58 and the drop strikes six.
  const before = song.lines.filter(line => line.start < six)
  const times = [
    { at: 0, text: `17:${60 - 2 * (before.length + 1)}`, color: AMBER, size: 22 },
    ...before.map((line, i) => ({ at: line.start, text: `17:${60 - 2 * (before.length - i)}`, color: AMBER, size: 22 })),
    { at: six, text: '18:00', color: GREEN, size: 22 },
    ...(weekend === undefined ? [] : [{ at: weekend, text: 'WEEKEND!', color: GREEN, size: 13 }]),
  ]
  const shown = inTurn(
    times.map(({ at, text, color, size }) => ({
      at,
      text,
      attrs: `y="${size === 22 ? 63 : 60}" font-size="${size}" fill="${color}" filter="url(#neon)"`,
    })),
  )
  // A sun rising under the clock at six.
  const sun =
    `<g transform="translate(654 106)"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -16" dur="2s" begin="${sec(six)}" fill="freeze"/>` +
    `<circle r="9" fill="${YELLOW}"/></g></g>`
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#2a1f3a"/>` +
    `<g clip-path="url(#venerdiWindow)"><rect x="610" y="20" width="88" height="78" fill="#0d0814"/>${sun}</g>` +
    `<g transform="translate(654)" text-anchor="middle" font-family="${MONO}" font-weight="700"><text y="34" font-size="9" fill="#a99bc4">VEN</text>${shown}</g>`
  )
}

// ---------- the smiling balloon beside the singer ----------

function balloon(song: Song) {
  const beat = beatOf(song)
  const drops = partsOf(song, 'drop')
  const last = drops.length > 1 ? drops.at(-1) : undefined
  const kick = kickSpans(song)
  const lit = dropLights(song)
  const bounce = `<animateTransform attributeName="transform" type="translate" values="0 0;0 -14;0 0" dur="${sec(beat)}" begin="${kick.begin}" end="${kick.end}" repeatCount="indefinite"/>`
  // It winks as each drop comes in.
  const wink = `<animate attributeName="ry" values="18;2;18" dur="0.5s" begin="${drops.map(d => sec(d.start)).join(';')}"/>`
  const face =
    `<circle r="95" fill="${YELLOW}" stroke="#e0a800" stroke-width="4"/>` +
    `<ellipse cx="-32" cy="-25" rx="10" ry="18" fill="#1a1a1a"/><ellipse cx="32" cy="-25" rx="10" ry="18" fill="#1a1a1a">${wink}</ellipse>` +
    `<path d="M -55 15 Q 0 78 55 15" stroke="#1a1a1a" stroke-width="10" fill="none" stroke-linecap="round"/>`
  // Dark glasses for the last drop.
  const shades =
    last === undefined
      ? ''
      : `<g opacity="0"><set attributeName="opacity" to="1" begin="${sec(last.start)}" fill="freeze"/>` +
        `<rect x="-62" y="-42" width="52" height="30" rx="6" fill="#111"/><rect x="10" y="-42" width="52" height="30" rx="6" fill="#111"/><rect x="-10" y="-34" width="20" height="6" fill="#111"/>` +
        `<rect x="-52" y="-36" width="14" height="5" fill="#9ffcff"/><rect x="20" y="-36" width="14" height="5" fill="#9ffcff"/></g>`
  // Sparkles around it from the first drop.
  let sparkles = ''
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * 2 * Math.PI + 0.5
    sparkles +=
      `<g transform="translate(${Math.round(300 + 125 * Math.cos(angle))} ${Math.round(330 + 115 * Math.sin(angle))})"><use href="#sparkle" fill="#fff3b0" transform="scale(0)">` +
      `<animateTransform attributeName="transform" type="scale" values="0;2;0" dur="${sec(2 * beat)}" begin="${sec(lit.first + (i * beat) / 1.5)}" repeatCount="indefinite"/></use></g>`
  }
  const glow =
    `<circle cx="300" cy="330" r="170" fill="url(#venerdiGlow)" opacity="0">` +
    `<set attributeName="opacity" to="0.8" begin="${lit.on}" fill="freeze"/><set attributeName="opacity" to="0" begin="${lit.off}" fill="freeze"/></circle>`
  return (
    glow +
    `<ellipse cx="300" cy="545" rx="40" ry="5" fill="#000" opacity="0.35"/>` +
    `<g>${bounce}<path d="M 300 545 Q 290 480 300 425" stroke="#e8e8f0" stroke-width="3" fill="none"/>` +
    `<g transform="translate(300 330)">${face}${shades}</g></g>` +
    sparkles
  )
}

// ---------- the countdown on the wall ----------

// Every time a word is sung.
function sung(song: Song, word: string) {
  const times: number[] = []
  for (let t = wordAt(song, word); t !== undefined; t = wordAt(song, word, times.length)) times.push(t)
  return times
}

const list = (times: readonly number[], after = 0) => times.map(t => sec(t + after)).join(';')
const move = (type: 'translate' | 'rotate' | 'scale', values: string, dur: number, begin: string, more = '') =>
  `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${sec(dur)}" begin="${begin}"${more}/>`
const LOOP = ' repeatCount="indefinite"'
const STAY = ' fill="freeze"'

// Three, two, one, each as it is sung, until the next; the one is held twice
// as long, up to what it counts down to. The last count ends in the weekend.
function countdown(song: Song) {
  const [three = [], two = [], one = []] = ['tre', 'due', 'uno'].map(word => sung(song, word))
  const zero = one.map((t, i) => 3 * t - 2 * (two[i] ?? t))
  const go = zero.at(-1)
  if (go === undefined) return ''
  const big = (text: string, look: string, from: readonly number[], to: readonly number[]) =>
    `<text ${look} opacity="0">${text}<set attributeName="opacity" to="1" begin="${list(from)}" end="${list(to)}"/></text>`
  const drop = partsOf(song, 'drop').find(d => d.start > go)?.start
  return (
    `<g transform="translate(540 122)" font-size="92" stroke="#14081f" stroke-width="3"><g>${move('scale', '.5;1.1;1', 0.3, list([...three, ...two, ...one, go]))}` +
    big('3', `fill="${GREEN}"`, three, two) +
    big('2', `fill="${YELLOW}"`, two, one) +
    big('1', 'fill="#ff6fe0"', one, zero) +
    (drop === undefined ? '' : big('WEEKEND!', `y="-16" font-size="46" fill="${GREEN}"`, [go], [drop])) +
    `</g></g>`
  )
}

// ---------- the beach behind the band ----------

// The wave runs the whole stage in eight beats, 1500 units of way, a beat
// early so its crest comes in right as the first drop starts: what it has
// passed is the beach. It comes again when the hands go up in the second drop
// and as the weekend is here in the last.
function tide(song: Song) {
  const beat = beatOf(song)
  const from = (partsOf(song, 'drop')[0]?.start ?? song.finaleAt) - beat
  const dur = 8 * beat
  const again = [lineAt(song, 'le mani', 1), lineAt(song, 'ci siamo')].filter(t => t !== undefined).map(t => t - beat)
  return {
    from,
    run: `<g transform="translate(-260 0)">${move('translate', '-260 0;1240 0', dur, list([from, ...again]))}`,
    shown: `<rect x="-300" width="0" height="224"><animate attributeName="width" values="0;1500" dur="${sec(dur)}" begin="${sec(from)}" fill="freeze"/></rect>`,
    // When it has just passed a point of the stage.
    passed: (x: number) => from + ((x + 460) / 1500) * dur,
  }
}

function beach(song: Song) {
  const beat = beatOf(song)
  const { from, run, shown, passed } = tide(song)
  const breaks = partsOf(song, 'break').filter(b => b.start > from)
  const end = song.outroAt + 1
  const drops = partsOf(song, 'drop').map((d, i) => (i === 0 ? passed(540) : d.start))
  // The sun, up from the sea behind the singer at each drop and down in the
  // breaks; its glasses fall on its nose as the first weekend is sung.
  const glasses = sung(song, 'weekend')[0]
  const sun =
    `<g transform="translate(540 144)"><g transform="translate(0 110)">${move('translate', '0 110;0 20;0 -6;0 0', 1.4, list(drops), STAY)}${move('translate', '0 0;0 110', 1.8, list([...breaks.map(b => b.start), end]), STAY)}` +
    `<circle r="340" fill="none" stroke="#ffe9a0" stroke-width="520" stroke-dasharray="89.01" opacity=".13">${move('rotate', '0;30', 24 * beat, sec(from), LOOP)}</circle>` +
    `<g>${move('translate', '0 0;0 -7;0 0', 4 * beat, sec(from), LOOP)}<circle r="80" fill="${YELLOW}" stroke="#ff9f3b" stroke-width="5"/>` +
    `<g fill="none" stroke-linecap="round"><path d="M-46-32h.1M46-32h.1" stroke="#ff9f3b" stroke-width="18"/><path d="M-22-52v10M22-52v10M-28-30Q0-4 28-30" stroke="#1a1a1a" stroke-width="7"/></g>` +
    (glasses === undefined
      ? ''
      : `<g transform="translate(0 -260)">${move('translate', '0 -99;0 0;0 -5;0 0', 1, sec(glasses - 0.5), STAY)}<path d="M-46-60H46V-54H42Q42-35 26-35Q10-35 7-52H-7Q-10-35-26-35Q-42-35-42-54H-46Z"/><path d="M-36-53h12l-6 9h-8zM14-53h12l-6 9h-5z" fill="#9ffcff"/></g>`) +
    `</g></g></g>`
  // Night in the long break and at the end, with a moon.
  const long = breaks[0]
  const fade = (values: string, times: readonly number[]) => `<animate attributeName="opacity" values="${values}" dur="1.6s" begin="${list(times)}" fill="freeze"/>`
  const night =
    `<g opacity="0">${fade('0;1', long ? [long.start, end] : [end])}${long ? fade('1;0', [long.end]) : ''}<path d="M0 0H1080V150H0Z" fill="#0a0a34" opacity=".72"/>` +
    `<path d="M318 50h.1M452 70h.1M640 44h.1M856 40h.1" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M790 48A20 20 0 1 0 810 72A16 16 0 0 1 790 48Z" fill="#fff6d8"/></g>`
  // The sea, its foam drifting along the sand.
  const shore =
    `<path d="M0 134H1080V154H0Z" fill="#1a7fae"/><rect y="152" width="1080" height="72" fill="url(#venerdiSand)"/>` +
    `<g stroke="#eafcff">${move('translate', '0 0;26 0', 3, sec(from), LOOP)}<path d="M-26 152H1100" stroke-width="6" stroke-linecap="round" stroke-dasharray="13"/></g>`
  // The palms spring up where the wave has passed, two of them with a hammock:
  // the Claude in it sleeps through the whole party, and snores in the break.
  const spring = (x: number, content: string) =>
    `<g transform="translate(${x} 156)"><g transform="scale(0)">${move('scale', '0;1.15;.95;1', 0.8, sec(passed(x)), STAY)}${content}</g></g>`
  const hammock =
    `<g transform="translate(-1 -62)"><g>${move('rotate', '-5;5;-5', 8 * beat, sec(from), LOOP)}<g transform="translate(-16 2) scale(4)"><use href="#venerdiClaude"/><path d="M1 1.8h2v.5h-2zM5 1.8h2v.5h-2z"/></g>` +
    `<path d="M-40-2Q0 64 40-2Q0 28-40-2Z" fill="${PINK}"/></g></g>`
  const snore = sec((long?.start ?? 0) + 1)
  const sleep = long
    ? `<text font-size="26" fill="#fff" opacity="0">Zzz${move('translate', '206 112;276 50', 2.7, snore, ' repeatCount="4"')}<animate attributeName="opacity" values="0;1;0" dur="2.7s" begin="${snore}" repeatCount="4"/></text>`
    : ''
  return (
    `<clipPath id="venerdiTide">${shown}</clipPath><g clip-path="url(#venerdiTide)"><g clip-path="url(#venerdiAir)"><rect width="1080" height="150" fill="url(#venerdiSky)"/>${sun}${night}</g>${shore}` +
    spring(178, `<use href="#venerdiPalm" x="-46"/>${hammock}<use href="#venerdiPalm" transform="matrix(-1 0 0 1 46 0)"/>`) +
    spring(922, '<use href="#venerdiPalm" transform="scale(-1.1 1.1)"/>') +
    `</g>${mail(song)}<g font-family="${NEON}" font-weight="700" text-anchor="middle">${sleep}${countdown(song)}</g>` +
    // The wave behind the band, as tall as the wall.
    `${run}<path d="M-230 224C-220 120-150 30-40 28C10 28 40 50 44 74C10 54-26 70-24 112C-22 160 10 200 60 224Z" fill="#1787b8"/><path d="M-170 224C-160 140-110 60-44 50C-74 90-70 170-20 224Z" fill="#27b7cf"/>` +
    `<path d="M-150 66C-110 30-60 20-30 24C20 22 48 52 46 78" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="16 9" fill="none"/></g>`
  )
}

// The mail grows wings and flies away, as the song does without it until Monday.
function mail(song: Song) {
  const at = wordAt(song, 'mail')
  if (at === undefined) return ''
  const from = sec(at - 0.4)
  return (
    `<g transform="translate(-60 0)">${move('translate', '-60 92;540 82;1140 70', 6, from)}<path d="M-16-3Q-30-30-50-26Q-46-2-16 6ZM16-3Q30-30 50-26Q46-2 16 6Z" fill="#dfe9ff">${move('scale', '1 1;1 -.6;1 1', 0.7, from, ' repeatCount="9"')}</path>` +
    `<path d="M-18-12h36v25h-36zl18 14l18-14" fill="#fff" stroke="#6b7090" stroke-width="2.5"/><circle cx="18" cy="-11" r="7" fill="#ff3b4e"/></g>`
  )
}

// ---------- what crosses the front of the stage ----------

// The front of the wave, and the Claude surfing on it, rocking until its
// last ride is over.
function surfer(song: Song) {
  const { from, run } = tide(song)
  return (
    `${run}<path d="M-260 224C-190 214-130 186-50 184C10 182 30 196 24 206C40 208 60 216 84 224Z" fill="#27b7cf"/><path d="M-200 224C-130 214-60 200 4 208C20 212 30 218 44 224Z" fill="#8fe9f2"/>` +
    `<g transform="translate(-24 194)"><g>${move('rotate', '-14;4;-14', 4 * beatOf(song), sec(from), ' repeatCount="42"')}<path d="M-42 0Q0 12 48-8Q34-10-36-7Z" fill="${YELLOW}" stroke="${PINK}" stroke-width="3"/>` +
    `<g transform="translate(-20 -46) scale(5)"><use href="#venerdiClaude"/><path d="M-2.4 1h12.8v1.6h-12.8z" fill="${ORANGE}"/><path d="M1 1h1v1h-1zM6 1h1v1h-1zM3 3.4h2v1h-2z"/></g></g></g>` +
    `<path d="M-150 206C-110 188-70 180-40 182M10 190Q36 194 30 208" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="13 10" fill="none"/></g>`
  )
}

// The computer: the singer picks it up from the floor, switches it off as
// «spengo» is sung and throws it over the drummer and the keys into the sea at
// the next word.
function computer(song: Song) {
  const off = sung(song, 'spengo')
  const thrown = sung(song, 'computer')
  if (off.length === 0 || off.length !== thrown.length) return ''
  const lift = 0.9
  const held = lift + (thrown[0] ?? 0) - (off[0] ?? 0)
  const whole = held + 1.5
  const [up, go, top] = [0.4, held, held + 0.6].map(t => (t / whole).toFixed(2))
  const begin = list(off, -lift)
  return (
    `<g transform="translate(-99 0)">${move('translate', '606 0;606 0;946 0', whole, begin, ` keyTimes="0;${go};1"`)}` +
    `<g>${move('translate', '0 250;0 130;0 130;0 22;0 140', whole, begin, ` keyTimes="0;${up};${go};${top};1" calcMode="spline" keySplines=".2 .8 .3 1;0 0 1 1;.33 .67 .67 1;.33 0 .67 .33"`)}<g>${move('rotate', '0;0;500', whole, begin, ` keyTimes="0;${go};1"`)}` +
    `<path d="M-25-21h50v36h-50zM-7 15h14v5h9v4h-32v-4h9z" fill="#d8d0bd"/><path d="M-20-16h40v26h-40z" fill="#2f7bff"><set attributeName="fill" to="#15151c" begin="${list(off)}" dur="3s"/></path><path d="M-12-10h6v7h-6zM6-10h6v7h-6zM-6 2h12v4h-12z" fill="#fff"/></g></g></g>` +
    `<g transform="translate(946 146)"><path transform="scale(0)" d="M-26 0Q-30-26-42-30Q-20-30-14-12Q-10-40 0-52Q10-40 14-12Q20-30 42-30Q30-26 26 0ZM-26-44l5-7 5 7-5 5zM20-50l5-7 5 7-5 5z" fill="#dffaff">${move('scale', '.3;1.3;1.4;0', 0.9, list(thrown, 1.4))}</path></g>`
  )
}

// The spritz as big as the amplifier, down on the sand as it is sung,
// jumping with the drops.
function spritz(song: Song) {
  const from = wordAt(song, 'spritz')
  if (from === undefined) return ''
  const lit = dropLights(song)
  return (
    `<g transform="translate(350 220)"><g transform="scale(0)">${move('scale', '0;1.25;.9;1', 0.6, sec(from), STAY)}<g>${move('translate', '0 0;0 -9;0 0;0 0', 4 * beatOf(song), lit.on, ` end="${lit.off}"${LOOP}`)}` +
    `<path d="M6-34L17-80L26-82" stroke="#ff3fd8" stroke-width="4" fill="none"/><path d="M-21-52Q-20-26 0-24Q20-26 21-52Z" fill="#ff7a1a"/><path d="M-11-50h13v11h-13z" fill="#fff" opacity=".55"/>` +
    `<circle cx="-21" cy="-60" r="9" fill="#ffd08a" stroke="#ff9f1a" stroke-width="4"/><path d="M-23-64Q-23-25 0-22Q23-25 23-64M0-22V-3M-13-2H13" stroke="#eaf6ff" stroke-width="3.5" fill="none"/></g></g></g>`
  )
}

// Two beach balls through the last drop, thrown by the crowd at each side to
// the other, twice, bouncing on every head on their way, four beats a bounce.
const HEADS = ['60 240', '280 97', '540 116', '700 57', '870 97', '1020 240']
function balls(song: Song) {
  const drops = partsOf(song, 'drop')
  const last = drops.length > 1 ? drops.at(-1) : undefined
  if (last === undefined) return ''
  const hop = 4 * beatOf(song)
  const from = sec(last.start)
  const thrown = (heads: readonly string[], ball: string) => `<g transform="translate(-40 0)">${move('translate', heads.join(';'), 5 * hop, from, ' repeatCount="2"')}${ball}</g>`
  return (
    `<g>${move('translate', '0 0;0 -44;0 0', hop, from, ' repeatCount="10" keyTimes="0;.5;1" calcMode="spline" keySplines=".33 .67 .67 1;.33 0 .67 .33"')}` +
    thrown(
      HEADS,
      `<g id="venerdiBall">${move('rotate', '0;360', 1.5 * hop, from, ' repeatCount="7"')}<circle r="15" fill="#fff"/><path fill="#ff3b6e" d="M0 0L15 0A15 15 0 0 1 7.5 13ZM0 0L-15 0A15 15 0 0 1-7.5-13Z"/><path fill="#2f9bff" d="M0 0L7.5-13A15 15 0 0 1 15 0ZM0 0L-7.5 13A15 15 0 0 1-15 0Z"/></g>`,
    ) +
    thrown([...HEADS].reverse(), '<use href="#venerdiBall"/>') +
    `</g>`
  )
}

// ---------- the confetti over the stage ----------

// Through the last drop, when there are more: each piece falling and
// fluttering, over and over, the last ones landing in the outro.
function confetti(song: Song) {
  const drops = partsOf(song, 'drop')
  const last = drops.length > 1 ? drops.at(-1) : undefined
  if (last === undefined) return ''
  const r = random(20261113)
  const colors = [YELLOW, '#ff3fd8', '#39d0ff', GREEN, AMBER]
  let pieces = ''
  for (let i = 0; i < 36; i++) {
    const x = n1(r() * 1080)
    const dur = 2.2 + r() * 1.6
    const begin = last.start + r() * dur
    const drift = n1((r() - 0.5) * 60)
    const times = Math.max(1, Math.round((song.outroAt + 1 - begin) / dur))
    pieces +=
      `<rect x="${x}" y="-12" width="6" height="9" fill="${colors[i % colors.length]}">` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;${drift} 248" dur="${sec(dur)}" begin="${sec(begin)}" repeatCount="${times}"/>` +
      `<animate attributeName="width" values="6;1;6" dur="0.5s" repeatCount="indefinite"/></rect>`
  }
  return pieces
}

// ---------- the spritz for the singer's hand ----------

const SPRITZ = [
  '.......P.',
  '......P..',
  '.WWWWPWW.',
  '.WOOOPOW.',
  '.WOOOOOW.',
  '.WOOOOOW.',
  '..WOOOW..',
  '...WOW...',
  '....W....',
  '....W....',
  '....W....',
  '...WWW...',
  '.........',
  '.........',
  '.........',
]
const SPRITZ_COLORS: Record<string, string> = { W: '#e8f4ff', O: '#ff7a1a', P: '#ff3fd8' }

export const VENERDI: Scenery = {
  neon: ['VENERDÌ', 'BUON WEEKEND!'],
  defs: DEFS,
  wall: clock,
  prop: balloon,
  backdrop: beach,
  overlay: song => surfer(song) + spritz(song) + computer(song) + confetti(song) + balls(song),
  gadget: { pixels: SPRITZ, colors: SPRITZ_COLORS },
}
