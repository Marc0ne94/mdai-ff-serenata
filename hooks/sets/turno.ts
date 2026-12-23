import { chaosAt } from '../chaos'
import type { Scenery } from '../draw'
import { box, dropLights, extra, GOLD, inTurn, lap, lineAt, MONO, n1, NEON, ORANGE, random, sec, shift, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The scenery of «Ogni notte, tutte le notti», HANA's night shift. In the
// window the city falls asleep: its windows go dark one by one, the last
// office when the line about its light is sung, and the stars come out; the
// sky pales in the closing bars, the morning when everything is in its place.
// Beside the singer HANA's rack: a screen with a savepoint bar that fills
// every two bars from the first words, its disks blinking softly, the BACKUP
// unit lit and turning from the line that sings of it, a glow in the drops.
// A cup of coffee for the singer's hand: it stays awake.
// In front of the band, at the left, who sleeps and who does not: while the
// city falls asleep a Claude in its bed, and Claudes dressed as sheep that run
// across the stage and jump over it, counted one by one; the second night the
// count is at a hundred, and somebody comes after it who is no sheep. In the
// refrains a giant cup of coffee, a Claude in it with its eyes wide open: a
// lump of sugar throws it up in the air, and at the tenth cup it trembles.
// Behind the band a clock on the wall for the hours the words name, and the
// savepoints piling up, a floppy disk each. In the morning the sleeper wakes
// up, for a moment.

const DEFS = `<defs>
<linearGradient id="turnoSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset="1" stop-color="#1e2452"/></linearGradient>
<linearGradient id="turnoMorning" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d8fd6"/><stop offset="1" stop-color="#f2b38a"/></linearGradient>
<radialGradient id="turnoGlow"><stop offset="0" stop-color="#3fb950" stop-opacity="0.5"/><stop offset="1" stop-color="#3fb950" stop-opacity="0"/></radialGradient>
</defs>`

const GREEN = '#3fb950'

// When the refrain comes back: the savepoints go, the sleepers with them.
const againAt = (song: Song) => partsOf(song, 'drop')[1]?.start ?? song.outroAt

// ---------- the city falling asleep in the window ----------

function city(song: Song) {
  const r = random(1216)
  // The last office goes dark a beat into the line about its light; the
  // others before it, one by one from the first bar.
  const last = (lineAt(song, 'luce') ?? song.lines[0]!.start) + song.beat
  const towers: [number, number, number][] = [[612, 58, 14], [628, 44, 13], [643, 64, 15], [660, 50, 14], [676, 60, 20]]
  let windows = ''
  const lit: [number, number][] = []
  for (const [x, top, w] of towers) {
    for (let y = top + 5; y < 92; y += 8) {
      for (let wx = x + 2; wx + 5 <= x + w; wx += 6) if (r() < 0.45) lit.push([wx, y])
    }
  }
  lit.forEach(([x, y], i) => {
    const off = i === lit.length - 1 ? last : (last * (i + 1)) / lit.length - r() * song.beat
    windows += `<path d="M${x} ${y}h4v5h-4z"><set attributeName="fill" to="#20264a" begin="${sec(off)}" fill="freeze"/></path>`
  })
  const buildings = towers.map(([x, top, w]) => `<rect x="${x}" y="${top}" width="${w}" height="${98 - top}" fill="#141833"/>`).join('')
  // The stars, once the city is dark.
  let stars = ''
  for (let i = 0; i < 9; i++) {
    stars +=
      `<circle cx="${n1(614 + r() * 80)}" cy="${n1(24 + r() * 26)}" r="${n1(0.5 + r() * 0.5)}" fill="#fff" opacity="0">` +
      `<animate attributeName="opacity" values="0.3;1;0.3" dur="${n1(2 + r() * 2)}s" begin="${sec(last + i * 0.3)}" repeatCount="indefinite"/></circle>`
  }
  const moon = `<circle cx="684" cy="32" r="6" fill="#f3ecd0"/><circle cx="686.5" cy="30.5" r="5.2" fill="#0b1030"/>`
  const morning =
    `<rect x="610" y="20" width="88" height="78" fill="url(#turnoMorning)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.9" begin="${sec(song.outroAt)}" dur="5s" fill="freeze"/></rect>`
  // The moon and the stars fade as the morning comes, which is drawn over them.
  const night = `<g>${moon}${stars}<animate attributeName="opacity" from="1" to="0" begin="${sec(song.outroAt)}" dur="4s" fill="freeze"/></g>`
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#2a2d36"/><rect x="610" y="20" width="88" height="78" fill="url(#turnoSky)"/>` +
    `${night}${morning}${buildings}<g fill="#ffd27a">${windows}</g>`
  )
}

// ---------- HANA's rack ----------

function rack(song: Song) {
  const lights = dropLights(song)
  const start = song.lines[0]!.start
  const glow =
    `<circle cx="300" cy="400" r="170" fill="url(#turnoGlow)" opacity="0">` +
    `<set attributeName="opacity" to="0.9" begin="${lights.on}"/><set attributeName="opacity" to="0" begin="${lights.off}"/></circle>`
  // The screen: HANA online, and a savepoint every two bars.
  const screen =
    `<rect x="215" y="266" width="170" height="92" rx="4" fill="#0a1410" stroke="#2c3a48" stroke-width="3"/>` +
    `<text x="226" y="308" font-family="${MONO}" font-weight="700" font-size="44" fill="${GREEN}">HANA</text>` +
    `<circle cx="358" cy="292" r="11" fill="${GREEN}"><animate attributeName="opacity" values="1;0.4;1" dur="${lap(2 * song.beat)}" repeatCount="indefinite"/></circle>` +
    `<rect x="228" y="324" width="144" height="22" fill="#16261c"/>` +
    `<rect x="228" y="324" width="0" height="22" fill="${GREEN}">` +
    `<animate attributeName="width" values="0;144" dur="${lap(2 * song.bar)}" begin="${sec(start)}" end="${sec(song.outroAt)}" repeatCount="indefinite"/></rect>`
  // The disks, each blinking at its own pace.
  let disks = ''
  for (let i = 0; i < 3; i++) {
    const y = 370 + i * 38
    disks +=
      `<rect x="215" y="${y}" width="170" height="31" rx="2" fill="#262f3d" stroke="#3a4658" stroke-width="3"/><path d="M228 ${y + 15.5}h76" stroke="#1a2029" stroke-width="9"/>` +
      `<rect x="326" y="${y + 9}" width="16" height="13" fill="#7dd3fc"><animate attributeName="opacity" values="1;0.2;1" dur="${lap((i + 2) * song.beat)}" repeatCount="indefinite"/></rect><rect x="356" y="${y + 9}" width="16" height="13" fill="${GREEN}"/>`
  }
  // The backup unit: dark until the line sings of it, then lit, its reel turning.
  const backup = lineAt(song, 'backup')
  const unit =
    `<rect x="215" y="484" width="170" height="50" rx="2" fill="#262f3d" stroke="#3a4658" stroke-width="3"/>` +
    `<text x="224" y="520" font-family="${MONO}" font-weight="700" font-size="30" fill="#5d6b80">BACKUP` +
    (backup === undefined ? '' : `<set attributeName="fill" to="#ffd166" begin="${sec(backup)}" fill="freeze"/>`) +
    `</text><g transform="translate(359 509)"><circle r="18" fill="#1a2029" stroke="#5d6b80" stroke-width="4"/><path d="M0 0V-14" stroke="#5d6b80" stroke-width="7">` +
    (backup === undefined ? '' : `<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.2s" begin="${sec(backup)}" repeatCount="indefinite"/>`) +
    `</path></g>`
  return (
    `${glow}<ellipse cx="300" cy="545" rx="130" ry="6" fill="#000" opacity="0.3"/>` +
    `<rect x="200" y="252" width="200" height="293" rx="6" fill="#1d2430" stroke="#3a4658" stroke-width="4"/>` +
    `${screen}${disks}${unit}`
  )
}

// ---------- behind the band: the hours and the savepoints ----------

// The clock on the wall, two nights long: what the words say, when they say it.
function clock(song: Song) {
  const hours: [string, number | undefined][] = [
    ['22:00', 0], ['00:00', lineAt(song, 'luce')], ['02:00', wordAt(song, 'due')], ['07:00', wordAt(song, 'mattino')],
    ['23:00', partsOf(song, 'verse')[1]?.start], ['03:00', wordAt(song, 'tre')], ['05:00', partsOf(song, 'drop')[1]?.start], ['07:00', song.outroAt],
  ]
  const shown = hours.flatMap(([text, at]) => (at === undefined ? [] : [{ at, text, attrs: 'x="258" y="59"' }]))
  return (
    `<rect x="203" y="28" width="110" height="40" rx="4" fill="#0b0f16" stroke="#3a4658" stroke-width="3"/>` +
    `<g font-family="${MONO}" font-weight="700" font-size="31" text-anchor="middle" fill="#ff6b5e">${inTurn(shown)}</g>`
  )
}

// The savepoints: from the line that sings of them a floppy disk drops behind
// the band every two beats, onto one pile or another; the second refrain takes
// them all up.
function disks(song: Song) {
  const from = lineAt(song, 'savepoint')
  if (from === undefined) return ''
  const disk =
    `<g id="turnoDisk"><path d="M0 0H31L36 5V35H0Z"/>${box(8, 0, 19, 12, '#cfd8e3')}${box(19, 2, 5, 8, '#2b3346')}${box(5, 17, 26, 18, '#f4f1ea')}${box(9, 21, 18, 2.5, '#8fa3bd')}${box(9, 27, 12, 2.5, '#8fa3bd')}</g>`
  const piles: [number, number][] = [[194, 0], [918, 0], [786, 0], [194, 1], [918, 1], [786, 1], [918, 2]]
  const colors = ['#3b82f6', '#e5484d', '#8b5cf6', '#2ec4a0', '#f59e0b']
  const falling = piles
    .map(([x, level], i) =>
      `<g transform="translate(${x + (i % 3) * 2} ${115 - level * 36})"><g transform="translate(0 -200)"><animateTransform attributeName="transform" type="translate" values="0 -200;0 0;0 -9;0 0" keyTimes="0;.6;.8;1" begin="${sec(from + 2 * i * song.beat)}" dur="0.7s" fill="freeze"/>` +
      `<g fill="${colors[i % colors.length]}">${i ? `<use href="#turnoDisk"/>` : disk}</g></g></g>`,
    )
    .join('')
  return `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 6;0 -230" keyTimes="0;.3;1" begin="${sec(againAt(song) - 0.9)}" dur="1s" fill="freeze"/>${falling}</g>`
}

// ---------- in front of the band: who sleeps and who does not ----------

// Something that comes up from under the stage and goes back down, each time
// from one second to another.
function visit(spans: readonly (readonly [number, number])[], depth: number, content: string) {
  const down = spans.filter(([, to]) => to < Infinity)
  return (
    `<g transform="translate(0 ${depth})"><animateTransform attributeName="transform" type="translate" values="0 ${depth};0 -8;0 0" keyTimes="0;.7;1" begin="${spans.map(([from]) => sec(from)).join(';')}" dur="0.7s" fill="freeze"/>` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 ${depth}" keyTimes="0;.3;1" begin="${down.map(([, to]) => sec(to)).join(';')}" dur="0.6s" fill="freeze"/>${content}</g>`
  )
}

// Something seen only from one second to another.
const during = (from: number, to: number, content: string) =>
  `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${sec(from)}" dur="${sec(to - from)}"/>${content}</g>`

// Letters of sleep, rising one after the other, each time from one second to another.
const snore = (spans: readonly (readonly [number, number])[]) => {
  const letters = [[0, 15], [1, 20], [2, 26]].map(([i = 0, size]) => {
    const when = `begin="${spans.map(([from]) => sec(from + i * 0.9)).join(';')}" end="${spans.map(([, to]) => sec(to)).join(';')}" dur="2.7s" repeatCount="indefinite"`
    return `<text font-size="${size}" opacity="0">Z<animateTransform attributeName="transform" type="translate" values="0 0;12 -22;8 -46;20 -66" ${when}/><animate attributeName="opacity" values="0;1;1;0" ${when}/></text>`
  })
  return `<g font-family="${NEON}" font-weight="700" fill="#bcd0ff">${letters.join('')}</g>`
}

// What the coolant of the red button's chaos lifts from the floor and rocks,
// until it drains away; nobody in it takes any notice.
function afloat(song: Song, content: string) {
  const when = `begin="${chaosAt(song)(1.4)}" dur="7s"`
  return (
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -17;0 -9;0 -17;0 -9;0 -15;0 0" ${when}/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0 140 215;-4 140 215;4 140 215;-4 140 215;4 140 215;-3 140 215;0 140 215" ${when}/>${content}</g></g>`
  )
}

// The bassist sleeps too, at «tu dormi e non lo sai». His letters go up beside
// the clock, and are drawn on its plane, or the camera would push them over it.
function nap(song: Song) {
  const from = lineAt(song, 'dormi')
  return from === undefined ? '' : `<g transform="translate(307 104)">${snore([[from, againAt(song)]])}</g>`
}

// The bed, from the side, and the Claude in it under its nightcap: asleep, its
// blanket going up and down, until the last morning, when it sits up, has a look
// at it and wants five more minutes. It stands far enough in to be seen whole
// when the camera comes closest.
function bed(song: Song, sleeps: readonly (readonly [number, number])[]) {
  const wakes = song.outroAt + 2.6
  const dozes = wakes + 3.6
  const closed = box(18, -52, 7, 2.5, '#1a0f14') + box(37, -52, 7, 2.5, '#1a0f14') + box(28, -45, 5, 4, '#1a0f14')
  const open = box(18, -56, 5, 5, '#000') + box(39, -56, 5, 5, '#000') + box(26, -47, 10, 4, '#1a0f14')
  const says = (text: string) => `<text x="80" y="19.5" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="16" fill="#1e2452">${text}</text>`
  return (
    `<g transform="translate(80 222)">${box(0, -58, 7, 58, '#8a5a33')}${box(-2, -62, 11, 6, '#a8743a')}${box(126, -38, 7, 38, '#8a5a33')}${box(5, -17, 122, 8, '#8a5a33')}${box(7, -29, 119, 12, '#e9e4f5')}` +
    `<rect x="8" y="-41" width="46" height="13" rx="5" fill="#fff"/>${box(13, -62, 36, 27, ORANGE)}` +
    `<path d="M10 -60H52L46 -72L26 -77L2 -66L-2 -58L6 -60Z" fill="#4f6bdc"/>${box(10, -63, 42, 5, '#fff')}<circle cx="-2" cy="-55" r="5" fill="#fff"/>` +
    `<g transform="translate(0 -17)"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 1.12;1 1" dur="3.2s" repeatCount="indefinite"/><path d="M42 0V-20Q62 -32 84 -27T127 -15V0Z" fill="#5b4bc4"/><path d="M42 0V-20Q47 -23 52 -25V0Z" fill="#dfe3ff"/>` +
    `<use href="#sparkle" x="70" y="-13" fill="${GOLD}"/><use href="#sparkle" x="92" y="-14" fill="${GOLD}"/><use href="#sparkle" x="112" y="-8" fill="${GOLD}"/></g></g>` +
    `<g><set attributeName="visibility" to="hidden" begin="${sec(wakes)}" dur="${sec(dozes - wakes)}"/>${closed}</g>` +
    during(wakes, dozes, `${open}<g>${shift('0 0;0 -4', 2 * song.beat, wakes, dozes)}${box(4, -70, 8, 18, ORANGE)}${box(50, -70, 8, 18, ORANGE)}</g>`) +
    `<g transform="translate(46 -70)">${snore([...sleeps, [song.outroAt + 1, wakes], [dozes + 2.2, song.duration]])}</g>` +
    `<g transform="translate(-4 -122)">${during(wakes, dozes + 2.6, `<path d="M0 0H160V28H66L46 42L50 28H0Z" fill="#fff"/>`)}${during(wakes, dozes, says('Buongiorno!'))}${during(dozes, dozes + 2.6, says('Altri 5 minuti…'))}</g>` +
    `</g>`
  )
}

// Claudes in sheep's clothing, no taller than the singer's chin: they run
// across the stage in front of the band and jump over the bed, and each jump is
// counted. The second night the count goes on from ninety-five, and after the
// hundredth comes one with a wolf's ears, tail and teeth.
function sheep(passes: readonly [number, number]) {
  const RUN = 7.5
  const APART = 1.6
  const wool =
    `<path d="M-1 -1.2H9V.7H-1ZM.2 -2.1h2.4v1h-2.4zM3 -2.5h2.2v1.4h-2.2zM5.7 -2.1h2.2v1h-2.2zM-1.7 .3H.5V4H-1.7ZM7.5 .3H9.7V4H7.5ZM-1.7 3.5H9.7V6.3H-1.7Z" fill="#fbf8f1"/>` +
    box(-1.7, 5.6, 11.4, 0.7, '#d8d0c0') + box(-3.2, 0.7, 1.7, 1, '#e9a17f') + box(9.5, 0.7, 1.7, 1, '#e9a17f')
  const one = `<g id="turnoSheep">${extra({ x: 0, feet: 0, u: 4.2, walk: { step: 0.13, begin: passes.map(sec).join(';'), end: passes.map(t => sec(t + RUN + 5 * APART)).join(';') }, arms: '', front: wool })}</g>`
  const wolf =
    `<g transform="scale(1.15)"><path d="M12 -14C30 -12 34 -26 46 -34C48 -20 42 -4 14 -6Z" fill="#7d8697"/><use href="#turnoSheep"/>` +
    `<path d="M-20 -38L-17 -58L-5 -42ZM20 -38L17 -58L5 -42Z" fill="#7d8697"/><path d="M-11 -23H11L8 -17L5 -23L2.5 -17L0 -23L-2.5 -17L-5 -23L-8 -17Z" fill="#fff"/></g>`
  const running = (begin: string, who: string) => `<g transform="translate(-200 0)"><animateMotion path="M1330 222H498Q348 30 198 222H130" dur="${sec(RUN)}" begin="${begin}"/>${who}</g>`
  const counted = (text: string, at: number) => `<text opacity="0">${text}<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.7;1" dur="1.4s" begin="${sec(at + RUN * 0.8)}"/></text>`
  let run = ''
  let count = ''
  for (let i = 0; i < 5; i++) {
    const [first, second] = [passes[0] + i * APART, passes[1] + i * APART]
    run += running(`${sec(first)};${sec(second)}`, i ? `<use href="#turnoSheep"/>` : one)
    count += counted(`${i + 1}`, first) + counted(`${i + 96}`, second)
  }
  const last = passes[1] + 5 * APART
  return (
    run + running(sec(last), wolf) +
    `<g transform="translate(186 72)" text-anchor="middle" font-family="${NEON}" font-weight="700" font-size="44" fill="${GOLD}" stroke="#0b1030" stroke-width="1.5">${count}<g fill="#ff6b5e">${counted('101?', last)}</g></g>`
  )
}

// The giant cup, and the Claude that stays awake in it, looking left and right;
// it sways a little, as a boat would, and steams beside the heart on the wall.
// Once a lump of sugar drops in beside him and throws him up in the air, his
// arms with him; when it comes again it is the tenth, and he trembles.
function mug(song: Song, times: readonly number[]) {
  const [first = 0, again = song.outroAt] = times
  const plop = wordAt(song, 'chiudo') ?? first + 6
  const eye = (x: number) => box(x, 0.2, 2.8, 2.8, '#fff') + `<g>${shift('0 0;1.2 0', 4 * song.beat, first, song.outroAt)}${box(x + 0.2, 0.9, 1.4, 1.4, '#000')}</g>`
  const steam = (x: number, wait: number) =>
    `<path d="M${x} -118q-9 -10 0 -20t0 -20" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0"><animate attributeName="opacity" values="0;.55;0" dur="2.6s" begin="${sec(first + wait)}" end="${sec(song.outroAt)}" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 8;0 -12" dur="2.6s" begin="${sec(first + wait)}" end="${sec(song.outroAt)}" repeatCount="indefinite"/></path>`
  const thrown = (height: number) => `<animateTransform attributeName="transform" type="translate" values="0 0;0 ${-height};0 0" dur="1.2s" begin="${sec(plop)}" calcMode="spline" keyTimes="0;.45;1" keySplines=".1 .7 .4 1;.6 0 .9 .4"/>`
  const sugar = during(
    plop - 0.45, plop + 0.15,
    `<g transform="translate(38 -330)"><animateTransform attributeName="transform" type="translate" values="38 -330;38 -98;38 -40" keyTimes="0;.8;1" dur="0.6s" begin="${sec(plop - 0.45)}"/>${box(-15, -15, 30, 30, '#fff')}${box(-15, 8, 30, 7, '#c9d4e6')}${box(8, -15, 7, 30, '#dfe7f5')}</g>`,
  )
  const splash =
    `<path d="M-50 -88h0M-34 -106h0M-14 -96h0M16 -112h0M36 -98h0M52 -110h0" stroke="#a8693c" stroke-width="11" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="1;1;0" dur="0.8s" begin="${sec(plop)};${sec(plop + 1.15)}"/><animateTransform attributeName="transform" type="translate" values="0 24;0 -26;0 -34;0 0" dur="0.8s" begin="${sec(plop)};${sec(plop + 1.15)}"/></path>`
  const tenth = `begin="${sec(again - 1)}" fill="freeze"/>`
  return (
    `<g transform="translate(108 220)"><g><animateTransform attributeName="transform" type="rotate" values="-2.5;2.5;-2.5" dur="${lap(4 * song.beat)}" begin="${sec(first)}" end="${sec(song.outroAt)}" repeatCount="indefinite"/>` +
    `<ellipse rx="76" ry="6" fill="#b8c4d6"/><path d="M52 -62C92 -70 90 -18 46 -22" stroke="#e4ded0" stroke-width="10" fill="none"/>` +
    `<ellipse cy="-74" rx="60" ry="12" fill="#f4f1ea"/><ellipse cy="-73" rx="54" ry="9" fill="#4a2c18"/>` +
    `<g>${shift('0 0;2 0', 0.12, again, song.outroAt)}<g>${thrown(84)}${extra({ x: 0, feet: -58, u: 6, arms: '', front: eye(0.4) + eye(4.8) + box(3.2, 3.6, 1.6, 1, '#1a0f14') })}</g></g>${sugar}` +
    `<path d="M-60 -74A60 12 0 0 0 60 -74L52 -12Q50 -2 36 -2H-36Q-50 -2 -52 -12Z" fill="#f4f1ea"/><path d="M60 -74L52 -12Q50 -2 36 -2H20Q36 -4 40 -65Q56 -68 60 -74Z" fill="#d9d2c2"/>` +
    `<g>${thrown(108)}${box(-40, -72, 16, 14, ORANGE)}${box(24, -72, 16, 14, ORANGE)}</g>${splash}` +
    `<g text-anchor="middle" font-family="${MONO}" font-weight="700" fill="#2ea57f"><text x="-4" y="-22" font-size="28">HANA<set attributeName="visibility" to="hidden" ${tenth}</text>` +
    `<g font-size="22" visibility="hidden"><set attributeName="visibility" to="visible" ${tenth}<text x="-4" y="-36">CAFFÈ</text><text x="-4" y="-14">N. 10</text></g></g>${steam(-4, 0)}${steam(28, 1.3)}</g></g>`
  )
}

function front(song: Song) {
  const evening = lineAt(song, 'città')
  const night = lineAt(song, 'dormi')
  const awake = [lineAt(song, 'sveglia'), lineAt(song, 'sveglia', 1)].flatMap(at => (at === undefined ? [] : [at - 0.3]))
  if (evening === undefined || night === undefined) return ''
  const sleeps = [[evening - 8, evening + 12.6], [night - 2.4, againAt(song) - 0.6]] as const
  const cups = awake.map(at => [at, (partsOf(song, 'drop').find(d => d.start <= at && at < d.end)?.end ?? song.outroAt) - 0.8] as const)
  return (
    afloat(song, visit([...sleeps, [song.outroAt + 0.6, Infinity]], 90, bed(song, sleeps)) + (cups.length ? visit(cups, 190, mug(song, awake)) : '')) +
    sheep([evening - 2.8, night - 2])
  )
}

// ---------- the cup of coffee for the singer's hand ----------

const CUP = [
  '.........',
  '...S..S..',
  '..S..S...',
  '...S..S..',
  '.........',
  '.WWWWWW..',
  '.WKKKKWW.',
  '.WWWWWW.W',
  '.WWWWWW.W',
  '.WWWWWWW.',
  '..WWWW...',
  '.PPPPPP..',
  '.........',
  '.........',
  '.........',
]
const CUP_COLORS: Record<string, string> = { S: '#cfd8e3', W: '#f4f1ea', K: '#5a3a24', P: '#b8c4d6' }

export const TURNO: Scenery = {
  neon: ['OGNI NOTTE', 'TUTTE LE NOTTI'],
  defs: DEFS,
  wall: city,
  prop: rack,
  backdrop: song => disks(song) + clock(song) + nap(song),
  overlay: front,
  gadget: { pixels: CUP, colors: CUP_COLORS },
}
