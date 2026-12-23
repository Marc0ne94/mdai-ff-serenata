import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { AMBIENCES } from '../hooks/ambiences'
import { framesOf, pivotOf } from '../hooks/camera'
import { CHAOS, climaxAt } from '../hooks/chaos'
import { lineAt, sec, wordAt } from '../hooks/draw'
import { castOf } from '../hooks/extras'
import { register } from '../hooks/register'
import { band, STAGE } from '../hooks/scene'
import type { Song } from '../hooks/song'
import { SONGS } from '../hooks/song'

// What holds on every stage, whatever the band gets up to: it costs no token,
// it moves with SMIL alone, nothing large in it flashes, and the red button
// only brings forward what the song does by itself. Each rule is a function
// that says what breaks it, checked on every song in several runs, as a run
// picks its own extras; the last test gives each rule what it is there to catch.

// ---------- zero AI, zero tokens ----------

// What costs tokens, by the engine's own types (.claude-plugin/types/claude-code):
// a model that answers; an agent, or what can start one; words the model
// reads, now or at its next turn, as a file or a setting can be; and what
// leaves this computer.
const COSTLY = [
  'model.complete', 'model.fork', 'model.classify', 'session.compact', 'turn.abort',
  'agent.spawn', 'agent.register', 'tool.call', 'command.run', 'mcp.call', 'process.run',
  'prompt.submit', 'prompt.fill', 'prompt.suggest', 'session.append', 'session.send', 'tool.register', 'mcp.connect', 'ui.ask',
  'fs.write', 'config.set', 'env.set',
  'http.fetch', 'session.authorize', 'telemetry.log', 'telemetry.mark',
]
// What the band may call: it draws, plays, waits, remembers, and asks where it
// is; the one program it starts is looked at below. Any other name, a newer
// engine's too, is to be looked at before it passes.
const FREE = /^((audio|clock|state|store)\.\w+|ui\.(?!ask$)\w+|(env|settings)\.(get|read)|fs\.(exists|list|read|stat)|process\.spawn|command\.(list|register)|session\.(cwd|id|repo|root|surfaces?|version))$/

// What register() listens to: each event with its matcher.
function listened() {
  const heard: { event: string; matcher: Record<string, unknown> }[] = []
  const listen = (event: string, ...rest: unknown[]) => {
    heard.push({ event, matcher: (rest.length > 1 ? rest[0] : {}) as Record<string, unknown> })

    return { catch: () => {} }
  }
  register(listen as unknown as On, {})

  return heard
}

test('zero AI, zero tokens: the mod calls no model, no agent and no network, and hears no prompt and no reply', async ($, on) => {
  // Before it loads a mod the engine reads what its module, and every file it
  // imports, hooks and calls; at run time it refuses any call not in that list.
  let uses: { events: readonly string[]; calls: readonly string[] } = { events: [], calls: [] }
  // What the folder brings beside the module (an older engine does not say).
  let brings: Record<string, readonly unknown[] | undefined> = {}
  on('plugin.register', (_, e, next) => {
    if (e.name === 'serenata') {
      uses = e.uses
      brings = (e as { provides?: typeof brings }).provides ?? {}
    }

    return next(e)
  })
  const commands: string[] = []
  on('command.register', (_, e) => {
    commands.push(e.name)

    return { value: { command: e.name } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(uses.calls).toContain('audio.play')
  expect(uses.calls.filter(call => !FREE.test(call))).toEqual([])
  // No skill, agent, server or prompt of its own, which the model would read of in every session.
  const read = ['skills', 'agents', 'commands', 'mcpServers', 'lspServers', 'outputStyles', 'workflows', 'monitors', 'hooks']
  expect(read.filter(kind => brings[kind]?.length)).toEqual([])

  // It hears the session start and end, its own two commands, and what is drawn.
  const heard = listened()
  const events = [...new Set([...uses.events, ...heard.map(h => h.event)])]
  expect(events.filter(event => !['session.start', 'session.end', 'command.run', 'ui.render'].includes(event))).toEqual([])
  expect(commands.sort()).toEqual(['canta', 'serenata'])
  expect(heard.filter(h => h.event === 'command.run').map(h => h.matcher.command).sort()).toEqual(commands)
})

test('a command answers with a line for the person, leaves the model no note, and starts no program but the player', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const session = mock.session(on)
  on('audio.play', () => ({ value: undefined }))
  const programs: (string | undefined)[] = []
  on('process.spawn', async function* (_, e) {
    programs.push(e.argv[0])

    return { value: { code: 0, signal: null } }
  })
  for (const [command, args] of [['serenata', ''], ['serenata', 'off'], ['serenata', 'on'], ['canta', ''], ['canta', '2'], ['canta', 'boh']] as const) {
    const answer = await $.command.run({ command, args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
    // `context` would be a message to the model that nobody sees, and a `text` not
    // marked for display only would be read by the model with the person's next
    // message, as an older Claude Code has it read all the same: so one line, or
    // the list of the songs for whoever asks for one there is not.
    expect(answer.context).toBeUndefined()
    expect(answer).toMatchObject({ isTextDisplayOnly: true })
    expect(answer.text?.length ?? 0).toBeLessThan(args === 'boh' ? 60 * (SONGS.length + 1) : 120)
    await clock.advance(2000)
  }
  expect(session.appended()).toEqual([])
  // Windows plays the song through PowerShell.
  expect(programs.filter(program => program !== 'powershell.exe')).toEqual([])
})

// ---------- the drawing, read back ----------

// One tag of a drawing: as it is spelled, its attributes, what it stands in,
// what stands in it, and what moves it, by the attribute moved.
type Piece = { tag: string; text: string; attrs: Readonly<Record<string, string>>; inside: Piece | undefined; pieces: Piece[]; moves: Record<string, Piece[]> }

const TOKEN = /<!--[^]*?-->|<\/([\w:]+)>|<([\w:]+)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>|[^<]+/y
const STRAY = /&(?!(#\d+|#x[\da-f]+|amp|lt|gt|quot|apos);)/i

const isMove = ({ tag }: { tag: string }) => /^(set|animate(Transform|Motion)?)$/.test(tag)

// Reads a drawing strictly, as XML is read: a tag left open, an attribute given
// twice or a bare & and a surface that reads it so would draw nothing at all.
function readBack(svg: string) {
  const pieces: Piece[] = []
  let inside: Piece | undefined
  let fault = ''
  for (let at = 0; at < svg.length && !fault; at = TOKEN.lastIndex) {
    TOKEN.lastIndex = at
    const [text, shut, tag, given = '', alone] = TOKEN.exec(svg) ?? []
    if (text === undefined || STRAY.test(text)) fault = `not well formed: ${svg.slice(at, at + 100)}`
    else if (shut) {
      if (shut !== inside?.tag) fault = `</${shut}> closes ${inside?.text}`
      inside = inside?.inside
    } else if (tag) {
      const pairs = [...given.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name = '', value = '']) => [name, value] as const)
      const piece: Piece = { tag, text, attrs: Object.fromEntries(pairs), inside, pieces: [], moves: {} }
      if (Object.keys(piece.attrs).length < pairs.length) fault = `an attribute given twice: ${text}`
      inside?.pieces.push(piece)
      if (inside && isMove(piece)) (inside.moves[piece.attrs.attributeName ?? 'motion'] ??= []).push(piece)
      pieces.push(piece)
      if (!alone) inside = piece
    }
  }
  if (inside && !fault) fault = `left open: ${inside.text}`

  return { svg, pieces, fault }
}

// The runs looked at: the radio's, always 0, a few more, and one numbered as
// the app does, by the moment it starts.
const RUNS = [0, 1, 2, 3, 17, 1_766_451_234_567]

type Stage = ReturnType<typeof readBack> & { song: Song; run: number }
let drawn: Stage[] | undefined
const stages = () => (drawn ??= SONGS.flatMap(song => RUNS.map(run => ({ song, run, ...readBack(band(run, song)) }))))

// What breaks a rule on the stages: each thing once, with its song, and the runs when it is not in all.
type Rule = (stage: Stage) => string[]
function broken(rule: Rule) {
  const seen = new Map<string, number[]>()
  for (const stage of stages()) {
    for (const what of new Set(rule(stage).map(fault => `${stage.song.id}: ${fault}`))) seen.set(what, [...(seen.get(what) ?? []), stage.run])
  }

  return [...seen].map(([what, runs]) => (runs.length === RUNS.length ? what : `${what} (run ${runs.join(', ')})`))
}

const numbers = (text = '') => (text.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number)
// Seconds as the drawing writes them, or NaN (before zero, a move is under way
// as the song starts); the moments of a list; a press, with what is pressed; and
// when a moment comes, as if whatever takes a press got one as the song starts.
const seconds = (text = '') => (/^-?\d*\.?\d+s$/.test(text) ? parseFloat(text) : NaN)
const moments = (list: string | undefined) => (list === undefined ? [] : list.split(';').map(moment => moment.trim()))
const pressedIn = (moment: string) => /^([\w-]+)\.(?:dbl)?click(?:\+\d*\.?\d+s)?$/.exec(moment)?.[1]
const comesAt = (moment: string) => seconds(pressedIn(moment) ? (moment.split('+')[1] ?? '0s') : moment)
// A move as a failure names it, with the piece it moves.
const named = (move: Piece) => `${move.text.slice(0, 200)} in ${move.inside?.text.slice(0, 100)}`

// ---------- the rules ----------

// It moves with SMIL alone: the radio draws the stage a second of the song at a
// time, so nothing may need a script, a style (but for the hand over what takes a
// press, and for words that a double press must not select), or another animation's
// end. The only events are presses, of a piece on the stage that takes them (a double
// press too: it puts the singer's flower away).
const STYLES = ['cursor:pointer', 'user-select:none']
const takesPresses = (piece: Piece | undefined): boolean =>
  !piece || (piece.attrs['pointer-events'] ? piece.attrs['pointer-events'] !== 'none' : takesPresses(piece.inside))
const onlySmil: Rule = ({ pieces }) => {
  const pressable = new Set(pieces.filter(takesPresses).map(piece => piece.attrs.id))

  return [
    ...pieces.filter(({ tag }) => /^(style|script|image|foreignObject|mask)$/i.test(tag)).map(({ text }) => `not SMIL: ${text}`),
    ...pieces.filter(({ attrs }) => Object.entries(attrs).some(([name, value]) => /^(on\w+|style|class)$/i.test(name) && !(name === 'style' && STYLES.includes(value)))).map(({ text }) => `a script or a style: ${text}`),
    ...pieces.filter(isMove).flatMap(move =>
      [...moments(move.attrs.begin), ...moments(move.attrs.end)]
        .filter(moment => Number.isNaN(seconds(moment)) && !pressable.has(pressedIn(moment) ?? '-'))
        .map(moment => `«${moment}» is no second and no press: ${named(move)}`),
    ),
  ]
}

// It gets to the desktop app whole: the app cleans a drawing before it shows it, and
// drops in silence the tags and the attributes it does not know (`cursor` is one) and
// the name of what an animation moves when that is an href. These are the ones the
// stages use, each seen to get through: look at a new one in the app before adding it.
const TAGS = new Set(
  'animate animateMotion animateTransform circle clipPath defs ellipse feGaussianBlur feMerge feMergeNode filter g line linearGradient marker mpath path pattern polygon polyline radialGradient rect set stop svg text title tspan use'.split(' '),
)
const NAMES = new Set(
  (
    'accumulate additive attributeName begin by calcMode clip-path clip-rule color cx cy d dur dy end fill fill-opacity fill-rule filter font-family font-size font-style font-weight from gradientUnits height href id in ' +
    'keyPoints keySplines keyTimes lengthAdjust letter-spacing marker-end marker-mid marker-start markerHeight markerUnits markerWidth offset opacity overflow paint-order path pathLength patternUnits pointer-events points ' +
    'r repeatCount repeatDur restart result rotate rx ry shape-rendering spreadMethod stdDeviation stop-color stop-opacity stroke stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-opacity stroke-width style ' +
    'text-anchor text-rendering textLength to transform type values viewBox visibility width x x1 x2 xmlns y y1 y2'
  ).split(' '),
)
const keptWhole: Rule = ({ pieces }) =>
  pieces.flatMap(({ tag, attrs, text }) => [
    ...(TAGS.has(tag) ? [] : [`a tag the app may drop: ${text}`]),
    ...Object.keys(attrs).filter(name => !NAMES.has(name)).map(name => `an attribute the app may drop, ${name}: ${text}`),
    ...(/^(on|(\w+:)?href$)/i.test(attrs.attributeName ?? '') ? [`the app lets nothing move this: ${text}`] : []),
  ])

// Every id is given once, and what is named by its id is there: nothing is fetched.
const idsMeet: Rule = ({ pieces }) => {
  const ids = pieces.flatMap(({ attrs }) => attrs.id ?? [])
  const known = new Set(ids.map(id => `#${id}`))
  const refs = pieces.flatMap(({ attrs }) =>
    Object.entries(attrs).flatMap(([name, value]) => (/(^|:)href$/.test(name) ? [value] : value.includes('url(') ? [...value.matchAll(/url\(([^)]*)\)/g)].map(([, ref = '']) => ref) : [])),
  )

  return [...ids.filter((id, i) => ids.indexOf(id) < i).map(id => `#${id} is there twice`), ...refs.filter(ref => !known.has(ref)).map(ref => `«${ref}» is nowhere`)]
}

// Its timings are ones a browser plays: an animation whose key times do not go
// from 0 to 1, one for each value, whose easing goes past 0 or 1 (as for a thing
// that bounces), or that lasts nothing or goes nowhere, is skipped in silence.
const TAKES: Record<string, readonly number[]> = { translate: [1, 2], scale: [1, 2], rotate: [1, 3], skewX: [1], skewY: [1] }
const isPlayed = ({ tag, attrs, pieces }: Piece) => {
  const steps = (attrs.keyPoints ?? attrs.values)?.split(';')
  const times = attrs.keyTimes?.split(';').map(Number)
  const splines = attrs.keySplines?.split(';').map(numbers)
  if (times && (times[0] !== 0 || times.at(-1) !== 1 || times.some((t, i) => !(t >= (times[i - 1] ?? 0))))) return false
  if (times && steps && steps.length !== times.length) return false
  if ((attrs.calcMode === 'spline') !== (splines !== undefined)) return false
  if (splines && (splines.length !== (times ?? steps ?? [0, 1]).length - 1 || !splines.every(ease => ease.length === 4 && ease.every(n => n >= 0 && n <= 1)))) return false
  if (attrs.dur === undefined ? tag !== 'set' : !(seconds(attrs.dur) > 0)) return false
  // Along a path it goes at one pace, whatever its key times, unless it is told how.
  if (tag === 'animateMotion') return (!times || attrs.calcMode !== undefined) && (pieces.length > 0 || (attrs.path ?? attrs.values ?? attrs.to) !== undefined)
  const values = attrs.values?.split(';') ?? [attrs.from ?? attrs.to ?? attrs.by, attrs.to ?? attrs.by]
  if (!attrs.attributeName || values.includes(undefined)) return false
  // A transform goes through numbers, as many as its kind takes, and is moved by a tag of its own.
  if (/transform$/i.test(attrs.attributeName) !== (tag === 'animateTransform')) return false

  return tag !== 'animateTransform' || values.every(value => /^[-\d.,\s]+$/.test(value ?? '') && TAKES[attrs.type ?? 'translate']?.includes(numbers(value).length))
}
const wellTimed: Rule = ({ svg, pieces }) => [
  ...[...svg.matchAll(/ (?:begin|end|dur|values|keyTimes)=""/g)].map(([empty]) => `empty:${empty}`),
  ...[...svg.matchAll(/[\w:-]+="[^"]*\b(?:NaN|undefined|null|Infinity)\b[^"]*"/g)].map(([lost]) => `not a number: ${lost.slice(0, 200)}`),
  ...pieces.filter(piece => isMove(piece) && !isPlayed(piece)).map(move => `no browser plays it as written: ${named(move)}`),
]

// ---------- what shows, and when ----------

// Reads something of a piece once, as it is asked for at every second looked at.
function once<T>(read: (piece: Piece) => T) {
  const known = new Map<Piece, T>()

  return (piece: Piece) => {
    const before = known.get(piece)
    if (before !== undefined) return before
    const now = read(piece)
    known.set(piece, now)

    return now
  }
}

// How light a colour is, 0 to 1; a gradient counts as a light one.
function lightness(colour: string) {
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(colour)?.[1]
  if (!hex) return /^(none|transparent|black)$/.test(colour) ? 0 : 1
  const [r = 0, g = 0, b = 0] = (hex.length === 3 ? [...hex].map(c => c + c) : (hex.match(/../g) ?? [])).map(c => (parseInt(c, 16) / 255) ** 2.2)

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// How much wider (0) or higher (1) a transform makes what is in it.
const grown = (side: 0 | 1) => (transform: string) =>
  [...transform.matchAll(/scale\(([^)]*)\)/g)].reduce((all, [, by]) => all * Math.abs(numbers(by)[side] ?? numbers(by)[0] ?? 1), 1)

// What makes a piece show, more or less: the attribute, and what a value of it counts.
const COUNTS = {
  opacity: ['opacity', Number],
  there: ['display', (value: string) => (value === 'none' ? 0 : 1)],
  seen: ['visibility', (value: string) => (value === 'visible' ? 1 : 0)],
  veil: ['fill-opacity', Number],
  filled: ['fill', (value: string) => (/^(none|transparent)$/.test(value) ? 0 : 1)],
  colour: ['fill', lightness],
  wide: ['transform', grown(0)],
  high: ['transform', grown(1)],
} as const
type Counts = Partial<Record<keyof typeof COUNTS, number>>
const countsOf = (name: string, value: string): Counts =>
  Object.fromEntries(Object.entries(COUNTS).flatMap(([what, [attribute, count]]) => (attribute === name ? [[what, count(value)]] : [])))
const drawnAs = once(({ attrs }): Counts => Object.assign({}, ...Object.entries(attrs).map(([name, value]) => countsOf(name, value))))

// When a move begins and ends, in order; how long one round of it lasts, and all
// of them; and what it goes through, with when, from 0 to 1 of a round. With no
// value to start from, it starts from what is there.
const planOf = once(move => {
  const { attrs } = move
  const inOrder = (list: string | undefined) => moments(list).map(comesAt).sort((a, b) => a - b)
  const round = seconds(attrs.dur) || Infinity
  const rounds = attrs.repeatCount === 'indefinite' || (attrs.repeatDur && !attrs.repeatCount) ? Infinity : Number(attrs.repeatCount ?? 1)
  const name = attrs.attributeName ?? ''
  const values = move.tag === 'set' ? [attrs.to] : (attrs.values?.split(';') ?? [attrs.from, attrs.to])
  const isStepped = values.length === 1 || attrs.calcMode === 'discrete' || name === 'visibility' || name === 'display'

  return {
    begins: inOrder(attrs.begin ?? '0s'), ends: inOrder(attrs.end), round, most: Math.min(round * rounds, seconds(attrs.repeatDur) || Infinity),
    steps: values.map(value => (value === undefined ? {} : countsOf(name, name === 'transform' ? `${attrs.type}(${value})` : value.trim()))),
    isStepped, keys: attrs.keyTimes?.split(';').map(Number) ?? values.map((_, i) => i / (isStepped ? values.length : values.length - 1)),
  }
})

// The moves that make a piece show more or less: a transform only carries it
// about, or makes it larger or smaller, unless it shrinks it to next to nothing.
const movesOf = once(piece =>
  [...new Set(Object.values(COUNTS).map(([attribute]) => attribute))].flatMap(name => {
    const moves = piece.moves[name] ?? []

    return name !== 'transform' || [drawnAs(piece), ...moves.flatMap(move => planOf(move).steps)].some(({ wide = 1, high = 1 }) => Math.min(wide, high) < 0.1) ? moves : []
  }),
)

// The turn a move is in at a second of the song: when it began, and how long it goes on.
function turnAt(move: Piece, t: number) {
  const { begins, ends, most } = planOf(move)
  const begin = begins.findLast(b => b <= t)
  const end = begin === undefined ? undefined : ends.find(e => e > begin)
  // A list of ends that are all past lets a move begin no more.
  return begin === undefined || (ends.length && end === undefined) ? undefined : { begin, lasts: Math.min(most, (end ?? Infinity) - begin) }
}

// What one of the above comes to at a second of the song, as SMIL plays it: the
// move that began last has it, while it lasts or where it freezes, on top of
// those before it; else it is as drawn, or undefined, left to what it stands in.
function valueAt(piece: Piece, what: keyof Counts, t: number) {
  const turns = (piece.moves[COUNTS[what][0]] ?? []).flatMap(move => {
    const turn = turnAt(move, t)

    return turn && (t - turn.begin < turn.lasts || move.attrs.fill === 'freeze') ? [{ move, ...turn }] : []
  })
  let value = drawnAs(piece)[what]
  for (const { move, begin, lasts } of turns.sort((a, b) => a.begin - b.begin)) {
    const { steps, keys, isStepped, round } = planOf(move)
    const rounds = Math.min(t - begin, lasts) / round
    // Frozen at the end of a round it keeps the last value, not the first of the next.
    const at = t - begin >= lasts && rounds > 0.5 && Math.abs(rounds - Math.round(rounds)) < 1e-6 ? 1 : rounds % 1
    const i = keys.findLastIndex(key => key <= at)
    const from = steps[i]?.[what] ?? value ?? 1
    const to = steps[i + 1]?.[what] ?? from
    // A transform may come on top of what is there.
    value = (move.attrs.additive === 'sum' ? (value ?? 1) : 1) * (isStepped || i === keys.length - 1 ? from : from + ((to - from) * (at - keys[i]!)) / (keys[i + 1]! - keys[i]!))
  }

  return value
}

// A shape with all it stands in, from the drawing down to it: how wide and high
// it is at a second of the song, how much of it shows, 0 to 1, and how light it
// is. Less than SPECK units wide or high it is as good as gone; and an outline,
// with no fill, is a thin line however far it goes.
type Chain = readonly Piece[]
const SPECK = 6
function lookAt(chain: Chain, t: number) {
  let [wide = 0, high = 0] = sizeOf(chain.at(-1)!)
  let [opacity, seen, veil, filled, colour] = [1, 1, 1, 1, 0]
  for (const piece of chain) {
    wide *= valueAt(piece, 'wide', t) ?? 1
    high *= valueAt(piece, 'high', t) ?? 1
    opacity *= (valueAt(piece, 'opacity', t) ?? 1) * (valueAt(piece, 'there', t) ?? 1)
    seen = valueAt(piece, 'seen', t) ?? seen
    veil = valueAt(piece, 'veil', t) ?? veil
    filled = valueAt(piece, 'filled', t) ?? filled
    colour = valueAt(piece, 'colour', t) ?? colour
  }
  const shows = Math.min(wide, high) < SPECK ? 0 : opacity * seen * veil * filled

  return { t, wide, high, shows, light: shows * colour }
}

// Every shape a drawing shows; what a <use> brings stands in it.
function shapesOf(pieces: readonly Piece[], shape: RegExp) {
  const byId = new Map<string, Piece>(pieces.flatMap(piece => (piece.attrs.id ? [[`#${piece.attrs.id}`, piece] as const] : [])))
  const visit = (piece: Piece, inside: Chain): Chain[] => {
    const chain = [...inside, piece]
    if (shape.test(piece.tag)) return [chain]
    const used = piece.tag === 'use' && chain.length < 40 ? byId.get(piece.attrs.href ?? '') : undefined
    if (used) return visit(used, chain)

    return /^(svg|g)$/.test(piece.tag) ? piece.pieces.flatMap(p => visit(p, chain)) : []
  }

  return pieces.slice(0, 1).flatMap(piece => visit(piece, []))
}

// ---------- the red button ----------

// The red button is on the stage, once, and takes presses. What it starts or
// ends comes by itself too, as the radio presses nothing: at the song's own
// moment, as far into it as after a press. A moment after the chaos is over so
// is all of it, and nothing of it stays.
const redButton: Rule = ({ song, pieces }) => {
  const buttons = pieces.filter(({ attrs }) => attrs.id === 'casino')
  const moves = pieces.filter(isMove)
  const onPress = (list: string | undefined) => moments(list).filter(moment => pressedIn(moment) === 'casino').map(comesAt)
  const comesByItself = (list: string | undefined) => onPress(list).every(into => moments(list).some(moment => Math.abs(seconds(moment) - climaxAt(song) - into) < 0.02))
  const started = moves.flatMap(move => onPress(move.attrs.begin).map(into => ({ move, into })))
  // Frozen at its end, a move stays, unless a later one has what it moved.
  const stays = ({ move, into }: (typeof started)[number]) =>
    move.attrs.fill === 'freeze' && !started.some(later => later.into > into && later.move.inside === move.inside && later.move.attrs.attributeName === move.attrs.attributeName)
  const endsAt = ({ move, into }: (typeof started)[number]) => Math.min(into + planOf(move).most, ...onPress(move.attrs.end).filter(end => end > into))

  return [
    ...(buttons.length === 1 && buttons.every(takesPresses) ? [] : [`${buttons.length} red buttons that take a press`]),
    ...moves.filter(({ attrs }) => !comesByItself(attrs.begin) || !comesByItself(attrs.end)).map(move => `not by itself as after a press: ${named(move)}`),
    ...started.filter(one => stays(one) || endsAt(one) > CHAOS + 0.01).map(({ move }) => `goes on after the chaos: ${named(move)}`),
  ]
}

// ---------- no flashes ----------

// Nothing wider and higher than LARGE, in units of the stage, may go on showing
// and going, or going light and dark, with less than QUICK seconds from a change
// to the next; and nothing WIDE may even once. Those sensitive to
// flashes watch too.
const LARGE = 60
const WIDE = STAGE.width / 4
const QUICK = 1 / 3
// The side beams are let off: they change on the beat, 200 a minute in the
// fastest song.
const leastOf = ({ attrs }: Piece) => (/beam/i.test(attrs.fill ?? '') ? 0.3 : QUICK)

// The points a path passes through or bends towards.
function track(d = '') {
  const points: (readonly [number, number])[] = []
  let [x, y, startX, startY] = [0, 0, 0, 0]
  for (const [, letter = '', rest] of d.matchAll(/([mlhvcsqtaz])([^mlhvcsqtaz]*)/gi)) {
    const kind = letter.toLowerCase()
    const given = numbers(rest)
    const step = { h: 1, v: 1, s: 4, q: 4, c: 6, a: 7 }[kind] ?? 2
    if (kind === 'z') [x, y] = [startX, startY]
    for (let i = 0; i + step <= given.length; i += step) {
      const [fromX, fromY] = letter === kind ? [x, y] : [0, 0]
      // An arc gives its radii and three flags before the point it ends in.
      const on = given.slice(kind === 'a' ? i + 5 : i, i + step)
      const [endX, endY] = kind === 'h' ? [fromX + on[0]!, y] : kind === 'v' ? [x, fromY + on[0]!] : [fromX + on.at(-2)!, fromY + on.at(-1)!]
      if (kind === 'a') {
        const bulge = Math.min(given[i]!, Math.hypot(endX - x, endY - y) / 2)
        for (const by of [-bulge, bulge]) points.push([(x + endX) / 2 + by, (y + endY) / 2 + by])
      } else if (on.length > 1) for (let j = 0; j < on.length; j += 2) points.push([fromX + on[j]!, fromY + on[j + 1]!])
      points.push([endX, endY])
      ;[x, y] = [endX, endY]
      if (kind === 'm' && i === 0) [startX, startY] = [x, y]
    }
  }

  return points
}

// How wide and high a shape is at its largest, in its own units.
const sizeOf = once(shape => {
  const most = (name: string) => Math.max(0, ...numbers(shape.attrs[name]), ...(shape.moves[name] ?? []).flatMap(({ attrs }) => numbers(`${attrs.values} ${attrs.from} ${attrs.to}`)))
  if (shape.tag === 'rect') return [most('width'), most('height')]
  if (shape.tag === 'circle') return [2 * most('r'), 2 * most('r')]
  if (shape.tag === 'ellipse') return [2 * most('rx'), 2 * most('ry')]
  const corners = numbers(shape.attrs.points)
  const points = shape.tag === 'path' ? track(shape.attrs.d) : corners.flatMap((x, i) => (i % 2 ? [] : [[x, corners[i + 1] ?? 0] as const]))

  return ([0, 1] as const).map(side => Math.max(...points.map(p => p[side])) - Math.min(...points.map(p => p[side])))
})

// How much wider and higher a piece makes what is in it, at the most.
const growthOf = once(piece => {
  const all = [drawnAs(piece), ...(piece.moves.transform ?? []).flatMap(move => planOf(move).steps)]

  return (['wide', 'high'] as const).map(side => Math.max(...all.map(counts => counts[side] ?? 1)))
})

// The seconds at which something turns: a tenth or more up after going down, or
// down after going up, each halfway through its change, which begins where the
// last thing before it stood still.
function turnsOf(looks: readonly ReturnType<typeof lookAt>[], what: 'shows' | 'light') {
  const turns: number[] = []
  let [way, level] = [0, looks[0]?.[what] ?? 0]
  let [began, done, still] = [0, 0, 0]
  for (const { t, [what]: value } of looks) {
    const by = value - level
    const goesOn = Math.sign(by) === way
    if (Math.abs(by) < 1e-6) still = t
    if (Math.abs(by) < (goesOn ? 1e-6 : 0.1)) continue
    if (goesOn) turns.pop()
    if (!goesOn || still - done > 1e-3) began = still
    ;[way, level, done, still] = [Math.sign(by), value, t, t]
    turns.push((began + t) / 2)
  }

  return turns
}

// The same shape comes in every run of a song, and is looked at once.
const looked = new Map<string, string[]>()
const noFlash: Rule = stage =>
  shapesOf(stage.pieces, /^(rect|circle|ellipse|path|polygon)$/).flatMap(chain => {
    const moves = chain.flatMap(movesOf)
    if (!moves.length || !sizeOf(chain.at(-1)!).every((size, side) => chain.reduce((all, piece) => all * growthOf(piece)[side]!, size) > LARGE)) return []
    const key = [stage.song.id, ...[...chain, ...moves].map(piece => piece.text)].join()
    const faults = looked.get(key) ?? flashesOf(stage, chain, moves).map(flash => `${flash}: ${chain.at(-1)!.text} by ${moves.map(move => move.text).join(' ')}`)
    looked.set(key, faults)

    return faults
  })

// When a shape flashes. Each change is due QUICK after the one before: three in
// a row that come sooner are a flash, and so is owing more than two, however
// uneven they come (less is a loop cut short at its end, or a thing that comes
// and goes once). Of a wide one, a single change that comes sooner.
function flashesOf(stage: Stage, chain: Chain, moves: readonly Piece[]) {
  // Between one of these seconds and the next everything goes one way, or stays.
  const { duration } = stage.song
  const times = new Set([0, duration])
  for (const move of moves) {
    const { begins, keys, round } = planOf(move)
    for (const begin of begins) {
      const turn = turnAt(move, begin)
      if (!turn) continue
      const until = Math.min(begin + turn.lasts, duration)
      const steps = [until]
      for (let from = begin; from < until; from += round) steps.push(...keys.map(at => from + (at && at * round)))
      for (const t of steps) times.add(Math.max(0, t - 1e-4)).add(Math.min(duration, t + 1e-4))
    }
  }
  const looks = [...times].sort((a, b) => a - b).map(t => lookAt(chain, t))
  const [wide, high] = (['wide', 'high'] as const).map(side => Math.max(0, ...looks.filter(({ shows }) => shows > 0.1).map(look => look[side])))
  if (!(wide! > LARGE && high! > LARGE)) return []
  const due = leastOf(chain.at(-1)!) - 0.005

  return (['shows', 'light'] as const).flatMap(what => {
    const turns = turnsOf(looks, what)
    let [soon, owed] = [0, 0]
    const at = turns.findIndex((t, i) => {
      const since = t - (turns[i - 1] ?? -Infinity)
      soon = since < due ? soon + 1 : 0
      owed = Math.max(0, owed + due - since)

      return soon > (wide! > WIDE ? 0 : 2) || owed > 2 * due
    })

    return at < 0 ? [] : [`${wide!.toFixed()} × ${high!.toFixed()} units flash at ${turns.slice(Math.max(0, at - 4), at + 1).map(t => `${t.toFixed(2)} s`).join(', ')}`]
  }).slice(0, 1)
}

// ---------- on every stage ----------

// A hundred stages read back can take a slow computer longer than the five
// seconds a test has by itself.
const SLOW = { timeoutMs: 60_000 }

test('every stage of every run is well formed, fits the surface, and is drawn the same again', SLOW, () => {
  expect(broken(({ fault }) => (fault ? [fault] : []))).toEqual([])
  // The surface draws no Svg past 131,072 characters.
  expect(broken(({ svg }) => (svg.length < 131072 ? [] : [`${svg.length} characters`]))).toEqual([])
  // Drawn again after all the others: nothing is left over from one drawing to the next.
  expect(broken(({ song, run, svg }) => (band(run, song) === svg ? [] : ['another drawing the second time']))).toEqual([])
})

test('every stage moves with SMIL alone, on seconds and presses', SLOW, () => {
  expect(broken(onlySmil)).toEqual([])
})

test('every stage gets to the desktop app whole', SLOW, () => {
  expect(broken(keptWhole)).toEqual([])
})

test('quick presses on a stage select none of its words', SLOW, () => {
  expect(broken(({ svg }) => (/^<svg [^>]*style="user-select:none"/.test(svg) ? [] : ['its words can be selected']))).toEqual([])
})

test('every id on a stage is given once, and every one named is there', SLOW, () => {
  expect(broken(idsMeet)).toEqual([])
})

test('every stage of every run is animated with well-formed timings', SLOW, () => {
  expect(broken(wellTimed)).toEqual([])
})

test('nothing large on a stage flashes', SLOW, () => {
  expect(broken(noFlash)).toEqual([])
})

test('every place takes a song it does not know: one with no build of its own, and one drop', SLOW, () => {
  const faults = [...new Set(SONGS.map(song => song.collection))].flatMap(collection => {
    const song: Song = { ...SONGS[0]!, id: `prova-${collection}`, collection }
    const stage = { song, run: 0, ...readBack(band(0, song)) }

    return [stage.fault, ...wellTimed(stage), ...idsMeet(stage), ...noFlash(stage)].filter(Boolean).map(fault => `${collection}: ${fault}`)
  })
  expect(faults).toEqual([])
})

test('the red button is on every stage, and what it starts comes by itself too, and ends', SLOW, () => {
  expect(broken(redButton)).toEqual([])
})

test('the camera never looks past an edge of the stage', () => {
  // From one frame to the next everything goes the same way: it is enough to look at the frames.
  const past = SONGS.flatMap(song =>
    (['far', 'mid', 'near'] as const).flatMap(plane => {
      const { x, y } = pivotOf(plane)

      return framesOf(song, plane)
        .filter(({ scale, shift }) => x * (1 - scale) + shift > 0 || (STAGE.width - x) * (scale - 1) + shift < 0 || y * (1 - scale) > 0 || (STAGE.height - y) * (scale - 1) < 0)
        .map(({ at }) => `${song.id}: the ${plane} plane at ${at.toFixed(1)} s`)
    }),
  )
  expect(past).toEqual([])
})

// ---------- a night at the opera ----------

test('at the opera each thing comes on its word, one set at a time, and at the end all is dark but for SEI TU!', () => {
  const song = SONGS.find(({ id }) => id === 'opus')!
  const { svg, pieces } = readBack(band(0, song))
  const at = (word: string, nth = 0) => wordAt(song, word, nth) ?? NaN
  const shows = (from: Piece | undefined, t: number) => {
    let seen: number | undefined
    for (let piece = from; piece && seen === undefined; piece = piece.inside) seen = valueAt(piece, 'seen', t)

    return seen !== 0
  }
  const isSeen = (id: string, t: number) => shows(pieces.find(({ attrs }) => attrs.id === id), t)
  // The masterpiece, from when the curtain is up; behind the scenes it is not there; then for the finale.
  const [curtain, behind, finale] = [lineAt(song, 'sipario') ?? NaN, at('dietro'), at('opus! opus!', 1)]
  expect([1, curtain + 1, behind - 1, behind + 1, at('canta!'), finale + 1].map(t => isSeen('siparioStatue', t))).toEqual([false, true, true, false, false, true])
  expect([1, behind - 1, behind + 1, at('canta!'), finale + 1].map(t => isSeen('siparioBack', t))).toEqual([false, false, true, true, false])
  // 5, the point and 6 land on their syllables, both times and once more; then the 6 is the word SEI, and a hand says who.
  for (const word of ['cinque', 'punto', 'sei']) {
    expect(svg, word).toContain(`begin="${sec(at(word) - 0.36)};${sec(at(word, 1) - 0.36)}"`)
    expect(svg, word).toContain(`begin="${sec(at(word, 2) - 0.36)}"`)
  }
  const [six, sei] = ['sipario6', 'siparioSei'].map(id => pieces.filter(({ attrs }) => attrs.href === `#${id}`).at(-1))
  const turned = at('sei', 2) + song.beat / 2
  for (const t of [at('sei', 2), turned - 0.1, turned + 0.1, song.duration]) expect([shows(six, t), shows(sei, t)], sec(t)).toEqual([t < turned, t > turned])
  expect(sei?.moves.y?.[0]?.attrs.begin).toBe(sec(at('sei', 2) - 0.36))
  expect(svg).toContain(`begin="${sec(at('tu!') - 0.36)}"`)
  expect(svg).toContain('SEI TU!')
  // By then the board of the chaos is gone, the red button is as dark as the house, and nobody turns his back.
  expect(climaxAt(song) + (AMBIENCES.teatro.chaos?.(song, () => '0s').signFor ?? CHAOS)).toBeLessThan(at('cinque', 2))
  const button = pieces.find(({ attrs, moves }) => attrs.values === undefined && moves.opacity?.some(move => move.attrs.values === '1;.35;.35;1'))
  expect([at('nome mio'), at('tua'), at('da capo', 3), at('tu!')].map(t => valueAt(button!, 'opacity', t) ?? 1)).toEqual([1, 0.35, 1, 0.35])
  const turning = pieces.filter(({ attrs }) => attrs.values?.startsWith('1 1;.15 1;')).flatMap(({ attrs }) => moments(attrs.begin).map(seconds).filter(t => t > 0))
  expect(turning.length).toBeGreaterThan(0)
  expect(turning.filter(t => t >= song.lines.at(-1)!.start)).toEqual([])
})

test('at the opera a gag comes on only behind the scenes, and never in front of the singer', () => {
  const song = SONGS.find(({ id }) => id === 'opus')!
  const seen = Array.from({ length: 60 }, (_, run) => castOf(song, run)).flat()
  expect(seen.length).toBeGreaterThan(0)
  const [from = 0, to = 0] = [wordAt(song, 'dietro'), wordAt(song, 'cuce')]
  expect(seen.filter(({ name, start }) => start < from - 0.5 || start > to || /conga|ducklings|consultant|pizza/.test(name))).toEqual([])
})

test('each rule catches what it is there for, and lets the rest be', () => {
  expect(COSTLY.filter(call => FREE.test(call))).toEqual([])
  for (const wrong of ['<g>', '<g></svg>', '<g x="1" x="2"/>', 'SAP & figli', '<g x=1/>']) {
    expect(readBack(`<svg>${wrong}</svg>`).fault, `read as well formed: ${wrong}`).not.toBe('')
  }

  const lit = (attrs: string) => `<animate attributeName="opacity" ${attrs}/>`
  const group = (...inside: string[]) => `<g>${inside.join('')}</g>`
  const large = (move: string, attrs = '') => `<rect width="90" height="90"${attrs}>${move}</rect>`
  const wide = (move: string) => `<rect width="1080" height="224" opacity="0">${move}</rect>`
  const strobe = lit('values="1;0" dur="0.4s" begin="1s" calcMode="discrete" repeatCount="indefinite"')
  const button = '<rect id="casino" width="9" height="9"/>'
  const song: Song = { ...SONGS[0]!, id: 'prova' }
  // As far into the chaos: after a press, and at the song's own moment.
  const both = (into: number) => `casino.click+${sec(into)};${sec(climaxAt(song) + into)}`
  const samples: [Rule, { wrong: string[]; right: string[] }][] = [
    [onlySmil, {
      wrong: [
        '<style>g{opacity:0}</style>', '<image href="#a"/>', '<g onclick="a()"/>', '<g style="opacity:0"/>',
        group(lit('id="a" to="0" dur="1s"'), lit('to="1" dur="1s" begin="a.end"')),
        group(lit('to="0" dur="1s" begin="a.click"')),
        `<g pointer-events="none"><g id="a">${lit('to="0" dur="1s" begin="a.click"')}</g></g>`,
      ],
      right: [`<g id="a" style="cursor:pointer">${lit('to="0" dur="1s" begin="a.click+0.50s;-3.00s;.5s" end="9s"')}</g>`, '<g style="user-select:none"/>'],
    }],
    [keptWhole, {
      wrong: ['<mask/>', '<g cursor="pointer"/>', '<use><set attributeName="href" to="#a"/></use>', '<use><set attributeName="xlink:href" to="#a"/></use>', '<g><set attributeName="onclick" to="a()"/></g>'],
      right: [`<g style="cursor:pointer">${lit('to="0" dur="1s"')}</g>`],
    }],
    [idsMeet, {
      wrong: ['<g id="a"/><g id="a"/>', '<g fill="url(#a)"/>', '<use href="#a"/>', '<use id="a" href="https://example.com/#a"/>'],
      right: ['<g id="a"/><use href="#a" fill="url(#a)"/>'],
    }],
    [wellTimed, {
      wrong: [
        'values="0;1" keyTimes="0;0.9" dur="1s"', 'values="0;1;0" keyTimes="0;1" dur="1s"', 'values="0;1;0;1" keyTimes="0;0.6;0.5;1" dur="1s"',
        'to="1" dur="0.00s"', 'to="NaN" dur="1s"', 'to="1" dur="1s" begin=""', 'dur="1s"',
        'from="0" to="1" dur="1s" keySplines="0 0 1 1"', 'from="0" to="1" dur="1s" calcMode="spline" keyTimes="0;1" keySplines="0.3 1.6 0.6 1"',
      ].map(attrs => group(lit(attrs))).concat(
        group('<animate attributeName="transform" values="0 0;9 0" dur="1s"/>'), group('<animateTransform attributeName="transform" type="rotate" values="0 4;9 4" dur="1s"/>'),
        group('<animateMotion path="M0 0h9" keyPoints="0;1;0" keyTimes="0;0.5;1" dur="1s"/>'),
      ),
      right: [
        group(lit('values="0;1;0" keyTimes="0;0.5;1" dur="1s"')), group(lit('from="0" to="1" dur="1s" calcMode="spline" keySplines="0.2 0.8 0.3 1"')),
        group('<animateTransform attributeName="transform" type="rotate" values="0;9 4 4" dur="1s"/>'), group('<animateMotion dur="1s"><mpath href="#a"/></animateMotion>'),
      ],
    }],
    [noFlash, {
      wrong: [
        `<rect width="61" height="61">${strobe}</rect>`,
        `<path d="M 0 0 h 90 v 90 z">${strobe}</path>`,
        // By what it stands in, enlarged by it, or drawn again.
        group(strobe, '<circle r="10" transform="scale(4)"/>'),
        `<defs><circle id="a" r="50"/></defs><use href="#a">${strobe}</use>`,
        large(lit('values="0;1;0" dur="0.5s" repeatCount="4"')),
        large(lit('values="1;0" dur="0.5s" repeatCount="9"')),
        large('<set attributeName="fill" to="#000" begin="1s;1.4s;1.8s" dur="0.2s"/>', ' fill="#fff"'),
        large(lit('values="0;1;0" dur="0.4s" begin="a.click" repeatCount="5"'), ' id="a" opacity="0"'),
        group('<animateTransform attributeName="transform" type="scale" values="0;1;0" dur="0.4s" repeatCount="5"/>', large('')),
        wide(lit('values="0;1;0" dur="0.5s" begin="1s"')),
        wide(lit('values="0.4;0.4;1;0.4" keyTimes="0;0.9;0.9;1" dur="2s" begin="1s"')),
      ],
      right: [
        `<rect width="500" height="60">${strobe}</rect>`,
        `<g opacity="0">${large(strobe)}</g>`,
        group('<animateTransform attributeName="transform" type="scale" values="0.1;0.5" dur="1s" repeatCount="indefinite"/>', large(strobe)),
        large(lit('values="1;0" dur="0.8s" calcMode="discrete" repeatCount="indefinite"')),
        large(lit('values="0;1;0" dur="0.5s" begin="1s"'), ' opacity="0"'),
        wide(lit('values="0;1;0" dur="0.8s" begin="1s"')),
        // A wave that fades slowly and starts over, and an outline.
        wide(lit('values="1;0.6;0" dur="3s" begin="1s" repeatCount="indefinite"')),
        group(strobe, '<rect width="90" height="90" fill="none" stroke="#fff"/>'),
      ],
    }],
    [redButton, {
      wrong: [
        '', button + button, `<g pointer-events="none">${button}</g>`,
        button + group(lit('to="0" dur="1s" begin="casino.click"')),
        button + group(lit('to="0" dur="1s" begin="casino.click+2.00s;9.00s"')),
        button + group(lit(`values="0;1" dur="1s" begin="${both(2)}" end="casino.click+9.00s" repeatCount="indefinite"`)),
        button + group(lit(`values="0;1" dur="1s" begin="${both(2)}" repeatCount="indefinite"`)),
        button + group(lit(`to="0" dur="1s" begin="${both(2)}" fill="freeze"`)),
      ],
      right: [
        button,
        button + group(lit(`values="0;1" dur="1s" begin="${both(2)}" repeatCount="3"`)),
        button + group(lit(`values="0;1" dur="1s" begin="${both(2)}" end="${both(9)}" repeatCount="indefinite"`)),
        button + group(lit(`to="0" dur="1s" begin="${both(2)}" fill="freeze"`), lit(`to="1" dur="1s" begin="${both(9)}"`)),
      ],
    }],
  ]
  for (const [rule, { wrong, right }] of samples) {
    const faults = (drawing: string) => rule({ song, run: 0, ...readBack(`<svg>${drawing}</svg>`) })
    for (const drawing of wrong) expect(faults(drawing), `let through: ${drawing}`).not.toEqual([])
    for (const drawing of right) expect(faults(drawing), `stopped: ${drawing}`).toEqual([])
  }
})
