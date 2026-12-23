import { AMBIENCES } from './ambiences'
import { CHAOS, chaosAt, climaxAt } from './chaos'
import { extra, FONT, GOLD, HEIGHT, ORANGE, random, sec, WIDTH } from './draw'
import type { AmbienceId, Song } from './song'
import { ambienceOf, sectionsOf } from './song'

// The extras: small things that happen once and are not in the script, picked
// for each run of the song out of a pool, so no two shows are the same. The
// radio always draws run 0, and always gets the same ones.
// Whoever comes on is a Claude of the place, with its laurel, headset or
// helmet: one drawing for all (#extrasClaude), its legs stepping whenever one
// of them walks, as no two gags are ever on at once.

// A gag lasts eight beats, or sixteen of a fast song: as long as a line or two,
// so it comes in with the words and is gone when the next ones start.
const BEATS = 8
const paceOf = (song: Song) => (song.beat < 0.55 ? 2 * song.beat : song.beat)

// ---------- what a gag is written with ----------

const shape = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`
// Strokes, and dots where they have no length; only one that bends has an inside to leave empty.
const line = (d: string, color: string, width: number, rest = '') => `<path d="${d}"${/[qc]/.test(d) ? ' fill="none"' : ''} stroke="${color}" stroke-width="${width}"${rest}/>`
const at = (x: number, y: number, art: string) => `<g transform="translate(${x} ${y})">${art}</g>`
// A Claude in cells of `u`, its feet at (x, y), and what it wears, in its cells.
const claude = (u: number, wears = '', x = 0, y = 0) => {
  const place = `transform="${x || y ? `translate(${x} ${y})` : ''}scale(${u})"`
  return wears ? `<g ${place}><use href="#extrasClaude"/>${wears}</g>` : `<use href="#extrasClaude" ${place}/>`
}

type Move = 'translate' | 'rotate' | 'scale'

// The clock of a gag that starts at `start`: every time in it is in beats, and
// a move is a list of `beat value` steps, the first held before, the last after.
function clock(start: number, beat: number) {
  const walks: [number, number][] = []
  const when = (from: number, to: number) => `begin="${sec(start + from * beat)}" dur="${sec((to - from) * beat)}"`
  const keys = (steps: string) => {
    const list = steps.split(',').map(step => {
      const [t = '0', ...value] = step.trim().split(' ')
      return [Number(t) / BEATS, value.join(' ')] as const
    })
    const [first, last] = [list[0]!, list.at(-1)!]
    if (first[0] > 0) list.unshift([0, first[1]])
    if (last[0] < 1) list.push([1, last[1]])
    return `values="${list.map(k => k[1]).join(';')}" keyTimes="${list.map(k => String(+k[0].toFixed(3)).replace('0.', '.')).join(';')}" ${when(0, BEATS)}`
  }
  return {
    walks,
    keys,
    // The Claudes' legs step, from a beat to another.
    walk: (from: number, to: number) => void walks.push([start + from * beat, start + to * beat]),
    // Seen only from a beat to another.
    during: (from: number, to: number, art: string) => `<g opacity="0"><set attributeName="opacity" to="1" ${when(from, to)}/>${art}</g>`,
    move: (type: Move, steps: string, art: string) => `<g><animateTransform attributeName="transform" type="${type}" ${keys(steps)}/>${art}</g>`,
    // To and fro every `every` beats, from a beat to another.
    loop: (type: Move, values: string, every: number, art: string, from = 0, to = BEATS) =>
      `<g><animateTransform attributeName="transform" type="${type}" values="${values}" dur="${sec(every * beat)}" begin="${sec(start + from * beat)}" repeatDur="${sec((to - from) * beat)}"/>${art}</g>`,
    // A speech bubble, its tip at (x, y), its body above it, moved by `dx`, or at its left.
    say: (x: number, y: number, text: string, from: number, to: number, dx: number | 'left' = 0) => {
      const w = 2 * Math.round(text.length * 3.7 + 8)
      const [body, tx, ty] = dx === 'left' ? [`M0 0l-9-6v-7h${-w}v23h${w}v-7z`, -9 - w / 2, 3] : [`M0 0l-5-8H${dx - w / 2}v-23h${w}v23H5z`, dx, -15]
      return at(
        x,
        y,
        `<g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.2;1;1;0" keyTimes="0;.08;.13;.95;1" ${when(from, to)}/>` +
          `${shape(body, '#fff')}<text${tx ? ` x="${tx}"` : ''} y="${ty}">${text}</text></g>`,
      )
    },
  }
}
type Clock = ReturnType<typeof clock>

// ---------- the pool ----------

// A gag: where it plays, what it takes up, the words that call for it, and its
// drawing. One from each place makes a run: at the left of the stage, across its
// front, and a surprise for the band. In each, the first one called is the radio's.
// The camera closes in while the verse goes on: what matters stays between 90
// and 1020, with its feet at 220 at most; what crosses the front stays below
// 172, where the singer's mouth ends, and nothing stops at the sign, which
// starts at 390 where it is longest.
type Place = 'side' | 'front' | 'surprise'
// The floor at the left, the strip along the front of the stage, the wall at the
// left, the heads of the band, who have a part in some, and the way out at the
// left, where most of them are still leaving when the next line starts.
type Spot = 'floor' | 'front' | 'wall' | 'band' | 'exit'
type Gag = { place: Place; takes: readonly Spot[]; cue: RegExp; draw: (c: Clock) => string }

const DUCK =
  shape('M24-22l16-12-6 26z', '#fd4') + `<ellipse cx="4" cy="-15" rx="29" ry="15" fill="#fd4"/><circle cx="-14" cy="-38" r="14" fill="#fd4"/>` +
  shape('M-26-42l-15 6 15 5z', '#f83') + line('M-18-41h0', '#112', 5) + shape('M-4-20q12 16 24-2-12 0-24 2z', '#ea2')

const GAGS: Record<string, Gag> = {
  // One comes down by parachute, and then the parachute on him.
  parachute: {
    place: 'side',
    takes: ['floor', 'wall', 'exit'],
    cue: /il vento/,
    draw: c => {
      c.walk(4.3, 8)
      const canopy =
        shape('M-60 0a60 48 0 0 1 120 0q-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0z', '#f56') +
        shape('M-40 0q4-38 40-48-20 14-20 48-10-8-20 0zM40 0q-4-38-40-48 20 14 20 48 10-8 20 0z', '#fed')
      return c.move(
        'translate',
        '0 165 -10,3 165 217,4.3 165 217,5 178 217,5.9 142 217,6.5 156 217,7.9 -70 217',
        c.move('rotate', '0 -7 0 -90,.8 7 0 -90,1.6 -7 0 -90,2.4 5 0 -90,3 0 0 -90', claude(4.6) + c.during(0, 3.1, line('M-14-33L-58-86M14-33L58-86M-8-36L-20-86M8-36L20-86', '#fed', 1.2)) +
          c.move('translate', '3 0 -86,3.8 0 -8', c.move('scale', '3 1 1,3.8 .6 .95', canopy))) + c.say(0, -58, 'Chi ha spento?', 4.4, 6.5),
      )
    },
  },
  // The user's pointer copies a Claude and pastes it three times, then thinks better of it.
  copies: {
    place: 'side',
    takes: ['floor', 'exit'],
    cue: /altro me|raddoppi|savepoint|tutti i claude/,
    draw: c => {
      c.walk(0, 1.3)
      c.walk(7.1, 8)
      const word = (text: string, from: number, to: number) => c.during(from, to, `<text x="-10" y="-25">${text}</text>`)
      return (
        `<clipPath id="extrasPaste"><rect width="141" height="224"><animate attributeName="width" ${c.keys('0 141,3.2 187,3.8 233,4.4 279,6 233,6.4 187,6.8 141')} calcMode="discrete"/></rect></clipPath>` +
        c.loop('translate', '0 0;0 -8;0 0', 0.5, c.move('translate', '0 -40 218,1.3 118 218,7.1 118 218,8 -40 218', claude(4)) + `<g clip-path="url(#extrasPaste)">${[164, 210, 256].map(x => claude(4, '', x, 218)).join('')}</g>`, 5, 6) +
        c.during(1.7, 2.8, line('M91 177h54v44h-54z', '#7df', 2, ' fill="none" stroke-dasharray="5 5"')) +
        c.move('translate', '0 340 -40,1.5 135 197,2.8 135 197,4.4 273 197,6.9 273 197,7.6 330 -40',
          `<path d="M0 0v28l7-6 5 11 5-2-5-11h9z" fill="#fff" stroke="#112" stroke-width="2"/>` +
            c.during(1.7, 7, shape('M-43-41h66v23h-66z', '#7df')) + word('Copia', 1.7, 2.8) + word('Incolla', 2.8, 5.6) + word('Annulla', 5.6, 7))
      )
    },
  },
  // A saucer, a Claude at its wheel, takes one of them up and gives a cow back.
  saucer: {
    place: 'side',
    takes: ['floor', 'wall', 'exit'],
    cue: /il dio|gli dèi/,
    draw: c => {
      c.walk(0, 1.4)
      c.walk(2.3, 3.5)
      const cow =
        `<g transform="scale(4)">` + shape('M-5-9h11v5h1v-4h.7v5h-1.7v3h-1.6v-3h-1.6v3h-1.6v-3h-2v3h-1.6v-3h-1v3h-1.6zM-9-12h5v5h-5z', '#fff') +
        shape('M-1-9h3v2.6h-3zM3.5-7.5h2.5v2.5h-2.5zM-9-12h1.8v2h-1.8zM-8.2-10.4h.9v1h-.9zM-5.8-10.4h.9v1h-.9z', '#223') + shape('M-9.6-8.6h4v2h-4zM1.6-4h2v1h-2z', '#f9b') + shape('M-8.8-13.2h.8v1.2h-.8zM-5-13.2h.8v1.2h-.8z', '#dc8') + `</g>`
      const saucer =
        shape('M-21-5a21 24 0 0 1 42 0z', '#7ba') + claude(2, '', 0, -4) +
        `<ellipse rx="48" ry="12" fill="#78b"/><ellipse cy="-4" rx="44" ry="8" fill="#bbe"/>` + line('M-34 3h0M-12 7h0M12 7h0M34 3h0', GOLD, 6)
      return (
        `<g opacity="0"><animate attributeName="opacity" ${c.keys('1.6 0,2.4 .4,4.9 .4,5.7 0')}/>${shape('M174 74h22l36 144h-94z', '#bfd')}</g>` +
        c.move('translate', '0 -40 218,1.4 185 218,2.3 185 218,3.5 185 90,3.6 185 90,4.8 185 218,6.8 185 218,8 -50 218', c.move('scale', '2.3 1,3.5 .25,3.6 .25,4.8 1', c.during(0, 3.55, claude(5)) + c.during(3.55, 8, cow))) +
        c.move('translate', '0 -70 10,1.5 185 60,1.8 185 66,5.6 185 66,6.6 400 -60', saucer) +
        c.say(157, 164, 'Muu?', 5.1, 6.7)
      )
    },
  },
  // A swatter comes up behind a bug, which turns round: it is a feature.
  bug: {
    place: 'side',
    takes: ['floor', 'exit'],
    cue: /fatture|ticket|erre ci otto/,
    draw: c => {
      c.walk(0, 2.2)
      c.walk(6.6, 8)
      const bug =
        c.loop('translate', '-2 0;3 0;-2 0', 0.4, line('M-17-9l-6 9M0-7v7M16-9l6 9M34-22l3-8M40-20l8-5', '#492', 4)) + shape('M-28-5a28 27 0 0 1 56 0z', '#7d4') +
        line('M-14-17h0M1-24h0M13-15h0M-4-9h0', '#492', 8) + line('M32-12h0', '#492', 22) + line('M36-14h0', '#fff', 9) + line('M38-14h0', '#112', 4)
      const swatter = at(25, -26, c.move('rotate', '2 -20,2.6 -45,2.8 15,3 -32,5.2 -32,5.7 -90', line('M0 0v-24', '#dca', 3) + line('M0-46v24', '#f79', 20, ' stroke-dasharray="4 1.5" stroke-linecap="butt"')))
      return (
        c.move('translate', '0 -40 216,2 229 216,6.6 229 216,8 -40 216', c.move('scale', '2.6 1 1,2.9 -1 1', bug)) +
        c.move('translate', '0 -120 218,2.2 110 218,6.6 110 218,7.8 -60 218', swatter + claude(5)) +
        c.say(204, 180, 'Sono una feature!', 3, 5.4, 10) + c.say(110, 172, 'Ah, scusi.', 5.5, 6.7, 12)
      )
    },
  },
  // Somebody of the audience stands up to film the show, finds us behind, and sits down again.
  audience: {
    place: 'side',
    takes: ['floor', 'wall', 'exit'],
    cue: /per te/,
    draw: c =>
      c.move(
        'translate',
        '0 14 134,1 14 6,1.3 14 12,6.4 14 12,8 14 120',
        c.loop('rotate', '-2 140 224;2 140 224;-2 140 224', 2,
          c.move('translate', '3.6 0 0,4 0 90', shape('M189 94h34v58h-34z', '#001') + shape('M192 98h28v48h-28z', '#638') + claude(2.6, '', 206, 138) + line('M215 103h0', '#f44', 5) + shape('M192 150h24v46h-24z', '#a64')) + shape('M84 132h112v99h-112zM62 160h22v22h-22z', '#a64'), 1.3, 4) +
          c.during(4, 8, shape('M98 146h14v14h-14zM168 146h14v14h-14z', '#000') + shape('M90 164h16v7h-16zM174 164h16v7h-16z', '#f87')) + c.say(140, 128, 'Scusate…', 4.3, 6.5),
      ),
  },
  // The consultant, tie and laptop, has bad news, and runs to give it.
  consultant: {
    place: 'front',
    takes: ['floor', 'front'],
    cue: /trasporti|sistema|riunioni|credo di sapere/,
    draw: c => {
      c.walk(0, 1)
      c.walk(3.6, 7.6)
      const laptop = shape('M20-38h30v20h-30z', '#e45') + line('M35-34v7M35-22h0', '#fff', 3.5) + shape('M16-18h36v3h-36z', '#bbc') + shape('M14-24h9v8h-9z', ORANGE)
      return (
        c.move('translate', '0 -50 220,1 130 220,3.6 130 220,7.6 1200 220', c.loop('translate', '0 0;0 -6;0 0', 0.5, claude(5, shape('M-.6-6h1.2l-.2.8.5 2-.9 1.2-.9-1.2.5-2z', '#47f')) + laptop, 1, 3.6) +
          c.during(3.6, 8, c.loop('rotate', '-7 -60 -20;7 -60 -20;-7 -60 -20', 0.7, shape('M-30-30l-11-4-5 14 11 4zM-58-20l-12 2 2 14 12-2zM-84-34l-10-6-7 12 10 6zM-112-22l-12-2-3 14 12 2z', '#fff')))) +
        c.say(130, 174, "C'è un dump!", 1.1, 3.6, 12)
      )
    },
  },
  // The conga line every Italian party ends in.
  conga: {
    place: 'front',
    takes: ['front'],
    cue: /la mia stanza/,
    draw: c => {
      c.walk(0, 8)
      const five = ['#f79', GOLD, '#7df', '#7d4', '#caf'].map((color, i) => claude(4.4, shape('M-2.5-7.7L0-10.1l2.5 2.4z', color), -50 * i)).join('')
      return c.move('translate', '0 -30 220,8 1310 220', c.loop('translate', '0 0;0 -4;0 0', 0.5, five)) + c.say(140, 170, 'Trenino!', 0.8, 2.4)
    },
  },
  // A skater clears the amplifier; something is heard, and the board comes back alone.
  skate: {
    place: 'front',
    takes: ['front', 'exit'],
    cue: /fuggito|parte/,
    draw: c =>
      c.move('translate', '0 -50 220,2.6 680 220,2.8 728 172,3 780 154,3.2 832 172,3.4 880 220,4.4 1150 220', c.move('rotate', '2.6 0 0 -26,3.4 360 0 -26',
        `<g id="extrasBoard">${line('M-29-12q5 5 10 5h38q5 0 10-5', '#3ec', 4)}${line('M-15-3h0M15-3h0', '#ffc', 7)}</g>` +
          at(0, -9, c.move('scale', '1 1,1.7 1.1 .72,2.5 1.1 .72,2.7 .9 1.15,3 1,3.4 1.1 .72,3.8 1', claude(4.4))))) +
      c.say(1000, 190, 'Ahia!', 4.6, 6.2, -6) + c.move('translate', '5.2 1120 219,8 -50 219', `<use href="#extrasBoard"/>`),
  },
  // A fin crosses the floor as if it were the sea; there is a Claude under it.
  fin: {
    place: 'front',
    takes: ['front', 'exit'],
    cue: /mare/,
    draw: c =>
      `<clipPath id="extrasSea"><path d="M0 0h${WIDTH}v216H0z"/></clipPath><g clip-path="url(#extrasSea)">` +
      c.move('translate', '0 1120 216,3.4 342 216,4.2 342 216,4.5 342 236,4.8 342 166,5 342 172,6.3 342 172,6.6 342 216,8 -40 216',
        shape('M-18 16V0q6-26 30-34-8 18 2 34v16z', '#abc') + claude(5, shape('M-4.4-7.6h8.8v2.4h-8.8z', GOLD) + shape('M-3.6-7.2h7.2v1.6h-7.2z', '#7df') + shape('M-3-6.9h1v1h-1zM2-6.9h1v1h-1z', '#000'), 0, 54)) +
      `</g>` +
      c.during(0, 4.3, c.move('translate', '0 1120 216,3.4 342 216', line('M-34 1q-8-6-16 0M30 1q8-6 16 0 8 6 16 0', '#def', 2.5))) + c.say(314, 194, 'Bu!', 5, 6.3, 'left'),
  },
  // A cat runs off with the sausages, a cook after it; then the cook runs back, from a much bigger cat.
  sausages: {
    place: 'front',
    takes: ['front', 'exit'],
    cue: /caos|vino/,
    draw: c => {
      c.walk(0, 8)
      const cat =
        c.during(0, 3.5, line('M38-9q-24 8-56 0t-34 0-36 0-24 0', '#e54', 8, ' stroke-dasharray="13 12"')) +
        c.loop('rotate', '-14 0 -12;14 0 -12;-14 0 -12', 0.5, line('M-20-10l-6 8M-14-10l4 8M8-10l-4 8M13-10l7 8M-22-14q-14-2-13-14', '#cde', 5)) +
        shape('M-24-19h40v11h-40zM11-23l1-7 6 4h5l6-4 1 13-8 5h-10z', '#cde') + line('M18-20h0M25-20h0', '#112', 3)
      return (
        c.move('translate', '0 -80 219,3.2 1150 219,4.3 1240 219,7.7 -100 219', c.move('scale', '3.4 1 1,3.6 -1.5 1.5', cat)) +
        c.move('translate', '0 -220 219,3.55 1130 219,3.9 1130 219,7.1 -60 219', claude(4.2, shape('M-3-7.5h6v-1h1v-2.2h-8v2.2h1z', '#fff')) +
          at(22, -23, c.loop('rotate', '-30;40;-30', 0.5, line('M0 4v-28', '#da6', 3) + line('M0-4v-14', '#da6', 8))))
      )
    },
  },
  // Pizza delivered by scooter, and by air: from head to head, under the sign, and the last one wears it.
  pizza: {
    place: 'surprise',
    takes: ['floor', 'band', 'exit'],
    cue: /caffè|spritz|turno/,
    draw: c => {
      const scooter =
        line('M-24-7h0M25-7h0', '#445', 14) + claude(4.4, shape('M-4.5-7.2c0-3.8 9-3.8 9 0z', '#fff'), -5, -14) +
        shape('M-38-12q0-14 14-14h14v11h17l8-23h7l5 23q9 2 9 9h-13l-5-5h-34l-6 6h-12z', '#e45') + line('M19-40l-9-3M24-32h0', GOLD, 5) + shape('M-54-33h28v6h-28zM-54-41h28v6h-28z', '#fec')
      const pizza = `<circle r="23" fill="#d94"/><circle r="19" fill="#fd6"/>` + line('M-9-8h0M7-10h0M1 2h0M-9 9h0M11 7h0', '#d43', 8) + line('M-1-13h0M-13 0h0M4 12h0', '#494', 5)
      return (
        c.move('translate', '0 -70 219,1.2 165 219,5 165 219,6.6 -90 219', c.move('scale', '4.8 1 1,5 -1 1', scooter)) +
        c.move('translate', '0 -110 171,1.2 125 171,3.4 125 171,3.8 280 108,4.1 410 74,4.4 540 129,4.7 620 74,5 700 67,5.3 785 60,5.7 870 111,7.2 870 111,7.5 908 118,7.9 926 250', c.move('scale', '3.4 1 .4,3.6 1 1,3.8 1 .3,4.1 1 .8,4.4 1 .3,4.7 1 .7,5 1 .3,5.3 1 1,5.7 1 .4,7.2 1 .4,7.5 1 1', pizza)) +
        c.say(160, 160, 'Pizza per la band?', 1.3, 3.4)
      )
    },
  },
  // The duck every programmer asks: down on a string, a word, and up again. It
  // hangs between what sceneries write on the wall and the sign.
  duck: {
    place: 'surprise',
    takes: ['wall', 'band'],
    cue: /saggio|non chiedere|non (lo )?so |pulito|riprovo|aiuto/,
    draw: c =>
      c.move('translate', '0 330 -30,1.5 330 122,1.8 330 110,2.1 330 114,6.7 330 114,8 330 -30', c.loop('rotate', '-4 0 -200;4 0 -200;-4 0 -200', 2, line('M-6-50V-300', '#fed', 1.5) + DUCK)) +
      c.say(276, 106, 'E tu che dici?', 2.2, 4.6, -58) + c.say(287, 82, 'Qua.', 5.1, 6.7, 'left'),
  },
  // A grand piano from above. He pushes it off, as stagehands do.
  piano: {
    place: 'surprise',
    takes: ['floor', 'exit'],
    cue: /piano|pom|dorm|quinte/,
    draw: c => {
      c.walk(0, 1.4)
      c.walk(5.8, 8)
      const piano =
        shape('M-42-46L34-84l12 38z', '#d45') + line('M6-46l14-28', '#fed', 2) + shape('M-46-46h94v18h-94zM-40-28h7v28h-7zM0-28h7v28h-7zM36-28h7v28h-7z', '#b24') + shape('M-60-42h18v7h-18z', '#fff')
      const notes = `<g fill="${GOLD}" font-size="22"><text x="-60" y="-20">♪</text><text x="-22" y="-54">♫</text><text x="28" y="-62">♪</text><text x="66" y="-16">♫</text></g>`
      return (
        at(150, 218, c.move('scale', '1.5 0,3.9 1,6.3 1,6.5 0', `<ellipse rx="52" ry="5" opacity="0.5"/>`)) +
        c.move('translate', '0 -40 217,1.4 150 217,3.4 150 217,3.6 190 200,3.8 230 217,4 230 217,4.2 230 200,4.4 230 217,5.8 230 217,6.3 219 217,7.8 -1 217', claude(4.6)) +
        c.move('translate', '3.4 150 -20,4 150 219,4.2 150 208,4.4 150 219,6.3 150 219,7.8 -70 219', piano) +
        at(150, 172, c.move('scale', '4 0,4.1 .4,5.4 1.3,5.6 0', notes)) + c.say(150, 172, 'Uh?', 2, 3.4)
      )
    },
  },
  // A duck and her ducklings, the last one lost for a moment.
  ducklings: {
    place: 'surprise',
    takes: ['front'],
    cue: /uno per uno|fiore|felici/,
    draw: c => {
      const duckling = (x: number) => `<use href="#extrasDuck" transform="translate(${x})scale(-.46 .46)"/>`
      return (
        `<defs><g id="extrasDuck">${c.loop('rotate', '-7;7;-7', 0.5, DUCK)}</g></defs>` +
        c.move('translate', '0 -40 219,6.6 1260 219', `<use href="#extrasDuck" transform="scale(-.82 .82)"/>` + duckling(-52) + duckling(-88) + duckling(-124)) +
        c.move('translate', '0 -200 219,4.2 622 219,6 622 219,7.9 1140 219', duckling(0)) + c.say(632, 189, 'Qua?', 4.3, 6)
      )
    },
  },
}

// ---------- who comes on, and when ----------

type Slot = { start: number; words: string; named: boolean }

// Where a gag fits: in the verses and the breaks, on the bars, whole; never in a
// drop, nor where nobody sings, which is somebody's solo, and it is over when the
// small Claude comes for the red button, four seconds before he presses it. A line
// with one of the acronyms is kept apart, as nothing may seem to explain them.
function slotsOf(song: Song) {
  const length = BEATS * paceOf(song)
  const quiet: [number, number][] = []
  for (const { part, start, end } of sectionsOf(song)) {
    if (part !== 'verse' && part !== 'break') continue
    const last = quiet.at(-1)
    if (last && Math.abs(last[1] - start) < 0.01) last[1] = end
    else quiet.push([start, end])
  }
  const slots: Slot[] = []
  for (const [start, end] of quiet) {
    for (let t = start; t + length <= Math.min(end + 0.05, climaxAt(song) - 4.1); t += length) {
      const sung = song.lines.filter(l => l.start < t + length - 0.5 && l.end > t + 0.5)
      const words = sung.map(l => l.syls.map(s => s.text).join('')).join(' ').toLowerCase()
      if (words) slots.push({ start: t, words, named: /\bm(av|[24]v|do)\b/.test(words) })
    }
  }
  return slots
}

// What a scenery takes up with its own people and things, and the words they
// come with: there no gag gets in their way.
type Scene = readonly [words: RegExp, ...takes: Spot[]]
const SCENES: Partial<Record<Song['scenery'], readonly Scene[]>> = {
  codice: [[/pronto/, 'wall', 'exit'], [/pulito/, 'floor', 'front'], [/riposa/, 'wall', 'front']],
  golive: [[/./, 'wall'], [/stanotte/, 'exit'], [/dev|cliente/, 'floor', 'front']],
  hana: [[/memoria/, 'floor', 'front'], [/volano/, 'wall', 'band'], [/lavora/, 'floor', 'wall']],
  tempio: [[/vento/, 'floor'], [/sirene/, 'floor', 'front']],
  stoa: [[/altre|vento/, 'band']],
  delfi: [[/chiesero/, 'front'], [/nessuno/, 'front', 'band']],
  liceo: [[/./, 'floor', 'front'], [/altro me/, 'band']],
  principio: [[/raddoppi/, 'wall', 'band']],
  batteria: [[/cuore|ticket|pom|sale/, 'wall']],
  cutover: [[/adesso|finito/, 'wall']],
  venerdi: [[/./, 'wall'], [/cinque|ticket|orologio|uno|spritz|tardi/, 'front'], [/tardi|si parte/, 'band']],
  favola: [[/prompt|aiuto|cinque|tutti i/, 'front'], [/vento|capitolo/, 'front', 'wall'], [/fondo|finisce/, 'floor', 'front', 'wall'], [/colpo|vissero/, 'wall']],
  meridiana: [[/babilonia|inverno|fuggito/, 'wall', 'band'], [/accettare/, 'wall'], [/vino/, 'floor', 'front', 'wall', 'band']],
  domanda: [[/mondo|spiegare/, 'floor', 'front']],
  scrivania: [[/./, 'wall'], [/ventola/, 'floor']],
  casa: [[/./, 'wall'], [/lavatrice|mutuo/, 'floor', 'front']],
  turno: [[/./, 'wall'], [/savepoint/, 'band'], [/città|ufficio|macchine|backup|dormi|occhio/, 'floor', 'front']],
  sipario: [[/./, 'wall', 'band', 'front'], [/silenzio|sipario|lavoro|da capo|cuce|cartellone|opera/, 'floor', 'exit']],
}

// In a theatre the first rows of the stalls sit before the corners of the stage:
// who comes on does it behind them, and stops so much further on, in full view.
const STALLS = { free: `M153 0V172H162V184H168V${HEIGHT}H${WIDTH}V0z`, aside: 80 } as const

// The jokes a place makes by itself, in its chaos or in its scenery.
const TOLD: Partial<Record<AmbienceId | Song['scenery'], string>> = { club: 'conga', codice: 'bug', domanda: 'bug', liceo: 'copies' }

// The gags of a run, one from each place, in the order they come. First those
// the words call for, each with its words, then the others, as far from them as
// they can. The radio's run has the ones its song calls for.
// Where three only fit with an acronym's line, the one at the side is somebody
// who stands up to film that line, which says nothing about it.
export function castOf(song: Song, runId: number, tries = 0): { name: string; start: number }[] {
  const r = random(runId + 100 * tries + Math.round(song.duration * 1000))
  const pick = <T>(list: readonly T[]) => list[Math.floor(r() * list.length)]
  const told = [TOLD[ambienceOf(song)], TOLD[song.scenery]]
  const names = Object.keys(GAGS).filter(name => !told.includes(name))
  const fits = (name: string, { start, words }: Slot) => {
    const { takes } = GAGS[name]!
    if (takes.includes('band') && start < (song.bassAt ?? 0)) return false
    return !SCENES[song.scenery]?.some(([when, ...spots]) => when.test(words) && spots.some(spot => takes.includes(spot)))
  }
  const slots = slotsOf(song)
  const free = slots.filter(slot => !slot.named && names.some(name => fits(name, slot)))
  const film = free.length < 3 ? slots.find(slot => slot.named) : undefined
  const cast = film ? [{ name: 'audience', start: film.start }] : []
  const most = Math.min(3, cast.length + free.length)
  // Whether nobody is on yet from the place of a gag; and where one that is not
  // on yet can still go, only with its own words if `called`.
  const isNew = (name: string) => !cast.some(other => GAGS[other.name]!.place === GAGS[name]!.place)
  const room = (name: string, called: boolean) =>
    cast.some(other => other.name === name)
      ? []
      : free.filter(slot => fits(name, slot) && (!called || GAGS[name]!.cue.test(slot.words)) && !cast.some(other => other.start === slot.start))
  const firstCalled = (list: readonly string[]) => list.find(name => room(name, true).length)
  const far = (slot: Slot) => Math.min(...cast.map(other => Math.abs(other.start - slot.start)))
  for (const place of ['side', 'front', 'surprise']) {
    const here = names.filter(name => GAGS[name]!.place === place && isNew(name))
    const name = runId === 0 ? firstCalled(here) : pick(here)
    const slot = name && room(name, true)[0]
    if (slot) cast.push({ name, start: slot.start })
  }
  while (cast.length < most) {
    const fit = names.filter(name => room(name, false).length)
    const name = (runId === 0 && firstCalled(fit)) || (pick(fit.filter(isNew)) ?? pick(fit))
    const slot = name && (room(name, true)[0] ?? (cast.length ? room(name, false).sort((a, b) => far(b) - far(a))[0] : pick(room(name, false))))
    if (!name || !slot) break
    cast.push({ name, start: slot.start })
  }
  // One may have taken the only line where another could go: then they are picked again.
  return cast.length < most && tries < 9 ? castOf(song, runId, tries + 1) : cast.sort((a, b) => a.start - b.start)
}

// The gags of a run, drawn. They fade out while the button's chaos lasts, as it
// can be pressed in the middle of one.
export function extras(song: Song, runId: number) {
  const beat = paceOf(song)
  const walks: [number, number][] = []
  const gags = castOf(song, runId).map(({ name, start }) => {
    const c = clock(start, beat)
    const art = c.during(0, BEATS, GAGS[name]!.draw(c))
    walks.push(...c.walks)
    return art
  }).join('')
  const seen = ambienceOf(song) === 'teatro' ? `<clipPath id="extrasStage"><path d="${STALLS.free}"/></clipPath><g clip-path="url(#extrasStage)">${at(STALLS.aside, 0, gags)}</g>` : gags
  const walk = { step: beat / 6, begin: walks.map(([from]) => sec(from)).join(';'), end: walks.map(([, to]) => sec(to)).join(';') }
  const body = extra({ x: 0, feet: 0, u: 1, front: AMBIENCES[ambienceOf(song)].crown ?? '', ...(walks.length ? { walk } : {}) })
  // A run has little room: its cells of one colour in one piece, its numbers short.
  const claudeArt = body
    .replace(/<rect x="(\S+)" y="(\S+)" width="(\S+)" height="(\S+)" fill="(\S+)"\/>/g, '<path d="M$1 $2h$3v$4h-$3z" fill="$5"/>')
    .replace(/" fill="(\S+)"\/><path d="(?=[^"]+" fill="\1"\/>)/g, '')
    .replace(/\.0(?!\d)/g, '')
  return (
    `<defs><g id="extrasClaude">${claudeArt}</g></defs>` +
    `<g font-family="${FONT}" font-weight="700" font-size="14" text-anchor="middle" stroke-linecap="round" fill="#213">` +
    `<animate attributeName="opacity" values="1;0;0;1" keyTimes="0;.04;.96;1" dur="${CHAOS}s" begin="${chaosAt(song)(0)}"/>${seen}</g>`
  )
}
