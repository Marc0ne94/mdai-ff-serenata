import { FONT, GOLD, sec } from './draw'
import type { Line, Song } from './song'

// The subtitles: a strip of their own under the stage, the stage itself
// keeping no words. The line being sung, rising into place as it comes on,
// its syllables popping as they are sung, as karaoke does: each jumps up,
// swells and turns gold; under it, the next line, a few seconds before its turn; the
// song's title while no line is on. A line comes on a second before it is
// sung, never before the line before it is sung to its last syllable, and
// goes when the next comes on, or two seconds after its end; as the radio
// shows them. Drawn as SMIL like the stage and created with it, so the two
// count from the same moment.

export const LYRICS = { width: 1080, height: 64 }

const DIM = '#b9aed6'
const NEXT = '#6f6590'
// The pop of a sung syllable: how high it jumps and how much it swells (the
// width of a gold outline round its letters), for at most POP seconds.
const JUMP = 9
const SWELL = 2.5
const POP = 0.32

// A text as SVG shows it, whatever it holds.
const xml = (text: string) => text.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const words = (line: Line) => line.syls.map(s => s.text).join('')
// When the line's last syllable ends: the next line may come on from then.
const sungOf = (line: Line) => Math.min(line.end, line.syls.at(-1)?.end ?? line.end)

// When each line comes on and goes, in seconds.
export function lyricSpans(song: Song) {
  const shows = song.lines.map((line, i) => Math.max(line.start - 1, i ? sungOf(song.lines[i - 1]!) : 0))
  return song.lines.map((line, i) => ({ show: shows[i]!, hide: Math.min(shows[i + 1] ?? Infinity, line.end + 2) }))
}

// A line coming on rises into place and fades in.
const rise = (at: number) =>
  `<animateTransform attributeName="transform" type="translate" values="0 10;0 0" dur="0.25s" begin="${sec(at)}"/>` +
  `<animate attributeName="opacity" values="0;1" dur="0.25s" begin="${sec(at)}"/>`

const shown = (from: number, to: number) => `<set attributeName="visibility" to="visible" begin="${sec(from)}"${Number.isFinite(to) ? ` end="${sec(to)}"` : ''}/>`

export function lyrics(runId: number, song: Song) {
  const spans = lyricSpans(song)
  const middle = LYRICS.width / 2
  const text = (y: number, size: number, fill: string, body: string, when: string) =>
    `<text x="${middle}" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="600" font-size="${size}" fill="${fill}" xml:space="preserve" visibility="hidden">${when}${body}</text>`
  // The line being sung, a syllable at a time. A syllable jumps by its dy,
  // which moves the rest of the line with it: the next syllable takes the same
  // jump back at the same moment, so only the one being sung leaves the line.
  // A pop lasts until the next syllable starts at most, so two never overlap.
  const current = song.lines
    .map((line, i) => {
      const syls = line.syls.filter(s => s.text)
      const pops = syls.map((s, k) => Math.min(POP, (syls[k + 1]?.start ?? Infinity) - s.start))
      const body = syls
        .map((s, k) => {
          const pop = pops[k]!
          const jump = (by: number, at: number, dur: number) => `<animate attributeName="dy" values="0;${by};0" keyTimes="0;0.35;1" dur="${sec(dur)}" begin="${sec(at)}"/>`
          const back = k ? jump(JUMP, syls[k - 1]!.start, pops[k - 1]!) : ''
          return (
            `<tspan stroke="${GOLD}" stroke-width="0" stroke-linejoin="round">${xml(s.text)}` +
            `<set attributeName="fill" to="${GOLD}" begin="${sec(s.start)}" fill="freeze"/>` +
            jump(-JUMP, s.start, pop) +
            `<animate attributeName="stroke-width" values="0;${SWELL};0" keyTimes="0;0.35;1" dur="${sec(pop)}" begin="${sec(s.start)}"/>${back}</tspan>`
          )
        })
        .join('')
      return text(33, 28, DIM, body, shown(spans[i]!.show, spans[i]!.hide) + rise(spans[i]!.show))
    })
    .join('\n')
  // The next line, from six seconds before it is sung until it comes on.
  const next = song.lines
    .map((line, i) => {
      const from = Math.max(i ? spans[i - 1]!.show : 0, line.start - 6)
      return from < spans[i]!.show ? text(57, 17, NEXT, xml(words(line).trim()), shown(from, spans[i]!.show)) : ''
    })
    .join('')
  // The title, whenever no line is on.
  let free = 0
  let title = ''
  for (const { show, hide } of spans) {
    if (show > free + 0.01) title += shown(free, show)
    free = Math.max(free, hide)
  }
  title += shown(free, Infinity)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LYRICS.width} ${LYRICS.height}" width="${LYRICS.width}" height="${LYRICS.height}"><!-- lyrics ${runId} ${song.id} -->
<rect width="${LYRICS.width}" height="${LYRICS.height}" rx="12" fill="#120c22"/>
${text(33, 22, NEXT, `♪ ${xml(song.title)}`, title)}
${current}
${next}
</svg>`
}
