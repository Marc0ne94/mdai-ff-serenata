import { CHAOS, climaxAt } from '../chaos'
import type { Ambience, At, Chaos } from '../draw'
import { box, dropLights, extra, HEIGHT, n1, ORANGE, random, sec, WIDTH } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The rave ambience, for the Carica album: a warehouse at night, a truss of
// lamps along the top, a strip of LEDs chasing the beat behind the band, lasers
// sweeping the room in the drops, haze over a floor of neon lines, a crowd of
// Claudes at the edges, seen from behind, glow sticks up, phones up in the
// breaks, and a rubber boat carried over their hands before the end; green and
// magenta light; the Claudes in dark glasses, playing the band's own
// instruments. Its chaos is a flying saucer that takes a Claude of the crowd.
// Nothing flashes across the stage: at a rave's 180 beats a minute a flash on
// every beat would be three a second, the limit for people sensitive to
// flashing light. The light sweeps, and only small things blink.

const GREEN = '#39ff88'
const MAGENTA = '#ff3fd8'
const CYAN = '#3fe0ff'
const COLORS = [GREEN, MAGENTA, CYAN]
const YELLOW = '#ffe14d'
const STEEL = '#34323f'

// A handful of confetti, flung around the middle of its cloud.
const CONFETTI = [...COLORS, YELLOW]
  .map((color, i) => {
    const r = random(31 + i)
    let pieces = ''
    for (let k = 0; k < 8; k++) {
      const angle = (k + r()) * 0.785
      const far = 14 + r() * 58
      pieces += `M${Math.round(Math.cos(angle) * far)} ${Math.round(Math.sin(angle) * far * 0.75)}${k % 2 ? 'l7 2-2 5-7-2z' : 'l5-4 4 5-5 4z'}`
    }
    return `<path d="${pieces}" fill="${color}"/>`
  })
  .join('')

// A Claude's back, in the dark of the room: of those at the front of the crowd
// and of those behind them; the stage lights only the top of it.
const NEAR = '#97513f'
const FAR = '#6b392d'

// What the fans wear, seen from behind: headphones, a crest down the back of
// the head, a cap turned round, a pair of horns.
const HATS = [
  `<path d="M-4.8 1h1.4v2.8h-1.4zM3.4 1h1.4v2.8h-1.4zM-4 -0.9h8v1h-8z" fill="${CYAN}"/>`,
  `<path d="M-1 -2.2h2v5h-2z" fill="${MAGENTA}"/>`,
  `<path d="M-4.2 -1h8.4v2.4h-8.4zM-2.4 1.4h4.8v1h-4.8z" fill="${GREEN}"/>`,
  `<path d="M-3.6 0l0.4 -2.4 1.6 2.4zM3.6 0l-0.4 -2.4 -1.6 2.4z" fill="${YELLOW}"/>`,
]

// The fans are drawn in a Claude's cells, the middle of the top of the head at 0 0.
const DEFS = `<defs>
<linearGradient id="raveWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05040a"/><stop offset="1" stop-color="#140a22"/></linearGradient>
<linearGradient id="raveFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0d2c"/><stop offset="1" stop-color="#07040e"/></linearGradient>
<linearGradient id="raveBeamGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GREEN}" stop-opacity="0.45"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0"/></linearGradient>
<linearGradient id="raveBeamMagenta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${MAGENTA}" stop-opacity="0.45"/><stop offset="1" stop-color="${MAGENTA}" stop-opacity="0"/></linearGradient>
<radialGradient id="raveHaze"><stop offset="0" stop-color="#c9b8ff" stop-opacity="0.13"/><stop offset="1" stop-color="#c9b8ff" stop-opacity="0"/></radialGradient>
<linearGradient id="raveSmoke" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4dcff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0.85"/></linearGradient>
<radialGradient id="ravePuff"><stop offset="0" stop-color="#e4dcff" stop-opacity="0.5"/><stop offset="1" stop-color="#e4dcff" stop-opacity="0"/></radialGradient>
<g id="raveJet"><path d="M-4 0L-22 -116H22L4 0Z" fill="url(#raveSmoke)"/><g fill="url(#ravePuff)"><circle cx="-10" cy="-74" r="30"/><circle cx="12" cy="-96" r="34"/><circle cx="-14" cy="-112" r="30"/></g></g>
<g id="raveFan"><path d="M-4 0h8v6h-8zM-4 6h1v2h-1zM-2 6h1v2h-1zM1 6h1v2h-1zM3 6h1v2h-1zM-7.2 -2.6h1.6v4.6h1.6v1.6h-3.2zM7.2 -2.6h-1.6v4.6h-1.6v1.6h3.2z"/><path d="M-4 0h8v0.7h-8zM-7.2 -2.6h1.6v0.7h-1.6zM5.6 -2.6h1.6v0.7h-1.6z" fill="#f0a883"/></g>
${HATS.map((hat, i) => `<g id="raveFan${i}"><use href="#raveFan"/>${hat}</g>`).join('\n')}
<g id="raveStick"><path d="M6.6 -2.4l0.9 -3.6" stroke-width="2.4" stroke-linecap="round" opacity="0.3"/><path d="M6.6 -2.4l0.9 -3.6" stroke-width="0.9" stroke-linecap="round"/></g>
<g id="ravePhone"><path d="M4.6 -8h4v6h-4z" fill="#0b0a12"/><path d="M5 -7.5h3.2v5h-3.2z" fill="#c4e4ff"/><path d="M5.6 -5.4h2v1.7h-2z" fill="${ORANGE}"/></g>
<g id="raveBall"><circle r="17" fill="#f6f2ff"/>${[MAGENTA, CYAN, YELLOW].map((color, i) => `<path d="M0 0L17 0A17 17 0 0 1 8.5 14.7Z" fill="${color}" transform="rotate(${i * 120})"/>`).join('')}<circle r="4" fill="#f6f2ff"/></g>
<g id="raveConfetti">${CONFETTI}</g>
</defs>`

// The beat the band plays, which everything here moves to.
const beatOf = (song: Song) => song.pulse ?? song.beat
// When the kick comes in: the crowd jumps and the lamps chase from then.
const kickAt = (song: Song) => song.drumsAt ?? 6 * song.bar

// Lasers from one point on the truss, a fan of rays sweeping to and fro
// through each drop.
function lasers(song: Song, x: number, color: string, side: 1 | -1) {
  const beat = beatOf(song)
  const { on, off, first } = dropLights(song)
  let rays = ''
  for (let i = 0; i < 5; i++) {
    const angle = ((18 + i * 14) * Math.PI) / 180
    rays += `<line x1="${x}" y1="12" x2="${n1(x + side * 1200 * Math.cos(angle))}" y2="${n1(12 + 1200 * Math.sin(angle))}" stroke="${color}" stroke-width="0.9"/>`
  }
  return (
    `<g opacity="0"><set attributeName="opacity" to="0.6" begin="${on}" fill="freeze"/>` +
    `<set attributeName="opacity" to="0" begin="${off}" fill="freeze"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="${-side * 10} ${x} 12;${side * 14} ${x} 12;${-side * 10} ${x} 12" dur="${sec(8 * beat)}" begin="${sec(first)}" repeatCount="indefinite"/>${rays}</g>` +
    `<circle cx="${x}" cy="12" r="2.5" fill="${color}"/></g>`
  )
}

function room(song: Song, wall: (r: () => number) => string) {
  const r = random(13)
  const beat = beatOf(song)
  // The scenery's wall draws first, as in the club.
  const window = wall(r)
  let panels = ''
  for (let x = 36; x < WIDTH; x += 72) panels += box(x, 0, 1.2, 150, '#000', ' opacity="0.4"')
  // The truss, braced in a zigzag, and its lamps lighting one after the other.
  const from = 120
  const to = WIDTH - 130
  const zigzag: string[] = []
  for (let x = from, i = 0; x <= to; x += 10, i++) zigzag.push(`${x},${i % 2 ? 16 : 7}`)
  const chase = (phase: number, step: number, dim: number) =>
    `<animate attributeName="fill-opacity" values="1;${dim};${dim};${dim}" dur="${sec(4 * beat)}" begin="${sec(kickAt(song) + phase * step)}" end="${sec(song.outroAt + 1)}" repeatCount="indefinite"/>`
  let lamps = ''
  for (let phase = 0; phase < 4; phase++) {
    let lit = ''
    for (let i = phase; from + 20 + i * 80 < to; i += 4) {
      const x = from + 20 + i * 80
      lamps += box(x - 4, 17, 8, 6, '#22202c')
      lit += box(x - 3, 21, 6, 2.5, COLORS[i % 3] ?? GREEN)
    }
    lamps += `<g fill-opacity="0.3">${chase(phase, beat, 0.3)}${lit}</g>`
  }
  const truss =
    box(from, 6, to - from, 1.5, STEEL) + box(from, 16, to - from, 1.5, STEEL) +
    `<polyline points="${zigzag.join(' ')}" fill="none" stroke="${STEEL}" stroke-width="1"/>${lamps}`
  // A strip of LEDs low on the wall, a wave running along it on the beat: each
  // eighth of them lights as one.
  let leds = ''
  for (let phase = 0; phase < 8; phase++) {
    const dots = COLORS.map((color, c) => {
      let d = ''
      for (let i = phase; 110 + i * 18 < WIDTH - 100; i += 8) if (i % 3 === c) d += `M${110 + i * 18} 137h3v3h-3z`
      return `<path d="${d}" fill="${color}"/>`
    }).join('')
    leds += `<g fill-opacity="0.2">${chase(phase, beat / 2, 0.2)}${dots}</g>`
  }
  // Haze drifting slowly across the room.
  let haze = ''
  for (let i = 0; i < 3; i++) {
    const x = 180 + i * 340
    haze += `<ellipse cx="${x}" cy="${130 + i * 6}" rx="230" ry="34" fill="url(#raveHaze)"><animateTransform attributeName="transform" type="translate" values="0 0;${i % 2 ? -60 : 60} 0;0 0" dur="${n1(16 + r() * 8)}s" repeatCount="indefinite"/></ellipse>`
  }
  // The heart in its frame, in one piece, or its pixels would show seams as the camera comes closer.
  const pixelHeart = `<path d="M57 34h10v5h5v-5h10v5h5v10h-5v5h-5v5h-5v5h-5v-5h-5v-5h-5v-5h-5v-10h5z" fill="${MAGENTA}"/>`
  // The floor: neon lines running away to the back of the stage.
  let grid = ''
  for (const y of [158, 170, 186, 206]) grid += `<line x1="0" y1="${y}" x2="${WIDTH}" y2="${y}" stroke="${MAGENTA}" stroke-width="0.8" opacity="0.22"/>`
  for (let i = -7; i <= 7; i++) grid += `<line x1="${540 + i * 36}" y1="150" x2="${540 + i * 150}" y2="${HEIGHT}" stroke="${MAGENTA}" stroke-width="0.8" opacity="0.18"/>`
  return (
    `<rect width="${WIDTH}" height="150" fill="url(#raveWall)"/>${panels}${leds}` +
    `\n<g transform="translate(${WIDTH - 720} 0)">${window}</g>\n` +
    truss +
    lasers(song, 150, GREEN, 1) +
    lasers(song, WIDTH - 150, MAGENTA, -1) +
    `<text x="16" y="12" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="11" letter-spacing="1.5" fill="#d9ffe9" filter="url(#neon)">M2V-MDO</text>` +
    `<rect x="44" y="26" width="51" height="46" fill="#0d0a16" stroke="#3a2f55" stroke-width="3"/>${pixelHeart}` +
    `<rect y="150" width="${WIDTH}" height="${HEIGHT - 150}" fill="url(#raveFloor)"/>${grid}<rect y="150" width="${WIDTH}" height="2" fill="${MAGENTA}" opacity="0.6"/>` +
    `<g pointer-events="none">${haze}</g>`
  )
}

// ---------- the crowd ----------

// The crowd at both edges of the stage, Claudes seen from behind, arms up, a
// glow stick in hand, jumping every two beats from the first kick, half of them
// while the other half lands, twice as high in the last drop when there is more
// than one. In the breaks the sticks go away and the phones come up, the singer
// on their screens, and a wave runs through them from left to right. The red
// button stands between the keyboard and those on the right.
function crowd(song: Song) {
  const r = random(17)
  const beat = beatOf(song)
  const drops = partsOf(song, 'drop')
  const last = drops.length > 1 ? drops.at(-1) : undefined
  const breaks = partsOf(song, 'break')
  const quiet = `begin="${breaks.map(b => sec(b.start)).join(';')}" end="${breaks.map(b => sec(b.end)).join(';')}"`
  const move = (values: string, dur: number, when: string, times = '') =>
    `<animateTransform attributeName="transform" type="translate" values="${values}"${times} dur="${sec(dur)}" ${when} repeatCount="indefinite"/>`
  let back = ''
  let front = ''
  ;[20, 70, 120, 170, 984, 1030, 1072].forEach((x, i) => {
    const isBack = i % 2 === (i < 4 ? 1 : 0)
    const top = (isBack ? 176 : 190) - Math.round(r() * 4)
    const up = 1 + r() * 0.5
    const jump = (high: number, from: number, until: number) =>
      move(`0 0;0 ${n1(-high)};0 0`, 2 * beat, `begin="${sec(from + (i % 2) * beat)}" end="${sec(until)}"`)
    const wave = breaks.length
      ? move('0 0;0 0.8;0 -5;0 0;0 0', 8 * beat, `begin="${breaks.map(b => sec(b.start + i * 0.14 + (i > 3 ? 0.3 : 0))).join(';')}" end="${breaks.map(b => sec(b.end)).join(';')}"`, ' keyTimes="0;0.07;0.2;0.36;1"')
      : ''
    const fan =
      `<g transform="translate(${x} ${top}) scale(${isBack ? 3.5 : 4.2})" fill="${isBack ? FAR : NEAR}"><g>${jump(up, kickAt(song), song.outroAt + 1)}${last ? jump(2 * up, last.start, last.end) : ''}${wave}` +
      `<use href="#raveFan${(i * 3) % 4}"/><use href="#raveStick" stroke="${COLORS[i % 3]}"/>` +
      (breaks.length ? `<use href="#ravePhone" visibility="hidden"><set attributeName="visibility" to="visible" ${quiet}/></use>` : '') +
      `</g></g>`
    if (isBack) back += fan
    else front += fan
  })
  return back + front
}

// ---------- the boat over the crowd ----------

// How long the boat takes to cross, just before the chaos comes by itself.
const SAIL = 9

// The pit in front of the stage fills up for the end of the show, heads and
// hands along its whole edge; and a Claude sails over them in a rubber boat,
// from right to left, rocking on their hands.
function pit(song: Song) {
  const beat = beatOf(song)
  const from = Math.max(dropLights(song).spans.at(-1)?.[0] ?? 0, climaxAt(song) - SAIL)
  const until = song.outroAt + 1
  const row = (odd: number) => {
    let fans = ''
    for (let i = odd; i < 11; i += 2) fans += `<use href="#raveFan${(i * 3) % 4}" x="${n1(i * 15.8)}"/>`
    return `<g fill="${odd ? FAR : NEAR}"><animateTransform attributeName="transform" type="translate" values="0 0;0 -1.3;0 0" dur="${sec(2 * beat)}" begin="${sec(from + odd * beat)}" end="${sec(until + 1)}" repeatCount="indefinite"/>${fans}</g>`
  }
  const boat =
    `<g transform="translate(-99 0)"><animateTransform attributeName="transform" type="translate" values="228 -2;-70 -2" begin="${sec(from + 0.3)}" dur="${sec(SAIL - 0.3)}"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="-6;6;-6" dur="${sec(4 * beat)}" begin="${sec(from)}" end="${sec(from + SAIL)}" repeatCount="indefinite"/>` +
    // A dark edge around it, or it would be lost in front of the singer.
    `<path d="M-6 -10.4H-3.6V-8.4H3.6V-10.4H6V-4.6H4.4V-1H-4.4V-4.6H-6z" fill="#14091a"/>` +
    extra({ x: 0, feet: 0, u: 1, arms: box(-1.6, -2, 1.6, 5, ORANGE) + box(8, -2, 1.6, 5, ORANGE), front: SHADES }) +
    `<path d="M-9.6 -5.4Q-10.6 0 -6.5 0H6.5Q10.6 0 9.6 -5.4Q8 -3.6 5.5 -3.6H-5.5Q-8 -3.6 -9.6 -5.4Z" fill="${YELLOW}"/><path d="M-9.4 -2.2H9.4L9 -1.1H-9Z" fill="${MAGENTA}"/></g></g>`
  const slide = (values: string, begin: number) =>
    `<animateTransform attributeName="transform" type="translate" values="${values}" begin="${sec(begin)}" dur="1s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.3 0 0.3 1"/>`
  return `<g transform="translate(224 211) scale(4)"><g transform="translate(0 10)">${slide('0 10;0 0', from)}${slide('0 0;0 10', until)}${row(1)}${boat}${row(0)}</g></g>`
}

// ---------- the chaos ----------

// One thing's whole part in the chaos: where it is, or how it looks, at each of
// its seconds. It lasts all ten, so a new press starts every thing again, and
// together. A point may say how it is reached: rising as a thing thrown up
// does, or falling.
type Point = readonly [at: number, value: string, how?: 'rise' | 'fall']
const RISE = '.33 .67 .67 1'
const FALL = '.33 0 .67 .33'
function part(at: At, what: string, points: readonly Point[]) {
  const all: Point[] = [...points]
  if (points[0] && points[0][0] > 0) all.unshift([0, points[0][1]])
  const end = points.at(-1)
  if (end && end[0] < CHAOS) all.push([CHAOS, end[1]])
  const tag = what === 'opacity' ? '<animate attributeName="opacity"' : `<animateTransform attributeName="transform" type="${what}"`
  const eased = points.some(p => p[2]) ? ` calcMode="spline" keySplines="${all.slice(1).map(p => (p[2] === 'rise' ? RISE : p[2] === 'fall' ? FALL : '0 0 1 1')).join(';')}"` : ''
  return `${tag} values="${all.map(p => p[1]).join(';')}" keyTimes="${all.map(p => +(p[0] / CHAOS).toFixed(3)).join(';')}" dur="${CHAOS}s" begin="${at(0)}"${eased}/>`
}

// Where the saucer stops: over the left of the crowd, between the picture and the bassist.
const SAUCER = { x: 172, y: 66 }

// The saucer comes down, stops, lowers its beam; a Claude of the crowd goes up
// it, still filming, and looks out of the dome beside the pilot, a Claude too,
// with antennas; then it is off, up past the truss, clear of the sign.
function saucer(at: At) {
  const { x, y } = SAUCER
  const passenger = (cx: number, extras = '') =>
    `<g transform="translate(${cx} -23) scale(2.4)">${box(-4, 0, 8, 8, ORANGE)}${box(-3, 1.2, 1.2, 1.4, '#000')}${box(1.8, 1.2, 1.2, 1.4, '#000')}${extras}</g>`
  const beam =
    `<g transform="translate(${x} ${y})" opacity="0">${part(at, 'opacity', [[2, '0'], [2.8, '1'], [6, '1'], [6.8, '0']])}` +
    `<polygon points="-22,6 22,6 58,160 -58,160" fill="url(#raveBeamGreen)"/><polygon points="-12,6 12,6 34,160 -34,160" fill="url(#raveBeamGreen)"/></g>`
  const taken =
    `<g transform="translate(${x} 340)">${part(at, 'translate', [[2.8, `${x} 300`], [5.9, `${x} ${y + 26}`], [5.95, `${x} 340`]])}` +
    `<g>${part(at, 'scale', [[3.6, '1'], [5.9, '0.42']])}<g><animateTransform attributeName="transform" type="rotate" values="-14 0 -18;14 0 -18;-14 0 -18" dur="1.4s" begin="${at(0)}" repeatDur="${CHAOS}s"/>` +
    extra({ x: 0, feet: 0, u: 4.6, arms: box(-1.6, -1.6, 1.6, 5, ORANGE) + box(8, -1.6, 1.6, 5, ORANGE), front: box(3, 3, 2, 1.8, '#1a0f14') + `<use href="#ravePhone" x="2.4" y="0.4"/>` }) +
    `</g></g></g>`
  const lamps = [-46, -23, 0, 23, 46].map((lx, i) => `<circle cx="${lx}" cy="${n1(5 - (lx * lx) / 700)}" r="3.4" fill="${COLORS[i % 3]}"/>`).join('')
  const ship =
    `<g transform="translate(-200 -100)">${part(at, 'translate', [[0.2, '-90 -30'], [1.5, `${x + 34} ${y + 10}`, 'rise'], [2, `${x} ${y}`], [7, `${x} ${y}`], [7.5, `${x - 16} ${y + 8}`, 'rise'], [8.2, '470 -90', 'fall'], [8.3, '-200 -100']])}` +
    `<g>${part(at, 'rotate', [[0.2, '16'], [1.5, '-8'], [2.2, '4'], [3.2, '-3'], [4.2, '3'], [5.2, '-3'], [6.2, '3'], [7, '0'], [7.5, '-14']])}` +
    passenger(-12, box(-3, -2.4, 0.8, 2.4, GREEN) + box(2.2, -2.4, 0.8, 2.4, GREEN)) +
    `<g opacity="0">${part(at, 'opacity', [[6.05, '0'], [6.1, '1']])}${passenger(12)}</g>` +
    `<path d="M-32 -5A32 32 0 0 1 32 -5Z" fill="#9ffcff" opacity="0.16"/><path d="M-19 -26Q-10 -34 2 -34" stroke="#fff" stroke-width="2" fill="none" opacity="0.7"/>` +
    `<ellipse cy="10" rx="26" ry="7" fill="${GREEN}"/><ellipse rx="66" ry="13" fill="#4d4868"/><ellipse cy="-4" rx="60" ry="8" fill="#8b86ad"/>${lamps}</g></g>`
  return beam + taken + ship
}

// A big inflatable ball, spinning as it goes from one landing to the next: the
// second, and where its middle is then. In between it flies as high as the
// time it has lets it.
function ball(at: At, landings: readonly (readonly [number, number, number])[], tail: readonly Point[] = []) {
  const fly: Point[] = []
  landings.forEach(([t, , y], i) => {
    const before = landings[i - 1]
    if (before) {
      const time = t - before[0]
      fly.push([before[0] + time / 2, `0 ${n1(Math.min(y, before[2]) - 42 * time * time)}`, 'rise'])
    }
    fly.push([t, `0 ${y}`, before ? 'fall' : undefined])
  })
  return (
    `<g transform="translate(-60 0)">${part(at, 'translate', landings.map(([t, x]) => [t, `${x} 0`]))}<g transform="translate(0 -60)">${part(at, 'translate', [...fly, ...tail])}` +
    `<g><animateTransform attributeName="transform" type="rotate" from="0" to="${(landings.at(-1)?.[1] ?? 0) > 540 ? 900 : -900}" dur="${CHAOS}s" begin="${at(0)}"/><use href="#raveBall"/></g></g></g>`
  )
}

// A cannon at the edge of the pit, coming up to fire its confetti across the
// stage, twice; the one at the right is its mirror image.
function cannon(at: At) {
  const fires = `${at(0.4)};${at(5.2)}`
  const burst = (x: number, y: number, turn: number) =>
    `<g opacity="0"><animate attributeName="opacity" values="1;1;0" keyTimes="0;0.65;1" dur="3.2s" begin="${fires}"/>` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;${x} ${y};${Math.round(x * 1.2)} ${y + 40};${Math.round(x * 1.3)} ${y + 150}" keyTimes="0;0.2;0.5;1" dur="3.2s" begin="${fires}"/>` +
    `<g transform="rotate(${turn})"><g><animateTransform attributeName="transform" type="scale" values="0.1;1;1.3" keyTimes="0;0.25;1" dur="3.2s" begin="${fires}"/><use href="#raveConfetti"/></g></g></g>`
  return (
    burst(80, -130, 0) + burst(190, -96, 70) +
    `<g transform="translate(0 90)">${part(at, 'translate', [[0, '0 60'], [0.35, '0 0'], [0.45, '-5 9'], [0.9, '0 0'], [5.15, '0 0'], [5.25, '-5 9'], [5.7, '0 0'], [8.8, '0 0'], [9.3, '0 60']])}` +
    `<g transform="rotate(28)"><rect x="-10" y="-30" width="20" height="50" rx="3" fill="#2b2738" stroke="${MAGENTA}" stroke-width="2"/><path d="M-10 -18h20M-10 -8h20" stroke="${YELLOW}" stroke-width="4"/></g></g>`
  )
}

function chaos(_song: Song, at: At): Chaos {
  // Smoke from the floor, between one player and the next, three times.
  const blows = [0, 4.8, 8].map(at).join(';')
  const smoke =
    `<g transform="translate(0 150)" opacity="0"><animate attributeName="opacity" values="0;1;0.9;0" keyTimes="0;0.2;0.45;1" dur="2s" begin="${blows}"/>` +
    `<g><animateTransform attributeName="transform" type="scale" values="1 0.1;1 1;1 1.12" keyTimes="0;0.25;1" dur="2s" begin="${blows}"/>` +
    [205, 392, 616, 802, 938].map(x => `<use href="#raveJet" x="${x}"/>`).join('') +
    `</g></g>`
  const { x, y } = SAUCER
  return {
    sign: 'SPACCA TUTTO!',
    back: smoke,
    front:
      `<g transform="translate(232 206)">${cannon(at)}</g><g transform="translate(848 206) scale(-1 1)">${cannon(at)}</g>` +
      // One ball comes in from the right on the heads of the crowd and of the
      // band, and the beam takes it too; one goes back the other way. Both fly
      // low past the singer, under the sign.
      ball(at, [[0.4, 1120, 60], [1.1, 1032, 172], [2, 870, 95], [2.8, 783, 159], [3.65, 540, 117], [4.3, 280, 95], [5, x, 150]], [[5.9, `0 ${y + 14}`], [5.95, '0 -60']]) +
      ball(at, [[5.6, -30, 90], [6.3, 70, 157], [7.2, 280, 95], [7.85, 540, 117], [8.7, 783, 159], [9.9, 1110, 150]]) +
      saucer(at),
  }
}

// Dark glasses over the eyes, in a Claude's own cells, a glint on each lens.
const SHADES =
  box(0.3, 0.7, 3, 1.5, '#0b0a12') + box(4.7, 0.7, 3, 1.5, '#0b0a12') + box(3.3, 0.9, 1.4, 0.35, '#0b0a12') +
  box(-0.2, 0.9, 0.5, 0.35, '#0b0a12') + box(7.7, 0.9, 0.5, 0.35, '#0b0a12') +
  box(0.6, 0.9, 0.9, 0.35, '#9ffcff') + box(5, 0.9, 0.9, 0.35, '#9ffcff')

export const RAVE: Ambience = {
  defs: DEFS,
  room,
  beams: ['raveBeamGreen', 'raveBeamMagenta'],
  sign: { fill: '#ffe6fb', stroke: MAGENTA },
  crown: SHADES,
  instruments: 'band',
  // A black riser with a neon edge.
  riser: { fill: '#14121c', edge: GREEN },
  front: song => pit(song) + crowd(song),
  chaos,
}
