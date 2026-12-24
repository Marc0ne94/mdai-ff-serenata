import { expect, mock, test } from 'claude-code/testing'

import type { Closing, Line, Song } from '../hooks/engine/contract'
import { GOLD } from '../hooks/kit/colors'
import { LYRICS, lyrics, lyricSpans, TITLE_GAP } from '../hooks/lyrics'
import { closingOf } from '../hooks/scene'
import { showOf } from '../hooks/shows'
import { SONGS } from '../hooks/song'
import { wordsAt } from '../hooks/terminal/words'
import { LONGEST } from './drawing'
import { ON_DESKTOP } from './session'

// The words under the stage: in the app a strip of their own, in a terminal two rows.

test('the subtitles are a strip of their own under the stage, and start with it: the stage itself keeps no words', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  on('audio.play', () => ({ value: undefined }))
  const ui = await $.ui.mount(ON_DESKTOP)
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  const drawn = (await ui.findAll({ type: 'Svg' })).map(svg => svg.props)
  const stage = drawn.find(props => String(props.source).includes('<!-- run'))!
  const strip = drawn.find(props => String(props.source).includes('<!-- lyrics'))!
  // Drawn with the stage for the same run, as wide, in the strip's own proportions.
  expect(String(stage.source)).toContain('<!-- run 2200 -->')
  expect(String(strip.source)).toContain('<!-- lyrics 2200 fable -->')
  expect(strip.isInteractive).toBe(true)
  expect([strip.width, strip.height]).toEqual([stage.width, Math.round(((stage.width as number) * LYRICS.height) / LYRICS.width)])
  expect(String(stage.source)).not.toContain('<tspan')
})

test('in every song a line comes on at most a second before it is sung, alone, fits the strip, and turns gold as it is sung', () => {
  for (const song of SONGS) {
    const source = lyrics(1, song)
    expect(source.length).toBeLessThanOrEqual(LONGEST)
    const spans = lyricSpans(song)
    expect(spans[0]!.show).toBe(Math.max(0, song.lines[0]!.start - 1))
    spans.forEach((span, i) => {
      const early = song.lines[i]!.start - span.show
      expect(early >= 0 && early < 1.001, `${song.id}, line ${i + 1}, ${early} s early`).toBe(true)
      expect(span.hide).toBeGreaterThan(span.show)
      if (i) expect(span.show).toBeGreaterThanOrEqual(spans[i - 1]!.hide)
      // Between two lines, either no pause or one the title can show in.
      const pause = i ? +(span.show - spans[i - 1]!.hide).toFixed(3) : TITLE_GAP
      expect(pause === 0 || pause >= TITLE_GAP).toBe(true)
    })
    // Every syllable turns gold as it is sung.
    for (const syl of song.lines.flatMap(line => line.syls).filter(s => s.text)) expect(source).toContain(`to="${GOLD}" begin="${syl.start.toFixed(2)}s"`)
    // The title while no line is on, from the start if the first line leaves it a second.
    if (spans[0]!.show >= TITLE_GAP) expect(source).toContain(`<set attributeName="visibility" to="visible" begin="0.00s" end="${spans[0]!.show.toFixed(2)}s"/>`)
    expect(source).toContain(`>♪ ${song.title.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)}</text>`)
    // SVG text does not wrap: at this size the strip holds about 80 letters, 70 of the
    // widest, and some air is left at its sides.
    for (const line of song.lines) expect(line.syls.map(s => s.text).join('').trim().length).toBeLessThanOrEqual(64)
  }
})

test('the words show what is said: the voice may draw a sound out, the words do not', () => {
  // «PC», not «PCCCCCC»; «MDO», not «EMMEDIOOOO»: a drawn-out sound is written
  // in the sung spelling and its length, the shown text keeps the word. No
  // Italian or English word has a letter three times in a row; a song that
  // means one written so («Zzz», «Brrr») names it here as an exception.
  for (const song of SONGS) {
    for (const line of song.lines) {
      const words = line.syls.map(s => s.text).join('')
      expect({ song: song.id, words, drawnOut: /(\p{L})\1\1/iu.test(words) }).toEqual({ song: song.id, words, drawnOut: false })
    }
  }
})

// Three lines of a song, the second one as it is asked; and the two rows of a terminal.
const songWith = (second: Partial<Line>): Song => ({
  ...SONGS[0]!,
  id: 'prova',
  title: 'Prova',
  lines: [
    { start: 5, end: 8, syls: [{ text: 'uno', start: 5, end: 7, open: 1 }] },
    { start: 10, end: 13, syls: [{ text: 'due', start: 10, end: 12, open: 1 }], ...second },
    { start: 14, end: 17, syls: [{ text: 'tre', start: 14, end: 16, open: 1 }] },
  ],
})
const rowsAt = (t: number, sung: Song, closing?: Closing, columns = 40) => wordsAt(sung, t, columns, closing).map(letters => letters.map(({ text }) => text).join(''))

test('the next line is seen under the one being sung, and the title while no line is on, in the app and in the terminal', () => {
  const sung = songWith({ start: 12 })
  const strip = lyrics(1, sung)
  expect(strip).toContain('to="visible" begin="6.00s" end="11.00s"/>due</text>')
  expect(strip).toContain('to="visible" begin="10.00s" end="11.00s"/><set attributeName="visibility" to="visible" begin="19.00s"/>♪ Prova</text>')
  expect([3, 5, 7, 10.5, 12].map(t => rowsAt(t, sung))).toEqual([['♪ Prova ♪', 'uno'], ['uno', ''], ['uno', 'due'], ['♪ Prova ♪', 'due'], ['due', 'tre']])
})

test('a line in the language of its poem has what it says under it for as long as it is there, and the next one waits', () => {
  const sung = songWith({ gloss: 'what it says' })
  expect(lyricSpans(sung).slice(1)).toEqual([{ show: 9, hide: 13, preview: 4 }, { show: 13, hide: 19, preview: 13 }])
  expect(lyrics(1, sung)).toContain('to="visible" begin="9.00s" end="13.00s"/>what it says</text>')
  expect(rowsAt(12.9, sung)).toEqual(['due', 'what it says'])
})

test('what has no room under the line is cut after a word, with one ellipsis even where the words have their own', () => {
  const under = (gloss: string, columns: number) => rowsAt(12, songWith({ gloss }), undefined, columns)[1]
  expect(under('poco, manca poco… adesso', 20)).toBe('poco, manca poco…')
  expect(under('Potrei non morire. Torno', 21)).toBe('Potrei non morire…')
  expect(under('uno, due, tre', 10)).toBe('uno, due…')
})

test('a line that answers a silence comes on as it is sung, and nothing tells of it before', () => {
  const sung = songWith({ hush: true })
  expect(lyricSpans(sung)[1]).toEqual({ show: 10, hide: 13, preview: 10 })
  expect(lyrics(1, sung).match(/>due</g)).toHaveLength(1)
  expect(rowsAt(9.9, sung)).toEqual(['uno', ''])
})

test('in the silence before that line there is the note alone, in the app and in the terminal: the title would give it away', () => {
  const sung = songWith({ start: 12, hush: true })
  const strip = lyrics(1, sung)
  expect(strip).toContain('to="visible" begin="10.00s" end="12.00s"/>♪</text>')
  expect(strip).toContain('to="visible" begin="0.00s" end="4.00s"/><set attributeName="visibility" to="visible" begin="19.00s"/>♪ Prova</text>')
  expect([1, 11, 20].map(t => rowsAt(t, sung)[0])).toEqual(['♪ Prova ♪', '♪', '♪ Prova ♪'])
})

test('what the sentence on the wall says, for a show that ends with one in another language, takes the place of the title', () => {
  const [sung, closing] = [songWith({}), { at: 21, text: 'what it says' }]
  const strip = lyrics(1, sung, closing)
  expect(strip).toContain('to="visible" begin="19.00s" end="21.00s"/>♪ Prova</text>')
  expect(strip).toContain('to="visible" begin="21.00s"/>what it says</text>')
  expect([20, 21].map(t => rowsAt(t, sung, closing)[0])).toEqual(['♪ Prova ♪', 'what it says'])
  for (const song of SONGS) {
    const { farewell } = showOf(song).script
    const said = closingOf(song)
    expect(said?.text).toBe(farewell.kind === 'line' ? farewell.gloss : undefined)
    if (said) expect(said.at).toBeGreaterThan(song.lines.at(-1)!.syls.at(-1)!.end)
  }
})
