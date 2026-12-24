import { expect, mock, test } from 'claude-code/testing'

import type { Song } from '../hooks/engine/contract'
import { askedOf, hoursOf } from '../hooks/engine/asked'
import { cueAt } from '../hooks/engine/script'
import { partsOf } from '../hooks/kit/time'
import type { Fit } from '../hooks/screen'
import { encode, fit, frameAt, mouthAt, rowsOf, textOf } from '../hooks/screen'
import { showOf } from '../hooks/shows'
import { songOf, SONGS } from '../hooks/song'
import { viewOf } from '../hooks/terminal/view'
import { barAt } from '../hooks/terminal/words'
import { SIZES } from './rules'
import { IN_TERMINAL, ON_DESKTOP, painter, session, singing, SLOW, typed } from './session'

// Two colours as a terminal shows them (`shown` in terminal/canvas.ts): the gold, and the
// singer's own, as the rest of the band stands in a little less light.
const GOLD = 0xffcc66
const SKIN = 0xcc7755

// The letters of the words' row, under a stage of no rows, that are in one colour.
function lettersIn(song: Song, second: number, color: number) {
  const { cells, columns } = frameAt(song, second, sized(120, 3))

  return Array.from({ length: columns }, (_, x) => (cells[3 * x + 1] === color ? String.fromCharCode(cells[3 * x] ?? 32) : ' ')).join('').trim()
}

// The size of the show where there is room for one.
function sized(columns: number, maxRows: number) {
  const size = fit(columns, maxRows)
  if (!size) throw new Error('no room')

  return size
}

// A frame as text, once it is seen to be one that the terminal takes.
function taken(song: Song, second: number, size: Fit) {
  const frame = frameAt(song, second, size)
  const { cells } = frame
  expect(cells).toHaveLength(3 * size.columns * size.rows)
  const pairs = new Set<number>()
  for (let i = 0; i < cells.length; i += 3) pairs.add((cells[i + 1] ?? 0) * 0x1000000 + (cells[i + 2] ?? 0))
  // As many pairs of colours as a Raster paints at once: one more would show as its nearest.
  expect(pairs.size).toBeLessThanOrEqual(1024)
  // Characters a cell wide, Latin or Greek, none that a terminal obeys.
  const text = textOf(frame)
  expect(text.replace(/[ -~·À-ÿĀ-ſͰ-Ͽἀ-῿‘’“”…▀-█♥♪♫✓›\n]/g, '')).toBe('')

  return text
}

// How many cells of the stage have this colour in them.
function cellsIn(song: Song, second: number, size: Fit, color: number) {
  const stage = frameAt(song, second, size).cells.subarray(0, 3 * size.columns * size.stage)

  return stage.filter((word, i) => i % 3 > 0 && word === color).length
}

test('the terminal shows the stage while a song plays, and paints it as it goes', async ($, on) => {
  const clock = session(on)
  const blits = painter(on)
  const quiet = await $.ui.mount(IN_TERMINAL)
  // Quiet: the one row, and nothing moving.
  expect(await quiet.find({ type: 'Raster' })).toBeUndefined()
  await clock.advance(3000)
  expect(blits).toHaveLength(0)
  await quiet.unmount()

  const ui = await singing($, clock)
  const stage = await ui.find({ type: 'Raster' })
  expect(stage?.props.columns).toBe(120)
  expect(Number(stage?.props.rows)).toBeLessThan(20)
  expect(await ui.find({ key: 'stop' })).toBeDefined()
  expect(await ui.find({ key: 'song' })).toBeDefined()
  // Nine or so frames a second, no more, and none that is as the one before.
  const before = blits.length
  await clock.advance(5000)
  expect(blits.length - before).toBeGreaterThan(20)
  expect(blits.length - before).toBeLessThan(51)
  expect(blits.filter((cells, i) => cells === blits[i - 1])).toEqual([])

  // Stopped: the row alone again, and no frame more.
  await ui.press({ key: 'stop' })
  expect(await ui.find({ type: 'Raster' })).toBeUndefined()
  const painted = blits.length
  await clock.advance(5000)
  expect(blits).toHaveLength(painted)
  await ui.unmount()
})

test('in a terminal the first song starts at once, its row in words that a narrow one does without', async ($, on) => {
  const clock = session(on)
  painter(on)
  const ui = await $.ui.mount(IN_TERMINAL)
  await ui.press({ key: 'sing' })
  await clock.advance(400)
  expect(await ui.find({ type: 'Raster' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '♪ Claude sta cantando…' })).toBeDefined()
  // A colon is the terminal's to put, after each menu's name.
  for (const key of ['collection', 'song']) expect((await ui.find({ key }))?.props.label).not.toContain(':')
  await ui.press({ key: 'stop' })
  await ui.unmount()

  const narrow = await singing($, clock, { ...IN_TERMINAL, props: { ...IN_TERMINAL.props, bodyColumns: 60 } })
  expect(await narrow.find({ type: 'Text', text: '♪' })).toBeDefined()
  expect(await narrow.find({ type: 'Text', text: /sta cantando/ })).toBeUndefined()
  await narrow.unmount()
})

// The first song of a session gives a desktop the time to get ready, also one that
// came while the band was off; a terminal alone is ready at once.
for (const [who, hasDesktop, isOff] of [
  ['a desktop', true, false],
  ['a desktop that came while the band was off', true, true],
  ['nobody, in a terminal alone with the band off', false, true],
] as const) {
  test(`the first song waits for ${who}`, async ($, on) => {
    mock.store(on)
    const clock = mock.clock(on, { now: 1000 })
    painter(on)
    let played = 0
    on('audio.play', () => {
      played++

      return new Promise(() => {})
    })
    if (!hasDesktop) await $.command.run(typed('serenata', 'off'))
    const terminal = await $.ui.mount(IN_TERMINAL)
    if (hasDesktop && isOff) await $.command.run(typed('serenata', 'off'))
    const desktop = hasDesktop ? await $.ui.mount(ON_DESKTOP) : null
    if (isOff) await $.command.run(typed('canta'))
    else await desktop?.press({ key: 'sing' })
    await clock.advance(1000)
    expect(played).toBe(hasDesktop ? 0 : 1)
    await clock.advance(300)
    expect(played).toBe(1)
    await terminal.press({ key: 'stop' })
    await desktop?.unmount()
    await terminal.unmount()
  })
}

test('with the band off nothing is painted', async ($, on) => {
  const clock = session(on)
  const blits = painter(on)
  const ui = await singing($, clock)
  await clock.advance(2000)
  expect(blits.length).toBeGreaterThan(5)
  await $.command.run(typed('serenata', 'off'))
  const off = blits.length
  await clock.advance(5000)
  expect(blits).toHaveLength(off)
  await ui.unmount()
})

test('behind a dialog the stage only tries now and then, is back as the dialog goes, and ends with the song', async ($, on) => {
  const clock = session(on)
  let isUp = true
  const blits = painter(on, () => isUp)
  const ui = await $.ui.mount(IN_TERMINAL)
  await $.command.run(typed('canta', 'canzone-2'))
  await clock.advance(1300)
  const { duration } = songOf('canzone-2')
  isUp = false
  await clock.advance(2000)
  const away = blits.length
  await clock.advance(10_000)
  // Twice a second, no more.
  expect(blits.length - away).toBeLessThan(21)
  isUp = true
  const back = blits.length
  await clock.advance(3000)
  expect(blits.length - back).toBeGreaterThan(12)

  // Away again nearly to the end, then over: the row alone, and nothing running.
  isUp = false
  await clock.advance((duration - 17) * 1000)
  isUp = true
  await clock.advance(3000)
  expect(await ui.find({ type: 'Raster' })).toBeUndefined()
  expect(await ui.find({ key: 'sing' })).toBeDefined()
  const over = blits.length
  await clock.advance(5000)
  expect(blits).toHaveLength(over)
  await ui.unmount()
})

test('folded, too narrow or on the desktop there is no stage; with less motion only the words', async ($, on) => {
  const clock = session(on)
  const blits = painter(on)
  let isCalm: unknown = false
  on('settings.read', () => ({ value: { prefersReducedMotion: isCalm } }))
  for (const site of [
    { ...IN_TERMINAL, props: { ...IN_TERMINAL.props, isCollapsed: true } },
    { ...IN_TERMINAL, props: { ...IN_TERMINAL.props, bodyColumns: 20 } },
    { ...IN_TERMINAL, props: { ...IN_TERMINAL.props, maxRows: 1 } },
    ON_DESKTOP,
  ]) {
    const ui = await singing($, clock, site)
    await clock.advance(3000)
    expect(await ui.find({ type: 'Raster' })).toBeUndefined()
    expect(blits).toHaveLength(0)
    await ui.press({ key: 'stop' })
    await ui.unmount()
  }

  // Asked for one setting, an older Claude Code may answer with all of them.
  for (const [told, onlyWords] of [[true, true], [{ prefersReducedMotion: true }, true], [{ prefersReducedMotion: false }, false]] as const) {
    isCalm = told
    const ui = await singing($, clock)
    expect((await ui.find({ type: 'Raster' }))?.props.rows === 3).toBe(onlyWords)
    await ui.press({ key: 'stop' })
    await ui.unmount()
  }
})

test('on the main screen, where the band could have all the rows of the terminal, it keeps to about half of them', async ($, on) => {
  const clock = session(on)
  painter(on)
  for (const [isFullscreen, least, most] of [[true, 15, 19], [false, 8, 11]] as const) {
    const ui = await singing($, clock, { ...IN_TERMINAL, viewport: { ...IN_TERMINAL.viewport, isFullscreen } })
    // Of twenty rows, one is for the menus.
    const rows = Number((await ui.find({ type: 'Raster' }))?.props.rows)
    expect(rows).toBeGreaterThanOrEqual(least)
    expect(rows).toBeLessThanOrEqual(most)
    await ui.press({ key: 'stop' })
    await ui.unmount()
  }
})

test('the stage takes the room there is, the words first', () => {
  expect(fit(20, 20)).toBeNull()
  expect(fit(120, 0)).toBeNull()
  expect(fit(40, 20)).toEqual({ columns: 40, stage: 0, hasWords: true, hasBar: true, hasNext: true, rows: 3 })
  expect(fit(120, 20, { hasStage: false })?.stage).toBe(0)
  expect(fit(400, 40)?.columns).toBe(140)
  expect(fit(400, 40)?.stage).toBeGreaterThan(fit(80, 40)?.stage ?? 99)
  for (const columns of [24, 49, 50, 69, 70, 103, 104, 140, 300]) {
    for (let maxRows = 1; maxRows < 30; maxRows++) {
      const size = fit(columns, maxRows)
      expect(size?.rows).toBeLessThan(maxRows + 1)
      expect(size?.columns).toBeLessThan(columns + 1)
      // More rows never give a smaller stage.
      expect(fit(columns, maxRows + 1)?.stage).toBeGreaterThan((size?.stage ?? 0) - 1)
    }
  }
  // In a window of 24 rows the Claudes are whole, and the words' row tells how far the song is.
  expect(fit(75, 6)).toEqual({ columns: 75, stage: 5, hasWords: true, hasBar: false, hasNext: false, rows: 6 })
})

test('the rows the menus take are counted as the terminal wraps them: the space between two pieces too, but not at the end of a row', () => {
  expect(rowsOf([10, 10, 10], 30)).toBe(1)
  expect(rowsOf([10, 10, 11], 30)).toBe(2)
  expect(rowsOf([50, 50], 30)).toBe(2)
  expect(rowsOf([10, 10, 8], 30, 1)).toBe(1)
  expect(rowsOf([10, 10, 9], 30, 1)).toBe(2)
  expect(rowsOf([30, 30], 30, 1)).toBe(2)
})

test('every song, at every size, is a frame the terminal takes', SLOW, () => {
  // Each height of the stage, and the widths where something changes: the widest, those with no
  // piece beside the singer, the narrowest with a stage, and one with none.
  const sizes = [...SIZES, [140, 17], [75, 13], [50, 8], [24, 1]] as const
  expect(new Set(sizes.map(([columns, maxRows]) => sized(columns, maxRows).stage)).size).toBe(11)
  for (const [columns, maxRows] of sizes) {
    const size = sized(columns, maxRows)
    for (const song of SONGS) {
      const first = encode(frameAt(song, 30, size))
      for (const second of [-1, song.lines[0]!.start, song.outroAt - 7, song.duration - 3, song.duration + 5]) taken(song, second, size)
      // The same second is the same frame, whatever is painted in between.
      expect(encode(frameAt(song, 30, size)), song.id).toBe(first)
    }
  }
})

test('only the opera has a curtain: the title on it until the first word, up when the words say so, and never down again', () => {
  for (const size of [sized(115, 14), sized(75, 12)]) {
    for (const song of SONGS) {
      const start = song.lines[0]!.start
      // The name is at the edge of the stage, but where the curtain hides it.
      const isDown = (second: number) => !taken(song, second, size).includes('M2V-MDO')
      const { opens } = askedOf(showOf(song))
      const hasCurtain = song.place === 'teatro' && opens !== undefined
      expect([0.1, start].map(isDown), song.id).toEqual([hasCurtain, hasCurtain])
      if (!hasCurtain) continue
      // In four pulls, a beat each.
      const up = opens + 4 * song.beat
      expect(isDown(up - song.beat / 2)).toBe(true)
      for (let second = up + 0.1; second < song.duration; second += 1.3) expect(isDown(second)).toBe(false)
      expect(cellsIn(song, 0, size, GOLD)).toBeGreaterThan(40)
      expect(cellsIn(song, start + 1, size, GOLD)).toBeLessThan(5)
    }
  }
})

test('the sign is up until the show puts it out, or has another one', () => {
  const size = sized(115, 14)
  for (const song of SONGS) {
    const { sign: [first, last] } = showOf(song)
    const asked = askedOf(showOf(song))
    const { closes } = hoursOf(asked)
    const signAt = (second: number) => taken(song, second, size).split('\n').slice(0, 2).join()
    const out = last === undefined ? asked.signOut : closes
    expect(signAt(out - 0.3), song.id).toContain(first)
    expect(signAt(out + 0.7), song.id).not.toContain(first)
    if (last !== undefined) expect(signAt(out + 0.9), song.id).toContain(last)
  }
})

test('a refrain that begins while everything rests comes in as the rest is over', () => {
  const asked = askedOf(showOf(songOf('cutover')))
  const { from, to } = asked.rests.find(({ who }) => who === 'all')!
  expect(partsOf(asked.song, 'drop').some(({ start }) => start > from && start < to)).toBe(true)
  const isInAt = (second: number) => {
    const { isDrop, isCrash, heat } = viewOf(asked, second, sized(115, 14))
    return [isDrop, isCrash, heat > 0]
  }
  expect(isInAt(to - 0.1)).toEqual([false, false, false])
  expect(isInAt(to + 0.1)).toEqual([true, true, true])
})

test('the mouth and the gold letters go with the syllables', () => {
  for (const song of SONGS) {
    for (const line of song.lines) {
      const first = line.syls[0]!
      expect(mouthAt(song, first.start + 0.01)).toBeGreaterThan(0.3)
      expect(mouthAt(song, first.end - 0.01)).toBe(0)
    }
    expect(mouthAt(song, song.duration)).toBe(0)
  }
  const song = songOf('serenata')
  const line = song.lines[0]!
  const [first, second] = [line.syls[0]!, line.syls[1]!]
  expect(lettersIn(song, first.start + 0.01, GOLD)).toBe(first.text.trim())
  expect(lettersIn(song, second.start + 0.01, GOLD)).toBe((first.text + second.text).trim())
  expect(lettersIn(song, line.end - 0.01, GOLD)).toBe(line.syls.map(s => s.text).join('').trim())
})

test('little of the stage changes from a frame to the next in a verse, so that a terminal has little to write', () => {
  const size = sized(115, 14)
  for (const song of SONGS) {
    const from = partsOf(song, 'verse')[0]?.start ?? 0
    let [changes, last] = [0, frameAt(song, from, size).cells]
    for (let i = 1; i <= 18; i++) {
      const { cells } = frameAt(song, from + i / 9, size)
      for (let k = 0; k < cells.length; k += 3) if ([0, 1, 2].some(j => cells[k + j] !== last[k + j])) changes++
      last = cells
    }
    // Eighteen frames, two seconds: of each, less than one cell in fourteen.
    expect(changes, song.id).toBeLessThan(2000)
  }
})

test('the light never jumps as a refrain comes in', () => {
  const size = sized(115, 14)
  // How bright the whole picture is, from 0 to 1.
  const lightAt = (song: Song, t: number) => {
    const { cells } = frameAt(song, t, size)
    let sum = 0
    for (let k = 0; k < cells.length; k += 3) {
      const back = cells[k + 2] ?? 0
      const front = cells[k + 1] ?? 0
      for (const color of [back, front > 0xffffff ? back : front]) sum += (color >> 16) + ((color >> 8) & 255) + (color & 255)
    }
    return sum / (2 * 765 * (cells.length / 3))
  }
  for (const song of SONGS) {
    for (const { start } of partsOf(song, 'drop')) {
      let last = lightAt(song, start - 0.1)
      for (let i = 0; i < 8; i++) {
        const light = lightAt(song, start + i / 9)
        expect(Math.abs(light - last), song.id).toBeLessThan(0.08)
        last = light
      }
    }
  }
})

test('each song has a stage of its own: no two look the same in their verses', () => {
  const size = sized(115, 14)
  const looks = SONGS.map(song => {
    const { cells } = frameAt(song, (partsOf(song, 'verse')[0]?.end ?? 0) - 1, size)
    // From under the sign to the floor.
    return [...cells.subarray(3 * 2 * 115, 3 * size.stage * 115)].join()
  })
  expect(new Set(looks).size).toBe(SONGS.length)
})

test('at the opera the mask, the light, the strip and SEI TU! come on their words, and nothing covers the singer', () => {
  const song = songOf('opus')
  const at = (word: string, nth = 0) => cueAt(song, { word, nth })
  // Its red, as a terminal shows it.
  const STRIP = 0xcc1133
  const { bow, bowed } = hoursOf(askedOf(showOf(song)))
  // Each size with the singer's place: the middle, half of its body, the rows of the sign over it.
  for (const [columns, maxRows, middle, half, sign] of [[120, 17, 60, 8, 2], [75, 13, 38, 6, 1], [75, 6, 30, 4, 0], [55, 6, 22, 4, 0]] as const) {
    const size = sized(columns, maxRows)
    // How many cells of the singer are seen there, in full light; and no word is written over it.
    const singerAt = (second: number) => {
      const { cells } = frameAt(song, second, size)
      let [seen, letters] = [0, '']
      for (let row = sign; row < size.stage; row++) {
        for (let k = 3 * (row * columns + middle - half); k < 3 * (row * columns + middle + half); k += 3) {
          letters += String.fromCharCode(cells[k] ?? 0)
          if (cells[k + 1] === SKIN || cells[k + 2] === SKIN) seen++
        }
      }
      expect(/^[ ▀▄]*$/.test(letters)).toBe(true)

      return seen
    }
    // From the first word, before the curtain, to the end; but the light looks for others in the
    // meantime, and a bow hides some of him.
    const first = singerAt(at('signore') + 1)
    for (let second = at('signore') + 1; second < song.duration - 2; second += 1.1) {
      const isBowing = second > bow && second < bowed
      if (!isBowing && (second < at('quinte') || second > at('opus!', 3) + 1.3)) expect(singerAt(second)).toBeGreaterThan(0.8 * first)
    }
    expect(singerAt(at('cartellone') + 0.8)).toBeGreaterThan(0.8 * first)
    expect(singerAt(at('tua'))).toBeLessThan(0.1 * first)

    // How much more of a colour there is at a moment than at another.
    const more = (color: number, then: number, other: number) => cellsIn(song, then, size, color) - cellsIn(song, other, size, color)
    // On the lowest stage there is no room for what he holds.
    if (size.stage > 5) expect(more(GOLD, at('gala') + 0.4, at('gala') - 0.1)).toBeGreaterThan(0)
    expect(more(STRIP, at('tua') + 1, at('tua') - 0.1)).toBeGreaterThan(columns / 4)
    // Two words in gold as large as there is room for, or on a plate.
    const written = textOf(frameAt(song, at('tu!') + 0.4, size)).split('\n').slice(0, size.stage).join()
    if (!written.includes('SEI TU!')) expect(more(GOLD, at('tu!') + 0.4, at('tu!') - 0.1)).toBeGreaterThan(10)
  }
})

test('the bar is the whole row: the title, the song, the time', () => {
  for (const song of SONGS) {
    for (const columns of [24, 50, 120]) expect(barAt(song, 10, columns, GOLD)).toHaveLength(columns)
    const bar = barAt(song, 5.4, 120, GOLD).map(l => l.text).join('')
    expect(bar).toContain(song.title.slice(0, 20))
    expect(bar).toContain(' 0:05 / ')
  }
})
