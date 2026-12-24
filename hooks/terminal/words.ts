import type { Closing, Line, Part, Song } from '../engine/contract'
import { random } from '../kit/random'
import { lyricSpans } from '../lyrics'
import { GOLD, mix } from './canvas'

// Under the stage: the words as they are sung, and the song as a bar.

export const STRIP = 0x111122
export const PLAYED = 0x332255
const DIM = 0xb9aed6
const FAINT = 0x7a6fa0

export type Letter = { text: string; color: number }
const plain = (text: string, color: number): Letter[] => [...text].map(char => ({ text: char, color }))

// A line's letters, the sung ones gold; where it is longer than the row, the
// part being sung, cut between words.
function sungLine(line: Line, t: number, columns: number): Letter[] {
  const letters: Letter[] = []
  let now = 0
  for (const syl of line.syls) {
    const isSung = t >= syl.start
    if (isSung) now = letters.length
    letters.push(...plain(syl.text, isSung ? GOLD : DIM))
  }
  while (letters.at(-1)?.text === ' ') letters.pop()
  let from = 0
  while (letters.length - from > columns) {
    let to = from + columns
    while (to > from && letters[to]?.text !== ' ') to--
    if (to === from) to = from + columns
    if (now < to) return letters.slice(from, to)
    from = to + (letters[to]?.text === ' ' ? 1 : 0)
  }
  return letters.slice(from)
}

const lineText = (line: Line) => line.syls.map(s => s.text).join('').trim()
// As many words of a text as there is room for.
function cut(text: string, most: number) {
  if (text.length <= most) return text
  const end = text.lastIndexOf(' ', most - 1)
  return `${text.slice(0, end > 0 ? end : Math.max(0, most - 1)).replace(/[ ,;:.…]+$/, '')}…`
}
const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

// The line on the strip and what is under it, as the desktop's subtitles show
// them: what the line says, when it is sung in another language, or the one after
// it; the title while no line is on, or its note before a surprise; and at the end
// what the sentence on the wall says.
export function wordsAt(song: Song, t: number, columns: number, closing?: Closing): [Letter[], Letter[]] {
  const spans = lyricSpans(song)
  const i = spans.findIndex(({ show, hide }) => t >= show && t < hide)
  const line = song.lines[i]
  const under = spans.findIndex(({ preview, show }) => t >= preview && t < show)
  const next = song.lines[under]
  const waited = song.lines[spans.findIndex(({ show }) => t < show)]
  const title = closing && t >= closing.at ? closing.text : waited?.hush ? '♪' : `♪ ${song.title} ♪`
  return [
    line ? sungLine(line, t, columns) : plain(cut(title, columns), FAINT),
    line?.gloss ? plain(cut(line.gloss, columns), FAINT) : next ? plain(cut(lineText(next), columns), FAINT) : [],
  ]
}

// The song as a bar: its title, how loud each moment of it is (a drop stands
// tall, in the `accent` of its place), gold as far as it has played, and the time.
const LOUD: Record<Part, number> = { intro: 0.2, verse: 0.45, break: 0.25, drop: 0.9, outro: 0.25 }
const HEIGHTS = '▁▂▃▄▅▆▇█'
export function barAt(song: Song, t: number, columns: number, accent: number): Letter[] {
  const title = plain(` ♪ ${cut(song.title, Math.floor(columns / 3))} `, 0xf1e6f7)
  const time = plain(` ${clock(Math.min(t, song.duration))} / ${clock(song.duration)} `, DIM)
  const many = Math.max(0, columns - title.length - time.length)
  const sections = song.sections
  const r = random(song.lines.length * 97 + Math.round(song.duration))
  const wave = Array.from({ length: many }, (_, i): Letter => {
    const at = ((i + 0.5) / many) * song.duration
    const part = sections.find(s => at >= s.start && at < s.end)?.part ?? 'outro'
    const loud = Math.min(1, Math.max(0, LOUD[part] + (r() - 0.5) * 0.4))
    const color = part === 'drop' ? accent : GOLD
    return { text: HEIGHTS[Math.round(loud * 7)] ?? '▁', color: at <= t ? color : mix(STRIP, color, 0.3) }
  })

  return [...title, ...wave, ...time].slice(0, columns)
}
