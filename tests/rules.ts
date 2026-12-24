import type { Layers, Scene, Show } from '../hooks/engine/contract'
import { always, castOf, cueAt, scenesOf, sungOut, timelineOf } from '../hooks/engine/script'
import { perform } from '../hooks/engine/stage'
import { extra } from '../hooks/kit/claude'
import { pixelArt } from '../hooks/kit/pixels'
import { isSung } from '../hooks/kit/time'
import { BUT_THE_GLASS, BUT_THE_WINDOW } from '../hooks/kit/where'
import { placeOf } from '../hooks/places'
import { before } from '../hooks/shows'
import { encode, frameAt, textOf } from '../hooks/terminal/frame'
import { played } from '../hooks/terminal/show'
import { fit } from '../hooks/terminal/view'
import { isMove, readBack } from './drawing'
import type { Measure } from './motion'
import { isSeen, measure } from './motion'

// What every show keeps to, so that it is looked at and not looked for. Three things
// are its own from beginning to end: its window, the piece beside the singer, what
// comes to his hand. There is one image it is about, its heart, with emptiness around
// it; a few events besides, one at a time, each on its word; quiet, for a good part of
// the song; and one farewell. Nothing goes from a song to another. Each rule is a
// function that says what breaks it in a show.

// How much a show may hold, by its mood: events, times that something comes, things on
// the move at once (as motion.ts counts them); and how much of it is quiet at least.
const MOST = {
  quiet: { events: 2, comings: 8, moving: 9, quiet: 1 / 2 },
  party: { events: 4, comings: 12, moving: 12, quiet: 1 / 4 },
}
// A second is quiet with no more than CALM things on the move, and REST of them in a row
// are a rest for the eyes.
const CALM = 4
const REST = 8
// In seconds: how far from its word a thing may come, how long the emptiness around the
// heart is, how long a farewell is looked at.
const SOON = 0.3
const EMPTY = 2
const LOOKED_AT = 3
// And between a look at a terminal and the next, for what is written there.
const GLANCE = 3

export type Told = { show: Show; svg: string; found: Measure }
export function tell(show: Show): Told {
  const svg = perform(0, show, placeOf(show.song), before(show.song).map(({ script }) => script.thing))
  return { show, svg, found: measure(svg, show.song.duration) }
}
export type Rule = (told: Told) => string[]
const at = (t: number) => `at ${t.toFixed(1)} s`

// ---------- what the script says will come ----------

// From when to when each thing is on its way: what he holds, the heart, the events, the farewell.
const [HEART, FAREWELL] = ['the heart', 'the farewell']
function comingsOf(show: Show) {
  const { thing, heart, events, farewell } = timelineOf(show)
  return [
    { name: show.script.thing.name, from: thing, settled: thing + 0.5 },
    { name: HEART, ...heart },
    ...Object.entries(events).map(([name, moment]) => ({ name, ...moment })),
    { name: FAREWELL, from: farewell, settled: farewell + LOOKED_AT },
  ].sort((a, b) => a.from - b.from)
}

// Everything it names comes with its word, and nothing gives away one that answers a
// silence; a section calls something only where there are no words.
export const onItsWord: Rule = ({ show: { song, script: { thing, heart, events } } }) =>
  Object.entries<{ on: Scene['on'] }>({ [thing.name]: thing, [HEART]: heart, ...events }).flatMap(([name, { on }]) => {
    const from = cueAt(song, on)
    if ('part' in on) return isSung(song, song.sections.find(({ start }) => start === from)!) ? [`${name} waits for a section, and somebody sings in it`] : []
    const shift = on.shift ?? 0
    const isAnswer = song.lines.some(({ start, end, hush }) => hush && from > start - EMPTY && from < end)
    return Math.abs(shift) > SOON ? [`${name} comes ${shift} s from «${on.word}»`] : isAnswer && shift < 0 ? [`${name} gives «${on.word}» away`] : []
  })

// A rest or a look ends after it begins: one that ends on a word sung before, as with the
// wrong `nth`, would never be, and nothing would tell.
export const endsAfter: Rule = ({ show }) => {
  const { rests, looks } = timelineOf(show)
  return Object.entries({ rest: rests, look: looks }).flatMap(([name, all]) => all.filter(({ from, to }) => to <= from).map(({ from, to }) => `a ${name} that begins ${at(from)} ends ${at(to)}`))
}

// A few events, and one thing at a time. A change in the light is one more, unless it
// goes with something else.
export const fewEvents: Rule = ({ show }) => {
  const comings = comingsOf(show)
  const { light, spot } = timelineOf(show)
  const alone = [...new Set([...light, ...spot].map(({ at }) => at))].filter(at => !comings.some(({ from, settled }) => at > from - SOON && at < settled + 1))
  const many = Object.keys(show.script.events).length + alone.length
  return [
    ...(many > MOST[show.mood].events ? [`${many} events in a ${show.mood} song`] : []),
    ...comings.flatMap(({ name, settled }, i) => comings.slice(i + 1).filter(({ from }) => from < settled).map(next => `${next.name} comes ${at(next.from)}, before ${name} is at rest`)),
  ]
}

// ---------- what does come ----------

// Before the heart, and after it, nothing: neither in the script nor in the drawing.
export const emptyAround: Rule = ({ show, found }) => {
  const { from, settled } = timelineOf(show).heart
  return [
    ...comingsOf(show).filter(one => one.name !== HEART && one.settled > from - EMPTY && one.from < settled + EMPTY).map(one => `${one.name} comes ${at(one.from)}, too near the heart`),
    ...found.comes.filter(({ t }) => (t > from - EMPTY && t < from - SOON) || (t > settled + SOON && t < settled + EMPTY)).map(({ t, names }) => `${names[0]} comes ${at(t)}, too near the heart`),
  ]
}

// Whatever comes, comes with something the script names, and not too many times.
export const asToldOnly: Rule = ({ show, found }) => {
  const named = [...comingsOf(show), ...Object.entries(timelineOf(show).marks).map(([name, from]) => ({ name, from, settled: from }))]
  const comings = found.comes.map(({ t, names }) => ({ t, names, by: named.find(({ from, settled }) => t > from - SOON && t < settled + 1)?.name }))
  const times = new Set(comings.map(({ t, by }) => by ?? t)).size
  return [
    ...comings.filter(({ by }) => !by).map(({ t, names }) => `${names[0]} comes ${at(t)}, and the script does not say so`),
    ...(times > MOST[show.mood].comings ? [`things come ${times} times in a ${show.mood} song`] : []),
  ]
}

// Once the last word is over there is only the farewell, with the time to look at it.
export const farewellOnly: Rule = ({ show, found }) => {
  const [over, { farewell }] = [sungOut(show.song), timelineOf(show)]
  return [
    ...found.comes.filter(({ t }) => t > over + 1).filter(({ t }, i) => i > 0 || t < farewell - SOON).map(({ t, names }) => `${names[0]} comes ${at(t)}, and it is not the farewell`),
    ...(farewell + LOOKED_AT > show.song.duration ? [`the farewell ${at(farewell)} is over before it is seen`] : []),
  ]
}

// Quiet for a good part of the song, and for a while without a break; and never a crowd.
export const quietEnough: Rule = ({ show: { mood }, found: { moving } }) => {
  const calm = moving.map(({ many }) => (many <= CALM ? 'q' : ' ')).join('')
  const [quiet, rest] = [calm.replaceAll(' ', '').length / calm.length, Math.max(...calm.split(' ').map(all => all.length))]
  return [
    ...(quiet < MOST[mood].quiet ? [`quiet for ${Math.round(100 * quiet)}% of the song`] : []),
    ...(rest < REST ? [`never quiet for more than ${rest} seconds`] : []),
    ...moving.flatMap(({ many, names }, t) => (many > MOST[mood].moving ? [`${many} things on the move ${at(t)}: ${names.join(', ')}`] : [])),
  ]
}

// ---------- the three fixed things ----------

// They all have a name; the window is not a picture on the wall, it changes with the
// song; and what comes to his hand comes by itself, and stands on the shelf it goes to.
export const threeThings: Rule = ({ show, svg }) => {
  const { window, piece, thing, farewell } = show.script
  const from = timelineOf(show).thing
  return [
    ...(window && piece && thing.name ? [] : ['one of its three things has no name']),
    ...(farewell.kind !== 'shelf' || /[^.]/.test(thing.pixels.at(-1) ?? '') ? [] : [`${thing.name} would float over its shelf: its last row is empty`]),
    ...(readBack(`<svg>${show.stage.window(castOf(show, always(show.song)))}</svg>`).pieces.some(isMove) ? [] : ['its window is the same all along']),
    ...(isSeen(svg, 'thing', from - 0.1) || !isSeen(svg, 'thing', from + 0.6) ? [`${thing.name} does not come to his hand ${at(from)}`] : []),
  ]
}

// ---------- on the stage, and in the terminal ----------

// What the show draws for its heart, its events and its farewell is seen by the time each
// of them is at rest; one it draws nothing for is told by what is there already. The words
// it ends with are on the wall, as not every place has something to write them on; and what
// it leaves on the shelf is drawn there too, not only in his hand.
const PLANES: readonly (keyof Layers)[] = ['window', 'back', 'middle', 'front']
export const onTheStage: Rule = ({ show, svg }) => {
  const { heart, events, farewell: from } = timelineOf(show)
  const { thing, farewell } = show.script
  const unseen = Object.entries({ heart, ...events, farewell: { from, settled: from + LOOKED_AT } }).filter(([name, { from, settled }]) => {
    const drawn = PLANES.map(plane => `${name}-${plane}`).filter(id => svg.includes(`<g id="${id}"`))
    return drawn.length > 0 && ![0.1, 0.5, 1].some(share => drawn.some(id => isSeen(svg, id, from + share * (settled - from))))
  })
  return [
    ...unseen.map(([name, { from }]) => `${name} is drawn, and nobody sees it ${at(from)}`),
    ...(farewell.kind === 'line' ? farewell.text : []).filter(words => !svg.includes(`>${words}</text>`)).map(words => `«${words}» is not on the wall`),
    ...(farewell.kind === 'shelf' && svg.split(pixelArt(thing)).length < 3 ? [`${thing.name} is not left on the shelf`] : []),
  ]
}

// A stage of each height there is in a terminal, from thirteen rows down to four; and a
// show as it is staged there, with no other before it.
export const SIZES = [[112, 20], [112, 15], [112, 13], [80, 15], [80, 12], [80, 10], [60, 10], [60, 9], [60, 7], [60, 5]] as const
// Each width of a stage that has a shelf, up to a wide one.
const WIDTHS = Array.from({ length: 71 }, (_, i) => 70 + i)
function stagedOf(show: Show) {
  const { terminal: room, isAncient = false, band } = placeOf(show.song)
  return { ...played(show), room, isAncient, players: band.terminal, earlier: [] }
}

// The terminal tells the same: the heart at every size, the farewell and the events it
// has where there is room. A thing is there when the frame would be another one had it not
// come yet, all the rest being as it is: the looks, the notes, the sign, the subtitles.
// What is put down stands on the shelf to the end, however wide the stage is.
export const inTheTerminal: Rule = ({ show }) => {
  const { script } = show
  const { heart, events, farewell } = timelineOf(show)
  const own = stagedOf(show)
  const isPainted = (putOff: Partial<Show['script']>, { from, settled }: { from: number; settled: number }, [columns, rows]: readonly [number, number]) => {
    const other = stagedOf({ ...show, script: { ...script, ...putOff } })
    const without = { ...other, asked: { ...own.asked, farewell: other.asked.farewell }, closing: own.closing }
    const frame = (staged: typeof own, t: number) => encode(frameAt(t, fit(columns, rows)!, staged))
    return [0.1, 0.5, 0.9].map(share => from + share * (settled - from)).some(t => frame(own, t) !== frame(without, t))
  }
  const late = { word: script.thing.on.word, nth: script.thing.on.nth ?? 0, shift: 9999 }
  const barehanded = { ...own, thing: { ...own.thing, rows: [] } }
  const isLeft = (columns: number) => {
    const [as, without] = [own, barehanded].map(staged => encode(frameAt(show.song.duration, fit(columns, 12)!, staged)))
    return as !== without
  }
  const isEventPainted = (name: string) => isPainted({ events: { ...script.events, [name]: { settles: 1, on: late } } }, events[name]!, SIZES[0])
  return [
    ...SIZES.filter(size => !isPainted({ heart: { ...script.heart, on: late } }, heart, size)).map(([columns, rows]) => `the heart is not in a terminal of ${columns}×${rows}`),
    ...Object.keys(show.terminal.events).filter(name => !isEventPainted(name)).map(name => `${name} is not in the terminal`),
    ...(isPainted({ farewell: { ...script.farewell, wait: 9999 } }, { from: farewell, settled: farewell + LOOKED_AT }, SIZES[0]) ? [] : ['the farewell is not in the terminal']),
    ...(script.farewell.kind === 'shelf' ? WIDTHS : []).filter(columns => !isLeft(columns)).map(columns => `${script.thing.name} is not left on the shelf in a terminal of ${columns} columns`),
  ]
}

// What a show writes there can be read: at every height, and on the narrowest stage of each
// size, where things are the closest, a word that is up for a while is on the stage from its
// first letter to its last, with nobody before it, for a fifth of that while at least.
const READ_AT = [...SIZES, [104, 15], [70, 10], [50, 7]] as const
export const canBeRead: Rule = ({ show }) => {
  const staged = stagedOf(show)
  return READ_AT.flatMap(([columns, rows]) => {
    const looks = new Map<string, boolean[]>()
    for (let t = 1; t < show.song.duration; t += GLANCE) {
      const frame = frameAt(t, fit(columns, rows)!, staged)
      const lines = textOf(frame).split('\n')
      for (const { row, x, text } of frame.labels) {
        const isWhole = [...text].every((letter, i) => letter === ' ' || lines[row]?.[x + i] === letter)
        if (/\p{L}{3}/u.test(text)) looks.set(text, [...(looks.get(text) ?? []), isWhole])
      }
    }
    return [...looks].filter(([, seen]) => seen.length > 1 && seen.filter(Boolean).length < seen.length / 5).map(([text]) => `nobody reads «${text.trim()}» in a terminal of ${columns}×${rows}`)
  })
}

// ---------- between a song and another ----------

// All that is a show's own: names, signs, writings, and each shape of some length, but
// for the body of a Claude and the stage around the window.
const SHARED = [BUT_THE_GLASS, BUT_THE_WINDOW, ...[...extra({ x: 0, feet: 0, u: 1 }).matchAll(/ d="([^"]*)"/g)].map(([, d]) => d)]
function ownOf(show: Show) {
  const { script, sign, stage } = show
  const cast = castOf(show, always(show.song))
  const acts = scenesOf(show, stage).flatMap(({ act, cast }) => Object.values(act(cast)))
  const drawn = [stage.defs, stage.window(cast), stage.frame, stage.piece(cast), ...acts].join('')
  return new Set([
    script.window, script.piece, script.thing.name, script.thing.pixels.join('/'), script.heart.name, ...Object.keys(script.events), ...sign.filter(words => words !== undefined),
    ...[...drawn.matchAll(/>([^<>]*\p{L}{2}[^<>]*)</gu)].map(([, words = '']) => words.trim()),
    ...[...drawn.matchAll(/ (?:d|points)="([^"]{30,})"/g)].map(([, d = '']) => d).filter(d => !SHARED.includes(d)),
  ])
}
export function inCommon(all: readonly Show[]) {
  const own = all.map(ownOf)
  return own.flatMap((these, i) => [...these].flatMap(one => own.slice(i + 1).flatMap((those, j) => (those.has(one) ? [`${all[i]!.song.id} and ${all[i + 1 + j]!.song.id} both have ${one}`] : []))))
}
