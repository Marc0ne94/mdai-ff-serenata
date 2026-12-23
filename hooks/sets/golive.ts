import type { Scenery } from '../draw'
import { grow, lap, n1, NEON, ORANGE, random, sec, shift, wordAt } from '../draw'
import type { Song } from '../song'

// The scenery of a go-live: a transport travelling from development to quality
// to production, a calendar counting down to the day beside the singer, and the
// client's phone ringing in the singer's hand. The transport is a lorry with a
// Claude at the wheel: it honks at the edge of the stage, lights the signs on
// the wall as it drives by and is stopped by a red light in front of production,
// with the client on the phone; when all is green it goes, and comes back to
// take the client along, for a coffee together.

const GREEN = '#3fb950'
const LIT = '#7ee787'
const AMBER = '#ffd166'
const RED = '#d81b4f'

// Short names for what the drawings below are made of.
const set = (attribute: string, value: string, t: number) => `<set attributeName="${attribute}" to="${value}" begin="${sec(t)}"/>`
const CLAUDE = 'M0 0H8V8H7V6H6V8H5V6H3V8H2V6H1V8H0Z'
const ROUND = 'stroke-linecap="round"'

const DEFS = `<defs>
<radialGradient id="goliveGlow"><stop offset="0" stop-color="#ffd166" stop-opacity="0.8"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
<radialGradient id="goliveGreen"><stop offset="0" stop-color="${GREEN}" stop-opacity="0.7"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0"/></radialGradient>
<linearGradient id="goliveBeam"><stop stop-color="#fff3b0" stop-opacity="0.5"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></linearGradient>
<path id="goliveBurst" d="M0 -7V-27M0 7V27M7 0H27M-7 0H-27M5 5L19 19M-5 5L-19 19M5 -5L19 -19M-5 -5L-19 -19" stroke-width="3" stroke-dasharray="20 99" ${ROUND}/>
<rect id="goliveBoard" x="-52" y="-21" width="104" height="42" rx="7" stroke-width="3.5"/>
<g id="goliveClaude" shape-rendering="crispEdges"><path d="${CLAUDE}" fill="${ORANGE}"/><path d="M1 1H2V2H1ZM6 1H7V2H6Z" fill="#000"/></g>
<g id="goliveClient"><use href="#goliveClaude"/><path d="M2.4 3.9H5.6V4.6H2.4Z" fill="#fff"/><path d="M3.5 4.2H4.5L5.1 6.8L4 7.8L2.9 6.8Z" fill="#2f6fe0"/></g>
<g id="goliveCup"><path d="M12 3H17V10H12" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M0 0H14V14H0Z" fill="#f4f1ea"/><path d="M2 0H12V3H2Z" fill="#7a3b1e"/><path d="M4 -3q-3 -4 0 -8t0 -8M10 -3q-3 -4 0 -8t0 -8" stroke="#fff" stroke-width="2" fill="none"><animate attributeName="opacity" values="0.1;0.9;0.1" dur="2.4s" repeatCount="indefinite"/></path></g>
<g id="goliveLamp"><circle r="17" opacity="0.3"/><circle r="7.5"/></g>
</defs>`

// ---------- the lorry's day ----------

// The signs on the wall, where each hangs: development, quality, production,
// with the traffic light before it.
const SIGNS = [[185, 60], [430, 86], [896, 60]] as const
const LIGHT_X = 795
// The lorry's places, by its middle: where it honks, half on the stage; where it
// stops for the light, and in the end parks, between the singer and the
// amplifier; where it comes in from. And where the client waits. All of it is
// inside what the camera sees when it is closest.
const LORRY = { gate: 30, stop: 690, off: -150, ground: 219 }
const CLIENT_X = 138
// How far it goes while it brakes or gets going, which takes it twice the time.
const RAMP = 150

// When everything happens, from the words: the lorry comes in for tonight, drives
// by each sign as it is sung, at one speed, brakes, waits, goes on the green; in
// the finale it is past the singer as he sings that it is done.
function day(song: Song) {
  const [ready, dev, qas, prd, ask, almost, green, done, coffee, together] = ['si va', 'dev', 'qas', 'produzione', 'allora', 'tutto verde', 'verde', 'è andata', 'caffè', 'con te'].map(word => wordAt(song, word))
  const call = song.lines[2]?.start
  if (ready === undefined || dev === undefined || qas === undefined || prd === undefined || ask === undefined || almost === undefined || green === undefined || done === undefined || coffee === undefined || together === undefined || call === undefined) return undefined
  const { off, gate, stop } = LORRY
  const speed = (SIGNS[1][0] - SIGNS[0][0]) / (qas - dev)
  const fast = 1.12 * speed
  const back = done - 0.2 - (540 - off) / fast
  // When it is at `x`, the first time across and the second.
  const first = (x: number) => dev + (x - SIGNS[0][0]) / speed
  const second = (x: number) => back + (x - off) / fast
  return {
    ready, dev, qas, prd, call, ask, almost, green, done, coffee, together, back,
    enter: ready - (2 * (gate - off)) / speed,
    start: first(gate - RAMP),
    away: first(gate + RAMP),
    brake: first(stop - RAMP),
    halt: first(stop + RAMP),
    leave: green + 0.8,
    out: green + 2.5,
    slow: second(stop - RAMP),
    parked: second(stop + RAMP),
    // When the box passes in front of the client, who is in it from then on.
    picked: second(CLIENT_X + 31),
    // When the driver comes up to the singer.
    ducks: [first(450), second(450)],
  }
}
type Day = NonNullable<ReturnType<typeof day>>

// ---------- the landscape on the right-hand wall ----------

const SYSTEMS = ['DEV', 'QAS', 'PRD'] as const
const COLUMN = { x: 613, step: 29, w: 26, top: 31, bottom: 93 }
const columnX = (i: number) => COLUMN.x + i * COLUMN.step

function landscape(song: Song) {
  // The card moves as the lorry does, and production waits for the green light.
  const today = day(song)
  const quality = today?.qas ?? (song.lines[1]?.start ?? 0) + 1
  const production = today?.prd ?? song.bloomAt
  const columns = SYSTEMS.map((name, i) => {
    const x = columnX(i)
    return (
      `<rect x="${x}" y="${COLUMN.top}" width="${COLUMN.w}" height="${COLUMN.bottom - COLUMN.top}" rx="2" fill="#1f2540" stroke="#2f3a5e" stroke-width="1"/>` +
      `<text x="${x + COLUMN.w / 2}" y="29" fill="#9fb4ff">${name}</text>`
    )
  }).join('')
  const arrows = [0, 1]
    .map(i => `<path d="M ${columnX(i) + COLUMN.w + 0.5} 58 l 2.5 2.5 l -2.5 2.5" stroke="#4a5a8a" stroke-width="1.2" fill="none"/>`)
    .join('')
  // Each system's light: development is green from the start; quality turns
  // green once the transport is there; production amber, then green when live.
  const light = (i: number, steps: [number, string][]) =>
    `<circle cx="${columnX(i) + COLUMN.w / 2}" cy="87" r="3" fill="#4a4f63">` +
    steps.map(([t, color]) => `<set attributeName="fill" to="${color}" begin="${sec(t)}" fill="freeze"/>`).join('') +
    `</circle>`
  const lights =
    light(0, [[0, GREEN]]) +
    light(1, [[quality + 0.6, GREEN]]) +
    light(2, [[production + 0.6, AMBER], [today?.green ?? song.finaleAt, GREEN]])
  // The transport request, a card that hops from column to column.
  const hop = (from: number, to: number, t: number) =>
    `<animateTransform attributeName="transform" type="translate" values="${from} 0;${(from + to) / 2} -9;${to} 0" dur="0.6s" begin="${sec(t)}" fill="freeze"/>`
  const card =
    `<g>${hop(0, COLUMN.step, quality)}${hop(COLUMN.step, 2 * COLUMN.step, production)}` +
    `<rect x="${columnX(0) + 4}" y="52" width="18" height="12" rx="1.5" fill="#ffd166"/>` +
    `<text x="${columnX(0) + 13}" y="62.3" fill="#3a2a55">TR</text></g>`
  // Live: production lights up green, with a tick and the word.
  const prd = columnX(2)
  const live =
    `<g opacity="0"><set attributeName="opacity" to="1" begin="${sec(song.finaleAt)}" fill="freeze"/>` +
    `<rect x="${prd}" y="${COLUMN.top}" width="${COLUMN.w}" height="${COLUMN.bottom - COLUMN.top}" rx="2" fill="${GREEN}" opacity="0.25">` +
    `<animate attributeName="opacity" values="0.15;0.4;0.15" dur="${lap(2 * song.beat)}" begin="${sec(song.finaleAt)}" repeatCount="indefinite"/></rect>` +
    `<path d="M ${prd + 7} 41 l 4 4 l 8 -9" stroke="${GREEN}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<text x="${prd + COLUMN.w / 2}" y="79" fill="${LIT}">LIVE</text></g>`
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#3a2a55"/><rect x="610" y="20" width="88" height="78" fill="#161a2e"/>` +
    `<g font-family="${NEON}" font-weight="800" font-size="12" text-anchor="middle">${columns}${arrows}${lights}${card}${live}</g>`
  )
}

// ---------- the calendar beside the singer ----------

const CARD = { x: 210, y: 300, w: 180, h: 170, header: 36 }

// One page torn off at the start of each of the first five lines: 5, 4, 3, 2,
// 1, and under the last one the day itself.
function calendar(song: Song) {
  const pageY = CARD.y + CARD.header
  const pageH = CARD.h - CARD.header
  // The sheet is drawn once, for the day; the pages above it use it again.
  const sheet = `<rect id="golivePage" x="${CARD.x}" y="${pageY}" width="${CARD.w}" height="${pageH}" fill="#f4f1ea" stroke="#d8d2c4" stroke-width="1"/>`
  const number = (text: string, fill: string, size: number) =>
    `<text x="300" y="${pageY + pageH / 2 + size * 0.35}" font-size="${size}" fill="${fill}">${text}</text>`
  // The day: GO!, circled in red as the finale starts, beating with the band.
  const circle =
    `<circle cx="300" cy="${pageY + pageH / 2}" r="58" fill="none" stroke="${RED}" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 300 ${pageY + pageH / 2})">` +
    `<animate attributeName="stroke-dashoffset" from="1" to="0" begin="${sec(song.finaleAt + 0.2)}" dur="0.8s" fill="freeze"/></circle>`
  // It beats around its own centre: moved there, scaled, moved back.
  const cy = pageY + pageH / 2
  const go =
    `<g transform="translate(300 ${cy})"><g>` +
    `<animateTransform attributeName="transform" type="scale" values="1;1.04;1" dur="${lap(song.beat)}" begin="${sec(song.finaleAt + 1)}" end="${sec(song.outroAt)}" repeatCount="indefinite"/>` +
    `<g transform="translate(-300 ${-cy})">${sheet}${number('GO!', RED, 64)}${circle}</g></g></g>`
  // The pages above it, the topmost torn first.
  const tear = (t: number) =>
    `<animateTransform attributeName="transform" type="translate" values="0 0;24 40;40 170" keyTimes="0;0.3;1" dur="0.8s" begin="${sec(t)}" fill="freeze"/>` +
    `<animate attributeName="opacity" values="1;1;0" keyTimes="0;0.5;1" dur="0.8s" begin="${sec(t)}" fill="freeze"/>`
  let pages = ''
  for (let k = 4; k >= 0; k--) {
    const t = song.lines[k]?.start ?? song.finaleAt
    pages += `<g>${tear(t)}<use href="#golivePage"/>${number(String(5 - k), '#2b2b38', 96)}</g>`
  }
  const header =
    `<rect x="${CARD.x}" y="${CARD.y}" width="${CARD.w}" height="${CARD.header}" rx="4" fill="${RED}"/>` +
    `<text x="300" y="${CARD.y + 29}" font-size="31" letter-spacing="3" fill="#fff">GO-LIVE</text>` +
    [240, 280, 320, 360].map(x => `<circle cx="${x}" cy="${CARD.y}" r="5" fill="#8d8d9a"/>`).join('')
  const easel =
    `<ellipse cx="300" cy="545" rx="110" ry="7" fill="#000" opacity="0.3"/>` +
    `<line x1="300" y1="${CARD.y + CARD.h - 10}" x2="300" y2="540" stroke="#5a3d30" stroke-width="8"/>` +
    `<line x1="240" y1="${CARD.y + CARD.h - 10}" x2="214" y2="545" stroke="#7a5442" stroke-width="9" stroke-linecap="round"/>` +
    `<line x1="360" y1="${CARD.y + CARD.h - 10}" x2="386" y2="545" stroke="#7a5442" stroke-width="9" stroke-linecap="round"/>` +
    `<rect x="${CARD.x - 8}" y="${CARD.y + CARD.h - 6}" width="${CARD.w + 16}" height="10" rx="3" fill="#7a5442"/>`
  const glow =
    `<circle cx="300" cy="${pageY + pageH / 2}" r="130" fill="url(#goliveGlow)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.6" begin="${sec(song.finaleAt)}" dur="1.2s" fill="freeze"/>` +
    `<animate attributeName="opacity" values="0.45;0.8;0.45" dur="${lap(2 * song.beat)}" begin="${sec(song.finaleAt + 1.2)}" end="${sec(song.outroAt + 2)}" repeatCount="indefinite"/></circle>`
  const r = random(17)
  let sparkles = ''
  for (let i = 0; i < 5; i++) {
    const x = 300 + (r() - 0.5) * 240
    const y = 380 + (r() - 0.5) * 200
    sparkles += `<g transform="translate(${n1(x)} ${n1(y)})"><use href="#sparkle" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.4;0" dur="1.4s" begin="${sec(song.finaleAt + r() * 2)}" repeatCount="indefinite"/></use></g>`
  }
  // The calendar comes onto the stage at the start.
  // (The scale animates a group of its own: an animated transform replaces the
  // element's whole transform, so the position stays on the group around it.)
  return `${glow}${easel}<g transform="translate(300 ${CARD.y + CARD.h})"><g transform="scale(0)">${grow(0.6, 1)}<g transform="translate(-300 ${-(CARD.y + CARD.h)})"><g text-anchor="middle" font-family="${NEON}" font-weight="800">${header}${go}${pages}</g></g></g></g><g fill="#fff3b0">${sparkles}</g>`
}

// ---------- the signs on the wall, behind the band ----------

// What springs up from a point at a moment, and is gone at another.
const pop = (x: number, y: number, from: number, to: number, what: string) =>
  `<g transform="translate(${x} ${y})"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.1;1;1;0" keyTimes="0;0.1;0.15;0.93;1" begin="${sec(from)}" dur="${sec(to - from)}"/>${what}</g></g>`

// A text as wide as it is in the sign's own font, in whatever font it is drawn.
const fitted = (wide: number) => `textLength="${wide}" lengthAdjust="spacingAndGlyphs"`

// Three signs come down from the ceiling with the first line and light as the
// lorry passes, production amber until all is green; the finale starts with a
// big GO! over the singer; in the last line each sign turns over on its word,
// and together they say what the go-live was for.
function signs(song: Song, today: Day) {
  const { dev, qas, prd, green, coffee, together } = today
  const each = [
    ['DEV', 'CAFFÈ', coffee, dev, dev],
    ['QAS', 'CON', together, qas, qas],
    ['PRD', 'TE ♥', together + song.beat / 2, prd, green],
  ] as const
  const hung = SIGNS.map(([x, y]) => `M${x - 34} ${y - 20}V-20M${x + 34} ${y - 20}V-20`).join('')
  // Turned edge on, it is the other side that comes round.
  const turned = (values: string, t: number) => `<animateTransform attributeName="transform" type="scale" values="${values}" begin="${sec(t)}" dur="0.2s" fill="freeze"/>`
  return (
    `<g transform="translate(0 -110)" font-family="${NEON}" font-weight="800" font-size="29" letter-spacing="2" text-anchor="middle">` +
    `<animateTransform attributeName="transform" type="translate" values="0 -110;0 7;0 0" keyTimes="0;0.7;1" begin="${sec(song.lines[0]?.start ?? 0)}" dur="0.8s" fill="freeze"/><path d="${hung}" stroke="#5b4780" stroke-width="2"/>${light(today)}` +
    each
      .map(([name, word, turn, at, lit], i) => {
        const [x, y] = SIGNS[i] ?? SIGNS[0]
        return (
          `<g transform="translate(${x} ${y})" color="#5a6ba6">${lit > at ? set('color', AMBER, at) : ''}${set('color', LIT, lit)}` +
          `<ellipse rx="86" ry="46" fill="url(#goliveGreen)" opacity="0"><animate attributeName="opacity" to="1" begin="${sec(lit)}" dur="0.5s" fill="freeze"/></ellipse>` +
          `<g fill="currentColor">${turned('1 1;0 1', turn)}<use href="#goliveBoard" fill="#161a2e" stroke="currentColor"/><text y="10">${name}</text></g>` +
          `<g transform="scale(0)" fill="#7a3b1e">${turned('0 1;1 1', turn + 0.2)}<use href="#goliveBoard" fill="#f7efe0" stroke="#7a3b1e"/><text y="10"${word.length > 4 ? ` ${fitted(82)}` : ''}>${word}</text></g></g>`
        )
      })
      .join('') +
    pop(566, 121, song.finaleAt, song.finaleAt + 2 * song.beat, `<text font-size="84" fill="${AMBER}" stroke="${RED}" stroke-width="9" stroke-linejoin="round" paint-order="stroke">GO!</text>`) +
    `</g>`
  )
}

// The traffic light, let down with the signs: red, then amber and green on the words.
const light = ({ almost, green }: Day) =>
  `<g transform="translate(${LIGHT_X} 0)"><path d="M0 14V-20" stroke="#5b4780" stroke-width="4"/><rect x="-15" y="13" width="30" height="68" rx="7" fill="#15131c" stroke="#5a5a70" stroke-width="2"/>` +
  `<path d="M0 27h0M0 47h0M0 67h0" stroke="#33303f" stroke-width="15" ${ROUND}/>` +
  `<use href="#goliveLamp" y="27" fill="#ff4d4d">${set('y', '47', almost)}${set('fill', AMBER, almost)}${set('y', '67', green)}${set('fill', LIT, green)}</use></g>`

// Fireworks between the signs in the closing bars, when the chaos has left the
// air free, small and slow, in turn: the rays shoot out of the middle, and go
// the way they went.
function fireworks(song: Song) {
  return [[290, 58, AMBER, 1.4], [712, 32, '#ff6f91', 1.1], [348, 32, '#7dd3fc', 1.1]]
    .map(
      ([x, y, color, size], k) =>
        `<use href="#goliveBurst" transform="translate(${x} ${y}) scale(${size})" stroke="${color}" stroke-dashoffset="21"><animate attributeName="stroke-dashoffset" values="21;0;-21" keyTimes="0;0.3;1" ` +
        `begin="${sec(song.outroAt + 0.2 + k * 1.3 * song.beat)}" dur="${sec(4 * song.beat)}" repeatCount="3"/></use>`,
    )
    .join('')
}

// ---------- the lorry and the client, in front of the stage ----------

// What somebody says, in a balloon over his head, its tip down to him; `wide`
// is how wide the words are.
const says = (x: number, wide: number, from: number, to: number, words: string) =>
  pop(x, LORRY.ground - 50, from, to, `<path d="M0 0L-8 -10H${-wide / 2 - 4}V-33H${wide / 2 + 4}V-10H8Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><text y="-14" ${fitted(wide)}>${words}</text>`)

// The client: he walks in with his phone ringing, asks, and waits, hopping up
// and down, until the lorry comes back and takes him along.
function client(song: Song, { call, ask, picked }: Day) {
  const from = call - 1.1
  const y = LORRY.ground - 44
  return (
    `<g transform="translate(-60 0)"><animateTransform attributeName="transform" type="translate" values="-60 ${y};${CLIENT_X - 22} ${y}" begin="${sec(from)}" dur="1.3s" fill="freeze"/>` +
    `<g transform="scale(5.5)">${set('visibility', 'hidden', picked)}<g>${shift('0 0;0 -0.7', song.beat / 2, from, picked)}<use href="#goliveClient"/><path d="M-1.6 3H0V4.6H-1.6ZM7.4 3.2H9.6V4.8H7.4Z" fill="${ORANGE}"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="-8 9 2;8 9 2" dur="0.16s" calcMode="discrete" begin="${sec(call)}" end="${sec(ask)}" repeatCount="indefinite"/><path d="M7.4 -1H10.1V5H7.4V3.1H8.3V0.9H7.4Z" fill="#e5383b"/>` +
    `<path d="M11.6 0.2Q13 2 11.6 3.8M13.3 -1Q15.6 2 13.3 5" stroke="${AMBER}" stroke-width="0.7" fill="none" ${ROUND} visibility="hidden"><set attributeName="visibility" to="visible" begin="${sec(call)}" end="${sec(ask)}"/></path></g></g></g></g>` +
    says(CLIENT_X + 22, 73, call + 0.35, ask, 'DRIIIN!') +
    says(CLIENT_X + 22, 125, ask, song.bloomAt + 0.3, 'ALLORA, VA?')
  )
}

// The lorry, its middle at 0 and its wheels on 0, driving to the right: the
// transport in its box, a Claude at the wheel, the client in the box at the end.
function lorry(song: Song, { enter, ready, start, away, brake, halt, leave, out, back, slow, parked, picked, done, ducks, coffee, together }: Day) {
  const { off, gate, stop, ground } = LORRY
  const way = [[enter, off], [ready, gate], [start, gate], [away, gate + RAMP], [brake, stop - RAMP], [halt, stop], [leave, stop], [out, 1180], [back, 1180], [back, off], [slow, stop - RAMP], [parked, stop]] as const
  const [even, braking, going] = ['0 0 1 1', '0.33 0.67 0.67 1', '0.33 0 0.67 0.33']
  // The client jumps in, keeps down as they pass the singer, who is singing,
  // and is up again on his words.
  const up = [[picked, 0.4], [picked + 0.3, 1], [done - 0.5, 1], [done - 0.35, 0.4], [done + 0.35, 0.4], [done + 0.55, 1]] as const
  const share = (t: number, from: number, to: number) => +((t - from) / (to - from)).toFixed(4)
  const hop = shift('0 0;0 -5', song.beat, picked, song.outroAt)
  // Once a bar from `together` on.
  const toast = `begin="${sec(together)}" dur="${lap(4 * song.beat)}" repeatCount="indefinite"/>`
  return (
    `<g transform="translate(${off} ${ground})"><animateTransform attributeName="transform" type="translate" begin="${sec(enter)}" dur="${sec(parked - enter)}" fill="freeze" calcMode="spline" ` +
    `values="${way.map(([, x]) => `${x} ${ground}`).join(';')}" keyTimes="${way.map(([t]) => share(t, enter, parked)).join(';')}" keySplines="${[braking, even, going, even, braking, even, going, even, even, even, braking].join(';')}"/>` +
    `<path d="M59 -20L146 -38V2L59 -15Z" fill="url(#goliveBeam)">${set('visibility', 'hidden', coffee)}</path><g>${shift('0 0;0 -1.2', 0.3, enter, parked)}` +
    // Both of them hop to the beat once they are together.
    `<g>${hop}<g visibility="hidden">${set('visibility', 'visible', picked)}<g transform="translate(-51 -26) scale(5)"><g><animateTransform attributeName="transform" type="scale" values="${up.map(([, h]) => `1 ${h}`).join(';')}" keyTimes="${up.map(([t]) => share(t, picked, done + 0.55)).join(';')}" begin="${sec(picked)}" dur="${sec(done + 0.55 - picked)}"/>` +
    `<g transform="translate(0 -8)"><use href="#goliveClient"/><path d="M-1.6 0H0V3H-1.6ZM8 0H9.6V3H8Z" fill="${ORANGE}"/></g></g></g></g>` +
    // The driver keeps down before the singer too, cap and all, and stands up for the coffee.
    `<g transform="translate(4 -8) scale(4)"><g><animateTransform attributeName="transform" type="translate" values="0 0;2 -6;2 -4.5" begin="${sec(coffee)}" dur="0.4s" fill="freeze"/>` +
    `<g><animateTransform attributeName="transform" type="scale" values="1 1;1 0.76;1 0.76;1 1" keyTimes="0;0.2;0.8;1" begin="${ducks.map(sec).join(';')}" dur="0.7s"/><g transform="translate(0 -8)"><use href="#goliveClaude"/><path d="M-0.3 -1.1H8.3V-0.4H10V0.3H-0.3Z" fill="#2f6fe0"/></g></g></g></g></g>` +
    `<path d="M-61 -43H-1V-12H-61Z" fill="${AMBER}" stroke="#c98f2a" stroke-width="2.5"/><text x="-31" y="-18" font-size="27">TR${set('visibility', 'hidden', song.finaleAt)}</text><text x="-31" y="-19" ${fitted(51)} visibility="hidden">LIVE!${set('visibility', 'visible', song.finaleAt)}</text>` +
    `<path d="M1 -27H50Q60 -26 60 -17V-8H1Z" fill="${RED}"/><path d="M39 -27L36 -39" stroke="#bfe6ff" stroke-width="2.6"/><path d="M24 -26L31 -33M-62 -10H60" stroke="#0d0b12" stroke-width="3.4"/><circle cx="57" cy="-18" r="3.4" fill="#fff3b0"/>` +
    // Two cups that clink between them, one the other's mirror image, and a heart comes out.
    `<g visibility="hidden">${set('visibility', 'visible', coffee)}<g>${hop}<g id="goliveToast"><g><animateTransform attributeName="transform" type="rotate" values="0 8 -37;-16 8 -37;0 8 -37;0 8 -37" keyTimes="0;0.07;0.2;1" ${toast}<use href="#goliveCup" x="1" y="-51"/></g></g><use href="#goliveToast" transform="scale(-1 1)"/>` +
    `<g opacity="0"><animateTransform attributeName="transform" type="translate" values="0 -66;0 -90" ${toast}<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.06;0.14;0.5;0.8;1" ${toast}<use href="#heart" fill="#ff4f7b" transform="scale(1.2)"/></g></g></g></g>` +
    `<g id="goliveWheel"><circle cx="-40" cy="-9" r="9" fill="#0d0b12" stroke="#5a5a70" stroke-width="1.6"/><path d="M-45 -9H-35M-40 -14V-4" stroke="#d9d0e6" stroke-width="2.4"><animateTransform attributeName="transform" type="rotate" values="0 -40 -9;180 -40 -9" dur="0.4s" ` +
    `begin="${[enter, start, leave, back].map(sec).join(';')}" end="${[ready, halt, out, parked].map(sec).join(';')}" repeatCount="indefinite"/></path></g><use href="#goliveWheel" x="76"/></g>`
  )
}

// What goes by in front of the stage: the driver honks before he sets off, and
// answers while the light is red.
const street = (song: Song, today: Day) =>
  `<g font-family="${NEON}" font-weight="800" font-size="21" letter-spacing="1" text-anchor="middle" fill="#2b1c40">${client(song, today)}${lorry(song, today)}` +
  `${says(LORRY.gate + 24, 66, today.ready - 0.3, today.start + 0.1, 'BI-BIP!')}${says(LORRY.stop + 22, 89, today.ask + 1.5, today.ask + 4.2, 'È ROSSO!')}</g>`

// ---------- the client's phone for the singer's hand ----------

const PHONE = [
  '.........',
  '.........',
  '.........',
  '.R......R',
  '..RPPPPR.',
  '...PSSP..',
  '...PSSP..',
  '...PSSP..',
  '...PSSP..',
  '...PSSP..',
  '...PSSP..',
  '...PPPP..',
  '...PPBP..',
  '...PPPP..',
  '.........',
]
const PHONE_COLORS: Record<string, string> = { P: '#2b2b38', S: '#7dd3fc', B: '#8d8d9a', R: '#ffd166' }

export const GOLIVE: Scenery = {
  neon: ['GO-LIVE', 'PER TE ♥'],
  defs: DEFS,
  wall: landscape,
  prop: calendar,
  gadget: { pixels: PHONE, colors: PHONE_COLORS },
  backdrop: song => {
    const today = day(song)
    return today ? fireworks(song) + signs(song, today) : ''
  },
  overlay: song => {
    const today = day(song)
    return today ? street(song, today) : ''
  },
}
