import type { Cast, Closing, Cue, Moment, Scene, Show, Song, Stage, Terminal, Timeline } from './contract'

// The one place where a word of a song becomes a second of it. The stage and the
// terminal both read what comes out of here, so they tell the same story.

// A show, held to its script by the compiler: an event or a moment the script
// does not name cannot be drawn, and no event of the script can be left out of
// the stage (out of a terminal it can).
export const defineShow = <E extends string, M extends string>(show: Omit<Show<E, M>, 'stage' | 'terminal'> & { stage: Stage<NoInfer<E>, NoInfer<M>>; terminal: Terminal<NoInfer<E>, NoInfer<M>> }) =>
  show as unknown as Show

// A word as the script writes it: lower case, no punctuation, a plain apostrophe.
const bare = (text: string) => text.toLowerCase().replace(/’/g, "'").replace(/[^\p{L}\p{M}\p{N}']+/gu, '')

// The words of a song, one by one, from the start of the syllable each begins in
// to the end of the one it ends in: a script is written from this list.
export function wordsOf(song: Song) {
  const words: { word: string; start: number; end: number }[] = []
  for (const line of song.lines) {
    let open = false
    for (const syl of line.syls) {
      for (const piece of syl.text.split(/(\s+)/)) {
        if (!piece) continue
        if (/^\s+$/.test(piece)) {
          open = false
          continue
        }
        const last = words.at(-1)
        if (open && last) {
          last.word += bare(piece)
          last.end = syl.end
        } else words.push({ word: bare(piece), start: syl.start, end: syl.end })
        open = true
      }
    }
  }
  return words
}

// The second a cue falls on. One that is not in the song is a mistake of the script.
export function cueAt(song: Song, cue: Cue): number {
  if ('part' in cue) {
    const section = song.sections.filter(s => s.part === cue.part)[cue.nth ?? 0]
    if (!section) throw new Error(`«${song.title}» has no ${cue.part} number ${(cue.nth ?? 0) + 1}`)
    return 'edge' in cue && cue.edge === 'end' ? section.end : section.start
  }
  const [word, edge] = 'after' in cue ? [cue.after, 'end' as const] : [cue.word, 'start' as const]
  const found = wordsOf(song).filter(sung => sung.word === bare(word))[cue.nth ?? 0]
  if (!found) throw new Error(`nobody sings «${word}» ${(cue.nth ?? 0) + 1} times in «${song.title}»`)
  return found[edge] + (cue.shift ?? 0)
}

// When the last word is over.
export const sungOut = (song: Song) => song.lines.at(-1)?.syls.at(-1)?.end ?? song.outroAt

const TIMELINES = new WeakMap<Show, Timeline>()

// Every moment of a show, in seconds.
export function timelineOf(show: Show): Timeline {
  const known = TIMELINES.get(show)
  if (known) return known
  const { song, script } = show
  const at = (cue: Cue) => cueAt(song, cue)
  const moment = ({ on, settles, until }: Scene): Moment => ({ from: at(on), settled: at(on) + settles, to: until ? at(until) : song.duration })
  const each = <T, R>(all: Readonly<Record<string, T>>, get: (one: T) => R) => Object.fromEntries(Object.entries(all).map(([name, one]) => [name, get(one)]))
  const farewell = sungOut(song) + (script.farewell.wait ?? 2)
  const answered = script.farewell.kind === 'listener' ? [{ from: farewell, to: farewell + 1.6, who: 'all' as const, gaze: script.farewell.gaze }] : []
  const lit = (...whose: ('singer' | 'all' | undefined)[]) => (script.light ?? []).filter(({ who }) => whose.includes(who)).map(({ on, level, over = 1 }) => ({ at: at(on), level, over }))
  const timeline: Timeline = {
    thing: at(script.thing.on),
    heart: moment(script.heart),
    events: each(script.events, moment),
    marks: each(script.marks, at),
    farewell,
    // In a song's silence everybody stands still, without being told.
    rests: [
      ...(song.silence ? [{ ...song.silence, who: 'all' as const }] : []),
      ...(script.rests ?? []).map(({ on, until, who = 'all' as const }) => ({ from: at(on), to: at(until), who })),
    ].sort((a, b) => a.from - b.from),
    looks: [...(script.looks ?? []).map(({ on, until, who = 'all' as const, gaze }) => ({ from: at(on), to: at(until), who, gaze })), ...answered],
    // The place's, the singer's, the sign's.
    light: lit(undefined, 'all'),
    spot: lit('singer', 'all'),
    glow: lit('all'),
    opens: script.opens && at(script.opens),
    // As the closing bars begin, or to leave its place to a sentence.
    signOut: script.signOut ? at(script.signOut) : script.farewell.kind === 'line' ? farewell - 1 : song.outroAt + 0.4,
  }
  TIMELINES.set(show, timeline)
  return timeline
}

// What the sentence a show ends with says, and when it comes up on the wall; nothing, for
// a show that ends another way or whose sentence needs no `gloss`.
export function closingOf(show: Show): Closing | undefined {
  const { farewell } = show.script
  return farewell.kind === 'line' && farewell.gloss ? { at: timelineOf(show).farewell, text: farewell.gloss } : undefined
}

// The whole song, as a moment: that of the window, of the piece beside the
// singer, and of whatever stands there from beginning to end.
export const always = (song: Song): Moment => ({ from: 0, settled: 0, to: song.duration })

// What a drawing of the show is told, for one of its moments.
export function castOf(show: Show, at: Moment): Cast {
  const { heart, farewell, marks } = timelineOf(show)
  return { at, heart, farewell, marks, tempo: show.song }
}

// What each scene draws, in the order they come in: `drawings` are the stage's
// or the terminal's, which may leave some out.
type Scenes<T> = { setting?: T; heart: T; events: Readonly<Partial<Record<string, T>>>; farewell?: T }
export function scenesOf<T>(show: Show, drawings: Scenes<T>): { name: string; act: T; cast: Cast }[] {
  const { song } = show
  const { heart, events, farewell } = timelineOf(show)
  const all: [string, T | undefined, Moment][] = [
    ['setting', drawings.setting, always(song)],
    ['heart', drawings.heart, heart],
    ...Object.entries(events).map(([name, at]): [string, T | undefined, Moment] => [name, drawings.events[name], at]),
    ['farewell', drawings.farewell, { from: farewell, settled: farewell, to: song.duration }],
  ]
  return all.flatMap(([name, act, at]) => (act ? [{ name, act, cast: castOf(show, at) }] : [])).sort((a, b) => a.cast.at.from - b.cast.at.from)
}
