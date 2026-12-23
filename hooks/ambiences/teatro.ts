import { short } from '../camera'
import { CHAOS, chaosAt } from '../chaos'
import type { Ambience, At, Chaos, Motion } from '../draw'
import { beatOf, blocks, box, dropLights, EVER, FONT, GOLD, HEIGHT, lap, lineAt, list, move, NEON, ORANGE, sec, SKIN, STAY, toggle, track, WIDTH, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The theatre ambience, for the album Opera prima: an opera house on a gala
// night, seen from its stalls. The arch in gold, the boxes at both sides of it,
// the first rows in front; the Claudes in powdered wigs, playing the opera's
// instruments.

// The arch: the stage is inside it, the boxes outside.
const ARCH = { left: 112, right: 956 } as const

// When the curtain goes up: as the words say so, or before the band comes in. And
// when the house falls silent: on the word, or in good time for that.
const opensAt = (song: Song) => lineAt(song, 'sipario') ?? Math.max(song.beat, (song.bassAt ?? 2 * song.bar) - 0.5)
const hushAt = (song: Song) => wordAt(song, 'silenzio') ?? Math.max(opensAt(song) / 2, opensAt(song) - 4 * song.beat)

// The chaos, second by second: the high note, what it shakes loose, and who runs.
// All gone in six: the last words of the song are left alone on the stage.
const NOTE = [0.9, 3.6] as const
const FALL = 2.6
const ELEPHANT = [3.1, 5.6] as const

// ---------- the house ----------

// What the house is made of, and a Claude's back in the dark of it, which the
// stage lights only at the top.
const HOUSE = {
  gold: '#d9a441', brass: '#8a5a1c', velvet: '#8a1426', fold: '#b01c34', shade: '#4a0a18', dark: '#22080f',
  powder: '#f4f1ea', grey: '#cfc8dc', back: '#97513f', arm: '#b5664c', lit: '#f0a883',
} as const

// A line and, where it has no length, a dot as wide as it.
const drawn = (d: string, color: string, width: number, rest = '') => `<path d="${d}" stroke="${color}" stroke-width="${width}"${rest}/>`
const HOLLOW = ' fill="none"'
const DOTS = ' stroke-linecap="round"'

// The front of a box: drapes tied back at both sides, a velvet parapet between
// two gilded rails, garlands and rosettes on it.
const BOX_FRONT =
  `<path d="M2 58H21Q20 82 8 94L15 106H2zM110 58H91Q92 82 104 94L97 106H110z" fill="${HOUSE.velvet}"/>` +
  drawn('M12 60Q12 80 5 92M100 60Q100 80 107 92', HOUSE.shade, 2.4, HOLLOW) + drawn('M1 94H12M100 94H111', HOUSE.gold, 3.6) +
  `<path d="M0 104H112V148H0z" fill="#6d1020"/>` + drawn('M0 106H112M0 147H112', HOUSE.gold, 5) +
  drawn(`M4 114q${'13 26 26 0 '.repeat(4)}M30 114v15M56 114v15M82 114v15`, HOUSE.gold, 2.6, HOLLOW) + drawn('M4 114H109', GOLD, 8, `${DOTS} stroke-dasharray="0 26"`)

// A footlight: a gilded shell and the light that goes up from it.
const SHELL =
  `<ellipse cx="23" cy="48" rx="23" ry="40" fill="url(#teatroCandle)"/><path d="M11 50C9 38 37 38 35 50z" fill="${HOUSE.gold}"/>` +
  drawn('M23 50V42M17 50L15 44M29 50L31 44', HOUSE.brass, 1.6)

const HOUSE_DEFS = `<linearGradient id="teatroWall" x2="0" y2="1"><stop stop-color="#16060c"/><stop offset="1" stop-color="#3a0f1c"/></linearGradient>
<linearGradient id="teatroFloor" x2="0" y2="1"><stop stop-color="#5a3420"/><stop offset="1" stop-color="#2a150f"/></linearGradient>
<linearGradient id="teatroBeamGold" x2="0" y2="1"><stop stop-color="#ffd98a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></linearGradient>
<linearGradient id="teatroBeamRose" x2="0" y2="1"><stop stop-color="#ff8fa0" stop-opacity="0.55"/><stop offset="1" stop-color="#ff8fa0" stop-opacity="0"/></linearGradient>
<radialGradient id="teatroCandle"><stop stop-color="#ffc06a" stop-opacity="0.6"/><stop offset="1" stop-color="#ffb65c" stop-opacity="0"/></radialGradient>
<pattern id="teatroShell" width="46" height="50" patternUnits="userSpaceOnUse" x="194" y="174">${SHELL}</pattern>
<g id="teatroFront">${BOX_FRONT}</g>
<g id="teatroSeat"><path d="M-5.2 9V5.2Q-5.2 3.6-3.6 3.6H3.6Q5.2 3.6 5.2 5.2V9z" fill="#5f0e1c" stroke="#a9782c" stroke-width=".5"/><circle cy="3.6" r=".8" fill="${HOUSE.gold}"/></g>
<path id="teatroSay" d="M0 0L-5-8H-23V-27H23V-8H4z" fill="#fff"/>`

// The evening as the house lives it: when it falls silent, the drops, the slow
// air, the two silences somebody takes for the end, and the end.
function evening(song: Song) {
  const { bar, beat, outroAt } = song
  const { spans } = dropLights(song)
  return {
    hush: hushAt(song),
    drops: { begins: spans.map(([start]) => start), ends: spans.map(([, end]) => end) },
    slow: partsOf(song, 'break').at(-1) ?? { start: outroAt - 4 * bar, end: outroAt },
    tooSoon: [outroAt + 2.75 * beat, outroAt + 5.75 * beat] as const,
    end: outroAt + 8 * beat + 0.9,
  }
}

// Seen only from some moments on, for as long as its attributes say.
const seenAt = (begin: string, attrs: string, art: string) => `<g opacity="0"><set attributeName="opacity" to="1" begin="${begin}"${attrs}/>${art}</g>`

// Two hands, or two arms, that clap: apart, together. Until then they are not
// there, and they come down when the applause is no longer heard.
const clapping = (apart: string, together: string, from: number, to: number, attrs: string) =>
  `<path${attrs}><animate attributeName="d" values="${apart};${together}" dur=".36s" calcMode="discrete" begin="${sec(from)}" end="${sec(to)}"${EVER}/></path>`

function room(song: Song, wall: (r: () => number) => string) {
  let boards = ''
  for (let i = -3; i <= 3; i++) boards += `M${540 + i * 130} 150l${i * 150} 74`
  return (
    `<path d="M0 0H${WIDTH}V150H0z" fill="url(#teatroWall)"/>` + drawn('M130 75H950', '#000', 150, ' stroke-dasharray="10 34" opacity="0.22"') +
    `<path d="M0 150H${WIDTH}V${HEIGHT}H0z" fill="url(#teatroFloor)"/>` + drawn(boards, '#25130b', 1.4) +
    // The footlights, along the edge of the stage; the boxes; the playbill, in its frame.
    `<path d="M194 174H930V224H194z" fill="url(#teatroShell)"/>` + boxes(song) +
    `<g transform="translate(${WIDTH - 720} 0)">${wall(() => 0.5)}</g>` + drawn('M964 14H1064V104H964z', HOUSE.gold, 3, HOLLOW) +
    `<text x="16" y="17" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="11" letter-spacing="1.5" fill="#ffe9c4">M2V-MDO</text>`
  )
}

// What the people in the boxes share, each a Claude from the front, in his cells:
// they look at each other until the house falls silent, and clap at the end; the
// powdered hair; and the opera glasses, up in the verses, once there is something
// to see, and in the chaos, where the high note cracks them, until they duck.
function boxDefs(song: Song, crack: string) {
  const at = chaosAt(song)
  const { hush, end } = evening(song)
  const verses = partsOf(song, 'verse')
  const looks =
    move('scale', '0;1', 0.4, list(verses.map(v => Math.max(v.start, opensAt(song)))), STAY) + move('scale', '1;0', 0.4, list(verses.map(v => v.end)), STAY) +
    move('scale', '0;1;1;0', ELEPHANT[0] + 0.5, at(0.5), ' keyTimes="0;.1;.9;1"')
  const guest = `<path d="M0 0h8v6H0zM-1.5 2H0v1.6h-1.5zM8 2h1.5v1.6H8z" fill="${ORANGE}"/><path d="M1 1h1v1H1zM6 1h1v1H6z">${move('translate', '.8;.8', hush, 0)}</path>`
  const hands = clapping('M-.4 4.2h2.4v2h-2.4zM6 4.2h2.4v2h-2.4z', 'M1.6 4.2h2.4v2h-2.4zM4 4.2h2.4v2h-2.4z', end, song.duration, ` fill="${SKIN}" stroke="#8f4c36" stroke-width=".3"`)
  const glasses =
    `<g fill="#cef" stroke="${HOUSE.gold}" stroke-width=".8"><path d="M3.8-6L5.8-2"/><circle cx="-2.2" cy="-6.5" r="1.8"/><circle cx="2.2" cy="-6.5" r="1.8"/></g>` + box(4.8, -4, 2, 2, ORANGE) +
    seenAt(crack, ' dur="4s"', drawn('M.8-7.3L3.5-5.5M3.4-7.6L1.1-5.3M2.4-8L2-5', HOUSE.dark, 0.4)) +
    `<g transform="translate(2.2 -6.5)"><path d="M1-1l1.6-.4-.6 1.3zM-1-1L-2-2.4l1.6.6zM.6 1l.4 1.6 1-1zM-1.2.6l-1.8.6 1 .8z" fill="#eff" transform="scale(0)">${move('scale', '.4;2.6', 1.2, crack)}</path></g>`
  return (
    `<defs><g id="teatroGuest">${guest}${hands}</g>` +
    `<path id="teatroCurls" d="M-.8 3.6V0Q-.8-2.6 4-2.6 8.8-2.6 8.8 0V3.6H7.6V.7H.4V3.6z" fill="${HOUSE.powder}"/>` +
    `<g id="teatroLens"><g transform="scale(0)">${looks}${glasses}</g></g></defs>`
  )
}

const GLASSES = '<use href="#teatroLens" x="4" y="8"/>'

// The king leans over to the queen while they chat, falls asleep in the slow air,
// his crown askew, and jumps up with the drop.
function king(song: Song, asleep: number, awake: number) {
  const { hush, end } = evening(song)
  const lids = `<path d="M.8.8h1.4v1.4H.8zM5.8.8h1.4v1.4H5.8z" fill="${ORANGE}"/><path d="M.8 1.6h1.4v.4H.8zM5.8 1.6h1.4v.4H5.8z"/>`
  const beard = `<path d="M.6 3H7.4L6.4 5.2H4.8L4 6 3.2 5.2H1.6z" fill="${HOUSE.powder}"/><path d="M3 3.5h2v.7H3z" fill="#5a1222"/>`
  const crown = `<g>${move('translate', '0 0;0 -5;0 0', 0.9, list([awake, end + 0.5]))}<path d="M.4.3V-2.9L2.4-1.2 4-3.5 5.6-1.2 7.6-2.9V.3z" fill="${GOLD}"/><path d="M3.4-1h1.2v1H3.4z" fill="#d81b4f"/></g>`
  return (
    `<g>${move('rotate', '0 4 6;8 4 6;8 4 6;0 4 6', hush, 0)}${move('rotate', '0 4 6;13 4 6;9 4 6;13 4 6;9 4 6;13 4 6', awake - asleep, asleep)}` +
    `<g>${move('translate', '0 0;0 -3.6;0 0;0 -1.6;0 0', 0.9, awake)}<use href="#teatroGuest"/>${seenAt(sec(asleep), ` end="${sec(awake)}"`, lids)}${beard}${crown}${GLASSES}</g></g>`
  )
}

// The boxes at both sides of the arch: the king and the queen in the royal one,
// under a crown and the band's heart, and one more Claude under the playbill.
function boxes(song: Song) {
  const at = chaosAt(song)
  const { drops, slow, end } = evening(song)
  const crack = at(NOTE[0] + 1.2)
  const asleep = slow.start + 1.4
  const seated = (x: number, y: number, art: string) => `<g transform="translate(${x} ${y})scale(4)">${art}</g>`
  // They duck when the elephant runs, nod in the drops and stand up at the end, all together.
  const people =
    `<g>${move('translate', '0 0;0 31;0 31;0 0', ELEPHANT[1] - ELEPHANT[0], at(ELEPHANT[0]), ' keyTimes="0;.05;.94;1"')}` +
    `<g>${move('translate', '0 0;0 4;0 0', song.beat, list(drops.begins), ` end="${list(drops.ends)}"${EVER}`)}${move('translate', '0 0;0 -7', 0.5, end, STAY)}` +
    seated(14, 83, king(song, asleep, slow.end)) +
    seated(63, 83, `<use href="#teatroGuest" transform="translate(8)scale(-1 1)"/><use href="#teatroCurls"/><path d="M2-2.2L1.6-4.2 3.1-3.4 4-5 4.9-3.4 6.4-4.2 6-2.2z" fill="${GOLD}"/>`) +
    seated(1006, 116, `<use href="#teatroGuest"/><use href="#teatroCurls"/>${GLASSES}`) + `</g></g>`
  const canopy =
    `<path d="M1 62C3 42 30 38 55 30C80 38 107 42 109 62q${'-9 11-18 0'.repeat(6)}z" fill="${HOUSE.velvet}" stroke="${HOUSE.gold}" stroke-width="2"/>` + drawn('M50 33L19 62M60 33L91 62', HOUSE.shade, 2) +
    `<g fill="${GOLD}" stroke="${HOUSE.brass}"><path d="M36 32H74V48Q74 60 55 67Q36 60 36 48z"/><path d="M44 31L42 21 49 26 55 19 61 26 68 21 66 31z"/></g>` +
    `<path transform="translate(41 36)scale(4)" d="M1 0h2v1h1v-1h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1z" fill="#d81b4f"/>`
  const noises =
    `<g font-family="${NEON}" font-weight="700" font-size="16" text-anchor="middle" fill="#fff">` +
    seenAt(crack, ' dur="1.2s"', `<g stroke="${HOUSE.shade}" stroke-width="3" paint-order="stroke"><text x="30" y="128">CRAC!</text><text x="1022" y="142">CRAC!</text></g>`) +
    `<g transform="translate(30 80)"><g transform="scale(0)">${move('scale', '0;1;1.3;0', 2.3, asleep + 0.4, ' repeatCount="4"')}<path id="teatroZ" d="M-5-19h6l-6 6h6M-17-37h8l-8 11h8" fill="none" stroke="#fff" stroke-width="3"/></g></g></g>`
  return (
    boxDefs(song, crack) +
    `<path d="M0 0H114V178H0zM954 0H${WIDTH}V178H954z" fill="${HOUSE.shade}"/>` + drawn(`M0 89H114M954 89H${WIDTH}`, '#360611', 178, ' stroke-dasharray="4 12"') +
    `<path d="M4 56H108V106H4zM970 92H1076V138H970z" fill="${HOUSE.dark}"/><g fill="url(#teatroCandle)"><ellipse cx="55" cy="84" rx="58" ry="34"/><ellipse cx="1022" cy="118" rx="54" ry="28"/></g>` +
    people + `<use href="#teatroFront"/><use href="#teatroFront" x="967" y="30"/>` + canopy + noises
  )
}

// What they wear in the stalls, in a Claude's cells, the middle of the top of the head at 0 0.
const HEADWEAR = {
  helmet: `<path d="M-4.2 2V-.4Q-3.8-3.2 0-3.6 3.8-3.2 4.2-.4V2z" fill="#a9a4b8"/><path d="M-4-.6C-7.4-.4-8.2-3.4-6.8-6.4-6.4-3.8-5.4-3-3.4-2.8zM4-.6C7.4-.4 8.2-3.4 6.8-6.4 6.4-3.8 5.4-3 3.4-2.8z" fill="#f2e3bd"/>`,
  // As the ladies wore them once: a wig as tall as its lady, with a ship at sea on it.
  ship: `<path d="M-5 3.4C-6.6 1.6-6-.6-4.8-1.4-5.6-3.6-4.4-5-3.2-5.2-2.8-7.2 2.8-7.2 3.2-5.2 4.4-5 5.6-3.6 4.8-1.4 6-.6 6.6 1.6 5 3.4z" fill="#dcd6e6"/>${drawn('M-4.4.6h3M1.4.6h3M-3.4-2.4h2.4M1-2.4h2.4', '#a59ebb', 0.8, DOTS)}<g>${move('rotate', '-8;8;-8', 3, 0, EVER)}<path d="M-3-7.8H3L2-5.8H-2z" fill="#8a5a2b"/><path d="M.3-12.4L3-8.4H.3zM-.4-11.6L-2.6-8.4h2.2z" fill="${HOUSE.powder}"/></g>`,
  bun: `<path d="M-4.3 3.4V0Q-4-1.4 0-1.4 4-1.4 4.3 0V3.4z" fill="#7c3048"/><circle cy="-2.4" r="2.1" fill="#9a4560"/><path d="M-1.2-3C-3.4-6-7-7-9.6-5.4-7.6-3-4.4-1.8-1.2-3z" fill="#35b6c4"/>`,
  tophat: `<path d="M-2.8-.2V-4.8H2.8V-.2H4.6V.8H-4.6V-.2z" fill="#3a3148"/><path d="M-2.8-4.8H2.8v.7H-2.8z" fill="#9d8fb0"/><path d="M-2.8-1.6H2.8v1H-2.8z" fill="${HOUSE.fold}"/>`,
  tiara: `<path d="M-3.4-.8L-4-3-1.9-1.9 0-4.6 1.9-1.9 4-3 3.4-.8z" fill="#eff"/>`,
} as const

// A Claude's back, in the same cells: in the drops his arms go up, with a glow
// stick, at the end he claps; and a lighter that sways in the slow air.
function stallDefs(song: Song) {
  const { drops, slow, tooSoon, end } = evening(song)
  const raving = `<path d="M-6.2-3h1.7v5h-1.7zM4.5-3h1.7v5h-1.7z" fill="${HOUSE.arm}"/>` + drawn('M5.4-3l1.2-5', 'currentColor', 1.2, DOTS)
  const lighter =
    move('rotate', '-12 6 3;12 6 3;-12 6 3', song.bar, slow.start, ` repeatCount="${Math.round((slow.end - slow.start) / song.bar)}"`) +
    `<circle cx="5.6" cy="-6" r="5" fill="url(#teatroCandle)"/><path d="M4.7-3h1.8v6h-1.8z" fill="${HOUSE.arm}"/><path d="M5-4.5h1.2V-3H5z" fill="${HOUSE.grey}"/><path d="M5.6-4.5C3.8-5.9 5-7.3 5.6-8.9 6.2-7.3 7.4-5.9 5.6-4.5z" fill="${GOLD}"/>`
  return (
    `<defs>${clapping('M-5 2.6L-6.6-2.6M5 2.6L6.6-2.6', 'M-5 2.6L-.9-4M5 2.6L.9-4', tooSoon[0], song.duration, ' id="teatroHands" stroke="#d08a68" stroke-width="1.7"')}` +
    `<g id="teatroBack"><path d="M-4 0h8v2h1.5v1.6h-1.5v5h-8v-5h-1.5v-1.6h1.5z" fill="${HOUSE.back}"/><path d="M-4 0h8v.8h-8z" fill="${HOUSE.lit}"/>` +
    seenAt(list(drops.begins), ` end="${list(drops.ends)}"`, raving) + seenAt(sec(end), STAY, '<use href="#teatroHands"/>') + `</g>` +
    `<g id="teatroFlame">${seenAt(sec(slow.start + 1), ` end="${sec(slow.end)}"`, lighter)}</g></defs>`
  )
}

// A row of the stalls: where each one sits, what is seen of him and what he wears.
// They jump in the drops and at the end, `late` on the beat. The high note blows
// what they wear up and away, to one side, and it rains down again on the right
// heads; at the end they throw it in the air themselves.
function stallRow(song: Song, y: number, late: number, side: number, ...people: (readonly [x: number, art: string, hat?: string])[]) {
  const { drops, end } = evening(song)
  const each = (part: 1 | 2) => people.map(p => (p[part] ? `<g transform="translate(${p[0]})">${p[part]}</g>` : '')).join('')
  const jump = move('translate', '0 0;0 -3;0 -4;0 -3;0 0', song.beat, list([...drops.begins, end], late), ` end="${list([...drops.ends, song.duration], late)}"${EVER}`)
  const fly = move('translate', `0 0;0 -4;${side} -60;0 -60;0 -60;0 0;0 -1.6;0 0`, 4.4, `${chaosAt(song)(NOTE[0] + 0.3)};${sec(end + 0.5 + late)}`, ' keyTimes="0;.05;.18;.18;.8;.92;.96;1" restart="whenNotActive"')
  return `<g transform="translate(0 ${y})"><g>${jump}${each(1)}<g>${fly}${each(2)}</g></g>${people.map(p => `<use href="#teatroSeat" x="${p[0]}"/>`).join('')}</g>`
}

// A bubble that pops up at some moments over whoever speaks at (x, y), and its words.
const bubble = (x: number, y: number, dur: number, times: readonly number[], words: string) =>
  `<g transform="translate(${x} ${y})"><g transform="scale(0)">${move('scale', '0;1.15;1;1;0', dur, list(times), ' keyTimes="0;.1;.16;.92;1"')}<use href="#teatroSay"/>${words}</g></g>`

// The first rows of the stalls, at both corners, seen from behind: seven Claudes
// in evening dress, very composed, but when it drops.
function stalls(song: Song) {
  const { beat } = song
  const { hush, drops, tooSoon, end } = evening(song)
  const back = (stick: string) => `<use href="#teatroBack" color="${stick}"/>`
  const FLAME = '<use href="#teatroFlame"/>'
  // A crest, and in the drops a foam finger: the number the song is named after, or 1.
  const punk =
    `<path d="M-1 2.6V-2.4L-.6-3.8 0-2.6.6-3.8 1-2.4V2.6z" fill="#2a8f68"/>` +
    seenAt(list(drops.begins), ` end="${list(drops.ends)}"`, `<path d="M-10.6-1V-5.6q0-1 1-1h.8V-11q0-1.2 1.2-1.2t1.2 1.2v4.4h1.8q1 0 1 1V-1z" fill="${GOLD}" stroke="${HOUSE.fold}" stroke-width=".6"/><text x="-7.1" y="-2.4" font-size="3.8" fill="${HOUSE.velvet}">${/[\d.]+$/.exec(song.title)?.[0] ?? '1'}</text>`)
  // An old man behind the ship, bald but for a fringe.
  const oldMan = `${back('#f3d')}<path d="M-4.6 1.4h9.2v1.8l-1.5.6-1.6-.6-1.5.6-1.5-.6-1.6.6-1.5-.6z" fill="${HOUSE.grey}"/>${FLAME}`
  // The one with the top hat chats on over the singer's first words, claps and
  // shouts too soon, and each time the lady beside him turns round.
  const eager = seenAt(list(tooSoon), ` dur="${sec(1.25 * beat)}"`, '<use href="#teatroHands"/>')
  const lady =
    `<path d="M-4.4 5V0Q-4-1.2 0-1.2 4-1.2 4.4 0V5z" fill="#c98f2e"/>` +
    seenAt(list([hush, ...tooSoon], 0.2), ' dur="1.6s"', `<path d="M-4 .5h8V5h-8z" fill="#c4745a"/><path d="M-3.4 1.2h1.1v1.1h-1.1zM1.2 1.2h1.1v1.1h-1.1z"/><path d="M-.9 2.4H.3V5H-.9z" fill="${HOUSE.lit}"/>`)
  const says: readonly (readonly [text: string, times: readonly number[]])[] = [
    ['bla bla', [0.3, 0.5, 0.7, 0.85].map(part => part * hush)],
    ['Bravo!', [tooSoon[0] + 0.12]],
    ['Bis!', [end + 1.5, end + 3.2]],
  ]
  const word = (text: string) => `<text y="-13.5">${text}</text>`
  return (
    stallDefs(song) + `<g font-family="${FONT}" font-weight="700" font-size="12" text-anchor="middle"><g transform="scale(4.2)">` +
    stallRow(song, 41.8, 0, -16, [8.6, back('#3f8'), HEADWEAR.helmet], [21.4, back('#f3d'), HEADWEAR.ship], [34.3, back('#3df') + FLAME, HEADWEAR.bun]) +
    stallRow(song, 45.8, beat / 2, 12, [14.8, back('#3f8') + punk], [27.6, oldMan], [238, back('#f3d') + FLAME + eager, HEADWEAR.tophat], [250, back('#3df') + lady, HEADWEAR.tiara]) + `</g>` +
    bubble(1000, 170, 1.2, says.flatMap(([, times]) => times), says.map(([text, times]) => seenAt(list(times), ' dur="1.2s"', word(text))).join('')) +
    bubble(1052, 172, 1.4, [hush, ...tooSoon].map(t => t + 0.3), word('sssh!')) + `</g>`
  )
}

// ---------- the curtain ----------

// Red velvet with gold sewn on it, and the pleats that darken both, in wine: how far
// along each hollow and each ridge is, in hundredths, and how deep; then back again.
const PLEATS = [[0, 'bb'], [15, '00'], [38, 'bb'], [52, '00'], [82, 'bb'], [100, '00']] as const

const CURTAIN_DEFS = `<clipPath id="teatroInside"><path d="M${ARCH.left} 0H${ARCH.right}V${HEIGHT}H${ARCH.left}z"/></clipPath>
<linearGradient id="teatroGilt"><stop stop-color="#6b4212"/><stop offset=".3" stop-color="#fff0b8"/><stop offset=".55" stop-color="${HOUSE.gold}"/><stop offset="1" stop-color="#6b4212"/></linearGradient>
<linearGradient id="teatroPleats" gradientUnits="userSpaceOnUse" x1="112" x2="186" spreadMethod="reflect">${PLEATS.map(([at, deep]) => `<stop offset="${at}%" stop-color="#2c0010${deep}"/>`).join('')}</linearGradient>
<radialGradient id="teatroFootlights" cy=".8" r=".75"><stop stop-color="#ffb46a4d"/><stop offset=".45" stop-color="#ffb46a00"/><stop offset="1" stop-color="#0008"/></radialGradient>
<linearGradient id="teatroUnder" x2="0" y2="1"><stop stop-opacity=".6"/><stop offset="1" stop-opacity="0"/></linearGradient>
<linearGradient id="teatroRelief" x2="0" y2="1"><stop stop-color="#f08a7c"/><stop offset=".35" stop-color="#b9263c"/><stop offset="1" stop-color="#4a0a18"/></linearGradient>
<pattern id="teatroHem" x="112" y="118" width="44" height="50" patternUnits="userSpaceOnUse"><g fill="none" stroke="${HOUSE.gold}" stroke-width="2"><path d="M0 1h44M0 8q5.5 0 11 6t11 6 11-6 11-6"/><path d="M0 35.5q5.5 0 11-2.5t11-2.5 11 2.5 11 2.5" stroke-width="13" stroke-dasharray="2.4 .8"/><g stroke="${GOLD}" stroke-width="3"><path d="M0 28.5q5.5 0 11-2.5t11-2.5 11 2.5 11 2.5"/><path d="M0 14h0M22 14h0M44 14h0" stroke-width="6" stroke-linecap="round"/></g></g></pattern>
<pattern id="teatroSwags" x="59.25" width="105.5" height="30" patternUnits="userSpaceOnUse"><path d="M-5-9V16Q26 16 52.75 5 79 16 110 16V-9z" fill="url(#teatroRelief)" stroke="${HOUSE.gold}" stroke-width="5" stroke-dasharray="1.8 .7"/><path d="M0 11Q26 11 52.75 2 79 11 106 11M0 5Q26 5 52.75 0 79 5 106 5" fill="none" stroke="#4a0a18" stroke-width="2"/><path d="M50 0h5.5v8l3 13h-11.5l3-13z" fill="${GOLD}" stroke="#8a5a1c"/></pattern>`

// The arch: a gilded column at each side, and along the top a pelmet in swags,
// with a tassel between them and the band's heart in the middle.
const PROSCENIUM =
  `<path id="teatroPillar" d="M105 0h14v160h-14zM102 18h20v6h-20zM102 156h20v16h-20z" fill="url(#teatroGilt)"/><use href="#teatroPillar" x="844"/>` +
  `${blocks('url(#teatroSwags)', [104, 0, 860, 26])}<circle cx="534" cy="8" r="11" fill="url(#teatroGilt)"/><use href="#heart" x="534" y="2" fill="#8a1426"/>`

// Letters of gold thread, as the playbills of an opera house have them.
const SEWN = ` font-family="Didot, 'Times New Roman', serif" font-weight="700" fill="${GOLD}" stroke="#5a0a1a" stroke-width="5" paint-order="stroke"`

// What is sewn on the cloth: the evening's title, half of it at each side of the
// band's heart in a ring of beads.
function title(song: Song) {
  const words = song.title.toUpperCase().split(' ')
  const half = Math.ceil(words.length / 2)
  const [left, right] = [words.slice(0, half).join(' '), words.slice(half).join(' ')]
  return (
    `<text x="494" y="105" text-anchor="end" font-size="${Math.min(62, Math.round(500 / Math.max(left.length, right.length)))}"${SEWN}>${left}<tspan x="588" text-anchor="start">${right}</tspan></text>` +
    `<g transform="translate(540 57)" fill="${GOLD}"><circle r="33" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 10.37"/><path d="M-12.5-14h10v5h5v-5h10v5h5v10h-5v5h-5v5h-5v5h-5v-5h-5v-5h-5v-5h-5v-10h5z"/></g>`
  )
}

// At the end the evening's title makes room for FINE, which comes down too soon
// each time: the second it swears that this time it is true. It lies over the
// pleats, as there is less than a second to read it.
const theEnd = (song: Song) =>
  seenAt(
    sec(song.outroAt), STAY,
    `<g text-anchor="middle"${SEWN}><text x="812" y="88" font-size="80">FINE</text>` +
    seenAt(sec(inOutro(song, 5)), STAY, '<text x="812" y="112" font-size="24" font-style="italic">stavolta sì</text>') + `</g>`,
  )

// It takes seven pulls to open it, one on every beat of the band.
const openedAt = (song: Song) => opensAt(song) + 7 * beatOf(song)

// A moment of the outro, in beats: its chords come on 0, 1 and 2, on 4 and 5, on
// 7 and 8, and in the silences between them the stagehand believes it is over.
const inOutro = (song: Song, beats: number) => song.outroAt + beats * song.beat

// When the elephant of the chaos walks behind the cloth, much too soon: it comes,
// stops dead at «silenzio», goes back, and is gone as it opens.
function elephantWalk(song: Song) {
  const opens = opensAt(song)
  const hush = hushAt(song)
  return { comes: hush - 3.6 * song.beat, hush, back: hush + song.beat, gone: opens - 0.1 }
}

// One runs in, puts his head under the hem to look at the house, upside down, and
// is off at the taps of the baton. His legs are those of all who run here.
function spy(song: Song) {
  const { beat } = song
  const { hush, back } = elephantWalk(song)
  const turns = [0, 180, 164, 164, 197, 197, 180, 360].map(turn => `${turn} 0 -3`).join(';')
  const running = `begin="${list([0, back, inOutro(song, 1)])}" end="${list([hush, openedAt(song) + 1.2, inOutro(song, 12)])}" calcMode="discrete" repeatCount="indefinite"`
  return (
    `<g>${track([[0, '1000 168'], [2.5 * beat, '672 168'], [6.2 * beat, '672 168'], [7.6 * beat, '1000 168']])}<g transform="scale(6)"><g>${move('rotate', turns, 3.8 * beat, 2.5 * beat, ' keyTimes="0;.09;.2;.36;.46;.64;.92;1"')}` +
    `${blocks(ORANGE, [-5.5, -6, 11, 1.5])}<g id="teatroMate" fill="${ORANGE}"><path d="M-4-8h8v6.1h-8z"/>${blocks('#000', [-3, -7, 1, 1], [2, -7, 1, 1])}` +
    `<path id="teatroFeet" d="M-4-2h1v1.2h-1zM-2-2h1v2h-1zM1-2h1v1.2h-1zM3-2h1v2h-1z"><animateTransform attributeName="transform" type="scale" values="1 1;-1 1" dur=".2s" ${running}/></path></g></g></g></g>`
  )
}

// A Claude leads it in and out again: it bulges the velvet, and under the hem are
// its feet and the tip of its trunk.
function elephantBehind(song: Song) {
  const { comes, hush, back, gone } = elephantWalk(song)
  const hide = '#9ac'
  return (
    `<g transform="translate(1080 168)">${track([[comes, '1080 168'], [hush, '790 168'], [back, '790 168'], [gone, '1080 168']])}` +
    `<use href="#teatroFeet" transform="translate(-104)scale(5)" fill="${ORANGE}"/><use href="#teatroFeet" transform="translate(5 2)scale(11 7)" fill="${hide}"/>` +
    `<path d="M52-10V-56Q50-98 6-98Q-14-102-26-94Q-44-106-58-90Q-68-76-64-56Q-62-30-76-14L-62-10Q-50-22-48-44L-40-40V-10zM-34-66Q-28-42-6-42 12-72-18-90" fill="url(#teatroRelief)" stroke="#4a0a18" opacity=".85"/>` +
    `<path d="M-69-12q-1 13-14 11" fill="none" stroke="${hide}" stroke-width="8" stroke-linecap="round"/></g>`
  )
}

// The cloth: its shadow on the floor, who peeps out from under it, the velvet, the
// gold, the pleats, the footlights on them all, and what pushes from behind.
const cloth = (song: Song) =>
  blocks('url(#teatroUnder)', [104, 152, 860, 24]) + spy(song) +
  blocks(HOUSE.fold, [104, 0, 860, 152]) + blocks('url(#teatroHem)', [104, 118, 860, 44]) +
  `<g>${title(song)}<set attributeName="visibility" to="hidden" begin="${sec(song.outroAt)}"${STAY}/></g>` +
  blocks('url(#teatroPleats)', [104, 0, 860, 158]) + blocks('url(#teatroFootlights)', [104, 0, 860, 158]) + theEnd(song) + elephantBehind(song)

// The stagehand at the rope: a pull on every beat, as the words say the curtain
// goes up, and in the two silences.
const heaving = (song: Song, values: string) =>
  `<animateTransform attributeName="transform" type="translate" values="${values}" dur="${lap(beatOf(song))}" begin="${list([opensAt(song), inOutro(song, 2.3), inOutro(song, 5.3)])}" end="${list([openedAt(song), inOutro(song, 2.8), inOutro(song, 5.8)])}" repeatCount="indefinite"/>`

// He sits on the left behind his coil of rope, in a flat cap, asleep until the
// baton taps; he hauls the curtain up and is off, behind the column, and the rope
// with him, out of the way of the statue. On the first chords of the end he hurries
// back, as it must be over, and lets it down; the chord nearly takes him along. The
// next one does, up to the pulley over the bass, and there he stays, kicking, then
// swinging, and waves goodbye with the singer.
function stagehand(song: Song) {
  const at = (beats: number) => inOutro(song, beats)
  const asleep = (type: Motion, how: string) => move(type, `${how};${how}`, 6 * song.beat, 0)
  const [place, away] = ['-100 184', '-200']
  const goes = track([[openedAt(song) + 0.3, '0'], [openedAt(song) + 1.3, away]], [[at(1), away], [at(1.9), '0']])
  const lifted = track([[at(4), place], [at(4.3), '-82 149'], [at(4.7), place], [at(7), place], [at(7.5), '-36 60'], [at(8), '-41 70']])
  return (
    `<g>${goes}<g transform="translate(300)"><g>${move('rotate', '0;-2;-7;-12;-14;-12;-7;-2;0', (song.duration - at(8)) / 2, at(8), ' repeatCount="2"')}<g transform="translate(${place})">${lifted}` +
    `<path d="M129-240L22-33V0" fill="none" stroke="#cfae6e" stroke-width="2.6" stroke-dasharray="5 1"/><g transform="translate(-6 -34)"><g transform="scale(0)">${move('scale', '0;1;1.3;0', 2.1, 0, ' repeatCount="2"')}<use href="#teatroZ"/></g></g><g transform="scale(-4.6 4.6)"><g>${asleep('scale', '1 .7')}${heaving(song, '-2 -4;0 0;-2 -4')}` +
    `<use href="#teatroMate"/>${blocks(ORANGE, [-5.5, -9.5, 1.5, 5])}<path d="M4-6h1.5v1.5h-1.5z" fill="${ORANGE}">${toggle('d', 'M4-10.5h1.5v6h-1.5z;M4-8.5h1.5v4h-1.5z', 0.5, at(14.3), song.duration)}</path>` +
    `<path d="M-4.4-7.6V-8.6Q-3.5-10.2 0-10.2T4.2-8.6H6.4V-7.6z" fill="#3b6fd4">${asleep('translate', '0 1.6')}</path></g></g></g></g></g>` +
    `<path d="M178 183h46M184 178h34" stroke="#cfae6e" stroke-width="5" stroke-linecap="round"/></g>`
  )
}

// The curtain goes up pull after pull, comes down by mistake in each silence of
// the end, and each time the next chord hurls it up. When the red button is
// pressed it flies out of the way, for as long as the chaos lasts.
function curtain(song: Song) {
  const at = (beats: number) => inOutro(song, beats)
  const up = '0 -148'
  return (
    `<g clip-path="url(#teatroInside)"><g>${move('translate', '0;0 -175;0 -175;0', CHAOS, chaosAt(song)(0), ' keyTimes="0;.04;.95;1"')}` +
    `<g>${move('translate', `0;${up}`, openedAt(song) - opensAt(song), opensAt(song), STAY)}${track([[at(2.2), up], [at(3), '0 0'], [at(4), '0 0'], [at(4.5), '0 -165'], [at(5.2), up], [at(6), '0 0'], [at(7), '0 0'], [at(7.5), '0 -165']])}` +
    `<g>${heaving(song, '0;0 -11;0')}<g>${move('skewX', '0;.8;0;-.8;0', 4.9, 0, ' repeatCount="3"')}${cloth(song)}</g></g></g></g>${stagehand(song)}</g>${PROSCENIUM}`
  )
}

// ---------- the chandelier and the chaos ----------

// Where the chandelier hangs, and its candles: how far from its middle, how far down.
const LAMP_X = 372
const CANDLES = [[-43, 34], [-29, 39], [-14, 42], [0, 43], [14, 42], [29, 39], [43, 34]] as const
const eachCandle = (draw: (x: number, y: number) => string) => CANDLES.map(([x, y]) => draw(x, y)).join('')

const CHAOS_DEFS =
  `<radialGradient id="teatroHalo"><stop stop-color="#ffd98a" stop-opacity=".65"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>` +
  `<path id="teatroFlames" d="${eachCandle((x, y) => `M${x} ${y - 18}q6 8 0 10q-6-2 0-10z`)}"/>`

// What moves in the chaos, from one of its seconds, by steps of `seconds after
// value`: at rest before the first and after the last.
function acts(at: At, from: number, type: Motion, steps: string) {
  const points = steps.split(',').map(step => {
    const [t = '0', ...value] = step.split(' ')
    return [Number(t), value.join(' ')] as const
  })
  const dur = points.at(-1)?.[0] ?? 0
  return move(type, points.map(([, value]) => value).join(';'), dur, at(from), ` keyTimes="${points.map(([t]) => short(t / dur)).join(';')}"`)
}

// The chandelier's light: half up while the orchestra tunes, low at the hush; then
// a candle on each beat of the band, on the words that say it is a gala night, and its glow
// grows with them.
function candlelight(song: Song) {
  const beat = beatOf(song)
  const hush = hushAt(song)
  const gala = wordAt(song, 'è sera di gala') ?? opensAt(song)
  const all = gala + 7 * beat
  return {
    glow:
      `<g opacity=".5"><animate attributeName="opacity" values=".5;.5;.15;.15;1" keyTimes="${[0, hush, hush + 1, gala, all].map(t => short(t / all)).join(';')}" dur="${sec(all)}" fill="freeze"/>` +
      `<circle cy="34" r="66" fill="url(#teatroHalo)"/><use href="#teatroFlames" fill="#ffb14a"/></g>`,
    flames:
      `<clipPath id="teatroLit"><rect x="-55" width="0" height="60"><animate attributeName="width" values="19;33;48;62;77;91;110" dur="${sec(7 * beat)}" begin="${sec(gala)}" calcMode="discrete" fill="freeze"/></rect></clipPath>` +
      `<g clip-path="url(#teatroLit)"><use href="#teatroFlames" stroke="#ffb14a" stroke-width="9" opacity=".35"><animate attributeName="opacity" values=".35;.2;.4;.25;.35" dur="2.3s" repeatCount="indefinite"/></use><use href="#teatroFlames" fill="#fff6cf" stroke="#ff9d2e"/></g>`,
  }
}

// Its crystals, in strings from the crown to the cups and from cup to cup, and a
// drop under each. In the song's drops they tremble with the kick. The high note
// bursts them, a candle's at a time from the left to the right, until the lamp
// falls; seven seconds after the first there are new ones.
function crystals(song: Song, at: At) {
  const { on, off } = dropLights(song)
  const pop = 0.21
  const from = FALL - 7 * pop
  const garland = CANDLES.map(([x, y], i) => {
    const [before] = CANDLES[i - 1] ?? [0]
    return i ? `Q${short((before + x) / 2, 0)} 55 ${x} ${y + 3}` : `M${x} ${y + 3}`
  })
  return (
    `<clipPath id="teatroWhole"><rect x="-55" width="110" height="70"><animate attributeName="x" values="-36;-21;-7;7;21;36;55;55" keyTimes="0;.03;.06;.09;.12;.15;.18;1" dur="7s" begin="${at(from)}" calcMode="discrete"/></rect></clipPath>` +
    `<g>${move('translate', '0 1.2;0', beatOf(song), on, ` end="${off}" repeatCount="indefinite"`)}<g clip-path="url(#teatroWhole)">` +
    `<path d="${eachCandle((x, y) => `M${short(x / 9, 0)} 9Q${short(x * 0.4, 0)} ${y - 8} ${x} ${y}`)}${garland.join('')}" fill="none" stroke="#eef8ff" stroke-width="2.4" stroke-dasharray="0 3.5"/>` +
    `<path d="${eachCandle((x, y) => (x ? `M${x} ${y + 2}l3 5-3 6-3-6z` : ''))}M0 51l4 4-4 6-4-6z" fill="#fff" stroke="#8be"/></g></g>` +
    // The splinters.
    `<g>${move('translate', CANDLES.map(([x, y]) => `${x} ${y + 8}`).join(';'), 7 * pop, at(from), ' calcMode="discrete"')}<circle r="10" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="butt" stroke-dasharray="1.8 6" transform="scale(0)">${move('scale', '.2;1.3;1.8', pop, at(from), ' repeatCount="7"')}</circle></g>`
  )
}

// The chandelier hangs over the stalls, before the curtain, all in gold. In the
// chaos the high note shakes it more and more, until its chain runs out: down it
// comes, and stops with a jerk over the conductor's head. The Claude who dusts it
// comes down too, spinning round the bar it holds on to: it was up there all
// along, out of sight. Then they are winched up again.
function chandelier(song: Song, at: At) {
  const { glow, flames } = candlelight(song)
  return (
    `<g transform="translate(${LAMP_X})" stroke-linecap="round"><g>${move('rotate', '0;.3;-.4;.7;-.8;1.1;-1.2;1.5;-1.7;2;-2.3;2.6;-3;0', FALL - NOTE[0], at(NOTE[0]))}${acts(at, FALL, 'rotate', '0 0,.7 8,1.3 -7,1.9 5,3 0')}` +
    `<g>${acts(at, FALL, 'translate', '0 0,.25 0 58,.45 0 45,.65 0 58,1 0 58,1.7 0')}${glow}<path d="M0-120V8" stroke="#d9a441" stroke-width="3" stroke-dasharray="3 5"/>` +
    `<g transform="translate(0-38)scale(3.6)"><g>${acts(at, FALL, 'rotate', '0 0,.25 170,.55 -110,1 85,1.5 -65,2 40,2.5 -20,3 0')}<use href="#teatroHelp" y="10"/><path d="M-7 0H7" stroke="${GOLD}"/></g></g>` +
    // Its stem and its arms, the crown, the candles in their cups.
    `<path d="M0 4V50${eachCandle((x, y) => (x ? `M0 49Q${x} 55 ${x} ${y}` : ''))}" fill="none" stroke="#d9a441" stroke-width="3"/>` +
    `<path d="M-9 9L-7 2-3 5 0 0 3 5 7 2 9 9z" fill="${GOLD}"/><path d="M0 24h0M0 49h0" stroke="${GOLD}" stroke-width="9"/>` +
    `<path d="${eachCandle((x, y) => `M${x} ${y - 2}v-6`)}" stroke="#fff4dc" stroke-width="3.6"/><path d="${eachCandle((x, y) => `M${x - 3} ${y}h6`)}" stroke="${GOLD}" stroke-width="3"/>` +
    crystals(song, at) + flames + `</g></g></g>`
  )
}

// The stampede starts on the kick next to the chandelier's fall and lasts so many
// seconds. What goes with its gallop does so over and over, a bound on every kick
// when the chaos comes by itself.
const STAMPEDE = 3.6
type Bound = (type: Motion, values: string, attrs?: string) => string
function gallop(song: Song, at: At): { from: number; bound: Bound } {
  const step = beatOf(song)
  const from = Math.round(FALL / step) * step
  return { from, bound: (type, values, attrs = '') => move(type, values, step, at(from), ` repeatDur="${STAMPEDE}s"${attrs}`) }
}

// The Claudes of the chaos, in their own cells, their feet at 0 0: one whose legs
// run from the fall on, and one who screams besides, its arms up.
const MOUTH = '#1a0f14'
function runners(at: At) {
  const legs = (...long: readonly number[]) => [-3.5, -1.5, 1.5, 3.5].map((x, i) => `M${x}-2v${long[i % 2]}`).join('')
  return (
    `<g id="teatroClaude">${blocks(ORANGE, [-4, -8, 8, 6])}${blocks('#000', [-3, -7, 1, 1], [2, -7, 1, 1])}` +
    `<path stroke="${ORANGE}" stroke-linecap="butt" d="${legs(2, 2)}"><animate attributeName="d" values="${legs(2, 1)};${legs(1, 2)}" dur=".18s" begin="${at(FALL)}" calcMode="discrete" repeatDur="5s"/></path></g>` +
    `<g id="teatroHelp"><use href="#teatroClaude"/>${blocks(ORANGE, [-5.6, -10, 1.6, 6], [4, -10, 1.6, 6])}${blocks(MOUTH, [-1.2, -5, 2.4, 1.7])}</g>`
  )
}

// A soprano, a Claude dressed as a Valkyrie, comes up through a trap door at the
// front, takes a breath, swells and holds her note; then her helmet jumps at each
// bound of the elephant, and down she goes again.
function soprano(at: At, bound: Bound) {
  return (
    `<g transform="translate(208 214)"><g transform="scale(1 0)">${acts(at, 0, 'scale', '0 1 0,.2 1 1,5.5 1 1,5.9 1 0')}${blocks('#6b4228', [-38, -46, 76, 38])}<path d="M-42 10h84l-8-19h-68z" fill="#0c0408"/></g>` +
    `<g transform="translate(0 110)">${acts(at, 0.1, 'translate', '0 0 110,.5 0 -4,.65 0 0,4.8 0 0,5.4 0 110')}` +
    `<g transform="scale(6.5)">${acts(at, 0.6, 'scale', '0 6.5,.3 7.4 7.3,2.9 7.4 7.3,3.1 6.2 6,3.4 6.5')}` +
    // Her spear, her arms and her body, the breastplate.
    `<path d="M-5.4 0V-12" stroke="#a8743a" stroke-width=".5"/><path d="M-5.4-15l1 3h-2z" fill="#eef"/>` +
    blocks(ORANGE, [-6, -6, 12, 1.6]) + `<use href="#teatroClaude"/>` + blocks('#c8cfdd', [-4.2, -3.6, 8.4, 1.6]) +
    // Her plaits, her shield, the bosses of both, her mouth.
    `<path d="M-4.1-7.2v6.4M4.1-7.2v6.4" stroke="#f2c14e" stroke-width="1.7"/><path d="M-4.1-6.2v5.4M4.1-6.2v5.4" stroke="#b9822a" stroke-width="1.7" stroke-dasharray=".35 .9"/>` +
    `<circle cx="6.6" cy="-4" r="2.1" fill="#8a1426" stroke="${GOLD}" stroke-width=".6"/><path d="M-1.7-2.9h0M1.7-2.9h0M6.6-4h0" stroke="${GOLD}" stroke-width="1.7" stroke-linecap="round"/>` +
    `<g transform="translate(0-5.7)"><path d="M-1.5 0h3v1.1q0 .8-1.5 .8t-1.5-.8z" fill="${MOUTH}" transform="scale(.6 .2)">${acts(at, 0.7, 'scale', '0 .6 .2,.15 .4 .5,.25 1.15 1,2.8 1.2 1.1,3 .6 .2')}</path></g>` +
    // Her helmet.
    `<g>${bound('translate', '0 0;0 -1.4;0 0')}<path d="M-3.6-8.9C-7-8.6-7.9-10.6-7-13C-6.2-11.2-5-11-3-10.6zM3.6-8.9C7-8.6 7.9-10.6 7-13C6.2-11.2 5-11 3-10.6z" fill="#f2e3bd"/>` +
    `<path d="M-4.4-7.7Q-4.4-10.8 0-10.8T4.4-7.7z" fill="#c8cfdd"/>${blocks(GOLD, [-4.8, -8.2, 9.6, 1], [-0.5, -11.6, 1, 3.4])}</g></g></g></g>`
  )
}

// Her note, growing from her to the chandelier, over the heads of the band.
function highNote(at: At) {
  return (
    `<g transform="translate(221 126)rotate(-48)"><text font-family="${NEON}" font-weight="800" font-size="48" fill="${GOLD}" stroke="#5a1222" stroke-width="5" paint-order="stroke" transform="scale(0)">${acts(at, NOTE[0], 'scale', '0 0,.4 .5,2.3 1,2.4 1.05,2.5 1,2.6 1.05,2.7 0')}` +
    [18, 26, 36, 46].map(size => `<tspan font-size="${size}">A</tspan>`).join('') + `H!</text></g>`
  )
}

// The pharaoh, a Claude on the elephant's back: his headdress and his beard, both
// arms out to the reins, up in the air at each bound.
function pharaoh(bound: Bound) {
  return (
    `<g transform="translate(15-78)scale(4.4)"><g>${bound('translate', '0 0;0 -.5;0 -4;0 0', ' keyTimes="0;.4;.75;1"')}<path d="M-6.6-4.7L-14 5" stroke="${GOLD}" stroke-width=".5"/><use href="#teatroClaude"/>` +
    `<path d="M-5-2.6V-7Q-4.6-9.6 0-9.6T5-7V-2.6H3.1V-7H-3.1V-2.6z" fill="${GOLD}"/><path d="M-4-6.6v4M4-6.6v4" stroke="#2f62b8" stroke-width="1.9" stroke-dasharray=".7 .7"/>` +
    blocks('#2f62b8', [-0.6, -11, 1.2, 2.2], [-0.6, -3, 1.2, 2]) + blocks(MOUTH, [-1.2, -5, 2.4, 1.6]) + blocks(ORANGE, [-7, -5.4, 4, 1.4]) + `</g></g>`
  )
}

// The elephant of the triumphal march, at the gallop, its trunk up, its ears flying.
// Its two tones are close, as is the pink of its ear: it goes by so fast that a
// stronger contrast would flicker.
function elephant(bound: Bound) {
  const [hide, shade, cloth] = ['#9ac', '#79b', '#b01c34'] as const
  return (
    `<g>${bound('translate', '0 0;0 -9;0 -12;0 -9;0 0')}${bound('rotate', '-5;5;-5', ' additive="sum"')}` +
    `<path d="M50-58q12 0 13 14" fill="none" stroke="${shade}" stroke-width="4"/><path d="M60-46h7l-2 10z" fill="#457"/>` +
    // Two legs forward as the other two, their mirror image, go back.
    `<g transform="translate(-14-34)"><g id="teatroPair">${bound('rotate', '-24;36;-24')}<path d="M-17 0h16v34h-18z" fill="${shade}"/><path d="M-1 0h16v34h-18z" fill="${hide}"/><path d="M-17 32h6m2 0h4M-1 32h4m2 0h4m2 0h3" stroke="#fff4dc" stroke-width="5"/></g></g>` +
    `<use href="#teatroPair" transform="translate(38-34)scale(-1 1)"/>` +
    `<path d="M-30-30C-38-62-16-82 14-82C46-82 58-62 54-38C52-24 44-20 14-20S-26-16-30-30z" fill="${hide}"/><path d="M-30-34C0-24 30-26 55-42C54-24 44-20 14-20S-28-16-30-34z" fill="${shade}"/>` +
    // Its cloth, with a gold fringe, and who sits on it.
    `<path d="M-6-80Q18-88 40-74L44-46Q20-38-4-44z" fill="${cloth}"/><g fill="none" stroke="${GOLD}"><path d="M-4-47Q20-41 44-49" stroke-width="7" stroke-dasharray="3 1.5"/><path d="M-4-52Q20-46 43-54" stroke-width="2"/></g>` +
    pharaoh(bound) +
    // Its head, the trunk with its rings, the mouth, a tusk, the eye, the headcloth, the ear.
    `<path d="M-22-84C-40-94-62-84-62-64C-62-46-48-38-36-38C-20-38-10-60-22-84z" fill="${hide}"/>` +
    `<g fill="none" stroke-width="12"><path d="M-54-56C-70-46-84-56-80-76C-79-88-84-94-94-92" stroke="${hide}" stroke-linecap="round"/><path d="M-64-52C-78-52-82-62-80-76C-79-88-84-94-90-93" stroke="${shade}" stroke-dasharray="1.6 5"/></g>` +
    `<path d="M-54-46Q-46-34-34-42Q-42-48-54-46z" fill="#7a2433"/><path d="M-46-48q-10 8-20 1" fill="none" stroke="#fff4dc" stroke-width="4.5" stroke-linecap="round"/>` +
    blocks('#fff', [-54, -73, 11, 11]) + blocks('#000', [-54, -69, 5, 5]) + `<path d="M-24-88Q-44-94-56-82L-38-76z" fill="${cloth}" stroke="${GOLD}" stroke-width="2"/>` +
    `<g>${bound('rotate', '8 -26 -80;-26 -26 -80;8 -26 -80')}<path d="M-28-82C-14-98 14-90 14-64C14-44 0-34-14-40C-26-46-30-64-28-82z" fill="${shade}"/><path d="M-22-78C-12-88 8-82 8-64C8-50-2-42-11-46C-20-50-24-64-22-78z" fill="#d094a2"/></g></g>`
  )
}

// What the note has let loose, behind the band, from one side of the arch to the
// other: three Claudes running for their lives, over their heads the long trumpet
// of the triumphal march; the elephant, and the dust it raises; and, at its heels,
// what it is running from, a small Claude dressed as a mouse.
function stampede(at: At, from: number, bound: Bound) {
  // All at the pace of the elephant, which goes through, trunk and tail, in ELEPHANT.
  const pace = (ARCH.right - ARCH.left + 160) / (ELEPHANT[1] - ELEPHANT[0])
  const start = ARCH.right + 94 + pace * (ELEPHANT[0] - from)
  return (
    `<g clip-path="url(#teatroInside)"><g transform="translate(-900)">${move('translate', `${short(start, 0)} 154;${short(start - pace * STAMPEDE, 0)} 154`, STAMPEDE, at(from))}` +
    `<g stroke="#d8c3a5" stroke-width="18" stroke-linecap="round" opacity=".5">${bound('translate', '0;143')}<path d="M44-6h0M56-10h0M66-5h0M164-8h0M176-13h0M186-7h0"/></g>` +
    `<g>${bound('translate', '0 0;0 -7;0 0')}${[-190, -238, -286].map(x => `<use href="#teatroHelp" transform="translate(${x})scale(4.4)rotate(-8)"/>`).join('')}<path d="M-154-50L-312-46l-20-9v28l20-10L-154-44z" fill="${GOLD}"/>` +
    `<g transform="translate(180)scale(4.2)"><path d="M4-3q6 1 7-4" fill="none" stroke="#e0a0b0" stroke-width=".9"/><use href="#teatroClaude"/><g fill="#e0a0b0" stroke="#889" stroke-width="1.2"><circle cx="-4" cy="-9" r="2.1"/><circle cx="4" cy="-9" r="2.1"/></g></g></g>` +
    `${elephant(bound)}</g></g>`
  )
}

function chaos(song: Song, at: At): Chaos {
  const { from, bound } = gallop(song, at)
  return { sign: 'CHE ACUTO!', signFor: 5.5, back: `<defs>${runners(at)}</defs>${stampede(at, from, bound)}`, front: soprano(at, bound) + highNote(at) }
}

// ---------- the wig ----------

// A powdered wig, in a Claude's own cells: three rolls high over the forehead, two
// curls at each side, a hint of shade in all of them; and a white bow at the neck.
const WIG =
  `<g stroke-linecap="round" stroke="#f4f1ea" stroke-width="1.8"><path d="M-.5 1h0M-.7 2.7h0M8.5 1h0M8.7 2.7h0M1-.3h6M.7-1.8h6.6M2-3h4M3 5.4h0M5 5.4h0"/>` +
  `<path d="M-.5 1h0M-.7 2.8h0M8.5 1h0M8.7 2.8h0M1 .1h2M5 .1h2M2.5-1.4h3M3-2.7h2M4 5.2v.4" stroke="#e9e4ee" stroke-width=".5"/></g>`

export const TEATRO: Ambience = {
  defs: `<defs>${HOUSE_DEFS}${CURTAIN_DEFS}${CHAOS_DEFS}</defs>`,
  room,
  beams: ['teatroBeamGold', 'teatroBeamRose'],
  sign: { fill: '#fff1cf', stroke: '#ff9d2e' },
  crown: WIG,
  // It lifts now from an ear and now from the other.
  flaps: '0;0;0;-8 0 3;0;0;0;8 8 3;0',
  instruments: 'opera',
  curtain,
  front: song => chandelier(song, chaosAt(song)) + stalls(song),
  chaos,
}
