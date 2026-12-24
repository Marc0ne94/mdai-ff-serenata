import { expect, test } from 'claude-code/testing'

import type { PlaceId, Song } from '../hooks/engine/contract'
import { PLACES } from '../hooks/places'
import { band, STAGE } from '../hooks/scene'
import { SONGS } from '../hooks/song'
import type { Chain, Piece } from './drawing'
import { growthOf, isMove, LONGEST, lookAt, moments, movesOf, named, numbers, planOf, pressedIn, readBack, seconds, shapesOf, sizeOf, turnAt } from './drawing'
import { SLOW } from './session'

// What holds on every stage, whatever its show: it moves with SMIL alone, gets
// to the app whole, and nothing large in it flashes. Each rule is a function
// that says what breaks it, checked on every song; the last test gives each rule
// what it is there to catch.

type Stage = ReturnType<typeof readBack> & { song: Song }
let drawn: Stage[] | undefined
const stages = () => (drawn ??= SONGS.map(song => ({ song, ...readBack(band(0, song)) })))

// What breaks a rule on the stages: each thing once, with its song.
type Rule = (stage: Stage) => string[]
const broken = (rule: Rule) => stages().flatMap(stage => [...new Set(rule(stage))].map(fault => `${stage.song.id}: ${fault}`))

// ---------- the rules ----------

// It moves with SMIL alone: the radio draws the stage a second of the song at a
// time, so nothing may need a script, a style (but for the hand over what takes a
// press, and for words that a double press must not select), or another animation's
// end. The only events are presses, of a piece on the stage that takes them.
const STYLES = ['cursor:pointer', 'user-select:none']
const takesPresses = (piece: Piece | undefined): boolean =>
  !piece || (piece.attrs['pointer-events'] ? piece.attrs['pointer-events'] !== 'none' : takesPresses(piece.inside))
const onlySmil: Rule = ({ pieces }) => {
  const pressable = new Set(pieces.filter(takesPresses).map(piece => piece.attrs.id))
  const isForbidden = ([name, value]: [string, string]) => /^(on\w+|style|class)$/i.test(name) && !(name === 'style' && STYLES.includes(value))

  return [
    ...pieces.filter(({ tag }) => /^(style|script|image|foreignObject|mask)$/i.test(tag)).map(({ text }) => `not SMIL: ${text}`),
    ...pieces.filter(({ attrs }) => Object.entries(attrs).some(isForbidden)).map(({ text }) => `a script or a style: ${text}`),
    ...pieces.filter(isMove).flatMap(move =>
      [...moments(move.attrs.begin), ...moments(move.attrs.end)]
        .filter(moment => Number.isNaN(seconds(moment)) && !pressable.has(pressedIn(moment) ?? '-'))
        .map(moment => `«${moment}» is no second and no press: ${named(move)}`),
    ),
  ]
}

// It gets to the desktop app whole: the app cleans a drawing before it shows it, and
// drops in silence the tags and the attributes it does not know (`cursor` is one) and
// the name of what an animation moves when that is an href. Each of these was seen to get
// through, whether a stage uses it today or not: look at a new one in the app before
// adding it.
const wordsOf = (list: string) => new Set(list.trim().split(/\s+/))
const TAGS = wordsOf(`
  animate animateMotion animateTransform circle clipPath defs ellipse feGaussianBlur feMerge feMergeNode filter g line
  linearGradient marker mpath path pattern polygon polyline radialGradient rect set stop svg text title tspan use
`)
const NAMES = wordsOf(`
  accumulate additive attributeName begin by calcMode clip-path clip-rule color cx cy d dur dy end fill fill-opacity
  fill-rule filter font-family font-size font-style font-weight from gradientUnits height href id in keyPoints keySplines
  keyTimes lengthAdjust letter-spacing marker-end marker-mid marker-start markerHeight markerUnits markerWidth offset
  opacity overflow paint-order path pathLength patternUnits pointer-events points r repeatCount repeatDur restart result
  rotate rx ry shape-rendering spreadMethod stdDeviation stop-color stop-opacity stroke stroke-dasharray stroke-dashoffset
  stroke-linecap stroke-linejoin stroke-opacity stroke-width style text-anchor text-rendering textLength to transform type
  values viewBox visibility width x x1 x2 xmlns y y1 y2
`)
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

// ---------- no flashes ----------

// Nothing wider and higher than LARGE, in units of the stage, may go on showing
// and going, or going light and dark, with less than QUICK seconds from a change
// to the next; and nothing WIDE may even once. Those sensitive to
// flashes watch too.
const LARGE = 60
const WIDE = STAGE.width / 4
const QUICK = 1 / 3
// The side beams, whose light has `beam` in its name, are let off a little: they change
// on the beat, 200 a minute in the fastest song.
const leastOf = ({ attrs }: Piece) => (/beam/i.test(attrs.fill ?? '') ? 0.3 : QUICK)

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

const noFlash: Rule = stage =>
  shapesOf(stage.pieces, /^(rect|circle|ellipse|path|polygon)$/).flatMap(chain => {
    const moves = chain.flatMap(movesOf)
    if (!moves.length || !sizeOf(chain.at(-1)!).every((size, side) => chain.reduce((all, piece) => all * growthOf(piece)[side]!, size) > LARGE)) return []

    return flashesOf(stage, chain, moves).map(flash => `${flash}: ${chain.at(-1)!.text} by ${moves.map(move => move.text).join(' ')}`)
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

test('every stage is well formed, fits the surface, and is the same in every run', SLOW, () => {
  expect(broken(({ fault }) => (fault ? [fault] : []))).toEqual([])
  expect(broken(({ svg }) => (svg.length <= LONGEST ? [] : [`${svg.length} characters`]))).toEqual([])
  // Drawn again after all the others, in a run numbered as the app does, by the
  // moment it starts: only the number changes, and the radio's 0 is as good.
  const RUN = 1_766_451_234_567
  expect(broken(({ song, svg }) => (band(RUN, song).replace(`<!-- run ${RUN}`, '<!-- run 0') === svg ? [] : ['another drawing in another run']))).toEqual([])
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

test('every stage is animated with well-formed timings', SLOW, () => {
  expect(broken(wellTimed)).toEqual([])
})

test('nothing large on a stage flashes', SLOW, () => {
  expect(broken(noFlash)).toEqual([])
})

test('every place takes a song it does not know, even one with a single refrain', SLOW, () => {
  const faults = (Object.keys(PLACES) as PlaceId[]).flatMap(place => {
    const song: Song = { ...SONGS[0]!, id: `prova-${place}`, place }
    const stage = { song, ...readBack(band(0, song)) }

    return [stage.fault, ...wellTimed(stage), ...idsMeet(stage), ...noFlash(stage)].filter(Boolean).map(fault => `${place}: ${fault}`)
  })
  expect(faults).toEqual([])
})

test('each rule catches what it is there for, and lets the rest be', () => {
  for (const wrong of ['<g>', '<g></svg>', '<g x="1" x="2"/>', 'SAP & figli', '<g x=1/>']) {
    expect(readBack(`<svg>${wrong}</svg>`).fault, `read as well formed: ${wrong}`).not.toBe('')
  }

  const lit = (attrs: string) => `<animate attributeName="opacity" ${attrs}/>`
  const group = (...inside: string[]) => `<g>${inside.join('')}</g>`
  const large = (move: string, attrs = '') => `<rect width="90" height="90"${attrs}>${move}</rect>`
  const wide = (move: string) => `<rect width="1080" height="224" opacity="0">${move}</rect>`
  const strobe = lit('values="1;0" dur="0.4s" begin="1s" calcMode="discrete" repeatCount="indefinite"')
  const song: Song = { ...SONGS[0]!, id: 'prova' }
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
      wrong: [
        '<mask/>', '<g cursor="pointer"/>', '<g><set attributeName="onclick" to="a()"/></g>',
        '<use><set attributeName="href" to="#a"/></use>', '<use><set attributeName="xlink:href" to="#a"/></use>',
      ],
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
        `<defs><radialGradient id="a"><stop stop-color="#fff">${strobe.replace('opacity', 'stop-opacity')}</stop></radialGradient></defs>${large('', ' fill="url(#a)"')}`,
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
  ]
  for (const [rule, { wrong, right }] of samples) {
    const faults = (drawing: string) => rule({ song, ...readBack(`<svg>${drawing}</svg>`) })
    for (const drawing of wrong) expect(faults(drawing), `let through: ${drawing}`).not.toEqual([])
    for (const drawing of right) expect(faults(drawing), `stopped: ${drawing}`).toEqual([])
  }
})
