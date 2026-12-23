import { claude, fade } from '../ambiences/antico'
import type { Scenery } from '../draw'
import { box, EVER, grow, lap, move, n1, ORANGE, random, sec, shift, STAY, wordAt } from '../draw'
import type { Song } from '../song'

// The scenery of the stoics' porch, for Epictetus: in the window a storm, what
// is not up to us, that passes by itself; beside the singer a marble column
// with an owl, Athena's bird of wisdom, watching it calmly; a scroll, the
// Manual, for the singer's hand. At «altre no» the storm comes out of the
// window and rains on the stage: the band opens its umbrellas, all but the owl;
// in the finale it stops by itself and a rainbow opens behind the band. At the
// close one last cloud comes, for the owl alone.

const DEFS = `<defs>
<clipPath id="stoaWindow"><rect x="610" y="20" width="88" height="78"/></clipPath>
<linearGradient id="stoaStorm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#252b3b"/><stop offset="1" stop-color="#4a5468"/></linearGradient>
<linearGradient id="stoaClear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f93d8"/><stop offset="1" stop-color="#bfe0fb"/></linearGradient>
<linearGradient id="stoaMarble" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfc8b6"/><stop offset="0.5" stop-color="#f2ede0"/><stop offset="1" stop-color="#bdb5a2"/></linearGradient>
<g id="stoaCloud"><path id="stoaPuffs" d="M-112 4a17 17 0 0 0 28 11a22 22 0 0 0 38 5a26 26 0 0 0 46 0a24 24 0 0 0 42-3a18 18 0 0 0 32-5a15 15 0 0 0 18-18a17 17 0 0 0-20-14a24 24 0 0 0-38-10a30 30 0 0 0-54-3a30 30 0 0 0-52 7a22 22 0 0 0-36 12a15 15 0 0 0-4 18z"/><use href="#stoaPuffs" transform="translate(2 -5) scale(0.92 0.76)" fill="#fff" opacity="0.13"/></g>
<radialGradient id="stoaShade"><stop offset="0.4" stop-color="#1d1724" stop-opacity="0.7"/><stop offset="1" stop-color="#1d1724" stop-opacity="0"/></radialGradient>
<radialGradient id="stoaGlow"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0.8"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
</defs>`

// ---------- the sky in the window ----------

const HILLS = 88

function sky(song: Song) {
  const clearing = song.lines[2]?.start ?? song.bloomAt - 6
  // Clear sky from the bloom; evening after the close.
  const clear =
    `<rect x="610" y="20" width="88" height="78" fill="url(#stoaClear)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="1" begin="${sec(song.bloomAt - 1)}" dur="3s" fill="freeze"/></rect>`
  // Rain, until the storm clears.
  const r = random(71)
  let drops = ''
  for (let i = 0; i < 22; i++) {
    const x = 612 + r() * 90
    const dur = 0.55 + r() * 0.35
    drops += `<line x1="${n1(x)}" y1="0" x2="${n1(x - 2)}" y2="6" stroke="#a9bcd8" stroke-width="0.8" opacity="0.8"><animateTransform attributeName="transform" type="translate" from="0 ${n1(10 + r() * 10)}" to="-8 100" dur="${n1(dur)}s" begin="${n1(r() * dur)}s" repeatCount="indefinite"/></line>`
  }
  const rain = `<g><animate attributeName="opacity" from="1" to="0" begin="${sec(song.bloomAt - 2)}" dur="2s" fill="freeze"/>${drops}</g>`
  // Dark clouds drifting, which thin out and leave as the song goes on.
  const cloud = (x: number, y: number, s: number, drift: number) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g><animateTransform attributeName="transform" type="translate" from="0 0" to="${drift} 0" dur="${sec(song.bloomAt + 2)}" fill="freeze"/>` +
    `<ellipse cx="0" cy="0" rx="14" ry="6" fill="#3a4152"/><ellipse cx="-8" cy="-3" rx="8" ry="6" fill="#434b5e"/><ellipse cx="7" cy="-4" rx="9" ry="7" fill="#3d4456"/></g></g>`
  const clouds =
    `<g><animate attributeName="opacity" from="1" to="0" begin="${sec(clearing)}" dur="${sec(song.bloomAt - clearing)}" fill="freeze"/>` +
    cloud(628, 30, 1, 30) + cloud(668, 38, 1.2, 40) + cloud(646, 50, 0.9, 50) + `</g>`
  // Two lightnings while the storm lasts, the window lighting up with them: slowly,
  // half a second for each change, as it is too large to flash.
  const lightning = [song.lines[0]?.start ?? 6, (song.lines[1]?.start ?? 12) + 2.5]
    .map(
      t =>
        `<rect x="610" y="20" width="88" height="78" fill="#dfe6ff" opacity="0">${fade('0;0.6;0.15;0.4;0', 2, t, '')}</rect>` +
        `<path d="M672 21L661 43H671L657 71" stroke="#fff6c8" stroke-width="2.6" fill="none" opacity="0">${fade('0;1;0.4;1;0', 2, t, '')}</path>`,
    )
    .join('')
  // The rainbow at the finale, drawn arc by arc.
  const colors = ['#e0245e', '#ff9a3c', '#ffd166', '#7ee787', '#7dd3fc', '#a78bfa']
  const rainbow = colors
    .map((c, i) => {
      const rr = 40 - i * 2.4
      return (
        `<path d="M ${n1(654 - rr)} ${HILLS} A ${n1(rr)} ${n1(rr)} 0 0 1 ${n1(654 + rr)} ${HILLS}" stroke="${c}" stroke-width="2.4" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity="0.85">` +
        `<animate attributeName="stroke-dashoffset" from="1" to="0" begin="${sec(song.finaleAt + i * 0.12)}" dur="1.6s" fill="freeze"/></path>`
      )
    })
    .join('')
  // The hills, with an olive tree, and the evening after the close.
  const hills =
    `<path d="M 610 ${HILLS} Q 630 ${HILLS - 6} 650 ${HILLS - 2} Q 672 ${HILLS - 8} 698 ${HILLS - 3} L 698 98 L 610 98 Z" fill="#2f5a3a"/>` +
    `<rect x="684" y="${HILLS - 12}" width="1.6" height="8" fill="#4a3424"/><ellipse cx="685" cy="${HILLS - 13}" rx="5" ry="3.5" fill="#5f7a4a"/>`
  const evening =
    `<rect x="610" y="20" width="88" height="78" fill="#16173a" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.75" begin="${sec(song.outroAt)}" dur="3s" fill="freeze"/></rect>`
  let stars = ''
  for (let i = 0; i < 9; i++) {
    stars += `<circle cx="${n1(613 + r() * 82)}" cy="${n1(23 + r() * 40)}" r="${n1(0.5 + r() * 0.5)}" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;1;0.3;1" dur="${n1(2 + r() * 2)}s" begin="${sec(song.outroAt + 2 + r() * 2)}" fill="freeze"/></circle>`
  }
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#3a2a55"/>` +
    `<g clip-path="url(#stoaWindow)">` +
    `<rect x="610" y="20" width="88" height="78" fill="url(#stoaStorm)"/>${clear}${clouds}${lightning}${rainbow}${hills}${rain}${evening}${stars}` +
    `</g>`
  )
}

// ---------- the storm on the stage ----------

// When it comes out of the window, when the wind gets up, when the wind is let
// be, when it all stops.
const storm = (song: Song) => ({
  at: wordAt(song, 'altre') ?? song.lines[1]?.start ?? song.bloomAt / 2,
  wind: wordAt(song, 'vento') ?? song.bloomAt - 5,
  calm: song.bloomAt,
  end: song.finaleAt,
})

// The clouds fly out of the window, small, and spread along the top of the wall;
// in the finale they go away. Then the rainbow, from one side of the hall to the
// other, color by color, out of a white cloud at each side; darker behind the sign.
function weather(song: Song) {
  const { at, end } = storm(song)
  const clouds = [[905, 14], [690, 11], [452, 15], [226, 12]]
    .map(([x, y], i) => `<g transform="translate(1014 60)">${move('translate', `1014 60;${x} ${y}`, 1.6 + i * 0.4, at - 1.9, STAY)}<g transform="scale(0)">${move('scale', '0;1.15;1', 1.6 + i * 0.4, at - 1.9, STAY)}<use href="#stoaCloud"/></g></g>`)
    .join('')
  const rainbow = ['#e0245e', '#ff9a3c', '#ffd166', '#7ee787', '#7dd3fc', '#a78bfa']
    .map((c, i) => {
      const r = 780 - i * 6.5
      const x = Math.sqrt(r * r - (800 - 150) ** 2)
      return (
        `<path d="M${n1(540 - x)} 150A${r} ${r} 0 0 1 ${n1(540 + x)} 150" stroke="${c}">` +
        `<animate attributeName="stroke-dashoffset" values="920;0" dur="2s" begin="${sec(end + 0.4 + i * 0.15)}" fill="freeze"/></path>`
      )
    })
    .join('')
  return (
    `<g fill="#39425c">${fade('1;0', 1.6, end)}${move('translate', '0 0;0 -90', 1.8, end, STAY)}${clouds}</g>` +
    `<g opacity="0.6" stroke-width="7" fill="none" stroke-dasharray="920" stroke-dashoffset="920">${rainbow}</g>` +
    `<g opacity="0">${fade('0;1', 1, end + 0.2)}<ellipse cx="540" cy="41" rx="170" ry="30" fill="url(#stoaShade)"/><g fill="#cfd8ea"><use href="#stoaCloud" transform="translate(126 146) scale(0.42)"/><use href="#stoaCloud" transform="translate(954 146) scale(0.42)"/></g></g>`
  )
}

// At the close, with the sky clear and the umbrellas shut, a small cloud hurries in
// and rains on the owl, which minds it as much as it minded the storm. On the wall,
// so that it passes behind Zeus, if he is there.
function lastCloud({ outroAt, duration }: Song) {
  const at = outroAt + 3.4
  return (
    `<g transform="translate(-40 72)">${move('translate', '-40 72;430 72', 3, outroAt + 0.4, `${STAY} calcMode="spline" keyTimes="0;1" keySplines="0.2 0.2 0.4 1"`)}` +
    `<path d="M-16 6V30M-6 6V30M4 6V30M14 6V30" stroke="#b9d0f0" stroke-width="2.4" stroke-dasharray="7 9" opacity="0">${fade('0;1', 0.3, at)}<animate attributeName="stroke-dashoffset" values="16;0" dur="0.5s" begin="${sec(at)}" end="${sec(duration)}"${EVER}/></path>` +
    `<use href="#stoaCloud" transform="scale(0.34)" fill="#4f5b7a"/></g>`
  )
}

// The rain over the whole stage, in two sheets, slanting more in the wind.
function rain(song: Song) {
  const { at, wind, calm, end } = storm(song)
  const r = random(97)
  const sheet = (id: string, count: number, length: number, dur: number, width: number, opacity: number) => {
    // From left to right, each drop from the end of the one before: short to write.
    const drops = Array.from({ length: count }, (): [number, number] => [Math.round(r() * 1230), Math.round(r() * 224)]).sort(([a], [b]) => a - b)
    const d = drops
      .map(([x, y], i) => {
        const [fromX, fromY] = drops[i - 1] ?? [0, -length]
        return `m${x - fromX} ${y - fromY - length}v${length}`
      })
      .join('')
    return `<g opacity="${opacity}">${move('translate', '0 -224;0 0', dur, at - 0.4, `${EVER} end="${sec(end + 1.2)}"`)}<path id="${id}" d="${d}" stroke="#b9d0f0" stroke-width="${width}"/><use href="#${id}" y="224"/></g>`
  }
  return (
    `<g opacity="0">${fade('0;1', 1, at)}${fade('1;0', 1.2, end - 0.2)}<g transform="skewX(-8)">${move('skewX', '-8;-32', 0.8, wind, STAY)}${move('skewX', '-32;-8', 1.2, calm, STAY)}` +
    `${sheet('stoaRainFar', 60, 13, 0.95, 1.4, 0.5)}${sheet('stoaRainNear', 44, 24, 0.7, 2.2, 0.6)}</g></g>`
  )
}

// The umbrellas, over each head: they all open together on «no», lean in the wind,
// which turns the piper's inside out, and close when the rain stops. The drummer's
// is lower while he still sleeps, the bassist's close to his head, as Zeus may come
// and stand above him; the owl has a small one, after the last bow. In the band's own
// plane, as the prop is, and the boat with them, so that it passes behind the singer.
function umbrellas(song: Song) {
  const { at, wind, calm, end } = storm(song)
  const open = at + song.beat
  const canopy =
    `<g id="stoaUmbrella"><g transform="scale(0)">${move('scale', '0.1 0.5;1.2 1.1;1 1', 0.5, open, STAY)}${move('scale', '1 1;0.1 0.9;0', 0.5, end + 0.3, STAY)}` +
    `<g id="stoaCanopy">${move('rotate', '0;-13;-7;-13', 1.2, wind, `${EVER} end="${sec(calm)}"`)}` +
    `<path d="M-42 0C-40 -34 40 -34 42 0Q35 -7 28 0Q14 -8 0 0Q-14 -8 -28 0Q-35 -7 -42 0Z"/><path d="M-28 0C-27 -13 -14 -23 0 -25.5C14 -23 27 -13 28 0Q14 -8 0 0Q-14 -8 -28 0Z" fill="#fff" opacity="0.28"/></g></g></g>`
  const stick = `<path id="stoaStick" d="M0 -20V9" stroke="#d9c4a0" stroke-width="2.4" opacity="0"><set attributeName="opacity" to="1" begin="${sec(open + 0.2)}" end="${sec(end + 0.6)}"/></path>`
  const again = `<use href="#stoaStick"/>`
  const over = (place: string, fill: string, umbrella = `${again}<use href="#stoaUmbrella"/>`) => `<g transform="${place}" fill="${fill}">${umbrella}</g>`
  return (
    `<g transform="translate(300 545) scale(2.7778) translate(-430 -216)">` +
    `<g>${shift('0 0;0 -4', song.pulse ?? song.beat, song.bassAt ?? 2 * song.bar, end + 1.2)}${over('translate(280 100)', '#d8434e', stick + canopy)}${over('translate(540 112) scale(1.35)', '#3f8fd0')}</g>` +
    `<g transform="translate(0 16)">${move('translate', '0 16;0 -5;0 0', 0.5, (song.drumsAt ?? 6 * song.bar) - 0.7, STAY)}${over('translate(700 54)', '#e0a83a')}</g>` +
    over('translate(870 100)', '#4fa36a', `${again}<g transform="translate(0 -13)"><g>${move('scale', '1 1;1.1 0.2;0.9 -1.15;1 -1', 0.45, wind + 2 * song.beat, STAY)}${move('scale', '1 -1;1 1.1;1 1', 0.4, calm, STAY)}<use href="#stoaUmbrella" y="13"/></g></g>`) +
    over('translate(430 104)', '#ffd166', `<g transform="scale(0)">${move('scale', '0;0.75;0.6', 0.4, song.duration - 2.1, STAY)}<use href="#stoaCanopy"/></g>`) +
    `${boat(song)}</g>`
  )
}

// A Claude in a yellow coat crosses the water that the rain leaves on the stage in a
// paper boat, an umbrella for a sail. On «la vela», as it comes out from behind the
// singer, the umbrella takes it up in the air, over the piper and into the window,
// where the sky is clear by now: there it floats, small, under the rainbow, and goes
// off into the evening.
function boat(song: Song) {
  const sail = wordAt(song, 'vela')
  if (sail === undefined) return ''
  const from = sail - 4.3
  const evening = song.outroAt + 1
  // The way up, a curve in steps of a tenth.
  const curve = (t: number, [a, b, c, d]: readonly [number, number, number, number]) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d
  const flight = Array.from({ length: 11 }, (_, i) => `${Math.round(curve(i / 10, [640, 800, 830, 1012]))} ${Math.round(curve(i / 10, [212, 212, -30, 86]))}`).join(';')
  return (
    `<g transform="translate(-70 212)">${move('translate', '-70 212;640 212', 4.3, from, STAY)}${move('translate', flight, 2.7, sail, STAY)}${move('translate', '1012 86;1022 58;1046 34', 5, evening, STAY)}` +
    `<g>${move('scale', '1;0.36', 2.7, sail, STAY)}${move('scale', '0.36;0', 5, evening, STAY)}<g>${move('rotate', '-4;4;-4', 2 * song.beat, from, `${EVER} end="${sec(evening + 5)}"`)}` +
    `<path d="M14 -6V-50" stroke="#d9c4a0" stroke-width="2.4"/><use href="#stoaCanopy" transform="translate(14 -44) scale(0.85)" fill="#a78bfa"/>` +
    `${claude(-6, 0, 3.8, `<path d="M8 1h2.6v1.5h-2.6z" fill="${ORANGE}"/><path d="M-1.6 0.4V-0.7H0.4V-2H7.6V-0.7H9.6V0.4ZM0 3h8v3h-8zM-1.6 3h1.6v1.6h-1.6z" fill="#ffd166"/>`)}` +
    `<path d="M-38 -12L-22 8H26L42 -12L14 -5H-10Z" fill="#f4f1ea"/><path d="M-10 -5L-22 8H26L14 -5Z" fill="#d5dbe6"/></g></g></g>`
  )
}

// The rain gathers along the front of the stage; the finale drains it.
function water(song: Song) {
  const { at, end } = storm(song)
  return (
    `<g transform="translate(0 30)">${move('translate', '0 30;0 0', 9, at + 1, STAY)}${move('translate', '0 0;0 30', 3, end + 1.5, STAY)}<g>${move('translate', '-60 0;-30 2;0 0', 3, at, `${EVER} end="${sec(end + 5)}"`)}` +
    `<path d="M-60 208${'q30 9 60 0'.repeat(20)}V226H-60Z" fill="#5f86bd" fill-opacity="0.62" stroke="#c3d8f2" stroke-width="1.6"/></g></g>`
  )
}

// ---------- the column and the owl beside the singer ----------

const OWL = [
  '.B........B.',
  '.BB......BB.',
  '.BBBBBBBBBB.',
  'BBWWWBBWWWBB',
  'BBWKWOOWKWBB',
  'BBWWWOOWWWBB',
  '.BBBBOOBBBB.',
  '.BLLLLLLLLB.',
  '.BLDLLLLDLB.',
  '.BLLLDDLLLB.',
  '.BLDLLLLDLB.',
  '..BLLLLLLB..',
  '..BBBBBBBB..',
  '...F....F...',
]
const OWL_COLORS: Record<string, string> = { B: '#8a6a4a', W: '#f4ecd8', K: '#1a1410', O: '#e0a040', L: '#d9c4a0', D: '#a08060', F: '#e0a040' }
// Each pixel of the owl, and where it sits: its feet on the column's top (333).
const P = 7.5
const OWL_X = 300 - 6 * P
const OWL_Y = 333 - 14 * P

const owlPixels = (rows: readonly string[], colors: Record<string, string>, x0: number, y0: number) =>
  rows
    .flatMap((row, y) => [...row].map((c, x) => (colors[c] ? box(x0 + x * P, y0 + y * P, P, P, colors[c] ?? '') : '')))
    .join('')

function column(song: Song) {
  const top = 333
  const flutes = [262, 276, 290, 304, 318, 332].map(x => `<rect x="${x}" y="${top + 28}" width="2" height="${528 - top - 28}" fill="#d6cfbd"/>`).join('')
  const marble =
    `<ellipse cx="300" cy="545" rx="90" ry="6" fill="#000" opacity="0.3"/>` +
    `<rect x="228" y="528" width="144" height="17" fill="#ddd6c6"/><rect x="238" y="520" width="124" height="9" fill="#e8e2d3"/>` +
    `<rect x="252" y="${top + 26}" width="96" height="${520 - top - 26}" fill="url(#stoaMarble)"/>${flutes}` +
    `<path d="M 244 ${top + 12} L 356 ${top + 12} L 346 ${top + 26} L 254 ${top + 26} Z" fill="#e6dfcf"/>` +
    `<rect x="236" y="${top}" width="128" height="12" fill="#f0eadc"/>`
  // The owl: it blinks, bobs to the beat from the first line, holds an olive
  // sprig from the bloom, opens its wings in the finale.
  const eyelids =
    `<g opacity="0"><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.93;0.96;1" dur="4.3s" repeatCount="indefinite"/>` +
    box(OWL_X + 2 * P, OWL_Y + 3 * P, 3 * P, 3 * P, '#8a6a4a') + box(OWL_X + 7 * P, OWL_Y + 3 * P, 3 * P, 3 * P, '#8a6a4a') + `</g>`
  const wing = (side: -1 | 1) => {
    const x = side < 0 ? OWL_X - 2 * P : OWL_X + 12 * P
    const pivotX = side < 0 ? OWL_X : OWL_X + 12 * P
    return (
      `<g transform="translate(${pivotX} ${OWL_Y + 7 * P})"><g transform="scale(0)">${grow(song.finaleAt, 0.5)}<g>` +
      `<animateTransform attributeName="transform" type="rotate" values="0;${side * -25};0" dur="${lap(song.beat)}" begin="${sec(song.finaleAt + 0.5)}" end="${sec(song.outroAt)}" repeatCount="indefinite"/>` +
      `<g transform="translate(${-pivotX} ${-(OWL_Y + 7 * P)})">${box(x, OWL_Y + 7 * P, 2 * P, 5 * P, '#6e5238')}${box(x + (side < 0 ? 0 : P), OWL_Y + 8 * P, P, 3 * P, '#5a422c')}</g></g></g></g>`
    )
  }
  const sprig =
    `<g transform="translate(${OWL_X + 7 * P} ${OWL_Y + 6 * P}) scale(1.5)"><g transform="scale(0)">${grow(song.bloomAt, 0.8)}` +
    `<line x1="0" y1="0" x2="26" y2="4" stroke="#5a4a2a" stroke-width="2"/>` +
    [[8, 0, -20], [15, 3, 25], [21, 1, -15]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.2" fill="#6f8f4a" transform="rotate(${a} ${x} ${y})"/>`).join('') +
    `<circle cx="26" cy="5" r="2.4" fill="#3d4a2a"/></g></g>`
  const bob = `<animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="${lap(2 * song.beat)}" begin="${sec(song.lines[0]?.start ?? 0)}" end="${sec(song.outroAt + 1)}" repeatCount="indefinite"/>`
  const owl = `<g>${bob}${wing(-1)}${wing(1)}${owlPixels(OWL, OWL_COLORS, OWL_X, OWL_Y)}${eyelids}${sprig}</g>`
  const glow =
    `<circle cx="300" cy="300" r="120" fill="url(#stoaGlow)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.6" begin="${sec(song.finaleAt)}" dur="1.5s" fill="freeze"/>` +
    `<animate attributeName="opacity" values="0.45;0.75;0.45" dur="${lap(2 * song.beat)}" begin="${sec(song.finaleAt + 1.5)}" end="${sec(song.outroAt + 2)}" repeatCount="indefinite"/></circle>`
  const r = random(83)
  let sparkles = ''
  for (let i = 0; i < 7; i++) {
    sparkles += `<g transform="translate(${n1(300 + (r() - 0.5) * 200)} ${n1(300 + (r() - 0.5) * 150)})"><use href="#sparkle" fill="#fff3b0" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.3;0" dur="1.5s" begin="${sec(song.finaleAt + r() * 2)}" repeatCount="indefinite"/></use></g>`
  }
  return `${glow}${marble}${owl}${sparkles}${umbrellas(song)}`
}

// ---------- the scroll for the singer's hand ----------

const SCROLL = [
  '.........',
  '.........',
  '.........',
  '.KRRRRRK.',
  '..PPPPP..',
  '..PTTTP..',
  '..PPPPP..',
  '..PTTPP..',
  '..PPPPP..',
  '..PTTTP..',
  '..PPPPP..',
  '.KRRRRRK.',
  '....R....',
  '.........',
  '.........',
]
const SCROLL_COLORS: Record<string, string> = { K: '#5a3418', R: '#8a5a2b', P: '#f2e6c4', T: '#8a7a60' }

export const STOA: Scenery = {
  neon: ['DIPENDE DA ME', 'LASCIA ANDARE ♥'],
  defs: DEFS,
  wall: sky,
  prop: column,
  backdrop: song => weather(song) + lastCloud(song),
  overlay: song => rain(song) + water(song),
  gadget: { pixels: SCROLL, colors: SCROLL_COLORS },
}
