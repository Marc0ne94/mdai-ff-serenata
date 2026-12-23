import type { Ambience, At, Chaos } from '../draw'
import { box, dropLights, extra, HEIGHT, n1, NEON, ORANGE, random, sec, WIDTH } from '../draw'
import type { Song } from '../song'

// The evening ambience, for the MDO album: the Serenata's room on a night of
// its own, a theatre: a curtain of red velvet that opens on the first bars and
// closes on the last ones, the wall a deep wine red, a string of warm lights
// under a velvet valance, rose petals drifting down over the stage; rose and
// gold light, a rose sign; the Claudes in crowns of little flowers, playing the
// band's own instruments. A love song has a candelabrum at each side; a rock
// one a wall of guitar amps behind the band, and a burner at each side with a
// tall flame in the drops.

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
// note fades. What stays at the side is a drape tied with a cord, swaying from
// the rail; narrow at the top, clear of the pictures on the wall.
function curtain(song: Song) {
  const shut = song.duration - 2.4
  const slide = (values: string, begin: number) =>
    `<animateTransform attributeName="transform" type="scale" values="${values}" dur="2s" begin="${sec(begin)}" fill="freeze" calcMode="spline" keySplines="0.5 0 0.4 1"/>`
  const half =
    `<g>${slide('1 1;0.04 1', 0.2)}${slide('0.04 1;1 1', shut)}<g><set attributeName="visibility" to="hidden" begin="2.2s" end="${sec(shut)}"/>` +
    box(-80, -20, WIDTH / 2 + 81, HEIGHT + 40, 'url(#serataVelvet)') + box(-80, 212, WIDTH / 2 + 81, 5, BRASS) + `</g></g>`
  const folds = (from: number, color: string, width: number) =>
    `<path d="${[0, 1, 2, 3].map(k => `M${from + k * 5} 0L${from + k * 4 - 1} 112Q${from + k * 7} 160 ${from * 3 + k * 14 - 2} 222`).join('')}" fill="none" stroke="${color}" stroke-width="${width}"/>`
  const drape =
    `<g><animateTransform attributeName="transform" type="skewX" values="0;1.5;2;1.5;0" dur="7s" repeatCount="indefinite"/>` +
    `<path d="M-60 -20H22L17 112Q25 170 61 222H-60Z" fill="#7d1128"/>${folds(2, '#4d0a18', 2.4)}${folds(5, '#b92743', 2.6)}` +
    `<path d="M-60 220H60" stroke="${BRASS}" stroke-width="4"/><path d="M-6 112H16L19 128H13Z" fill="${BRASS}" stroke="${BRASS}" stroke-width="4" stroke-linejoin="round"/></g>`
  return `<g id="serataSide">${half}${drape}</g><use href="#serataSide" transform="translate(${WIDTH} 0) scale(-1 1)"/>`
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
    `<defs><g id="serataCone"><g><animateTransform attributeName="transform" type="scale" values="1.16;1" dur="${sec(song.beat)}" begin="${lit.on}" end="${lit.off}" calcMode="discrete" repeatCount="indefinite"/>` +
    `<circle r="10" fill="#0e0b13" stroke="#6a5876" stroke-width="1.6"/><circle r="4" fill="#6a5876"/></g></g>` +
    `<g id="serataStack">${box(-28, 60, 56, 15, '#241b2b', ' stroke="#5a4863"')}<text y="72.3" text-anchor="middle" font-family="${NEON}" font-weight="800" font-size="13" letter-spacing="3" fill="${BRASS}">MDO</text>${cabinet(76)}${cabinet(113)}</g></defs>`
  const row = (id: string, from: number) =>
    `<g id="${id}">${Array.from({ length: 6 }, (_, k) => `<use href="#serataStack" x="${from + k * 120}"/>`).join('')}</g>`
  return defs + row('serataOdd', 210) + row('serataEven', 270)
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

// The two burners, between the pictures on the wall and what a song puts behind
// the band: a pilot light all along, the tall flame through each drop.
const SIDES = [120, 940] as const
function burners(song: Song) {
  const lit = dropLights(song)
  const burner =
    `<g id="serataBurner"><circle cy="-46" r="84" fill="url(#serataWarm)" opacity="0"><animate attributeName="opacity" to="1" dur="0.8s" begin="${lit.on}" fill="freeze"/><animate attributeName="opacity" to="0" dur="0.8s" begin="${lit.off}" fill="freeze"/></circle>` +
    `<use href="#serataFire" transform="scale(0.5 0.12)"/><g transform="scale(1 0)"><animateTransform attributeName="transform" type="scale" values="0.6 0;1.1 1.1;1 1" dur="0.9s" begin="${lit.on}" fill="freeze"/><animateTransform attributeName="transform" type="scale" values="1 1;0.6 0" dur="0.7s" begin="${lit.off}" fill="freeze"/><use href="#serataFire"/></g>` +
    box(-19, -2, 38, 10, '#2b2833') + box(-19, -2, 38, 2.5, '#ffc928') + `</g>`
  return `${FIRE}<g transform="translate(${SIDES[0]} 166)">${burner}</g><use href="#serataBurner" x="${SIDES[1]}" y="166"/>`
}

// ---------- the room ----------

function room(song: Song, wall: (r: () => number) => string) {
  const r = random(11)
  // The scenery's wall draws first, as in the club.
  const window = wall(r)
  // A soft pattern of dots on the wall, as an old damask.
  let damask = ''
  for (let y = 30; y < 150; y += 24) {
    for (let x = (y / 24) % 2 ? 12 : 36; x < WIDTH; x += 48) damask += `<circle cx="${x}" cy="${y}" r="1.6" fill="#5a2340" opacity="0.6"/>`
  }
  // A string of warm lights, gold and rose only.
  let garland = ''
  const wire: string[] = []
  for (let x = 120, i = 0; x <= WIDTH - 130; x += 30, i++) {
    const u = ((x - 120) % 180) / 180
    const y = 6 + 10 * (1 - (2 * u - 1) ** 2)
    wire.push(`${x},${n1(y)}`)
    garland += `<circle cx="${x}" cy="${n1(y + 3)}" r="2.6" fill="${i % 2 ? '#ff9ab8' : '#ffd38a'}"><animate attributeName="opacity" values="0.4;1;0.4" dur="${n1(2 + r() * 2)}s" begin="${n1(r() * 2)}s" repeatCount="indefinite"/></circle>`
  }
  const pixelHeart = [
    [1, 0], [2, 0], [4, 0], [5, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1],
    [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3],
    [2, 4], [3, 4], [4, 4], [3, 5],
  ]
    .map(([x, y]) => box(52 + (x ?? 0) * 5, 34 + (y ?? 0) * 5, 5, 5, '#ff4f86'))
    .join('')
  // Rose petals drifting down over the whole stage, slowly, all night.
  let petals = ''
  for (let i = 0; i < 12; i++) {
    const x = n1(30 + r() * (WIDTH - 60))
    const dur = n1(9 + r() * 6)
    const begin = n1(r() * 9)
    const sway = Math.round((r() - 0.5) * 60)
    petals +=
      `<g transform="translate(${x} -8)"><g><animateTransform attributeName="transform" type="translate" values="0 0;${sway} ${HEIGHT / 2};${-sway / 2} ${HEIGHT + 16}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
      `<ellipse rx="3" ry="1.8" fill="${i % 3 ? '#e0315e' : '#ff8fb0'}" opacity="0.75"><animateTransform attributeName="transform" type="rotate" values="0;180;360" dur="${n1(3 + r() * 3)}s" repeatCount="indefinite"/></ellipse></g></g>`
  }
  return (
    `<rect width="${WIDTH}" height="150" fill="url(#serataWall)"/>${damask}${song.headbang ? amps(song) : ''}${VALANCE}` +
    `\n<g transform="translate(${WIDTH - 720} 0)">${window}</g>\n` +
    `<polyline points="${wire.join(' ')}" fill="none" stroke="#4a1a34" stroke-width="1.2"/>${garland}` +
    `<text x="70" y="19" text-anchor="middle" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="11" letter-spacing="1.5" fill="#ffd6e4" filter="url(#neon)">M2V-MDO</text>` +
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

// Where the four stand: the middle of their eyes, the size of their cells, and
// when Cupid's arrow reaches them, from the right of the stage to the left. The
// drummer may still be asleep, the bassist not yet on the stage: nobody is loved
// before he plays.
const LOVED: readonly { x: number; y: number; u: number; hit: number; plays?: 'drumsAt' | 'bassAt' }[] = [
  { x: 870, y: 122.5, u: 7, hit: 2 },
  { x: 700, y: 82.5, u: 7, hit: 3.4, plays: 'drumsAt' },
  { x: 540, y: 149, u: 10, hit: 5 },
  { x: 280, y: 122.5, u: 7, hit: 6.6, plays: 'bassAt' },
]

// «Rose per tutti!»: a storm of petals; roses thrown from the stalls; Cupid, a
// Claude in wings and curls, flies over the band and shoots at each of the
// four, who gets wings, and hearts for eyes and over his head, until the end.
function roses(song: Song, at: At): Chaos {
  const r = random(29)
  // One sheet of petals in three colours, as wide as the stage and what the wind
  // brings in; the storm is that sheet blown across over and over, a copy above
  // it taking its place: far away, nearer, and right before the eyes.
  const SHAPES = ['q6-7 13 0q-6 7-13 0z', 'q-7 6 0 13q7-6 0-13z', 'q1-9 10-10q1 9-10 10z', 'q9 1 10 10q-9-1-10-10z']
  const sheet = ['#e0315e', '#ff8fb0', '#b3123f']
    .map((fill, i) => {
      const petals = Array.from({ length: 10 }, (_, k) => `M${Math.round((k + r()) * 137 - 250)} ${Math.round(((k * 0.38 + i / 3 + r() / 4) % 1) * 240)}${SHAPES[(k + i) % 4]}`).join('')
      return `<path d="${petals}" fill="${fill}"/>`
    })
    .join('')
  const storm = (dx: number, dur: number, size: number) =>
    `<g transform="scale(${size})"><g><animateTransform attributeName="transform" values="0 0;${dx} 240" dur="${dur}s" begin="${at(0)}" repeatDur="10s"/><use href="#serataSheet"/><use href="#serataSheet" x="${-dx}" y="-240"/></g></g>`
  // What an arrow gives, in a Claude's cells: a pair of wings over its arms,
  // hearts where its eyes are, on the same plane, so a move of the camera never
  // parts the two, and small ones that rise from its head.
  const rising = [-3, 3]
    .map((x, k) => {
      const timing = `dur="1.4s" begin="${at(k * 0.7)}" repeatDur="9s"`
      return `<g opacity="0"><animateTransform attributeName="transform" values="${x} -3;${1.7 * x} -8" ${timing}/><animate attributeName="opacity" values="0;1;0" ${timing}/><use href="#heart" transform="scale(0.12)" fill="#ff8fb0"/></g>`
    })
    .join('')
  const loved =
    `<path id="serataWing" d="M0 0C-8-15-22-22-36-20C-31-16-33-13-37-11C-31-7-30-4-33 0C-24 1-20 3-21 7C-12 9-4 7 0 0Z" fill="#fff" stroke="#ffc4d8"><animateTransform attributeName="transform" type="rotate" values="8;-24;8" dur="0.44s" begin="${at(0)}" repeatDur="10s"/></path>` +
    `<g id="serataLoved"><g id="serataWings"><use href="#serataWing" transform="translate(-3.6 1.6) scale(0.16)"/><use href="#serataWing" transform="translate(3.6 1.6) scale(-0.16 0.16)"/></g>${rising}` +
    `<g fill="#ff2f6d" stroke="#fff" stroke-width="1.6"><animateTransform attributeName="transform" type="scale" values="1;1.15;1" dur="${sec(song.beat)}" begin="${at(0)}" repeatDur="10s"/>` +
    `${[-2.5, 2.5].map(x => `<use href="#heart" transform="translate(${x} -1.26) scale(0.18)"/>`).join('')}</g></g>`
  // On each of the four, from the arrow to the end.
  const given = LOVED.map(({ x, y, u, hit, plays }) => {
    const dur = 9.8 - hit
    const times = [0, 0.2, 0.4, dur - 0.3, dur].map(t => +(t / dur).toFixed(2)).join(';')
    const wait = plays ? `<set attributeName="visibility" to="hidden" end="${sec(song[plays] ?? 0)}"/>` : ''
    return `<g transform="translate(${x} ${y}) scale(${u})">${wait}<g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.25;1;1;0" keyTimes="${times}" dur="${sec(dur)}" begin="${at(hit)}"/><use href="#serataLoved"/></g></g>`
  }).join('')
  const cupid =
    `<g id="serataCupid"><use href="#serataWings" transform="translate(0 -26) scale(5.6)"/>` +
    extra({
      x: 0, feet: 0, u: 5,
      arms: box(-2.6, 2, 2.6, 1.5, ORANGE) + box(8, 2, 1.5, 1.5, ORANGE),
      front:
        `<path d="M-0.4 1V-0.8H1.2V-1.3H3V-0.8H4.8V-1.3H6.6V-0.8H8.4V1H7.6V0.3H0.4V1Z" fill="#ffd166"/>` + box(0, 4.6, 8, 1.4, '#fff') +
        `<g transform="translate(-3 2.8) rotate(-28)" fill="none"><path d="M0.6 -5.2Q-4 0 0.6 5.2" stroke="${BRASS}" stroke-width="0.9"/><path d="M0.6 -5.2L1.8 0L0.6 5.2" stroke="#fff" stroke-width="0.2"/></g>`,
    }) + `</g>`
  // An arrow with a heart for its tip, pointing left and down.
  const arrow = `<g id="serataArrow" transform="rotate(-28)"><path d="M0 0H30M24 -4L31 0L24 4" fill="none" stroke="#ffe08a" stroke-width="2.4"/><use href="#heart" transform="rotate(90) translate(0 -6) scale(1.3)" fill="#ff2f6d"/></g>`
  const flight = along(at, [[0.4, 1160, 60], [1.4, 968, 100], [1.9, 972, 96], [2.8, 806, 70], [3.3, 810, 66], [3.9, 700, 46], [4.4, 636, 112], [4.9, 640, 110], [6, 384, 104], [6.5, 388, 100], [7.8, -110, 50]], `<use href="#serataCupid"/>`)
  const shots = LOVED.map(({ x, y, u, hit }) => along(at, [[hit - 0.45, x + 78, y - 26], [hit, x + 2 * u, y - 2]], `<use href="#serataArrow"/>`)).join('')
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
    back: `<defs><g id="serataSheet">${sheet}</g>${loved}${cupid}${arrow}${rose}</defs>`,
    front: thrown + given + shots + flight + during(at, 0, 10, storm(130, 2.4, 0.95) + storm(180, 1.7, 1.3) + storm(230, 1.2, 1.9)),
  }
}

// «Metal!»: the amps jump, jets of fire go up behind the band in turn, big
// sparks shoot out of the burners in fountains, and a Claude in a mane of hair
// and dark glasses surfs across the stage on a flying guitar, over the band
// and back behind it.
function metal(song: Song, at: At): Chaos {
  const r = random(31)
  const two = 2 * song.beat
  const jump = (id: string, values: string) =>
    `<animateTransform href="#${id}" attributeName="transform" values="${values}" dur="${sec(two)}" begin="${at(0)}" repeatCount="${Math.floor(9.8 / two)}"/>`
  // Two jets of fire at a time, those by the drums and the bass, then the other two.
  const jets = [[205, 804], [402, 604]]
    .map(
      (xs, k) =>
        `<g transform="translate(0 152)"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="1 0;1 .8;1 .7;1 0;1 0" keyTimes="0;.2;.4;.6;1" dur="${sec(2 * two)}" begin="${at(k * two)}" repeatCount="${Math.floor((9.6 - k * two) / (2 * two))}"/>` +
        `${xs.map(x => `<use href="#serataFire" x="${x}"/>`).join('')}</g></g>`,
    )
    .join('')
  // Sparks shoot out of the flame in a fan and go out as they fall: dashes on
  // lines, each line starting at its own point of the curve so they never come
  // out in rows, slow enough that no point blinks three times a second.
  const fan = Array.from({ length: 26 }, (_, k) => {
    const [x, top, from] = [(k - 12.5) * 11, -180 - r() * 60, 0.25 + r() * 0.35]
    const end = top + Math.abs(x) * 1.4
    const [startX, startY] = [[0.4 * x, x], [top, end]].map(([c = 0, e = 0]) => n1(2 * from * (1 - from) * c + from * from * e))
    return `M${startX} ${startY}Q${n1(x * (0.4 + 0.6 * from))} ${n1(top + from * (end - top))} ${n1(x)} ${n1(end)}`
  }).join('')
  const streaks = (color: string, width: number, dash: number) =>
    `<path d="${fan}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash} ${72 - dash}"><animate attributeName="stroke-dashoffset" values="72;0" dur="0.4s" begin="${at(0)}" repeatDur="10s"/></path>`
  const fountain = `<g id="serataSparks" fill="none" stroke-linecap="round">${streaks('#ff9a1f', 4, 15)}${streaks('#fff0b8', 2, 9)}</g>`
  const surfer =
    `<g id="serataSurfer"><g><animateTransform attributeName="transform" type="rotate" values="-7;6;-7" dur="0.9s" begin="${at(0)}" repeatDur="10s"/>` +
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
  // Across the stage along a wave, leaning with it: the first time over the
  // band, a somersault between the drums and the keys, the second behind it.
  const ride = (from: number, dur: number, path: string, content: string) =>
    during(at, from, from + dur, `<g><animateMotion path="${path}" rotate="auto" dur="${sec(dur)}" begin="${at(from)}"/>${content}</g>`, 0.1)
  const flip = `<g><animateTransform attributeName="transform" type="rotate" values="0 0 -20;0 0 -20;-360 0 -20;-360 0 -20" keyTimes="0;.64;.83;1" dur="4.4s" begin="${at(0.6)}"/><use href="#serataSurfer"/></g>`
  // The burners all the way up, in a drop or not.
  const blaze = SIDES.map(x => `<g transform="translate(${x} 166)"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values=".6 0;1.2 1.15;1.2 1.15;.6 0" keyTimes="0;.08;.93;1" dur="10s" begin="${at(0)}"/><use href="#serataFire"/></g></g>`).join('')
  return {
    sign: 'METAL!',
    back:
      `<defs>${fountain}${surfer}</defs>` +
      jump('serataOdd', '0 0;0 -13;0 0;0 0;0 0') + jump('serataEven', '0 0;0 0;0 0;0 -13;0 0') + jets +
      ride(5.4, 4.2, 'M1220 70C1040 20 860 110 620 106S250 50 -160 100', `<use href="#serataSurfer" transform="scale(1 -1)"/>`) +
      blaze + during(at, 0, 10, SIDES.map(x => `<use href="#serataSparks" x="${x}" y="160"/>`).join('')),
    front: ride(0.6, 4.4, 'M-150 120C40 60 180 102 330 98S560 96 640 62S800 58 900 62S1100 90 1240 84', flip),
  }
}

export const SERATA: Ambience = {
  defs: DEFS,
  room,
  beams: ['serataBeamRose', 'serataBeamGold'],
  sign: { fill: '#ffe6ee', stroke: '#ff4f86' },
  crown: CROWN,
  instruments: 'band',
  // The riser in the wine of the walls.
  riser: { fill: '#3a1426', edge: '#7a2a4a' },
  front: curtain,
  chaos: (song, at) => (song.headbang ? metal(song, at) : roses(song, at)),
}
