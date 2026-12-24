import type { Closing, Line, Song } from './engine/contract'
import { FONT, GOLD } from './kit/colors'
import { becomes } from './kit/svg'
import { WIDTH } from './kit/where'

// The subtitles: a strip of their own under the stage, the stage itself
// keeping no words. The line being sung, its syllables turning gold as they
// are sung; under it, the next line, a few seconds before its turn, or what the
// line says, when it is sung in the language of its poem; the song's title while
// no line is on. A line comes on a second before it is sung, never before the line
// before it is sung to its last syllable, and goes when the next comes on, or two
// seconds after its end. One that answers a silence comes on as it is sung, and nothing
// tells of it before: not even the title, that may well be what it says, but only its
// note. The title shows for a second at least: a shorter pause keeps the line on until
// the next comes. Drawn as SMIL like the stage and created with it, so the two count
// from the same moment. The radio, that draws its own, imports `lyricSpans` from here.

export const LYRICS = { width: WIDTH, height: 64 }

// The shortest time the title shows between two lines.
export const TITLE_GAP = 1

const DIM = '#b9aed6'
const NEXT = '#6f6590'

// A text as SVG shows it, whatever it holds.
const xml = (text: string) => text.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const words = (line: Line) => line.syls.map(s => s.text).join('')
// When the line's last syllable ends: the next line may come on from then.
const sungOf = (line: Line) => Math.min(line.end, line.syls.at(-1)?.end ?? line.end)

// When each line comes on and goes, in seconds, and from when it is seen under the
// one before it: not while that one's meaning is there, and never when it is a surprise.
export function lyricSpans(song: Song) {
  const shows = song.lines.map((line, i) => (line.hush ? line.start : Math.max(line.start - 1, i ? sungOf(song.lines[i - 1]!) : 0)))
  const hides = song.lines.map((line, i) => {
    const next = shows[i + 1] ?? Infinity
    return next - (line.end + 2) < TITLE_GAP ? next : line.end + 2
  })
  return song.lines.map((line, i) => {
    const [show, hide] = [shows[i]!, hides[i]!]
    const before = song.lines[i - 1]
    const free = before ? (before.gloss ? hides : shows)[i - 1]! : 0
    return { show, hide, preview: line.hush ? show : Math.min(show, Math.max(free, line.start - 6)) }
  })
}

const shown = (from: number, to: number) => becomes('visibility', 'visible', from, Number.isFinite(to) ? to : undefined)

// `closing` is what the sentence on the wall says, for a show that ends with one in another
// language: hooks/scene.ts knows it.
export function lyrics(runId: number, song: Song, closing?: Closing) {
  const spans = lyricSpans(song)
  const middle = LYRICS.width / 2
  const text = (y: number, size: number, fill: string, body: string, when: string) =>
    `<text x="${middle}" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="600" font-size="${size}" fill="${fill}" xml:space="preserve" visibility="hidden">${when}${body}</text>`
  // The line being sung, a syllable at a time.
  const current = song.lines
    .map((line, i) => {
      const syls = line.syls
        .filter(s => s.text)
        .map(s => `<tspan>${xml(s.text)}${becomes('fill', GOLD, s.start)}</tspan>`)
        .join('')
      return text(30, 28, DIM, syls, shown(spans[i]!.show, spans[i]!.hide))
    })
    .join('\n')
  // The next line, from six seconds before it is sung until it comes on; and what
  // a line says, as long as it is there.
  const under = song.lines
    .map((line, i) => {
      const { show, hide, preview } = spans[i]!
      return (
        (preview < show ? text(56, 17, NEXT, xml(words(line).trim()), shown(preview, show)) : '') + (line.gloss ? text(56, 17, DIM, xml(line.gloss), shown(show, hide)) : '')
      )
    })
    .join('')
  // The title, whenever no line is on; and its note alone, before a surprise.
  let free = 0
  let [title, note] = ['', '']
  for (const [i, { show, hide }] of spans.entries()) {
    const pause = show - free >= TITLE_GAP ? shown(free, show) : ''
    if (song.lines[i]!.hush) note += pause
    else title += pause
    free = Math.max(free, hide)
  }
  title += shown(free, closing ? Math.max(free, closing.at) : Infinity)
  const last = closing ? text(30, 22, DIM, xml(closing.text), shown(Math.max(free, closing.at), Infinity)) : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LYRICS.width} ${LYRICS.height}" width="${LYRICS.width}" height="${LYRICS.height}"><!-- lyrics ${runId} ${song.id} -->
<rect width="${LYRICS.width}" height="${LYRICS.height}" rx="12" fill="#120c22"/>
${text(30, 22, NEXT, `♪ ${xml(song.title)}`, title)}${note && text(30, 22, NEXT, '♪', note)}
${current}
${under}${last}
</svg>`
}
