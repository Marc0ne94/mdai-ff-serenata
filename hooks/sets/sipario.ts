import { short } from '../camera'
import { CHAOS, chaosAt } from '../chaos'
import type { Motion, Scenery } from '../draw'
import { EVER, GOLD, lap, list, move, NEON, ORANGE, sec, STAY, sung, through, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The scenery of «Opus 5.6», a night at the opera. The curtain goes up on a
// garden by night, all paint and cardboard, a sleepy moon on two strings. A
// sculptor in a hat of newspaper is at work on a marble Claude, his
// masterpiece, which in Italian is «capolavoro», from capo, the head, and
// lavoro, the work: on that word the head comes off and rolls to his feet, and
// on «da capo!», from the head, he puts it back upside down, then back to
// front, then right. On the drop the garden flies up from a golden sun, the
// statue dances on its pedestal with the sculptor on its head, a big 5, a point
// and a 6 land each on its syllable, and four little swans cross behind the
// band, arm in arm. «Dietro le quinte» the set turns round: bare wood, forty
// heads over it, and the four trades, each lit up by its word: who sews, who
// builds, who tries on hats, who sings in the shower. The slow air has a night
// of its own, a Claude playing the lyre on the moon. In the finale the forty
// are the choir; at the end the 6 turns into the word SEI, and an old theatre's
// hand comes down with TU on its cuff and points at the prompt under the stage:
// at whoever reads. At the right hangs the playbill, where a billposter pastes
// TE over the author's name, since the work is yours. In front the conductor on
// his podium: he throws the score in the air when a line does not come right,
// turns the pages back to start again, and in the finale is out of his mind,
// sheets flying over the band. A mask on a stick for the singer's hand.

// ---------- the set behind the band ----------

const ROPE = '#ca6'

// When the words call each thing of the set, or undefined if one is not there.
function cuesOf(song: Song) {
  const at = (word: string, nth = 0) => wordAt(song, word, nth) ?? NaN
  const thrice = (word: string) => [at(word), at(word, 1), at(word, 2)] as const
  const [drop = NaN, finale = NaN] = partsOf(song, 'drop').map(part => part.start)
  const cues = {
    up: at('si alza'), works: at('mi chiamo'), lit: at('vuol dire'), admires: at('non sempre'), wobbles: at('capolavoro'), falls: at('lavoro', 1), drops: at('ro…'),
    lifts: at('torna'), capo: thrice('da capo'), alive: drop, five: thrice('cinque'), point: thrice('punto'), six: thrice('sei'), swans: at('su il'),
    turns: at('dietro'), heads: at('siamo'), sews: at('cuce'), builds: at('monta'), sings: at('canta'), high: at('ta!'),
    night: at('sul car'), yours: at('tua'), finale, back: at('su il', 1), spins: [at('da capo', 3), at('da capo', 4)] as const, crash: at('più'), tu: at('tu!'),
  }
  return Object.values(cues).flat().some(Number.isNaN) ? undefined : { ...cues, beat: song.beat, end: song.outroAt }
}
type Cues = NonNullable<ReturnType<typeof cuesOf>>

// A drawing that comes down from above at some words, stops on them with a bounce,
// and stays for a while; then it is still there, or goes up again.
const LAND = 0.36
function lands(id: string, x: number, y: number, at: readonly number[], stays: number, attrs = '', more = '', then = y) {
  const when = [0, LAND, 0.46, 0.6, stays - 0.25, stays].map(t => short(t / stays, 3))
  return `<use href="#${id}" x="${x}" y="-240"><animate attributeName="y" values="-240;${y};${y - 14};${y};${y};${then}" keyTimes="${when.join(';')}" dur="${sec(stays)}" begin="${list(at, -LAND)}"${attrs}/>${more}</use>`
}

// How long what flies up on a drop takes to be gone, from its first beat.
const LEAVES = 0.28

// So many times over; and a pose after the other, as pixel art moves.
const times = (n: number) => ` repeatCount="${n}"`
const POSES = ' calcMode="discrete"'
const drawn = (values: string, dur: number, from: number, n: number, what = 'd') =>
  `<animate attributeName="${what}" values="${values}" dur="${lap(dur)}" begin="${sec(from)}"${times(n)}${POSES}/>`

// Seen, or not, from a second on, or between two.
const seen = (is: 'visible' | 'hidden', from: number, to?: number) =>
  `<set attributeName="visibility" to="${is}" begin="${sec(from)}"${to === undefined ? STAY : ` end="${sec(to)}"`}/>`

// A letter of a theatre's front: gilt with a dark edge, and bulbs along it.
const letter = (id: string, d: string, width: number, bulbs = '') =>
  `<g id="${id}"><path stroke="#521" stroke-width="${width + 5}" d="${d}"/><path stroke="#fb3" stroke-width="${width}" d="${d}"/>${bulbs && `<path stroke="#ffd" stroke-width="5" stroke-dasharray="${bulbs}" d="${d}"/>`}</g>`

// A Claude, its feet at (x, y), in cells of `u`; `siparioClaude` is its bare body.
const claude = (x: number, y: number, u: number) => `<use href="#siparioC" transform="translate(${x} ${y})scale(${u})"/>`

const SET_DEFS = `<clipPath id="siparioArch"><path d="M108 0H960V151H108z"/></clipPath>
<radialGradient id="siparioSun" cy="1" r="1"><stop stop-color="#a42"/><stop offset="1" stop-color="#412"/></radialGradient>
<radialGradient id="siparioSpot" cy=".509" r=".18"><stop offset=".49" stop-color="#0a0210" stop-opacity="0"/><stop offset=".56" stop-color="#0a0210" stop-opacity=".5"/><stop offset="1" stop-color="#0a0210" stop-opacity=".72"/></radialGradient>
<path id="siparioClaude" fill="${ORANGE}" d="M0 0h8v8h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1z"/><g id="siparioC"><use href="#siparioClaude" x="-4" y="-8"/><path d="M-3-7h1v1h-1zM2-7h1v1h-1z"/></g>
<path id="siparioTutu" fill="#fff" d="M-4-5.4H4L7-3.2 4-3.4 2-2.4 0-3-2-2.4-4-3.4-7-3.2z"/>
<marker id="siparioStar" overflow="visible"><use href="#sparkle" fill="#fea" transform="scale(1.4)"/></marker>
<marker id="siparioTree" overflow="visible"><path fill="#133" stroke="#6a8" d="M0 0q-9-2-8-20 1-22 8-38 7 16 8 38 1 18-8 20z"/></marker>
<marker id="siparioFlat" overflow="visible"><path fill="#5e4026" stroke="#a74" stroke-width="4" d="M-58 0H58V57H-58zL58 57M58 0L-58 57"/></marker>
${letter('sipario5', 'M12-22H-9V-2A14 14 0 1 1-12 16', 12, '0 8.8')}<circle id="siparioDot" cy="20" r="7" fill="#fb3" stroke="#521" stroke-width="2.5"/>${letter('sipario6', 'M9-21Q-13-20-13 8A13 14 0 1 0-10-1', 12, '0 8.8')}
${letter('siparioSei', 'M-1-15A8 10 0 1 0-9 0 8 11 0 1 1-18 14M21-22H10V22H21M10 0H19M35-22V22', 9, '0 7.4')}
<g id="siparioHand" stroke="#412" stroke-width="3"><path stroke="${ROPE}" d="M0 62V-99"/><path fill="#fff" d="M-26 104H28V146q0 22-9 22t-9-10q0 14-9 14t-9-12V208q0 10-9 10t-9-10V162q-18-4-18-26 0-12 9-14z"/><path d="M-10 116V134M3 116V132M15 116V134"/>
<path fill="#da4" d="M-32 60H32V106H-32z"/><path stroke="#512" stroke-width="7" d="M-22 71H-2M-12 71V96M6 71V87q0 9 8 9t8-9V71"/></g>`

// The garden by night, all paint and cardboard: a sleepy moon on two strings.
// It gives a little and, on the drop's first beat, flies up.
function garden(c: Cues) {
  return (
    `<g>${move('translate', '0 0;0 9;0 -170', 2 * LEAVES, c.alive - LEAVES, STAY)}<g id="siparioNight"><path fill="url(#night)" d="M108 0H960V151H108z"/>` +
    `<path stroke="${ROPE}" marker-mid="url(#siparioStar)" d="M126-9V34M240-9V44M312-9V72M446-9V88M622-9V30M738-9V70M868-9V40M936-9V84M0 0"/></g>` +
    `<path fill="#257" stroke="#8bd" stroke-width="2" d="M106 151V104q56-34 120-8t120 4 130-14 130 10 140-8 130 8 90-14V151z"/>` +
    `<path fill="#155" stroke="#7ca" stroke-width="2" d="M106 151V128q50-26 100-8t110 4 100-12 120 12 110-6 120 6 120-14 80 4V151z"/>` +
    `<path fill="none" marker-mid="url(#siparioTree)" d="M108 140h124l114-4 18 8 106-2 144 2 172-6 20 8 120-4 99 0"/>` +
    `<path stroke="#aad" stroke-width="4" d="M108 133H960"/><path stroke="#aad" stroke-width="18" stroke-linecap="butt" stroke-dasharray="4 8" d="M108 142H960"/>` +
    `<g transform="translate(806)"><g>${move('rotate', '-4;4;-4', 5, c.up, times(5))}<path fill="#fea" stroke="#b94" stroke-width="3" d="M-13 0V43M13 0V43M27 66a27 27 0 1 1 0-.1z"/>` +
    `<path fill="none" stroke="#642" stroke-width="3" d="M-16 61q5 5 10 0M6 61q5 5 10 0M-4 77q4 5 8 0"/></g></g></g>`
  )
}

// The golden sun behind it, which bursts out as the garden goes and then beats
// with the drum, its rays turning slowly, and the steps with the choir.
function sun(c: Cues) {
  const drops = list([c.alive, c.finale])
  const until = ` end="${list([c.turns, c.end])}"`
  return (
    `<path fill="url(#siparioSun)" d="M108 0H960V151H108z"/><g transform="translate(540 150)"><g>${move('scale', '.2;1.3;1', c.beat, drops)}` +
    `<circle r="250" fill="none" stroke="#fb4" stroke-width="500" stroke-linecap="butt" stroke-dasharray="49.09" opacity=".14">${move('rotate', '0;360', 48, drops, until + STAY)}<animate attributeName="opacity" values=".6;.5;.14" dur="1.8s" begin="${drops}"/></circle>` +
    `<circle r="84" fill="#eb4" stroke="${GOLD}" stroke-width="5">${move('scale', '1.07;1', c.beat, drops, until + EVER)}</circle></g></g><use href="#siparioCrowd" y="24"/>` +
    `<path fill="#712" stroke="#da4" stroke-width="2" d="M160 128H908V136H160zM134 136H934V144H134zM106 144H962V155H106z"/>`
  )
}

// The masterpiece on its pedestal, its name there in two pieces: CAPO on a brass
// plate, LAVORO in the stone. On its word the head comes off, bounces on the
// sculptor's hat and rolls to his feet; then the plate drops beside it, and what
// is left is LAVORO, work. «Da capo», from the head: he puts it back upside down,
// then back to front, then right, and the plate does as the head does. On the
// drop it is alive, and dances with him on its head. Its foot would show under the
// closed curtain, so it is there from when that goes up, and goes with its set.
function statue(c: Cues) {
  const { falls, wobbles, drops, lifts } = c
  const there = seen('visible', c.up, c.turns + HALF) + seen('visible', c.night + 1)
  const [one, two, three] = c.capo
  const moves = through('translate', [
    [falls, '0 -6.5'], [falls + 0.36, '-6.6 -2.6'], [falls + 0.58, '-5 -5'], [falls + 0.85, '-2 6'], [falls + 1.05, '-2.5 6'], [falls + 1.3, '-3 8.2'], [lifts, '-3 8.2'], [lifts + 0.4, '-7.4 -1'], [lifts + 0.85, '-7.4 -6'],
    [one, '-7.4 -6'], [one + 0.2, '0 -6.5'], [three, '0 -6.5'], [three + 0.17, '0 -12'], [three + 0.35, '0 -6.5'],
  ], '')
  const turns = through('rotate', [
    [wobbles, '0'], [wobbles + 0.15, '-7'], [wobbles + 0.35, '7'], [falls, '0'], [falls + 0.36, '-40'], [falls + 1.3, '-360'], [one, '-360'], [one + 0.2, '-180'], [two, '-180'], [two + 0.25, '0'], [three, '0'], [three + 0.35, '360'],
  ], '')
  const plate =
    `<g transform="translate(184 138)"><g>${through('translate', [[wobbles, '0'], [wobbles + 0.15, '-3'], [wobbles + 0.35, '3'], [falls, '0'], [drops, '0'], [drops + 0.3, '34 41'], [drops + 0.4, '34 35'], [drops + 0.5, '34 41'], [one, '34 41'], [one + 0.2, '0 0']], '')}` +
    `<g>${through('scale', [[one, '1 1'], [one + 0.2, '-1 -1'], [two, '-1 -1'], [two + 0.2, '-1 1'], [three, '-1 1'], [three + 0.2, '1 1']], '')}<path fill="${GOLD}" stroke="#a74" d="M-22-7.5H22V6.5H-22z"/><text y="4.6" fill="#521">CAPO</text></g></g></g>`
  return (
    `<g id="siparioStatue" visibility="hidden">${there}<path fill="url(#beamWhite)" opacity="0" d="M170 0h28l48 168h-124z"><animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.06;.95;1" dur="${sec(one - c.lit)}" begin="${sec(c.lit)}"/></path><path fill="#853" stroke="#532" stroke-width="2" d="M121 135h30v30h-30zl30 30m0-30l-30 30"/><path fill="#ccd" stroke="#99a" stroke-width="2" d="M144 124h80v6h-6v28h6v7h-80v-7h6v-28h-6z"/>` +
    `<g font-size="14"><text x="184" y="156" fill="#557">LAVORO</text>${plate}</g>` +
    `<g transform="translate(184 124)"><g>${move('scale', '1;-1 .94;1;-1 .94', 2 * c.beat, list([c.alive, c.finale]), times(16) + POSES)}<g transform="scale(6.5)" fill="#e9e6ee" stroke="#b9b4c6" stroke-width=".3">` +
    `<path d="M-4-4h-3v-3h1.4v1.5H-4zM4-4.5h1.6v3H4zM-4-5h8v5h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1z"/><path fill="#593" d="M0-3Q2.4-1.6 0-.2-2.4-1.6 0-3z"/>` +
    `<g transform="translate(0 -6.5)">${moves}<g>${turns}<path d="M-4-1.5h8v3h-8z"/><path fill="#7b4" stroke="#475" stroke-width=".2" d="M-.3-1q-1.7-.1-1.9-1.9 1.8.1 1.9 1.9M-1.8-.9q-1.7-.1-1.9-1.9 1.8.1 1.9 1.9M-3.3-.6q-1.7-.1-1.9-1.9 1.8.1 1.9 1.9M.3-1q1.7-.1 1.9-1.9-1.8.1-1.9 1.9M1.8-.9q1.7-.1 1.9-1.9-1.8.1-1.9 1.9M3.3-.6q1.7-.1 1.9-1.9-1.8.1-1.9 1.9"/>` +
    `<path fill="#213" stroke="#213" d="M-3-.4h1v1h-1zM2-.4h1v1h-1z">${seen('hidden', two + 0.12, three + 0.17)}</path></g></g></g>${sculptor(c)}</g></g></g>`
  )
}

// The sculptor, in a hat of newspaper: he works, chips flying on the beat, then
// steps down to admire, hands on his hips, until the head squashes him.
function sculptor(c: Cues) {
  const { admires, falls, lifts, alive, beat } = c
  const steps = through('translate', [
    [admires, '-48 10'], [admires + 0.3, '-50 43'], [lifts + 0.6, '-50 43'], [lifts + 0.75, '-48 -4'], [lifts + 0.9, '-48 10'], [alive, '-48 10'], [alive + 0.25, '-30 -80'], [alive + 0.45, '0 -58'],
  ])
  return (
    `<g transform="translate(-48 10)">${steps}<g transform="scale(4)">${move('scale', '4;5.4 2;3.6 4.8;4', 0.5, falls + 0.32)}<path fill="${ORANGE}" d="M-5.5-6h1.5v1.5h-1.5zM4-9h1.5v4H4z"><set attributeName="d" to="M-4-5h-2v1l2 2zM4-5h2v1l-2 2z" begin="${sec(admires)}" end="${sec(lifts)}"/></path>` +
    `<use href="#siparioC"/><path fill="#ffe" stroke="#777" stroke-width=".4" d="M-6-9.4L-4-7H4L6-9.4 3.4-9.6 0-13.2-3.4-9.6zM-4-8.7H4M-3-7.9H3"/>` +
    `<g transform="translate(4 -5.4)"><g id="siparioMallet">${move('rotate', '-60;30;-60', beat, list([c.works, c.builds], -0.2 * beat), ` keyTimes="0;.2;1"${times(8)}`)}<path fill="#b86" d="M-.4 0v-5H-2v-2.6h4V-5H.4v5z"/></g></g>` +
    `<path stroke="#eef" stroke-dasharray="0 99" d="M7-7l-4-8M7-7l2-9M7-7l-8-5M7-7l6-5"><animate attributeName="stroke-dashoffset" values="0;-10" dur="${lap(beat)}" begin="${sec(c.works)}"${times(8)}${STAY}/></path></g></g>`
  )
}

// «Da capo!», bigger each time, and an arrow that goes round the head.
function daCapo(c: Cues) {
  const [one] = c.capo
  return (
    `<g transform="translate(184 84)" visibility="hidden">${seen('visible', one, c.alive)}<g>${move('scale', '.8;1;1.2;1.2', c.alive - one, one, POSES)}` +
    `<path fill="none" stroke="${GOLD}" stroke-width="5" d="M-10-35A36 36 0 1 0 17-32M31-34L17-32 22-19">${move('rotate', '0;-360', 0.6, list(c.capo))}</path><text y="-42" font-size="19" fill="${GOLD}">DA CAPO!</text></g></g>`
  )
}

// 5 . 6 in lights: each slides down its rope and lands on its syllable. As the
// chandelier comes down in the chaos they shoot up, as if they were its weights.
function number(c: Cues) {
  const digit = (id: string, x: number, at: readonly [number, number, number]) => lands(id, x, 90, at.slice(0, 2), c.crash - at[1] + LAND, '', '', -240)
  return `<g transform="translate(406)" fill="none"><g>${move('scale', '1 1;-1 1;1 1', 0.6, list(c.spins))}<path stroke="${ROPE}" stroke-width="2" d="M-40 0V70M-5 0V99M34 0V70"/>${digit('sipario5', -40, c.five)}${digit('siparioDot', -5, c.point)}${digit('sipario6', 34, c.six)}</g></g>`
}

// The little swans: four in a row, arm in arm, across the steps and back, no
// more than three going by in a second, or where they pass would flicker.
function ballet(c: Cues) {
  const swan =
    `<path fill="${ORANGE}" d="M-7.4-6.6H7.4v1.3H-7.4zM-4-9.4h8v5.4h-8zM-3-4h1.1v4h-1.1zM1-4L6-2.4 5.6-1.3.6-3z"/><path d="M-2-8.4h1v1h-1zM3-8.4h1v1H3z"/><use href="#siparioTutu"/>` +
    `<path fill="#fff" d="M-4.4-8.8Q-5-11.4-1.6-11L0-10 1.6-11Q5-11.4 4.4-8.8z"/>`
  const crosses = (values: string, took: number, at: number) => `<animate attributeName="x" values="${values}" dur="${sec(took)}" begin="${sec(at)}"/>`
  return (
    `<marker id="siparioSwan" overflow="visible"><g transform="scale(4.2)">${move('scale', '4.2;-4.2 4.2', 2 * c.beat, list([c.swans, c.back]), times(4) + POSES)}${swan}</g></marker>` +
    `<path id="siparioFour" marker-mid="url(#siparioSwan)" d="M-258 126h65 62 62 62 65"/><use href="#siparioFour">${crosses('1160;107', c.turns + HALF - c.swans, c.swans)}${crosses('107;1160', 6, c.back)}</use>`
  )
}

// The forty who live behind the scenes, ten at a time from the word that counts
// them; in the finale they are the choir, with their red folders.
function crowd(c: Cues) {
  const ten = (x: number, y: number, i: number) =>
    `<use href="#siparioRow" x="${x}" y="44"><animate attributeName="y" values="44;${y - 6};${y}" dur="0.3s" begin="${sec(c.heads + 0.6 * i)}" fill="freeze"/></use>`
  return (
    `<defs><marker id="siparioVoice" overflow="visible"><g transform="scale(3.4)"><use href="#siparioC"/><path>${drawn('M-1-5h2v2h-2z;M-1-5h2v.5h-2z', c.beat / 2, c.finale, 64)}</path>` +
    `<path fill="#c23" stroke="#edc" stroke-width=".4" visibility="hidden" d="M0 0L-3.8-.8V-3.8L0-3 3.8-3.8V-.8L0 0V-3z">${seen('visible', c.finale)}</path></g></marker>` +
    `<path id="siparioRow" marker-mid="url(#siparioVoice)" d="M40 104h84 84 84 84 84 84 84 84 84 84 84"/><g id="siparioCrowd">${ten(0, -14, 0)}${ten(42, -14, 1)}${ten(21, 0, 2)}${ten(63, 0, 3)}</g></defs>`
  )
}

// Behind the scenes: the back of the flats, sandbags on their ropes, and the
// four trades, each lit up by its word, from left to right, the last two up over
// the players; the forty duck behind the flats to leave them the stage.
function backstage(c: Cues) {
  const place = (x: number, y: number, art: string) => `<g transform="translate(${x} ${y})">${art}</g>`
  // The one who sews a tutu, on its stand, with a needle as large as a sword.
  const sews =
    `<path stroke="#ca6" d="M28 0V-20M14 0H42"/><use href="#siparioTutu" transform="translate(28 -4)scale(5)"/><path fill="#f9b" d="M14-54h8l6 6 6-6h8l-4 24H18z"/>${claude(-22, 0, 5)}` +
    `<g>${move('translate', '0 0;0 22;0 0', c.beat, c.sews, times(9))}<path fill="none" stroke="#f34" stroke-width="3" d="M4-118Q62-134 44-38"/><path fill="none" stroke="#dee" d="M6-42V-104q-9-14 0-22 9 8 0 22"/><path fill="${ORANGE}" d="M-7-66H11v8H-2v26h-5z"/></g>`
  // The one who builds, high on a scaffold: the 6 goes up again, a blow on every beat.
  const builds =
    `<path stroke="#c96" d="M-52 2H58M-44 0V50M50 0V50M-44 50L50 4"/><use href="#sipario6" fill="none" transform="translate(40 -26)scale(.85)"/>${claude(-22, 0, 4.8)}` +
    `<path fill="#fc2" d="M-46-36h46q-2-15-22-15t-20 11z"/><use href="#siparioMallet" transform="translate(2 -20)rotate(45)scale(4.6)"/>`
  // The one who tries on one hat after the other, at the mirror with the bulbs.
  const tries =
    `<path fill="#8bd" stroke="#a62" stroke-width="10" d="M-30-72h60V0h-60z"/><path fill="none" stroke="#ffd" stroke-width="6" stroke-dasharray="0 12" d="M-30-72h60V0h-60z"/><path stroke="#def" d="M-22-42L-6-60M-22-26L8-60"/>${claude(0, -1, 5)}` +
    `<path transform="translate(0 -40)">${drawn('#fc3;#213;#c23', 3 * c.beat, c.sews, 3, 'fill')}${drawn('M-16 0V-14l8 6 8-9 8 9 8-6V0z;M-22 0v-4h9v-18h26v18h9v4z;M-26 4Q-16-24 0-24T26 4Q0-8-26 4z', 3 * c.beat, c.sews, 3)}</path>`
  // The one who sings under the shower, his tub hung from the ropes: at the high note the water stops in the air.
  const sings =
    `<path stroke="${ROPE}" stroke-width="2" d="M-33-9V-80M33-9V-80"/><path fill="#357" d="M-30-54h60V0h-60z"/><path fill="none" stroke="#bcd" d="M27 0V-51H2M-12-44H16"/>${claude(4, -2, 4)}<path d="M-1-20h10v7H-1z"/>` +
    `<path stroke="#9df" stroke-width="3" stroke-dasharray="7 6" d="M-15-38V-12M24-38V-12"><animate attributeName="stroke-dashoffset" values="0;-65" dur="${sec(c.high - c.sings)}" begin="${sec(c.sings)}" fill="freeze"/></path>` +
    `<path fill="#fff" d="M-35-11h70q-2 18-16 18h-38q-14 0-16-18z"/><path fill="#fd3" d="M-34-13q0-7 5-7 0-8 7-8t7 7l4 2-4 2q4 4 0 8z"/>`
  return (
    `<path stroke="#ba7" stroke-width="2" d="M232 0V58M330 0V46M612 0V60"/><path stroke="#ba7" stroke-width="13" d="M232 50v8M330 38v8M612 52v8"/>` +
    `<use href="#siparioCrowd"><animate attributeName="y" values="0;-5;44" dur=".4s" begin="${sec(c.sews - 0.5)}"${STAY}/></use>` +
    `<path marker-mid="url(#siparioFlat)" d="M46 95h122 122 122 122 122 122 122 122"/><text x="412" y="122" font-size="32" fill="#edb">RETRO${seen('hidden', c.builds)}</text>` +
    `<clipPath id="siparioLit"><rect height="170"><animate attributeName="width" values="250;520;860;960" dur="${sec(4 * (c.builds - c.sews))}" begin="${sec(c.sews)}" calcMode="discrete" fill="freeze"/></rect></clipPath>` +
    `<g clip-path="url(#siparioLit)" stroke-width="5"><path fill="url(#beamWhite)" d="M166 0l48 164h-96zM404 0l52 104h-104zM806 0l40 92h-80zM914 0l40 76h-80z"/>` +
    `${place(166, 164, sews)}${place(404, 104, builds)}${place(806, 92, tries)}${place(914, 70, sings)}</g>`
  )
}

// The slow air: the night comes down on its strings, with a Claude who plays the
// lyre, sitting on the moon. On the last drop it flies up.
function night(c: Cues) {
  return (
    `<g transform="translate(0 -180)">${through('translate', [[c.night, '0 -180'], [c.night + 0.9, '0 0'], [c.finale - LEAVES, '0 0'], [c.finale, '0 9'], [c.finale + LEAVES, '0 -180']])}<use href="#siparioNight" transform="scale(1 1.12)"/>` +
    `<g transform="translate(164)"><g>${move('rotate', '-3;3;-3', 6, c.night, times(2))}<path fill="#fea" stroke="#db5" stroke-width="2" d="M-20 0V48M12 0V36M14 36A46 46 0 1 0 42 104 38 38 0 1 1 14 36z"/>` +
    `${claude(12, 116, 4)}<path fill="none" stroke="${GOLD}" stroke-width="3" d="M28 88q-4 16 6 18t10-18M26 92H46M33 92V104M39 92V104"/></g></g></g>`
  )
}

// The two times the lights go down but for a spot, and when they are up again: for
// who pastes the strip on the playbill, and for the last words. The red button's
// light goes down with them.
const DARK = ' keyTimes="0;.12;.93;1"'
const darkness = (c: Cues) => [[c.yours - 3.4 * c.beat, c.finale + 0.3 * c.beat], [c.five[2] - 0.5, c.end + 0.5]] as const
function dims(song: Song) {
  const c = cuesOf(song)
  return c ? darkness(c).map(([from, to]) => `<animate attributeName="opacity" values="1;.35;.35;1"${DARK} dur="${sec(to - from)}" begin="${sec(from)}"/>`).join('') : ''
}

// The set, front and back: on «dietro» it turns round, like a card.
const HALF = 0.3
function set(song: Song) {
  const c = cuesOf(song)
  if (!c) return ''
  const turned = (is: 'visible' | 'hidden') => seen(is, c.turns + HALF, c.night + 1)
  return (
    `<g font-family="${NEON}" font-weight="800" text-anchor="middle" stroke-linecap="round">${crowd(c)}<g transform="translate(534)"><g>${move('scale', '1 1;0 1;1 1', 2 * HALF, c.turns)}<g transform="translate(-534)">` +
    `<g id="siparioBack" visibility="hidden">${turned('visible')}${backstage(c)}</g>` +
    `<g>${turned('hidden')}<g clip-path="url(#siparioArch)">${sun(c)}${ballet(c)}${number(c)}</g>${garden(c)}${statue(c)}${daCapo(c)}</g>` +
    `</g></g></g>${night(c)}</g>`
  )
}

// Its last words, in front of the band, all lights down but a spot on the singer:
// 5, the point and the 6 land once more, each on its syllable, and the 6 turns into
// the word SEI, you are (two drawings, one seen after the other: the desktop app lets
// no animation change an href); then an old theatre's hand comes down to say who, pointing
// at the prompt under the stage. When the song is over the lights go down again, and
// this is what stays; the red button puts them on for as long as its chaos lasts.
function you(song: Song) {
  const c = cuesOf(song)
  if (!c) return ''
  const [five, six, over] = [c.five[2], c.six[2], song.duration]
  const [, [from, until]] = darkness(c)
  const turns = six + c.beat / 2
  const veil = [[from, 0], [from + 0.7, 1], [until - 0.7, 1], [until, 0], [over - 1.5, 0], [over, 0.8]] as const
  const flip = move('scale', '1 1;0 1;1 1', 0.3, turns - 0.15)
  const last = (id: string, x: number, at: number, more = '') => `<g transform="translate(${x} 92)scale(1.15)">${lands(id, 0, 0, [at], 3, STAY, more)}</g>`
  return (
    `<path fill="url(#siparioSpot)" opacity="0" d="M0-390H1080V690H0z"><animate attributeName="opacity" values="${veil.map(([, dark]) => dark).join(';')}" keyTimes="${veil.map(([t]) => short((t - from) / (over - from), 3)).join(';')}" dur="${sec(over - from)}" begin="${sec(from)}"${STAY}/>` +
    `<animate attributeName="opacity" values="0;-1;-1;0" keyTimes="0;.04;.95;1" dur="${CHAOS}s" begin="${chaosAt(song)(0)}" additive="sum"/></path>` +
    `<g fill="none" stroke-linecap="round">${last('sipario5', 366, five)}${last('siparioDot', 401, c.point[2])}` +
    last('sipario6', 440, six, flip + seen('hidden', turns)) + last('siparioSei', 440, six, flip + seen('hidden', 0, turns)) +
    `${lands('siparioHand', 638, 0, [c.tu], 3, STAY, move('translate', '0 0;0 7;0 0', 2 * c.beat, c.tu + 1, EVER))}</g>`
  )
}

// ---------- the playbill, the conductor and his score ----------

// A page of the score; and what an arm lying along the x axis holds, a baton and
// over it a baguette: the baton is seen when the hand is given a stroke, the
// bread when the hand is visible.
const SCORE_DEFS =
  `<g id="siparioHeld" stroke-linecap="round"><path visibility="visible" stroke-width=".5" d="M-4 0h-6"/><path stroke="#b8742e" stroke-width="2.1" d="M-4 0h-7"/><path stroke="#e6ae5c" stroke-width="1.5" d="M-4-.2h-7"/><path stroke="#fbe6b4" stroke-width=".5" d="M-4.6.4l.9-1M-6.4.4l.9-1M-8.2.4l.9-1M-10 .4l.9-1"/></g>` +
  `<g id="siparioPage"><path fill="#fff8e4" d="M-7-9H7V9H-7z"/><path stroke="#5a1222" d="M-5-5H5M-5-2H5M-5 3H5M-5 6H5M-2-7v4M3 1v4"/></g>`

// The moments the conductor waits for: where each part starts, and the end. What a
// song has not never comes: it is hours after it.
const NEVER = 1e4
function startsOf(song: Song) {
  const [verse = NEVER, behind = NEVER] = partsOf(song, 'verse').map(part => part.start)
  const [again = NEVER, slow = NEVER] = partsOf(song, 'break').map(part => part.start)
  const [drop = NEVER, finale = NEVER] = partsOf(song, 'drop').map(part => part.start)
  return { verse, again, drop, behind, slow, finale, end: song.outroAt }
}

// From a moment of the song on, the poses of a limb, each so many beats later.
type Act = readonly [from: number, ...poses: (readonly [beats: number, pose: number])[]]

// What it does through the whole song: straight from each pose to the next, or,
// in steps, keeping each until the next. Counted over 200 beats, more than there
// are: a beat is then a short number.
function acted(song: Song, type: Motion, acts: readonly Act[], steps = '') {
  const poses = acts.filter(([from]) => from < NEVER).flatMap(([from, ...all]) => all.map(([beats, pose]) => [from / song.beat + beats, pose] as const))
  const whole = [...poses, [200, poses.at(-1)?.[1] ?? 0] as const]
  return move(type, whole.map(([, pose]) => pose).join(';'), 200 * song.beat, 0, ` keyTimes="${whole.map(([beats]) => short(beats / 200, 4)).join(';')}"${steps}`)
}

// ---- the playbill ----

// The bill of the evening, printed from wood type on cream paper, crooked, a
// corner of it loose, the author's name the largest thing on it. In the slow air a
// light comes up on it, and the name is underlined as it is sung; then on the word
// a strip is slapped over it, dripping with paste: the opera is by TE. In the
// finale it glows.
function playbill(song: Song) {
  const { slow, finale } = startsOf(song)
  const line = (y: number, size: number, width: number, text: string, rest = '') => `<text y="${y}" font-size="${size}" textLength="${width}"${rest}>${text}</text>`
  const paper = 'd="M-48-43H36L48-31V43H-48z"'
  const underline = sung(song, 'nome mio').map(at => `<rect x="-43" y="35" width="0" height="4" fill="#b01c34"><animate attributeName="width" to="86" dur="1.1s" begin="${sec(at)}" fill="freeze"/></rect>`)
  const strip = sung(song, 'tua').map(
    at =>
      `<g transform="translate(0 22) rotate(-4)"><path stroke="#fbf6ea" stroke-width="3.6" stroke-linecap="round"><animate attributeName="d" values="M-30 9v1M-9 9v1M24 9v1;M-30 9v9M-9 9v12M24 9v7" dur="2.5s" begin="${sec(at)}" fill="freeze"/></path>` +
      `<g transform="scale(0)">${move('scale', '2;1', 0.15, at - 0.15, STAY)}<path fill="#c8102e" d="M-47-16H47V16H-47z"><animate attributeName="fill" values="#c8102e;#ff5a3c;#c8102e" dur="${sec(2 * song.beat)}" begin="${sec(finale)}"${EVER}/></path>` +
      `<path stroke="#fff" stroke-width="2" d="M-47-13H47M-47 13H47"/>${line(11.5, 33, 50, 'TE!', ' fill="#fff"')}</g></g>`,
  )
  return (
    `<g transform="translate(654 59) rotate(-2.5)" text-anchor="middle" font-family="${NEON}" font-weight="700" fill="#5a1222"><path fill="#f2e3bd" ${paper}/>` +
    `<path fill="#c9b48a"><animate attributeName="d" values="M36-43l12 12-11-2z;M36-43l12 12-5-7z;M36-43l12 12-11-2z" dur="2.6s"${EVER}/></path><path stroke="#5a1222" d="M-42-28h84M-42-1h16M26-1h16"/>` +
    `${line(-31, 13, 74, 'GRAN GALA')}${line(-9, 23, 82, 'OPUS 5.6', ' fill="#b01c34" lengthAdjust="spacingAndGlyphs"')}${line(4, 15, 46, 'opera di', ' font-family="serif" font-style="italic" lengthAdjust="spacingAndGlyphs"')}${line(31, 33, 86, 'CLAUDE', ' lengthAdjust="spacingAndGlyphs"')}${underline.join('')}` +
    `<path fill="#16060c" opacity=".4" ${paper}><animate attributeName="opacity" values=".4;0;0;.4" keyTimes="0;.12;.9;1" dur="${sec(finale - slow)}" begin="${sec(slow)}"/></path>${strip.join('')}</g>`
  )
}

// The billposter, in blue overalls and a cap: he comes down on his plank before
// the column, with a bucket and a long brush, wets the name, slaps the strip on
// it, salutes, goes up again. Meanwhile the lights go down on all but him, the
// bill and the singer, each in the round of a spotlight.
function billposter(song: Song) {
  const c = cuesOf(song)
  if (!c) return ''
  const { yours: at } = c
  const [[from, until]] = darkness(c)
  return (
    `<path fill="#0a0418" fill-rule="evenodd" opacity="0" d="M0-20H1200V260H0zM918 68a90 90 0 1 0 180 0a90 90 0 1 0-180 0zM463 170a82 82 0 1 0 164 0a82 82 0 1 0-164 0z"><animate attributeName="opacity" values="0;.55;.55;0"${DARK} dur="${sec(until - from)}" begin="${sec(from)}"/></path>` +
    `<g transform="translate(944 -20)"><g>${move('translate', '0 0;0 132;0 132;0 0', 9 * song.beat, at - 4 * song.beat, ' keyTimes="0;.16;.86;1"')}` +
    `<path stroke="#c9a36a" stroke-width="2" d="M-26 0v-150M28 0v-150"/><path fill="#8a5a2e" d="M-31 0h64v5h-64z"/><path fill="#c9d3e0" d="M20-10h13l-2 10h-9z"/><g transform="translate(-20 -38.4) scale(4.8)"><use href="#siparioClaude"/>` +
    `<path fill="#3b6fd4" d="M0 4h8v2.2H0zM1 2.8h1v2H1zM6 2.8h1v2H6zM-.3-1.6h8.6V.3H-.3zM6-.4h4v.7H6z"/><path d="M1 1.1h1v1H1zM6 1.1h1v1H6z"/><g transform="translate(8 3)">` +
    `<g transform="rotate(-100)">${move('rotate', '-100;16;-18;16;-70;4;-70;-100', 3.5 * song.beat, at - 2.5 * song.beat)}<path stroke="#c9a36a" stroke-width=".7" d="M1 0h10"/><path stroke="${ORANGE}" stroke-width="1.3" d="M-.5 0h3"/><path fill="#fff" d="M10-2.4h2.6v4.8H10z"/></g></g></g></g></g>`
  )
}

// ---- the conductor ----

// His faces hang in a row out of sight, off the left of the stage, each so far
// along it; the one he makes is pulled in.
const [AWAKE, SHUT, CROSS, STARTLED, MAD] = [0, 150, 300, 450, 600] as const
// The thick strokes of each and the thin ones, from where they start.
const FACES = [
  { at: AWAKE, thick: [1, '1.8h1m4 0h1'], thin: [0.7, '.9h1.6m3.4 0h1.6m-4.3 2.2h2'] },
  { at: SHUT, thick: [1, '0'], thin: [0.8, '1.9h1.4m3.6 0h1.4m.1-1.2h-1.6m-3.4 0h-1.6m2.1 2l.5.5h1.4l.5-.5'] },
  { at: CROSS, thick: [1, '1.9h1m4 0h1'], thin: [0.4, '.6l2 .8m3.2 0l2-.8m-5 2.8l.5-.5h1.8l.5.5'] },
  { at: STARTLED, thick: [0.9, '1.6h.6v.6h-.6zm5 0h.6v.6h-.6zm-2.3 1.6h.8'], thin: [0.7, '.5h1.6m3.4 0h1.6'] },
  { at: MAD, thick: [1, '1.8h1.1m3.8 0h1.1m-4.6 1.4h3.2'], thin: [0.5, '1.1l1.7-.6m3.6 0l1.7.6'] },
] as const

// He frowns while they tune, shakes his head at the verse that does not come
// right, weeps with his eyes closed in the slow air, and at the end is startled
// by each chord he did not expect.
function faces(song: Song) {
  const { verse, again, drop, behind, slow, finale, end } = startsOf(song)
  const made: Act[] = [
    [0, [0, CROSS], [2.4, AWAKE], [4.4, CROSS], [6.6, SHUT]],
    [verse, [0, AWAKE], [4, CROSS], [6.6, AWAKE], [16, SHUT], [18, AWAKE], [30, SHUT]],
    [again, [0, CROSS - 0.7], [0.3, CROSS + 0.7], [0.6, CROSS - 0.7], [0.8, STARTLED], [2.4, CROSS]],
    [drop, [0, MAD], [1, STARTLED], [3.2, MAD]],
    [behind, [0, AWAKE], [1.8, SHUT], [5.2, AWAKE]],
    [slow, [0, SHUT], [15, CROSS]],
    [finale, [0, MAD]],
    [end, [0, CROSS], [2.6, SHUT], [4, STARTLED], [5, CROSS], [5.6, SHUT], [7, STARTLED], [8, MAD], [8.8, SHUT], [14, MAD]],
  ]
  const strokes = (which: 'thick' | 'thin') => FACES.map(({ at, [which]: [x, d] }) => `M${short(x - at)} ${d}`).join('')
  return (
    `<g stroke="#1a0f14" fill="none">${acted(song, 'translate', made, ' calcMode="discrete"')}<path d="${strokes('thick')}"/><path stroke-width=".45" d="${strokes('thin')}"/></g>` +
    `<path fill="#9fe4ff"><animate attributeName="d" values="M1.5 2.2q-.4.5 0 .7t0-.7z;M1.5 3.4q-1 1.4 0 1.8t0-1.8z" dur="1.8s" begin="${list([4.6, 9, 12].map(beats => slow + beats * song.beat))}"/></path>`
  )
}

// What goes on for as long as he is out of his mind: through both drops, but for
// the time it takes him in the first to find something to conduct with.
function madly(song: Song, type: Motion, values: string, beats: number) {
  const { drop, behind, finale, end } = startsOf(song)
  return move(type, values, beats * song.beat, list([drop + 5 * song.beat, finale]), ` end="${list([behind, end])}"${EVER}`)
}

// What both his arms do, straight out at 0 and up at 90. He leafs through the
// score, taps the stand, and goes up with the roll of the kettledrums; he tears
// his hair, throws the score away, turns the pages back with large sweeps; he
// looks behind him for another baton. At the end he cuts each chord, and puts
// his arms down after it, as it must have been the last.
function arm(song: Song) {
  const { verse, again, drop, behind, slow, end } = startsOf(song)
  const both: Act[] = [
    [0, [0, -12], [0.8, 16], [1.6, -12], [4.4, -12], [5, 38], [5.5, -8], [5.625, 14], [5.75, -8], [5.875, 14], [6, -8], [6.6, 0], [7.8, 85]],
    [verse, [0, 0]],
    [again, [0.4, 0], [0.8, 78], [1.2, 50], [1.6, 78], [2.3, -25], [2.6, 88], [3.4, 88], [4, -30], [4.4, 85], [5, -30], [5.4, 85], [6, -30], [7.8, 88]],
    [drop, [0.2, -45], [0.8, 85], [1.8, 85], [2.2, -75], [2.8, -75], [3.2, 85]],
    [behind, [0, 0]],
    [slow, [0, 0], [4, 92], [8, 0], [12, 92], [14.6, 0], [15.2, -75], [16, 85]],
    [end, [0, 15], [0.8, 85], [1, 15], [1.8, 85], [2, 15], [2.8, -50], [4, -50], [4.2, 95], [4.8, 85], [5, 15], [5.8, -50], [7, -50], [7.2, 95], [7.8, 60], [8, 85], [8.4, 85], [9, -55], [14, -55], [14.4, 95], [15.2, 15]],
  ]
  return (
    `<defs><g id="siparioArm"><g>${acted(song, 'rotate', both)}${madly(song, 'rotate', '95;0;80;-20;105;10;90;-15;95', 4)}<use href="#siparioHeld"/>` +
    `<g stroke="none" visibility="visible"><path fill="#1c1424" d="M.6-.9h-3v1.8h3z"/><path fill="#fff" d="M-1.9-1.05h-.6v2.1h.6z"/><path fill="${ORANGE}" d="M-2.5-1h-1.9v2h1.9z"/></g></g></g></defs>`
  )
}

// How the arm without the baton differs from the other: it scratches his head,
// puts a finger to his lips, brings the curtain up, presents the singer, covers
// his face, takes a bottle and drinks, waves goodbye.
function freeHand(song: Song): Act[] {
  const { verse, again, behind, slow, end } = startsOf(song)
  const on = (word: string, ...poses: (readonly [number, number])[]) => sung(song, word).map((at): Act => [at, ...poses])
  return [
    [0, [0, -50], [2.6, -50], [3, 140], [3.4, 118], [3.8, 140], [4.4, -50], [6.6, -50], [7.8, 0]],
    [verse, [0.4, -55]],
    ...on('silenzio', [-0.6, -55], [0, -180], [2.6, -180], [3.2, -55]),
    ...on('si alza', [0, -55], [2.2, 80], [4, -55]),
    ...on('mi chiamo', [0, -55], [0.6, 6], [4, 6], [4.6, -55]),
    [again, [-2.4, -55], [-1.8, 158], [-0.4, 158], [0.2, 0]],
    [behind, [0, 0], [0.6, -75], [1.4, -75], [2, 128], [3, 142], [3.6, 128], [4.6, 142], [5.2, -75], [6, -55]],
    [slow, [-1, -55], [0, 0]],
    [end, [14.4, 0], [15.2, 70], [15.8, 40], [16.6, 75]],
  ]
}

// The stand and the podium, in cells, the floor at 0. A page turns as he looks
// for his place, and again at each «da capo»; three strokes show where the baton
// taps.
const stand = (song: Song) =>
  `<path fill="#fff8e4" d="M-8-6.2l-2.8-.8v-2.6l2.8.8 2.8-.8V-7z"/><path stroke="#8a5a1c" stroke-width=".4" d="M-8 0v-8.8M-9.4-.2h2.8M-10.3-8.6l1.7.5M-5.7-8.6l-1.7.5"/>` +
  `<path fill="#fff"><animate attributeName="d" values="M-8-6.2v-2.6l-3-.8v2.6z;M-8-6.2v-2.6l-.5-1.6v2.6z;M-8-6.2v-2.6l3-.8v2.6z" dur=".36s" begin="${list([0.4 * song.beat, 1.4 * song.beat, ...sung(song, 'da capo')], 0.1)}"/></path>` +
  `<path fill="#d9a441" d="M-11-7l3 .8 3-.8v1l-3 .8-3-.8z"/><path fill="#8a1426" d="M-5.2-2.6h10.4V0h-10.4z"/><path fill="#d9a441" d="M-5.8-3.1H5.8v.7H-5.8zM-5.6-.5H5.6V0H-5.6zM0-2.1l.8.8-.8.8-.8-.8z"/>` +
  `<path stroke="#ffd166" stroke-width=".5"><set attributeName="d" to="M-13-9l-1-2M-14-7h-2M-13-5l-1 2" begin="${list([5.5, 5.75, 6].map(beats => beats * song.beat))}" dur=".1s"/></path>`

// The conductor, on his podium in front of the curtain: tails, a white tie, no
// wig but a shock of white hair, which does not keep up with him when he hops. At
// the first drop the baton flies out of his hand and he goes on with what he
// finds, a baguette; in the last he has two. Every chord of the end he takes for
// the last, bows, and is caught by the next; then he throws the bread to the house.
function conductor(song: Song) {
  const { beat, bar } = song
  const { verse, again, drop, behind, slow, finale, end } = startsOf(song)
  const flights = list([drop + beat, end + 14.4 * beat])
  const visible = (when: string) => `<set attributeName="visibility" to="visible" ${when}/>`
  const hand = (acting: string, holds: string) => `<g>${acting}<use href="#siparioArm" visibility="hidden">${holds}</use></g>`
  const hush = sung(song, 'silenzio').map(at => `<text x="-99" y="-13" font-family="serif" font-style="italic" font-weight="700" font-size="3.8" fill="#fff" stroke="#3a0612" stroke-width=".8" paint-order="stroke">Sst!<set attributeName="x" to="-13.5" begin="${sec(at)}" dur="${sec(2.4 * beat)}"/></text>`)
  return (
    `${arm(song)}<g transform="translate(322 545) scale(14)">${stand(song)}${hush.join('')}<g transform="translate(0 -3.1)">` +
    `<g>${move('scale', '1;1.06 .66;1.06 .66;1 1.1;1', 2, list([end + 2.6 * beat, end + 5.6 * beat, end + 2 * bar + 0.2, end + 2 * bar + 2.3]), ' keyTimes="0;.3;.72;.88;1"')}${move('scale', '1 1.35;1 .9;1;1', 1, list([end + 4 * beat, end + 7 * beat]))}` +
    `<path fill="#f4f1ea" d="M-5.4-4.8l-2 .2 1.2-1.6-1.8-1 2-.6-1.4-1.8 2.4.4-.4-2.2 2.2 1.4 1-2.4 1.4 2 1.4-2.4.8 2.4 2-1.8.2 2.4 2.2-1.2-.8 2.2h2.4l-1.6 1.6 2 1.4h-2.4l1 1.6-2.4-.6z"/>` +
    `<g>${madly(song, 'translate', '0 0;0 -2;0 0', 1)}<g transform="translate(-4 -8)"><path fill="#120c18" d="M-.5 5l-.8 3.7L2 7.6V5zM8.5 5l.8 3.7L6 7.6V5z"/><use href="#siparioClaude"/><path fill="#1c1424" d="M-.3 3.8h8.6v2.5H-.3z"/><path fill="#fff" d="M3 3.8h2L4 6.1zM4 4.4L2 5.2V3.6zM4 4.4l2-.8v1.6z"/>${faces(song)}` +
    `<g transform="translate(0 3)">${hand(move('rotate', '-8;30;12;38;4;44;24;72;-8', bar, list([verse, behind]), ` end="${list([again, slow])}"${EVER}`), `<set attributeName="stroke" to="#fff6dc" end="${sec(drop + beat)}"/>${visible(`begin="${sec(drop + 3 * beat)}" end="${sec(end + 14.4 * beat)}"`)}`)}</g>` +
    `<g transform="translate(8 3) scale(-1 1)">${hand(`${acted(song, 'rotate', freeHand(song))}<path fill="#2f8f5b"><set attributeName="d" to="M-5-3h2.4V1H-5zM-4.2-5h.8v2h-.8z" begin="${sec(behind + beat)}" end="${sec(behind + 5.4 * beat)}"/></path>`, visible(`begin="${sec(finale)}"`))}</g>` +
    `</g></g></g></g><g transform="translate(0 -99)"><animateMotion path="M-4 84q-14-42-28 26" dur="1.6s" begin="${flights}"/><g>${move('rotate', '0;1260', 1.6, flights)}<use href="#siparioHeld" x="7" stroke="#fff6dc" visibility="hidden">${visible(`begin="${sec(slow)}"`)}</use></g></g></g>`
  )
}

// ---- the score ----

// The score he throws away at «torna», and again as each drop comes in: the
// pages fly up from him and come down over the stage, swinging, and through the
// last drop a few go on falling. Two pages, seen four times; they wait above the
// stage, out of sight.
function sheets(song: Song) {
  const { drop, finale } = startsOf(song)
  const thrown = [...sung(song, 'torna'), drop, finale]
  const page = (path: string, beats: number, at: readonly number[]) =>
    `<g><animateMotion path="M0 1e3${path}" dur="${sec(beats * song.beat)}" begin="${list(at)}"/><g>${move('rotate', '20;-25;30;-30;25;-20', beats * song.beat, list(at))}<use href="#siparioPage"/></g></g>`
  const falls = [1, -0.6, 1.4, -0.3].map(wide => `<use href="#siparioFall" transform="translate(430 -870) scale(${wide} 1)"/>`)
  return `<defs><g id="siparioFall">${page('c30-62 120-46 200-34s130 60 160 175', 4.5, thrown)}${page('c20-58 110-52 170-38s90 90 60 180', 5.5, [...thrown, ...[1, 2, 3].map(i => finale + 2 * i * song.bar)])}</g></defs>${falls.join('')}`
}

export const SIPARIO: Scenery = {
  neon: ['OPUS 5.6', 'SEI TU!'],
  defs: `<defs>${SET_DEFS}${SCORE_DEFS}</defs>`,
  wall: playbill,
  prop: conductor,
  backdrop: set,
  overlay: song => billposter(song) + sheets(song) + you(song),
  dims,
  // A golden mask with its fan of plumes, on a stick, for a night at the opera.
  gadget: {
    pixels: [
      '....R....',
      '.R.RPR.R.',
      'RPRRPRRPR',
      'RPPRPRPPR',
      '.RPPPPPR.',
      'GGLLLLLGG',
      'GKKKGKKKG',
      'GGKGLGKGG',
      '.GGGLGGG.',
      '..GG.GG..',
      '....W....',
      '....W....',
      '....W....',
      '....W....',
      '....W....',
    ],
    colors: { G: '#ffd166', L: '#fff1c4', K: '#3a1014', W: '#8a5a2b', R: '#c8102e', P: '#f4f1ea' },
  },
}
