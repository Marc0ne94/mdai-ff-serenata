import type { Scenery } from '../draw'
import { beatOf, dropLights, EVER, inTurn, kickSpans, lineAt, list, MONO, move, n1, NEON, ORANGE, random, sec, STAY, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'
import { during, firstDrop, says, sung, track } from './favola'

// The scenery of «Venerdì»: the last half hour in a grey office, rain on its
// windows and a Claude asleep at the desk. The clock says what the words say,
// the tickets pile up, and the computer has just one thing more to ask, then
// starts to update as the countdown is big on the wall. At the first
// drop it strikes 18:00 and a wave with a Claude surfing on it washes the
// office away: behind it a beach, palms, the same Claude asleep in a hammock,
// and a sun that puts its dark glasses on. The computer flies into the sea, and
// comes back to ask again; the mail flies away, a spritz as big as the
// amplifier lands on the sand. In the last drop two beach balls go from head to
// head under the confetti, and the last wave brings the computer, surfing.
// Beside the singer a big smiling balloon, bouncing with the kick, winking at
// each drop, in dark glasses for the last; a spritz for the singer's hand.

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
<g id="venerdiPc"><path d="M-25-21h50v36h-50zM-7 15h14v5h9v4h-32v-4h9z" fill="#d8d0bd"/><path d="M-20-16h40v26h-40z" fill="#2f7bff"/><path d="M-12-10h6v7h-6zM6-10h6v7h-6zM-6 2h12v4h-12z" fill="#fff"/></g>
<pattern id="venerdiTickets" width="60" height="8" patternUnits="userSpaceOnUse"><path fill="#f4f6ff" d="M0 0h60v8H0z"/><path stroke="#8b93b5" d="M0 .5h60M0 3.5h60M0 5.5h60"/></pattern>
<g id="venerdiPalm"><g fill="none" stroke-width="9"><path stroke="#8a5a34" d="M0 0Q-8-46 8-88"/><path stroke="#5a3620" stroke-dasharray="2 9" d="M0 0Q-8-46 8-88"/></g><g transform="translate(8 -88)"><use href="#venerdiFan"/><use href="#venerdiFan" transform="scale(-1 1)"/><circle cy="7" r="6" fill="#5a3620"/></g></g>
<path id="venerdiClaude" fill="${ORANGE}" d="M0 0h8v8h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1z"/>
</defs>`

// The last drop, when there are more.
const lastDrop = (song: Song) => partsOf(song, 'drop').slice(1).at(-1)?.start

// ---------- the clock in the window ----------

// What it reads until the drop strikes six, and from when: half past five as it
// is sung, then a minute to each word of the countdown.
export const hours = (song: Song): [number, string][] =>
  ([
    [0, '17:29'], [wordAt(song, 'mezza'), '17:30'], [lineAt(song, 'ticket'), '17:40'], [lineAt(song, 'orologio'), '17:50'],
    [wordAt(song, 'tre'), '17:57'], [wordAt(song, 'due'), '17:58'], [wordAt(song, 'uno'), '17:59'],
  ] as const).flatMap(([at, text]) => (at === undefined ? [] : [[at, text] as [number, string]]))

function clock(song: Song) {
  const six = firstDrop(song)
  const weekend = lastDrop(song)
  const times = [
    ...hours(song).map(([at, text]) => ({ at, text, color: AMBER, size: 22 })),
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
    `<g transform="translate(654 110)">${move('translate', '654 110;654 90', 2, sec(six), STAY)}<circle r="9" fill="${YELLOW}"/></g>`
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#2a1f3a"/>` +
    `<g clip-path="url(#venerdiWindow)"><rect x="610" y="20" width="88" height="78" fill="#0d0814"/>${sun}</g>` +
    `<g transform="translate(654)" text-anchor="middle" font-family="${MONO}" font-weight="700"><text y="37" font-size="14" fill="#a99bc4">VEN</text>${shown}</g>`
  )
}

// ---------- the smiling balloon beside the singer ----------

function balloon(song: Song) {
  const beat = beatOf(song)
  const last = lastDrop(song)
  const kick = kickSpans(song)
  const lit = dropLights(song)
  const bounce = move('translate', '0 0;0 -14;0 0', beat, kick.begin, ` end="${kick.end}"${EVER}`)
  // It winks as each drop comes in.
  const wink = `<animate attributeName="ry" values="18;2;18" dur="0.5s" begin="${list(partsOf(song, 'drop').map(d => d.start))}"/>`
  const face =
    `<circle r="95" fill="${YELLOW}" stroke="#e0a800" stroke-width="4"/>` +
    `<ellipse cx="-32" cy="-25" rx="10" ry="18" fill="#1a1a1a"/><ellipse cx="32" cy="-25" rx="10" ry="18" fill="#1a1a1a">${wink}</ellipse>` +
    `<path d="M -55 15 Q 0 78 55 15" stroke="#1a1a1a" stroke-width="10" fill="none" stroke-linecap="round"/>`
  // Dark glasses for the last drop.
  const shades =
    last === undefined
      ? ''
      : `<g opacity="0"><set attributeName="opacity" to="1" begin="${sec(last)}" fill="freeze"/>` +
        `<rect x="-62" y="-42" width="52" height="30" rx="6" fill="#111"/><rect x="10" y="-42" width="52" height="30" rx="6" fill="#111"/><rect x="-10" y="-34" width="20" height="6" fill="#111"/>` +
        `<rect x="-52" y="-36" width="14" height="5" fill="#9ffcff"/><rect x="20" y="-36" width="14" height="5" fill="#9ffcff"/></g>`
  // Sparkles around it from the first drop.
  let sparkles = ''
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * 2 * Math.PI + 0.5
    sparkles +=
      `<g transform="translate(${Math.round(300 + 125 * Math.cos(angle))} ${Math.round(330 + 115 * Math.sin(angle))})"><use href="#sparkle" fill="#fff3b0" transform="scale(0)">` +
      `${move('scale', '0;2;0', 2 * beat, sec(lit.first + (i * beat) / 1.5), EVER)}</use></g>`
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

// Three, two, one, each as it is sung, until the next; the one is held twice
// as long, up to what it counts down to. The last count ends in the weekend.
function countdown(song: Song) {
  const [three = [], two = [], one = []] = ['tre', 'due', 'uno'].map(word => sung(song, word))
  const zero = one.map((t, i) => 3 * t - 2 * (two[i] ?? t))
  const go = zero.at(-1)
  if (go === undefined) return ''
  const drop = partsOf(song, 'drop').find(d => d.start > go)?.start
  return (
    `<g transform="translate(540 123)" font-size="82" stroke="#14081f" stroke-width="3"><g>${move('scale', '.5;1.1;1', 0.3, list([...three, ...two, ...one, go]))}` +
    during('3', three, two, ` fill="${GREEN}"`) +
    during('2', two, one, ` fill="${YELLOW}"`) +
    during('1', one, zero, ' fill="#ff6fe0"') +
    (drop === undefined ? '' : during('WEEKEND!', [go], [drop], ` y="-16" font-size="46" fill="${GREEN}"`)) +
    `</g></g>`
  )
}

// ---------- the office, and the beach that takes its place ----------

// The wave runs the whole stage in eight beats, 1500 units of way, a beat
// early so its crest comes in right as the first drop starts: what it has
// passed is the beach. It comes again when the hands go up in the second drop
// and as the weekend is here in the last.
function tide(song: Song) {
  const beat = beatOf(song)
  const from = firstDrop(song) - beat
  const dur = 8 * beat
  const again = [lineAt(song, 'le mani', 1), lineAt(song, 'ci siamo')].filter(t => t !== undefined).map(t => t - beat)
  const passed = (x: number) => from + ((x + 460) / 1500) * dur
  return {
    from,
    run: `<g transform="translate(-260 0)">${move('translate', '-260 0;1240 0', dur, list([from, ...again]))}`,
    shown: `<rect x="-300" width="0" height="224"><animate attributeName="width" values="0;1500" dur="${sec(dur)}" begin="${sec(from)}" fill="freeze"/></rect>`,
    // When it has just passed a point of the stage, and when its front, 290
    // units ahead, gets there.
    passed,
    reaches: (x: number) => passed(x - 290),
  }
}

// The office everybody wants to leave: rain over the town in its windows, and
// a Claude already asleep at the desk.
const office = (song: Song) =>
  `<g><set attributeName="visibility" to="hidden" begin="${sec(tide(song).passed(1080))}" fill="freeze"/><path fill="#3b4a78" d="M112 42H952V100H112Z"/>` +
  `<path fill="#1c2545" d="M112 100V72h30V58h36v26h28V64h46v24h36V54h32v22h40V66h44v18h36v16zM640 100V78h36V60h42v28h30V52h38v34h46V68h40v14h36V62h44v38z"/><path stroke="#ffcf70" stroke-width="5" stroke-dasharray="4 7" d="M150 68h24M236 74h14M296 64h24M296 78h12M370 76h28M756 62h24M756 78h12M832 78h24M916 72h28"/>` +
  `<g clip-path="url(#venerdiAir)"><path stroke="#a9bbe6" stroke-width="2" stroke-dasharray="9 27" d="M126-2V100M152-20V100M181-9V100M203-29V100M243-14V100M270-32V100M301-5V100M354-23V100M388-11V100M419-28V100M658-8V100M690-25V100M725-13V100M768-31V100M799-4V100M832-19V100M880-12V100M905-30V100M934-6V100">${move('translate', '0 0;0 36', 0.8, '0s', EVER)}</path></g>` +
  `<path fill="#3a4160" fill-rule="evenodd" d="M0 24H1080V150H0ZM42 24V74H97V24ZM966 24V102H1062V24ZM112 42h104v58h-104zM224 42h104v58h-104zM336 42h104v58h-104zM640 42h104v58h-104zM752 42h104v58h-104zM864 42h88v58h-88z"/><path fill="#2b3049" d="M0 124H1080V150H0Z"/><path stroke="#e8f0ff" stroke-width="5" d="M176 33h90M790 33h90"/>` +
  `<g transform="translate(140 92) scale(4)"><use href="#venerdiClaude"/><path d="M1 1.8h2v.5h-2zM5 1.8h2v.5h-2z"/></g><use href="#venerdiPc" transform="translate(208 101) scale(.7)"/><path fill="#a47a55" d="M122 117H236V125H230V150H224V125H134V150H128V125H122Z"/></g>`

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
    `<circle r="340" fill="none" stroke="#ffe9a0" stroke-width="520" stroke-dasharray="89.01" opacity=".13">${move('rotate', '0;30', 24 * beat, sec(from), EVER)}</circle>` +
    `<g>${move('translate', '0 0;0 -7;0 0', 4 * beat, sec(from), EVER)}<circle r="80" fill="${YELLOW}" stroke="#ff9f3b" stroke-width="5"/>` +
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
    `<g stroke="#eafcff">${move('translate', '0 0;26 0', 3, sec(from), EVER)}<path d="M-26 152H1100" stroke-width="6" stroke-linecap="round" stroke-dasharray="13"/></g>`
  // The palms spring up where the wave has passed, two of them with a hammock:
  // the Claude of the office sleeps on through the whole party, and snores in
  // the break.
  const spring = (x: number, content: string) =>
    `<g transform="translate(${x} 156)"><g transform="scale(0)">${move('scale', '0;1.15;.95;1', 0.8, sec(passed(x)), STAY)}${content}</g></g>`
  const hammock =
    `<g transform="translate(-1 -62)"><g>${move('rotate', '-5;5;-5', 8 * beat, sec(from), EVER)}<g transform="translate(-16 2) scale(4)"><use href="#venerdiClaude"/><path d="M1 1.8h2v.5h-2zM5 1.8h2v.5h-2z"/></g>` +
    `<path d="M-40-2Q0 64 40-2Q0 28-40-2Z" fill="${PINK}"/></g></g>`
  const snore = list([1, ...(long ? [long.start + 1] : [])])
  const sleep = `<text font-size="26" fill="#fff" opacity="0">Zzz${move('translate', '206 112;276 50', 2.7, snore, ' repeatCount="4"')}<animate attributeName="opacity" values="0;1;0" dur="2.7s" begin="${snore}" repeatCount="4"/></text>`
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

// The front of the wave, and the Claude surfing on it, rocking until its last
// ride is over; the last wave of all brings the computer instead, in dark
// glasses: it has the weekend off too.
function surfer(song: Song) {
  const { from, run } = tide(song)
  const last = lineAt(song, 'ci siamo')
  const swap = (to: string) => (last === undefined ? '' : `<set attributeName="visibility" to="${to}" begin="${sec(last - 1)}"${STAY}/>`)
  return (
    `${run}<path d="M-260 224C-190 214-130 186-50 184C10 182 30 196 24 206C40 208 60 216 84 224Z" fill="#27b7cf"/><path d="M-200 224C-130 214-60 200 4 208C20 212 30 218 44 224Z" fill="#8fe9f2"/>` +
    `<g transform="translate(-24 194)"><g>${move('rotate', '-14;4;-14', 4 * beatOf(song), sec(from), ' repeatCount="42"')}<path d="M-42 0Q0 12 48-8Q34-10-36-7Z" fill="${YELLOW}" stroke="${PINK}" stroke-width="3"/>` +
    `<g visibility="hidden" transform="translate(0 -30) scale(1.3)">${swap('visible')}<use href="#venerdiPc"/><path d="M-20-12H20V-9H17V-2H3V-9H-3V-2H-17V-9H-20Z"/></g>` +
    `<g transform="translate(-20 -46) scale(5)">${swap('hidden')}<use href="#venerdiClaude"/><path d="M-2.4 1h12.8v1.6h-12.8z" fill="${ORANGE}"/><path d="M1 1h1v1h-1zM6 1h1v1h-1zM3 3.4h2v1h-2z"/></g></g></g>` +
    `<path d="M-150 206C-110 188-70 180-40 182M10 190Q36 194 30 208" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="13 10" fill="none"/></g>`
  )
}

// The tickets of the last half hour: a bundle falls on the pile in every bar as
// far as the last call, and on «ultimo ticket» an urgent one. The wave carries
// them all away. A bundle falls behind the pile, so it is seen as far as its top.
function tickets(song: Song) {
  const call = wordAt(song, 'call')
  const urgent = wordAt(song, 'ticket')
  if (call === undefined || urgent === undefined) return ''
  const first = call - 4 * song.bar
  const hit = tide(song).reaches(727)
  return (
    `<g transform="translate(731 218)">${track([[hit, '731 218'], [hit + 0.8, '1150 196']])}<g>${move('rotate', '0;35', 0.8, sec(hit), STAY)}<g transform="translate(0 -250)">${move('translate', '0 -250;0 0;0 0', song.bar, sec(first - 0.4), ' keyTimes="0;.14;1" repeatCount="5"')}<path fill="#f4f6ff" stroke="#8b93b5" d="M-30-8h60v8h-60z"/></g>` +
    `<rect x="-30" width="60" height="0" transform="scale(1 -1)" fill="url(#venerdiTickets)"><animate attributeName="height" values="8;16;24;32;40" calcMode="discrete" dur="${sec(5 * song.bar)}" begin="${sec(first)}"${STAY}/></rect>` +
    `<g transform="translate(0 -260)">${move('translate', '0 -260;0 -40;0 -46;0 -40', 0.7, sec(urgent - 0.4), ` keyTimes="0;.57;.8;1"${STAY}`)}<path fill="#ff3b4e" d="M-46-20h30l5 4h57v16h-92z"/><text y="-3" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="15" fill="#fff">URGENTE!</text></g></g></g>`
  )
}

// The computer, by the singer from the start: on the last call it has just one
// thing more to ask, and as there is little to go it starts to update, one
// hundredth for each number counted down. The singer picks it up, switches it
// off as «spengo» is sung and throws it over the drummer and the keys into the
// sea at the next word. It comes back in the night, a starfish on its head, to
// ask again, and flies again.
function computer(song: Song) {
  const off = sung(song, 'spengo')
  const thrown = sung(song, 'computer')
  const [call, soon, late] = ['call', 'manca', 'tardi'].map(word => wordAt(song, word))
  if (off[0] === undefined || thrown[0] === undefined || off.length !== thrown.length || call === undefined || soon === undefined || late === undefined) return ''
  const lift = 0.9
  const held = lift + thrown[0] - off[0]
  const whole = held + 1.5
  const [up, go, top] = [0.4, held, held + 0.6].map(t => (t / whole).toFixed(2))
  const begin = list(off, -lift)
  const back = late - 2.4
  const asks = [call, back + 3.1]
  const steps = [soon, ...['tre', 'due', 'uno'].flatMap(word => sung(song, word).slice(0, 1)), off[0] - lift]
  const update = steps.slice(1).map((end, i) => during(`${i + 1}%`, steps.slice(i, i + 1), [end])).join('')
  const said = during('Hai 5 minuti?', asks, asks.map(t => t + 1.8)) + during('Mi aggiorno…', [soon], [soon + 1.8])
  // Under the sea after the first throw until it comes back, then for good.
  const sunk = off.map((t, i) => `<set attributeName="visibility" to="hidden" begin="${sec(t - lift + whole)}"${i === 0 ? ` end="${sec(back)}"` : STAY}/>`).join('')
  const screen = (seen: string, look: string, content: string) => `<g opacity="0"><set attributeName="opacity" to="1" ${seen}/><path fill="${look}" d="M-20-16h40v26h-40z"/>${content}</g>`
  return (
    `<g transform="translate(655 189)">${sunk}${track([[back, '1130 189'], [back + 3, '655 189']])}` +
    `<g>${move('translate', '0 0;-45 0;-45 0;291 0', whole, begin, ` keyTimes="0;${up};${go};1"`)}` +
    `<g>${move('translate', '0 0;0 -59;0 -59;0 -167;0 -49', whole, begin, ` keyTimes="0;${up};${go};${top};1" calcMode="spline" keySplines=".2 .8 .3 1;0 0 1 1;.33 .67 .67 1;.33 0 .67 .33"`)}${move('translate', '0 0;0 -12;0 0', 0.5, sec(back), ' repeatCount="6"')}` +
    `<g>${move('rotate', '0;0;500', whole, begin, ` keyTimes="0;${go};1"`)}${move('rotate', '0;-6;6;0', 0.3, list(asks), ' repeatCount="5"')}<g transform="scale(1.2)"><use href="#venerdiPc"/>` +
    screen(`begin="${sec(soon)}" end="${sec(off[0] - lift)}"`, '#2f7bff', `<g fill="#fff" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="17">${update}</g><path stroke="#fff" stroke-width="4" d="M-16 5h3"/><path stroke="#fff" d="M-16 7h32"/>`) +
    screen(`begin="${list(off)}" dur="3s"`, '#15151c', '<path stroke="#fff" stroke-width="2.5" d="M-13-10l7 7m0-7l-7 7M6-10l7 7m0-7l-7 7M-5 5h10"/>') +
    `<path opacity="0" fill="#ff6f61" stroke="#ffd0a8" d="M-13-33q2 6 9 6q-6 4-4 11q-5-5-11 0q2-7-4-11q7 0 10-6z"><set attributeName="opacity" to="1" begin="${sec(back)}"${STAY}/></path></g></g></g></g><g transform="translate(8 -28)">${says(64, 1.8, [...asks, soon], said)}</g></g>` +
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
    `<g transform="translate(350 220)"><g transform="scale(0)">${move('scale', '0;1.25;.9;1', 0.6, sec(from), STAY)}<g>${move('translate', '0 0;0 -9;0 0;0 0', 4 * beatOf(song), lit.on, ` end="${lit.off}"${EVER}`)}` +
    `<path d="M6-34L17-80L26-82" stroke="#ff3fd8" stroke-width="4" fill="none"/><path d="M-21-52Q-20-26 0-24Q20-26 21-52Z" fill="#ff7a1a"/><path d="M-11-50h13v11h-13z" fill="#fff" opacity=".55"/>` +
    `<circle cx="-21" cy="-60" r="9" fill="#ffd08a" stroke="#ff9f1a" stroke-width="4"/><path d="M-23-64Q-23-25 0-22Q23-25 23-64M0-22V-3M-13-2H13" stroke="#eaf6ff" stroke-width="3.5" fill="none"/></g></g></g>`
  )
}

// Two beach balls through the last drop, thrown by the crowd at each side to
// the other, twice, bouncing on every head on their way, four beats a bounce.
const HEADS = ['60 240', '280 97', '540 116', '700 57', '870 97', '1020 240']
function balls(song: Song) {
  const last = lastDrop(song)
  if (last === undefined) return ''
  const hop = 4 * beatOf(song)
  const from = sec(last)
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

// Through the last drop, a handful of each colour falling over and over, every
// piece fluttering, the last ones landing in the outro. Their edges are crisp,
// so a moment looks the same however it is reached.
function confetti(song: Song) {
  const last = lastDrop(song)
  if (last === undefined) return ''
  const r = random(20261113)
  const handfuls = [YELLOW, '#ff3fd8', '#39d0ff', GREEN, AMBER, PINK].map((color, i) => {
    const dur = 2.4 + r() * 1.4
    const begin = last + (i * dur) / 6
    const times = Math.round((song.outroAt + 1 - begin) / dur)
    const pieces = Array.from({ length: 6 }, (_, k) => {
      const flutter = `begin="${sec(begin + r() / 2)}" repeatCount="${2 * Math.ceil(times * dur)}"`
      return `<rect x="${n1((k + r()) * 180)}" y="${n1(-14 - r() * 60)}" width="6" height="11"><animate attributeName="width" values="6;1;6" dur="0.5s" ${flutter}/></rect>`
    })
    return `<g fill="${color}">${move('translate', `0 0;${n1((r() - 0.5) * 80)} 300`, dur, sec(begin), ` repeatCount="${times}"`)}${pieces.join('')}</g>`
  })
  return `<g shape-rendering="crispEdges">${handfuls.join('')}</g>`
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
  backdrop: song => office(song) + beach(song),
  overlay: song => tickets(song) + computer(song) + surfer(song) + spritz(song) + confetti(song) + balls(song),
  gadget: { pixels: SPRITZ, colors: SPRITZ_COLORS },
}
