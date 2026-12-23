import type { Ambience, At, Chaos } from '../draw'
import { box, dropLights, extra, HEIGHT, lap, lineAt, n1, NEON, ORANGE, random, sec, WIDTH } from '../draw'
import type { Song } from '../song'

// The evening ambience, for the MDO album: the Serenata's room on a night of
// its own, a theatre: a curtain of red velvet that two stagehands open on the
// first bars and close on the last ones, the wall a deep wine red, a string of
// warm lights under a velvet valance; rose and gold light, a rose sign; the
// Claudes in crowns of little flowers, playing the band's own instruments. A
// love song has a candelabrum at each side and rose petals drifting down; a
// rock one a wall of guitar amps behind the band, and a burner at each side
// with a tall flame in the drops. In the chaos every Claude falls in love, or
// grows a mane.

const DEFS = `<defs>
<linearGradient id="serataWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f0a17"/><stop offset="1" stop-color="#3a1428"/></linearGradient>
<linearGradient id="serataFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1630"/><stop offset="1" stop-color="#1c0a18"/></linearGradient>
<linearGradient id="serataBeamRose" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7aa2" stop-opacity="0.5"/><stop offset="1" stop-color="#ff7aa2" stop-opacity="0"/></linearGradient>
<linearGradient id="serataBeamGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc06a" stop-opacity="0.5"/><stop offset="1" stop-color="#ffc06a" stop-opacity="0"/></linearGradient>
<linearGradient id="serataVelvet" gradientUnits="userSpaceOnUse" x2="17" spreadMethod="reflect"><stop stop-color="#4d0a18"/><stop offset="0.5" stop-color="#8f152d"/><stop offset="1" stop-color="#bd2745"/></linearGradient>
<radialGradient id="serataWarm"><stop stop-color="#ffb65c" stop-opacity="0.5"/><stop offset="1" stop-color="#ffb65c" stop-opacity="0"/></radialGradient>
</defs>`

const BRASS = '#d9a441'

// ---------- the curtain ----------

// Each half covers its side of the stage when the song starts, opens in its
// first two seconds, its folds drawing together, and closes again as the last
// note fades. A stagehand pulls it by the edge, at a run: the two of them stand
// hand in hand before the show, and take a bow of their own when it is over.
// What stays at the side is a drape tied with a cord, swaying from the rail;
// narrow at the top, clear of the pictures on the wall.
function curtain(song: Song) {
  const [open, shut] = [0.4, song.duration - 3]
  const slide = (type: string, values: string, begin: number) =>
    `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="2s" begin="${sec(begin)}" fill="freeze" calcMode="spline" keySplines="0.5 0 0.4 1"/>`
  const half =
    `<g>${slide('scale', '1 1;0.04 1', open)}${slide('scale', '0.04 1;1 1', shut)}<g><set attributeName="visibility" to="hidden" begin="${sec(open + 2)}" end="${sec(shut)}"/>` +
    box(-80, -20, WIDTH / 2 + 81, HEIGHT + 40, 'url(#serataVelvet)') + box(-80, 212, WIDTH / 2 + 81, 5, BRASS) + `</g></g>`
  const stagehand =
    `<g transform="translate(506 214)">${slide('translate', '506 214;-45 214', open)}${slide('translate', '-45 214;506 214', shut)}` +
    `<g><animateTransform attributeName="transform" type="scale" values="1 1;1.06 .66;1.06 .66;1 1" dur="0.9s" begin="${sec(shut + 2.05)}"/>` +
    extra({
      x: 0, feet: 0, u: 5,
      arms: box(-1.5, 2, 1.5, 1.5, ORANGE) + box(8, 1.4, 3, 1.5, ORANGE),
      front: box(-0.3, -1, 8.6, 1.4, '#2a2a33'),
      walk: { step: 0.1, begin: `${sec(open)};${sec(shut)}`, end: `${sec(open + 2)};${sec(shut + 2)}` },
    }) + `</g></g>`
  const folds = (from: number, color: string, width: number) =>
    `<path d="${[0, 1, 2, 3].map(k => `M${from + k * 5} 0L${from + k * 4 - 1} 112Q${from + k * 7} 160 ${from * 3 + k * 14 - 2} 222`).join('')}" fill="none" stroke="${color}" stroke-width="${width}"/>`
  const drape =
    `<g><animateTransform attributeName="transform" type="skewX" values="0;1.5;2;1.5;0" dur="7s" repeatCount="indefinite"/>` +
    `<path d="M-60 -20H22L17 112Q25 170 61 222H-60Z" fill="#7d1128"/>${folds(2, '#4d0a18', 2.4)}${folds(5, '#b92743', 2.6)}` +
    `<path d="M-60 220H60" stroke="${BRASS}" stroke-width="4"/><path d="M-6 112H16L19 128H13Z" fill="${BRASS}" stroke="${BRASS}" stroke-width="4" stroke-linejoin="round"/></g>`
  return `<g id="serataSide">${half}${stagehand}${drape}</g><use href="#serataSide" transform="translate(${WIDTH} 0) scale(-1 1)"/>`
}

// The valance along the top, in swags, the string of lights along its edge.
const SWAGS = `H120${'q90 20 180 0'.repeat(5)}H${WIDTH}`
const VALANCE = `<path d="M0 0V4${SWAGS}V0Z" fill="url(#serataVelvet)"/><path d="M0 4${SWAGS}" fill="none" stroke="${BRASS}" stroke-width="1.4"/>`

// ---------- the love song's candles ----------

// A brass candelabrum of five candles at each side, their flames leaning and stretching.
function candelabra() {
  const flame = (id: string, dur: number) =>
    `<g id="${id}"><path d="M-2.2 0H2.2V11H-2.2Z" fill="#f6ecd9"/><g><animateTransform attributeName="transform" type="scale" values="1 1;0.85 1.2;1.1 0.9;0.95 1.1;1 1" dur="${dur}s" repeatCount="indefinite"/>` +
    `<path d="M0 0C-6-4-4-11 0-17C4-11 6-4 0 0Z" fill="#ff9d3c"/><path d="M0 0C-3-3-2-7 0-10C2-7 3-3 0 0Z" fill="#fff0b8"/></g></g>`
  const lit = (id: string, x: number, y: number) => `<use href="#${id}" x="${x}" y="${y}"/>`
  const stand =
    `<g id="serataCandles"><circle cy="-88" r="66" fill="url(#serataWarm)"><animate attributeName="opacity" values="0.7;1;0.75;0.95;0.7" dur="3.6s" repeatCount="indefinite"/></circle>` +
    `<path d="M0 0V-80M-24 -72Q-24 -52 0 -48Q24 -52 24 -72M-12 -76Q-12 -64 0 -60Q12 -64 12 -76" fill="none" stroke="${BRASS}" stroke-width="2.6"/><path d="M-13 1L-3 -8H3L13 1Z" fill="${BRASS}"/>` +
    lit('serataWick', -24, -83) + lit('serataWick', 0, -91) + lit('serataWick', 24, -83) + lit('serataTaper', -12, -87) + lit('serataTaper', 12, -87) + `</g>`
  return `<defs>${flame('serataWick', 1.4)}${flame('serataTaper', 1.7)}</defs><g transform="translate(140 172)">${stand}</g><use href="#serataCandles" x="940" y="172"/>`
}

// ---------- the rock songs' amps and flames ----------

// The wall of amps: stacks of a head and two cabinets, side by side behind the
// band, their cones pumping on the beat in the drops.
function amps(song: Song) {
  const lit = dropLights(song)
  const cone = (x: number, y: number) => `<use href="#serataCone" x="${x}" y="${y}"/>`
  const cabinet = (y: number) =>
    box(-28, y, 56, 36, '#17121d', ' stroke="#5a4863"') + box(-25, y + 3, 50, 30, '#332a3d') + cone(-12, y + 18) + cone(12, y + 18)
  const defs =
    `<defs><g id="serataCone"><g><animateTransform attributeName="transform" type="scale" values="1.16;1" dur="${lap(song.beat)}" begin="${lit.on}" end="${lit.off}" calcMode="discrete" repeatCount="indefinite"/>` +
    `<circle r="10" fill="#0e0b13" stroke="#6a5876" stroke-width="1.6"/><circle r="4" fill="#6a5876"/></g></g>` +
    `<g id="serataStack">${box(-28, 60, 56, 15, '#241b2b', ' stroke="#5a4863"')}<text y="72.3" text-anchor="middle" font-family="${NEON}" font-weight="800" font-size="13" letter-spacing="3" fill="${BRASS}">MDO</text>${cabinet(76)}${cabinet(113)}</g></defs>`
  return defs + Array.from({ length: 12 }, (_, k) => `<use href="#serataStack" x="${210 + k * 60}"/>`).join('')
}

// A flame as tall as the wall: tongues that lick up slowly, one shape changing
// into the next, the same drawn smaller and lighter inside. Its base at 0, 0.
const TONGUES = [
  'M-17 0C-26 -22 -20 -44 -12 -62C-10 -52 -7 -48 -4 -50C-10 -76 -2 -98 6 -118C4 -96 12 -80 14 -62C17 -66 18 -72 18 -78C26 -52 26 -22 17 0Z',
  'M-17 0C-24 -20 -24 -46 -17 -76C-12 -62 -9 -52 -6 -56C-8 -72 -6 -88 -5 -108C2 -94 8 -76 12 -56C16 -58 20 -64 22 -68C24 -46 24 -20 17 0Z',
  'M-17 0C-27 -24 -18 -40 -15 -54C-11 -50 -8 -50 -5 -56C-6 -80 4 -92 2 -124C8 -100 14 -84 13 -68C17 -70 19 -78 17 -90C27 -60 25 -24 17 0Z',
] as const
const FIRE =
  `<defs><path id="serataTongue" d="${TONGUES[0]}"><animate attributeName="d" values="${[...TONGUES, TONGUES[0]].join(';')}" dur="1.9s" repeatCount="indefinite"/></path>` +
  `<g id="serataFire"><use href="#serataTongue" fill="#ff5f1f"/><use href="#serataTongue" transform="scale(0.74)" fill="#ffa02e"/><use href="#serataTongue" transform="scale(0.44)" fill="#ffe894"/></g></defs>`

// What burns at the two burners, which stand between the pictures on the wall and
// what a song puts behind the band; the left one goes out for good when a song
// brings its fridge there.
function atBurners(song: Song, id: string) {
  const fridge = lineAt(song, 'frigo')
  const out = fridge === undefined ? '' : `<animate attributeName="opacity" to="0" dur="0.4s" begin="${sec(fridge)}" fill="freeze"/>`
  return `<use href="#${id}" x="120" y="166">${out}</use><use href="#${id}" x="940" y="166"/>`
}

// A burner: a pilot light all along, the tall flame through each drop.
function burners(song: Song) {
  const lit = dropLights(song)
  const burner =
    `<g id="serataBurner"><circle cy="-46" r="84" fill="url(#serataWarm)" opacity="0"><animate attributeName="opacity" to="1" dur="0.8s" begin="${lit.on}" fill="freeze"/><animate attributeName="opacity" to="0" dur="0.8s" begin="${lit.off}" fill="freeze"/></circle>` +
    `<use href="#serataFire" transform="scale(0.5 0.12)"/><g transform="scale(1 0)"><animateTransform attributeName="transform" type="scale" values="0.6 0;1.1 1.1;1 1" dur="0.9s" begin="${lit.on}" fill="freeze"/><animateTransform attributeName="transform" type="scale" values="1 1;0.6 0" dur="0.7s" begin="${lit.off}" fill="freeze"/><use href="#serataFire"/></g>` +
    box(-19, -2, 38, 10, '#2b2833') + box(-19, -2, 38, 2.5, '#ffc928') + `</g>`
  return `${FIRE}<defs>${burner}</defs>${atBurners(song, 'serataBurner')}`
}

// ---------- the room ----------

function room(song: Song, wall: (r: () => number) => string) {
  const r = random(11)
  // The scenery's wall draws first, as in the club.
  const window = wall(r)
  // A soft pattern of dots on the wall, as an old damask: dashes as long as nothing.
  const damask = `<path d="${[30, 54, 78, 102, 126].map((y, i) => `M${i % 2 ? 36 : 12} ${y}H${WIDTH}`).join('')}" stroke="#5a2340" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0 48" opacity="0.6"/>`
  // A string of warm lights, gold and rose only, that glow by turns, one in four together.
  const bulbs = ['', '', '', '']
  const wire: string[] = []
  for (let x = 120, i = 0; x <= WIDTH - 130; x += 30, i++) {
    const u = ((x - 120) % 180) / 180
    const y = 6 + 10 * (1 - (2 * u - 1) ** 2)
    wire.push(`${x},${n1(y)}`)
    bulbs[i % 4] += `M${x} ${n1(y + 3)}h0`
  }
  const garland = bulbs
    .map((d, i) => `<path d="${d}" stroke="${i % 2 ? '#ff9ab8' : '#ffd38a'}" stroke-width="5.2" stroke-linecap="round"><animate attributeName="opacity" values="${i < 2 ? '0.4;1;0.4' : '1;0.4;1'}" dur="${2.4 + i * 0.5}s" repeatCount="indefinite"/></path>`)
    .join('')
  const pixelHeart = [
    [1, 0], [2, 0], [4, 0], [5, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1],
    [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3],
    [2, 4], [3, 4], [4, 4], [3, 5],
  ]
    .map(([x, y]) => box(52 + (x ?? 0) * 5, 34 + (y ?? 0) * 5, 5, 5, '#ff4f86'))
    .join('')
  // Rose petals drifting down over the whole stage, slowly, all night: not where there is fire.
  let petals = ''
  for (let i = 0; i < 9 && !song.headbang; i++) {
    const x = n1(30 + r() * (WIDTH - 60))
    const dur = n1(9 + r() * 6)
    const begin = n1(r() * 9)
    const sway = Math.round((r() - 0.5) * 60)
    petals +=
      `<g transform="translate(${x} -8)"><g><animateTransform attributeName="transform" type="translate" values="0 0;${sway} ${HEIGHT / 2};${-sway / 2} ${HEIGHT + 16}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
      `<ellipse rx="4.5" ry="2.6" fill="${i % 3 ? '#e0315e' : '#ff8fb0'}" opacity="0.75"><animateTransform attributeName="transform" type="rotate" values="0;180;360" dur="${n1(3 + r() * 3)}s" repeatCount="indefinite"/></ellipse></g></g>`
  }
  return (
    `<rect width="${WIDTH}" height="150" fill="url(#serataWall)"/>${damask}${song.headbang ? amps(song) : ''}${VALANCE}` +
    `\n<g transform="translate(${WIDTH - 720} 0)">${window}</g>\n` +
    `<polyline points="${wire.join(' ')}" fill="none" stroke="#4a1a34" stroke-width="1.2"/>${garland}` +
    `<text x="70" y="19" text-anchor="middle" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="12.5" letter-spacing="1" fill="#ffd6e4" filter="url(#neon)">M2V-MDO</text>` +
    `<rect x="44" y="26" width="51" height="46" fill="#2a0f1e" stroke="#6a2a4a" stroke-width="3"/>${pixelHeart}` +
    `<rect y="150" width="${WIDTH}" height="${HEIGHT - 150}" fill="url(#serataFloor)"/><rect y="150" width="${WIDTH}" height="2" fill="#7a2a4a"/>` +
    (song.headbang ? burners(song) : candelabra()) +
    `<g pointer-events="none">${petals}</g>`
  )
}

// A crown of little flowers, in a Claude's own cells: a green band, three
// blossoms on it, rose, white and rose, each with a golden heart.
const CROWN =
  box(0, -0.25, 8, 0.25, '#4f9a4a') +
  [0.4, 3.4, 6.4]
    .map((x, i) => box(x, -1.15, 1.2, 1, i === 1 ? '#fff3f6' : '#ff6f91') + box(x + 0.4, -0.8, 0.4, 0.35, '#ffd166'))
    .join('')

// ---------- the chaos ----------

// Shown from one moment of the chaos to another, coming and going in `fade` seconds.
const during = (at: At, from: number, to: number, content: string, fade = 0.4) => {
  const f = fade / (to - from)
  return `<g opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;${f.toFixed(3)};${(1 - f).toFixed(3)};1" dur="${sec(to - from)}" begin="${at(from)}"/>${content}</g>`
}

// Moved along points of the stage, [second of the chaos, x, y], easing from one
// to the next; out of sight before the first and after the last.
const along = (at: At, points: readonly (readonly [number, number, number])[], content: string) => {
  const from = points[0]?.[0] ?? 0
  const dur = (points.at(-1)?.[0] ?? 1) - from
  const eased = points.length > 2 ? ` calcMode="spline" keySplines="${points.slice(1).map(() => '.4 0 .6 1').join(';')}"` : ''
  return (
    `<g transform="translate(-400 0)"><animateTransform attributeName="transform" values="${points.map(([, x, y]) => `${x} ${y}`).join(';')}" ` +
    `keyTimes="${points.map(([t]) => +((t - from) / dur).toFixed(2)).join(';')}" dur="${sec(dur)}" begin="${at(from)}"${eased}/>${content}</g>`
  )
}

// What the chaos puts on a Claude, in its own cells: it comes with the crown each
// of them wears (SERATA.crown), so it goes wherever the Claude does, through its
// steps, its jumps, its turns and its bows; and it comes to all of them at once.
const worn = (content: string) => `<g id="serataWorn">${content}</g>`

// «Rose per tutti!»: a storm of petals, and roses thrown from the stalls. Cupid,
// a Claude in wings and curls, flies in on the left, takes aim at the singer and
// shoots: but they are all the same Claude, so all of them fall in love, hearts
// for eyes and the arrow through the head. Cupid too: he forgets to fly.
function roses(song: Song, at: At): Chaos {
  const r = random(29)
  // One sheet of petals in three colours, as wide as the stage and what the wind
  // brings in; the storm is that sheet blown across over and over, a copy above
  // it taking its place: far away, all along, and at first right before the eyes.
  const SHAPES = ['q6-7 13 0q-6 7-13 0z', 'q-7 6 0 13q7-6 0-13z', 'q1-9 10-10q1 9-10 10z', 'q9 1 10 10q-9-1-10-10z']
  const sheet = ['#e0315e', '#ff8fb0', '#b3123f']
    .map((fill, i) => {
      const petals = Array.from({ length: 10 }, (_, k) => `M${Math.round((k + r()) * 137 - 250)} ${Math.round(((k * 0.38 + i / 3 + r() / 4) % 1) * 240)}${SHAPES[(k + i) % 4]}`).join('')
      return `<path d="${petals}" fill="${fill}"/>`
    })
    .join('')
  const storm = (until: number, dx: number, dur: number, size: number) =>
    during(
      at, 0, until,
      `<g transform="scale(${size})"><g><animateTransform attributeName="transform" values="0 0;${dx} 240" dur="${dur}s" begin="${at(0)}" repeatDur="${until}s"/><use href="#serataSheet"/><use href="#serataSheet" x="${-dx}" y="-240"/></g></g>`,
      0.6,
    )
  // When the arrow lands. Hearts where the eyes are, that jump on the beat; what
  // sticks out of the head on either side; small hearts that rise from it.
  const hit = 2.6
  const love = 9.8 - hit
  const rising = [-3, 3]
    .map((x, k) => {
      const timing = `dur="1.4s" begin="${at(hit + 0.3 + k * 0.7)}" repeatCount="${4 - k}"`
      return `<g opacity="0"><animateTransform attributeName="transform" values="${x} -3;${1.7 * x} -8" ${timing}/><animate attributeName="opacity" values="0;1;0" ${timing}/><use href="#heart" transform="scale(0.14)" fill="#ff8fb0"/></g>`
    })
    .join('')
  const inLove =
    `<g transform="translate(4 1.5)" shape-rendering="auto">${rising}<g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.4;1;1;0" keyTimes="0;.03;.06;.96;1" dur="${sec(love)}" begin="${at(hit)}"/>` +
    `<path d="M-4 -1.4L-7.5 -1.9M4 -.4L6.6 0" stroke="#ffe08a" stroke-width=".6"/><path d="M-8.7 -3.1L-7.3 -1.9L-8.9 -.9M-7.4 -2.9L-6 -1.7L-7.6 -.7" fill="none" stroke="#fff" stroke-width=".55"/>` +
    `<use href="#heart" transform="translate(8.6 .3) rotate(98) scale(.2)" fill="#ff2f6d"/>` +
    `<g fill="#ff2f6d" stroke="#fff" stroke-width="1.6"><animateTransform attributeName="transform" type="scale" values="1.22;1;1;1.22" keyTimes="0;.4;.8;1" dur="${sec(song.beat)}" begin="${at(hit)}" repeatDur="${sec(love)}"/>` +
    `${[-2.5, 2.5].map(x => `<use href="#heart" transform="translate(${x} -1.26) scale(0.18)"/>`).join('')}</g></g></g>`
  // Cupid looks to the right, where he aims; hit, he stays up there for a moment,
  // his wings still, and drops.
  const falls = hit + 1
  const wings =
    `<path id="serataWing" d="M0 0C-8-15-22-22-36-20C-31-16-33-13-37-11C-31-7-30-4-33 0C-24 1-20 3-21 7C-12 9-4 7 0 0Z" fill="#fff" stroke="#ffc4d8"><animateTransform attributeName="transform" type="rotate" values="8;-24;8" dur="0.44s" begin="${at(0.4)}" repeatDur="${sec(hit - 0.4)}"/></path>`
  const cupid =
    `<g id="serataCupid"><use href="#serataWing" transform="translate(-20 -17) scale(0.9)"/><use href="#serataWing" transform="translate(20 -17) scale(-0.9 0.9)"/>` +
    extra({
      x: 0, feet: 0, u: 5,
      arms: box(-1.5, 2, 1.5, 1.5, ORANGE) + box(8, 2, 2.6, 1.5, ORANGE),
      front:
        `<path d="M-0.4 1V-0.8H1.2V-1.3H3V-0.8H4.8V-1.3H6.6V-0.8H8.4V1H7.6V0.3H0.4V1Z" fill="#ffd166"/>` + box(0, 4.6, 8, 1.4, '#fff') +
        `<g transform="translate(11 2.8) rotate(28)" fill="none"><path d="M-0.6 -5.2Q4 0 -0.6 5.2" stroke="${BRASS}" stroke-width="0.9"/><path d="M-0.6 -5.2L-1.8 0L-0.6 5.2" stroke="#fff" stroke-width="0.2"/></g><use href="#serataWorn"/>`,
    }) + `</g>`
  const flight = along(
    at,
    [[0.4, -120, 90], [1.6, 398, 130], [hit - 0.25, 394, 127], [hit, 386, 124], [falls, 386, 126], [falls + 0.6, 386, 330]],
    `<g><animateTransform attributeName="transform" type="rotate" values="0 0 -20;-200 0 -20" dur="0.6s" begin="${at(falls)}"/>${cupid}</g>`,
  )
  // The arrow, a heart for its tip: on the bow, drawn back, gone.
  const shot = along(
    at,
    [[1.6, 446, 126], [hit - 0.25, 434, 119], [hit, 506, 152]],
    `<g transform="rotate(28)"><path d="M0 0H-30M-32 -5L-26 0L-32 5" fill="none" stroke="#ffe08a" stroke-width="2.4"/><use href="#heart" transform="rotate(-90) translate(0 -6) scale(1.3)" fill="#ff2f6d"/></g>`,
  )
  // The roses: up from the stalls in an arc, turning, down on the boards between
  // the candles, and off at the end.
  const rose =
    `<g id="serataRose"><path d="M0 0Q3 14 0 30M1 16Q10 8 13 14Q8 20 1 18" fill="#4f9a4a" stroke="#4f9a4a" stroke-width="2.4"/><circle r="9.5" fill="#a30f38"/><circle cx="-2" cy="-1.5" r="7" fill="#d81b4f"/><circle cx="1.5" cy="-2.5" r="4.4" fill="#ff5c86"/><path d="M-1 -2.5a2.5 2.5 0 1 1 3 2.6" fill="none" stroke="#a30f38" stroke-width="1.4"/></g>`
  const thrown = ([[197, 206, 1.9, 90], [352, 212, 0.9, -90], [644, 212, 0.5, 90], [722, 206, 2.6, -90], [838, 210, 1.4, 90]] as const)
    .map(([x, y, t, side]) => {
      const dur = 9.8 - t
      const lands = 1.1 / dur
      return (
        `<g transform="translate(${x} 260)"><animateTransform attributeName="transform" values="${x + side} 260;${x + side / 2} ${y - 110};${x} ${y};${x} ${y};${x} 260" keyTimes="0;${(lands / 2).toFixed(2)};${lands.toFixed(2)};.95;1" dur="${sec(dur)}" begin="${at(t)}" calcMode="spline" keySplines="0 .6 .6 1;.4 0 1 .6;0 0 1 1;.5 0 1 1"/>` +
        `<g transform="rotate(${side - 15})"><animateTransform attributeName="transform" type="rotate" values="${side - 375};${side - 15}" dur="1.1s" begin="${at(t)}"/><use href="#serataRose"/></g></g>`
      )
    })
    .join('')
  return {
    sign: 'ROSE PER TUTTI!',
    back: `<defs><g id="serataSheet">${sheet}</g>${worn(inLove)}${wings}${rose}</defs>`,
    front: thrown + flight + shot + storm(10, 130, 2.4, 0.95) + storm(4.4, 230, 1.2, 1.9),
  }
}

// A mane, in a Claude's cells, from the tips of its left half, the right one as in
// a mirror: a bob, and down to the floor. Tip for tip, so that one can grow into
// the other. A Claude that headbangs is squashed down to its feet, and the higher
// a tip the further it goes: hair that stood up would flash, hair that hangs does not.
const mane = (left: readonly (readonly [number, number])[]) =>
  `M${[...left, ...left.map(([x, y]) => [n1(8 - x), y]).reverse()].map(point => point.join(' ')).join('L')}Z`
const SHORT = mane([[4, -1.6], [2.7, -1.4], [1.3, -1.9], [0.1, -1.2], [-1, -1.1], [-1.3, 0.2], [-2, 1], [-1.5, 1.6], [-2, 2.7], [-1.2, 2.4], [-1, 3.3], [-0.5, 2.7], [0.1, 3.1], [0.1, 0.8]])
const LONG = mane([[4, -1.7], [2.7, -1.5], [1.3, -2], [0.1, -1.3], [-1.2, -1.1], [-1.7, 0.8], [-2.4, 3.2], [-2.1, 4.6], [-3, 7.2], [-1.8, 6.8], [-1.5, 8.2], [-0.7, 7.1], [0.1, 7.9], [0.1, 0.8]])

// «Metal!»: once the wave of the button has gone by, every Claude sprouts a mane
// under a red headband, and it grows and grows, down to the floor, until all of
// them shrink away at once. The burners go all the way up, and one more Claude, in
// dark glasses, surfs across the stage on a flying guitar, under the sign and over
// the singer.
function metal(song: Song, at: At): Chaos {
  // It grows for as long as it shows: a copy of a shape whose change is over may keep an old one.
  const lasts = `dur="9.3s" begin="${at(0.6)}"`
  const hair =
    `<g transform="translate(4)"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1;1;0" keyTimes="0;.04;.95;1" ${lasts}/>` +
    `<g transform="translate(-4)"><path d="${SHORT}" fill="#ffd23f"><animate attributeName="d" values="${SHORT};${LONG}" ${lasts}/></path>${box(-0.3, -0.35, 8.6, 1.05, '#d81b4f')}</g></g></g>`
  const surfer =
    `<g id="serataSurfer"><g><animateTransform attributeName="transform" type="rotate" values="-7;6;-7" dur="0.9s" begin="${at(0)}" repeatDur="6s"/>` +
    `<use href="#serataFire" transform="translate(-46 2) rotate(-90) scale(0.5 0.75)"/>` +
    `<path d="M10 -5L-56 -19L-60 -9L-26 1L-60 11L-56 19L10 5Z" fill="#d81b4f" stroke="#ff7aa2"/><path d="M8 -2.5L-30 -9L-22 0L-30 9L8 3Z" fill="#fff"/>` +
    box(8, -3, 62, 6, '#8a5a3a') + `<path d="M-14 0H72" stroke="#ffe08a" stroke-width="1.2"/><path d="M68 -4L90 -10L84 0L90 10L68 4Z" fill="#2a2a33" stroke="#8d8d9a"/>` +
    extra({
      x: -8, feet: 0, u: 5,
      arms: box(-2.4, 0.8, 2.4, 1.5, ORANGE) + box(8, 2.6, 2.4, 1.5, ORANGE),
      front:
        `<path d="M8.2 -0.9H1Q-4 -1.6 -8.6 0.6L-5.6 1L-9 3L-4.6 2.8L-7.6 5.4L-0.8 4.6L0.4 0.4H8.2Z" fill="#ffd23f"/>` +
        `<path d="M0.3 0.8H7.7V2.3H4.7V1.4H3.3V2.3H0.3Z" fill="#0b0a12"/>` + box(3, 3.2, 2, 1.4, '#1a0f14'),
    }) + `</g></g>`
  // Across the stage along a wave, leaning with it, low until it is past the
  // sign, then a somersault over the keys.
  const ride = during(
    at, 0.8, 5.4,
    `<g><animateMotion path="M-150 140C40 70 180 110 330 109S640 110 720 106S860 70 930 66S1120 80 1240 60" rotate="auto" dur="4.6s" begin="${at(0.8)}"/>` +
      `<g><animateTransform attributeName="transform" type="rotate" values="0 0 -20;0 0 -20;-360 0 -20;-360 0 -20" keyTimes="0;.71;.88;1" dur="4.6s" begin="${at(0.8)}"/><g transform="scale(0.9)">${surfer}</g></g></g>`,
    0.1,
  )
  // The burners all the way up, in a drop or not.
  const blaze = `<g id="serataBlaze"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values=".6 0;1.2 1.15;1.2 1.15;.6 0" keyTimes="0;.08;.93;1" dur="10s" begin="${at(0)}"/><use href="#serataFire"/></g></g>`
  return {
    sign: 'METAL!',
    back: `<defs>${worn(hair)}${blaze}</defs>${atBurners(song, 'serataBlaze')}`,
    front: ride,
  }
}

export const SERATA: Ambience = {
  defs: DEFS,
  room,
  beams: ['serataBeamRose', 'serataBeamGold'],
  sign: { fill: '#ffe6ee', stroke: '#ff4f86' },
  crown: CROWN + '<use href="#serataWorn"/>',
  instruments: 'band',
  // The riser in the wine of the walls.
  riser: { fill: '#3a1426', edge: '#7a2a4a' },
  front: curtain,
  chaos: (song, at) => (song.headbang ? metal(song, at) : roses(song, at)),
}
