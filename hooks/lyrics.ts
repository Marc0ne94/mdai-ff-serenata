import { FONT, GOLD, sec } from './draw'
import type { Line, Song } from './song'

// The subtitles: a strip of their own under the stage, the stage itself
// keeping no words. The line being sung, its syllables turning gold as they
// are sung; under it, the next line, a few seconds before its turn; the
// song's title while no line is on. A line comes on a second before it is
// sung, never before the line before it is sung to its last syllable, and
// goes when the next comes on, or two seconds after its end; as the radio
// shows them. The title shows for a second at least: a shorter pause keeps
// the line on until the next comes. Drawn as SMIL like the stage and created with it, so the two
// count from the same moment.

export const LYRICS = { width: 1080, height: 64 }

// The shortest time the title shows between two lines.
export const TITLE_GAP = 1

const DIM = '#b9aed6'
const NEXT = '#6f6590'

// A text as SVG shows it, whatever it holds.
const xml = (text: string) => text.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const words = (line: Line) => line.syls.map(s => s.text).join('')
// When the line's last syllable ends: the next line may come on from then.
const sungOf = (line: Line) => Math.min(line.end, line.syls.at(-1)?.end ?? line.end)

// When each line comes on and goes, in seconds.
export function lyricSpans(song: Song) {
  const shows = song.lines.map((line, i) => Math.max(line.start - 1, i ? sungOf(song.lines[i - 1]!) : 0))
  return song.lines.map((line, i) => {
    const next = shows[i + 1] ?? Infinity
    return { show: shows[i]!, hide: next - (line.end + 2) < TITLE_GAP ? next : line.end + 2 }
  })
}

const shown = (from: number, to: number) => `<set attributeName="visibility" to="visible" begin="${sec(from)}"${Number.isFinite(to) ? ` end="${sec(to)}"` : ''}/>`

export function lyrics(runId: number, song: Song) {
  const spans = lyricSpans(song)
  const middle = LYRICS.width / 2
  const text = (y: number, size: number, fill: string, body: string, when: string) =>
    `<text x="${middle}" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="600" font-size="${size}" fill="${fill}" xml:space="preserve" visibility="hidden">${when}${body}</text>`
  // The line being sung, a syllable at a time.
  const current = song.lines
    .map((line, i) => {
      const syls = line.syls
        .filter(s => s.text)
        .map(s => `<tspan>${xml(s.text)}<set attributeName="fill" to="${GOLD}" begin="${sec(s.start)}" fill="freeze"/></tspan>`)
        .join('')
      return text(30, 28, DIM, syls, shown(spans[i]!.show, spans[i]!.hide))
    })
    .join('\n')
  // The next line, from six seconds before it is sung until it comes on.
  const next = song.lines
    .map((line, i) => {
      const from = Math.max(i ? spans[i - 1]!.show : 0, line.start - 6)
      return from < spans[i]!.show ? text(56, 17, NEXT, xml(words(line).trim()), shown(from, spans[i]!.show)) : ''
    })
    .join('')
  // The title, whenever no line is on.
  let free = 0
  let title = ''
  for (const { show, hide } of spans) {
    if (show - free >= TITLE_GAP) title += shown(free, show)
    free = Math.max(free, hide)
  }
  title += shown(free, Infinity)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LYRICS.width} ${LYRICS.height}" width="${LYRICS.width}" height="${LYRICS.height}"><!-- lyrics ${runId} ${song.id} -->
<rect width="${LYRICS.width}" height="${LYRICS.height}" rx="12" fill="#120c22"/>
${text(30, 22, NEXT, `♪ ${xml(song.title)}`, title)}
${current}
${next}
</svg>`
}
