import type { Scenery } from '../draw'
import { box, FONT, grow, HEIGHT, lap, LEAF, n1, ORANGE, petal, random, sec, wordAt } from '../draw'
import type { Song } from '../song'

// The Serenata's scenery: a rose that grows and blooms, a window on the city
// at night, where the moon rises, and a tulip for the singer. The singing wakes
// a neighbour up, who asks for quiet and ends up in love. Fireflies wander
// through the verses and gather round the rose when it blooms; in the finale
// it leaves its pot, its branches run along the floor and climb the walls and
// the drummer's riser, roses opening on them one after the other; and at the
// end petals rain on everybody.

const DEFS = `<defs>
<g id="rosaRing"><path id="rosaPetal" d="${petal(50, 34)}"/>${[72, 144, 216, 288].map(a => `<use href="#rosaPetal" transform="rotate(${a})"/>`).join('')}</g>
<g id="rosaRose"><path d="M0 0C-24 -26 -58 -30 -80 -14C-58 6 -26 10 0 0C24 -34 58 -38 80 -22C60 2 26 10 0 0" fill="#3fa34d"/><use href="#rosaRing" fill="url(#petal)"/><use href="#rosaRing" transform="rotate(36) scale(0.7)" fill="url(#petal2)"/><circle r="14" fill="#7a0b2e"/><path d="M-6 1a6 6 0 1 1 12 0a9 9 0 1 1 -18 -1" stroke="#ff8fb0" stroke-width="3.5" fill="none"/></g>
<radialGradient id="rosaGlow"><stop stop-color="#fff1c2" stop-opacity="0.8"/><stop offset="1" stop-color="#fff1c2" stop-opacity="0"/></radialGradient>
</defs>`

// The window on the city at night, and the moon: hidden behind the last tower
// at first, all the way up by the finale; the frame goes over its glow.
function wall(song: Song, r: () => number) {
  let stars = ''
  for (let i = 0; i < 9; i++) {
    stars += `<circle cx="${n1(614 + r() * 82)}" cy="${n1(22 + r() * 40)}" r="0.8" fill="#fff"><animate attributeName="opacity" values="0.2;1;0.2" dur="${n1(2 + r() * 3)}s" begin="${n1(r() * 3)}s" repeatCount="indefinite"/></circle>`
  }
  let city = ''
  const towers: [number, number, number][] = [[612, 62, 14], [628, 50, 12], [642, 70, 16], [660, 56, 12], [674, 66, 22]]
  for (const [x, top, w] of towers) {
    city += box(x, top, w, 98 - top, '#120c26')
    for (let wy = top + 4; wy < 94; wy += 7) {
      for (let wx = x + 3; wx < x + w - 2; wx += 5) {
        if (r() < 0.35) city += box(wx, wy, 2, 3, '#f7c96b', ' opacity="0.8"')
      }
    }
  }
  const moon =
    `<g transform="translate(685 85)"><g><animateTransform attributeName="transform" type="translate" values="0 0;-3 -23;-11 -45" dur="${sec(song.finaleAt - 2)}" begin="2s" fill="freeze"/>` +
    `<circle r="17" fill="url(#rosaGlow)"/><circle r="10.5" fill="#fff1c2"/><path d="M-5 -3a2.4 2.4 0 1 0 0.1 0M3 2a3 3 0 1 0 0.1 0" fill="#e3cf94"/></g></g>`
  return `<rect x="610" y="20" width="88" height="78" fill="url(#night)"/>${stars}${moon}${city}${neighbour(song)}<rect x="653" y="20" width="2" height="78" fill="#3a2a55"/><rect x="608" y="18" width="92" height="82" fill="none" stroke="#3a2a55" stroke-width="4"/>`
}

// ---------- the neighbour ----------

// When the first line wakes him up, and when the rose, out by now, wins him over.
const woken = (song: Song) => (song.lines[0]?.start ?? 0) + 2
const won = (song: Song) => song.finaleAt - 2

// A head in a nightcap that comes up at the window, its eyes half shut until he
// is won over; the finale blows the cap off for a moment and has him sway.
function neighbour(song: Song) {
  const { finaleAt, beat } = song
  const open = (attribute: string, to: number) => `<set attributeName="${attribute}" to="${to}" begin="${sec(won(song))}" fill="freeze"/>`
  const eye = (x: number) => `<rect x="${x}" y="-3.8" width="1" height="0.5">${open('y', -4.3)}${open('height', 1)}</rect>`
  return (
    `<g transform="translate(631 98) scale(4.4)" shape-rendering="crispEdges"><g transform="scale(1 0)"><animateTransform attributeName="transform" type="scale" values="1 0;1 1.2;1 1" begin="${sec(woken(song))}" dur="0.5s" fill="freeze"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0;8;0;-8;0" begin="${sec(finaleAt)}" dur="${lap(4 * beat)}" repeatCount="indefinite"/>` +
    `<path d="M-4 -5.3H4V-2.4H5V-0.8H4V0H-4V-0.8H-5V-2.4H-4z" fill="${ORANGE}"/>${eye(-3)}${eye(2)}${box(-1, -2.5, 2, 0.8, '#1a0f14')}` +
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" begin="${sec(finaleAt)}" dur="0.8s"/>` +
    `<path d="M-3 -6V-7.4H-2V-8.6H0V-9.6H5V-8.6H6.4V-4H4.8V-6.6H3V-6z" fill="#8fb4ff"/><path d="M-3.6 -6.2h7.2v1.3h-7.2zM4.4 -4.4h2.4v2.2h-2.4z" fill="#fff"/></g></g></g></g>`
  )
}

// What he says, beside his window: that they keep it down; thank you, when the
// song tells of somebody who asked; then a heart; and at the end, that they do
// it again.
function remarks(song: Song) {
  const quiet = wordAt(song, 'piano')
  const says = (at: number, text: string, w: number, color = '#213') =>
    `<g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.2;1;1;0" keyTimes="0;.06;.1;.95;1" begin="${sec(at)}" dur="2.8s"/>` +
    `<path d="M0 0L-16 -20V-8ZM-14 -34h${-w}v28h${w}z" fill="#fff"/><text x="${-14 - w / 2}" y="-14" fill="${color}">${text}</text></g>`
  return (
    `<g transform="translate(968 84)" font-family="${FONT}" font-weight="700" font-size="17" text-anchor="middle">` +
    `${says(woken(song) + 0.6, 'Fate piano!', 104)}${quiet === undefined ? '' : says(quiet + 0.8, 'Grazie.', 72)}${says(won(song), '♥', 30, '#e0245e')}${says(song.outroAt + 3.8, 'Bis!', 46)}</g>`
  )
}

// A flower for the singer's other hand: quick taps on the singer bring it out.
const TULIP = [
  'R...M...R',
  'RR.MMM.RR',
  '.RRRMRRR.',
  '.RRRRRRR.',
  '..DRRRD..',
  '....S....',
  '....S....',
  '.LL.S....',
  '..LLS....',
  '....S....',
  '....S.LL.',
  '....SLL..',
  '....S....',
  '....S....',
  '....S....',
]
const TULIP_COLORS: Record<string, string> = { R: '#e0245e', M: '#ff6f91', D: '#a3123c', S: '#3a9a4a', L: '#4caf50' }

// The rose in its pot, drawn in a 400-wide scene of its own (pot standing at 300,545).
function flower(song: Song) {
  const { bloomAt, finaleAt, beat, bar } = song
  const pot = `<g transform="translate(300 545)"><path d="M -34 -46 L 34 -46 L 26 0 L -26 0 Z" fill="url(#pot)"/><rect x="-38" y="-54" width="76" height="12" rx="3" fill="#c6643f"/><ellipse cx="0" cy="-54" rx="34" ry="4" fill="#3a2016"/></g>`
  const stem =
    `<path d="M300 491 C 288 440, 314 380, 300 302" stroke="#3a9a4a" stroke-width="5" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1">` +
    `<animate attributeName="stroke-dashoffset" from="1" to="0" begin="1s" dur="13s" fill="freeze"/></path>`
  const leaf = (x: number, y: number, mirror: boolean, begin: number) =>
    `<g transform="translate(${x} ${y})${mirror ? ' scale(-1 1)' : ''}"><g transform="scale(0)">${grow(begin, 1.6)}<path d="${LEAF}" fill="#3fa34d"/><path d="M0 0 C -16 -6 -32 -8 -46 -7" stroke="#2d6a33" stroke-width="1.5" fill="none"/></g></g>`
  const sepals = [-50, 0, 50]
    .map(a => `<path d="M0 0 C -5 8 -14 14 -22 13 C -14 6 -6 0 0 0 Z" transform="rotate(${a})" fill="#3a9a4a"/>`)
    .join('')
  const bud =
    `<g transform="translate(300 302)"><g transform="scale(0)">${grow(13.5, 1.5)}${sepals}</g></g>` +
    `<g transform="translate(300 300)"><g><animate attributeName="opacity" from="1" to="0" begin="${sec(bloomAt + 0.8)}" dur="1.2s" fill="freeze"/>` +
    `<g transform="scale(0)">${grow(14, 2)}<animateTransform attributeName="transform" type="scale" from="1" to="1.25" begin="19s" dur="6s" fill="freeze"/>` +
    `<path d="M0 4 C -14 0 -14 -26 0 -34 C 14 -26 14 0 0 4 Z" fill="url(#petal2)"/></g></g></g>`
  const ring = (count: number, offset: number, length: number, width: number, fill: string, start: number, step: number) =>
    Array.from({ length: count }, (_, i) => {
      const angle = offset + (360 / count) * i
      return `<g transform="rotate(${n1(angle)})"><path d="${petal(length, width)}" fill="${fill}" transform="scale(0)">${grow(start + i * step, 1.6)}</path></g>`
    }).join('')
  const bloom =
    `<g transform="translate(300 300)">` +
    ring(6, 0, 50, 22, 'url(#petal)', bloomAt, 0.3) +
    ring(6, 30, 38, 18, 'url(#petal2)', bloomAt + 2.2, 0.25) +
    ring(4, 45, 24, 12, '#a3123c', bloomAt + 4, 0.2) +
    `<g transform="scale(0)">${grow(bloomAt + 5, 1.2)}<circle r="9" fill="#6e0a2a"/><path d="M -4 0 a 4 4 0 1 1 8 0 a 6 6 0 1 1 -12 0" stroke="#ff7aa0" stroke-width="1.5" fill="none" opacity="0.7"/></g>` +
    `</g>`
  const glow =
    `<circle cx="300" cy="295" r="95" fill="url(#glow)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.55" begin="${sec(bloomAt)}" dur="3s" fill="freeze"/>` +
    `<animate attributeName="opacity" values="0.45;0.85;0.45" dur="${lap(2 * beat)}" begin="${sec(finaleAt)}" repeatCount="indefinite"/></circle>`
  const r = random(11)
  let hearts = ''
  for (let i = 0; i < 5; i++) {
    // Each heart floats for 4s and is gone before the closing words appear.
    const begin = [0, 1, 2]
      .map(k => finaleAt + i * 1.1 + k * 5.5)
      .filter(t => t + 4 <= song.outroAt + 0.5)
      .map(sec)
      .join(';')
    const dx = Math.round((r() - 0.5) * 140)
    const scale = (1.8 + r() * 0.9).toFixed(2)
    hearts += `<g transform="translate(300 290)"><g opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;${dx / 2} -60;${dx} -120" dur="4s" begin="${begin}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.7;1" dur="4s" begin="${begin}"/><use href="#heart" transform="scale(${scale})" fill="${i % 2 ? '#ff6f91' : '#ffb3c7'}"/></g></g>`
  }
  let sparkles = ''
  for (let i = 0; i < 5; i++) {
    const x = 300 + (r() - 0.5) * 190
    const y = 300 + (r() - 0.5) * 170
    sparkles += `<g transform="translate(${n1(x)} ${n1(y)})"><use href="#sparkle" fill="#fff3b0" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;2.4;0" dur="1.6s" begin="${sec(finaleAt + r() * 2)}" repeatCount="indefinite"/></use></g>`
  }
  const sway = `<animateTransform attributeName="transform" type="rotate" values="0 300 491;2 300 491;0 300 491;-2 300 491;0 300 491" dur="${lap(2 * bar)}" begin="${sec(finaleAt)}" repeatCount="indefinite"/>`
  return `${glow}<g>${sway}${pot}${stem}${leaf(297, 442, false, 5.5)}${leaf(303, 388, true, 9)}${bud}${bloom}</g>${hearts}${sparkles}`
}

// ---------- the branches of the finale ----------

// Where a branch goes, point by point: a third number is the size of the rose
// there, and without one there is a leaf.
type Branch = readonly (readonly [x: number, y: number, rose?: number])[]
const LEFT: Branch = [[426, 200], [390, 210], [330, 206], [262, 212], [200, 194], [184, 156], [198, 118, 15], [172, 80, 18], [196, 44], [240, 34, 15]]
const RIGHT: Branch = [[434, 200], [470, 210], [540, 204], [640, 212], [730, 204], [830, 206], [914, 190], [938, 150, 15], [928, 108], [942, 70, 18], [914, 38], [868, 42, 15]]
const TO_WINDOW: Branch = [[930, 120], [962, 114], [1008, 111, 14], [1050, 108]]
const RISER: Branch = [[640, 212], [614, 190], [642, 138, 10], [670, 147], [700, 140, 11], [732, 147], [760, 137, 10], [776, 148]]
// How long the line of a leaf is, out and back.
const LEAF_LINE = 46

// Branches that grow, each from its first point to its last between two beats
// of the finale. A leaf is a loop of the stem's own line, so it comes out as
// the stem gets there; a rose opens as it does, on the half beat.
function grown({ finaleAt, beat }: Song, branches: readonly (readonly [points: Branch, from: number, to: number])[]) {
  const at = (beats: number) => sec(finaleAt + beats * beat)
  let stems = ''
  let roses = ''
  for (const [points, from, to] of branches) {
    const p = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))] ?? [0, 0]
    let stem = `M${p(0)[0]} ${p(0)[1]}`
    let long = 0
    const reached: number[] = []
    points.forEach(([x, y, rose], i) => {
      // A smooth line through the points, leaning the same on both sides of each.
      const [[ax, ay], [bx, by], [cx, cy]] = [p(i - 2), p(i - 1), p(i + 1)]
      if (i > 0) stem += `C${[bx + (x - ax) / 6, by + (y - ay) / 6, x - (cx - bx) / 6, y - (cy - by) / 6].map(Math.round).join(' ')} ${x} ${y}`
      long += Math.hypot(x - bx, y - by)
      reached.push(long)
      if (rose) return
      const side = i % 2 ? 1 : -1
      stem += `q${5 * side} -11 ${18 * side} -14q${-4 * side} 11 ${-18 * side} 14`
      long += LEAF_LINE
    })
    points.forEach(([x, y, rose], i) => {
      if (!rose) return
      const opens = Math.round(2 * (from + ((to - from) * (reached[i] ?? 0)) / long)) / 2
      roses +=
        `<g transform="translate(${x} ${y})"><use href="#rosaRose" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;${(rose / 40).toFixed(2)};${(rose / 50).toFixed(2)}" ` +
        `begin="${at(opens)}" dur="0.6s" fill="freeze"/></use></g>`
    })
    stems += `<path d="${stem}" pathLength="1"><animate attributeName="stroke-dashoffset" from="1.02" to="0" begin="${at(from)}" dur="${sec((to - from) * beat)}" fill="freeze"/></path>`
  }
  return `<g fill="none" stroke="#3a9a4a" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="1.02">${stems}</g>${roses}`
}

// Along the floor and up the walls, behind the band; and from the floor up the
// riser and along its front, over it.
const branches = (song: Song) => grown(song, [[LEFT, 0, 6], [RIGHT, 0, 8], [TO_WINDOW, 6, 8]])
const garland = (song: Song) => grown(song, [[RISER, 3, 8]])

// ---------- the fireflies and the petals ----------

// Each firefly wanders over the room, behind the band, from the first verse on,
// comes to the rose as it blooms and keeps round it, and is gone when the
// branches grow.
function fireflies({ bassAt, bar, finaleAt }: Song) {
  const from = bassAt ?? 2 * bar
  const r = random(23)
  const lights = [1.9, 2.7]
    .map((dur, i) => `<g id="rosaFly${i}"><animate attributeName="opacity" values="0.2;1;0.2" dur="${dur}s" begin="${sec(from)}" end="${sec(finaleAt)}" repeatCount="indefinite"/><circle r="17" fill="url(#rosaGlow)"/><circle r="3" fill="#fbffd6"/></g>`)
    .join('')
  let out = ''
  for (let i = 0; i < 8; i++) {
    const way = Array.from({ length: 11 }, (_, k) =>
      k < 8
        ? [540 + 480 * Math.sin(0.8 * i + k * (i % 2 ? 0.3 : -0.3)), 40 + r() * 130]
        : [430 + 46 * Math.cos(0.8 * i + k), 126 + 32 * Math.sin(0.8 * i + k)],
    )
    out += `<use href="#rosaFly${i % 2}"><animateTransform attributeName="transform" type="translate" values="${way.map(([x, y]) => `${Math.round(x ?? 0)} ${Math.round(y ?? 0)}`).join(';')}" begin="${sec(from)}" dur="${sec(finaleAt - from)}"/></use>`
  }
  return `<defs>${lights}</defs><g visibility="hidden"><set attributeName="visibility" to="visible" begin="${sec(from)}" end="${sec(finaleAt)}"/>${out}</g>`
}

// Petals by the handful, as wide as the stage, over the closing bars.
function petals({ outroAt }: Song) {
  const r = random(29)
  const paths = ['', '', '']
  for (let i = 0; i < 15; i++) paths[i % 3] += `M${Math.round((i + r()) * 72)} ${Math.round(r() * 220)}a7 4 ${Math.round(r() * 180)} 1 0 0.1 0.1z`
  const handful = paths.map((d, i) => `<path d="${d}" fill="${['#e0315e', '#ff8fb0', '#b3123f'][i]}"/>`).join('')
  const fall = (at: number, sway: number, side = '') =>
    `<g transform="translate(0 -${HEIGHT + 20})"><animateTransform attributeName="transform" type="translate" values="0 -${HEIGHT + 20};${sway} -80;${-sway} 80;0 ${HEIGHT + 20}" begin="${sec(at)}" dur="7s"/><use href="#rosaPetals"${side}/></g>`
  return `<defs><g id="rosaPetals">${handful}</g></defs>${fall(outroAt - 1, 26)}${fall(outroAt + 1, -22, ' transform="translate(1080 0) scale(-1 1)"')}${fall(outroAt + 2.8, 24, ' x="25"')}`
}

export const ROSA: Scenery = {
  neon: ['CLAUDE CANTA', 'PER TE ♥'],
  defs: DEFS,
  wall,
  prop: flower,
  backdrop: song => branches(song) + fireflies(song) + remarks(song),
  overlay: song => garland(song) + petals(song),
  gadget: { pixels: TULIP, colors: TULIP_COLORS },
}
