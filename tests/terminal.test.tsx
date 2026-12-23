import type { On } from 'claude-code'
import type { Engine } from 'claude-code/testing'
import { expect, mock, test } from 'claude-code/testing'

import { climaxAt } from '../hooks/chaos'
import { wordAt } from '../hooks/draw'
import { SCENERIES } from '../hooks/sets'
import type { Song } from '../hooks/song'
import { SONGS, partsOf, songOf } from '../hooks/song'
import type { Fit } from '../hooks/terminal'
import { barAt, encode, fit, frameAt, mouthAt, rowsOf, textOf } from '../hooks/terminal'

const BAND = {
  plugin: 'serenata',
  component: 'AbovePrompt',
  surface: 'terminal',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 20,
    bodyColumns: 120,
    scroll: { offset: 0, bodyRows: 19 },
    view: {},
  },
  viewport: { columns: 125, rows: 40, isFullscreen: true },
} as const

const GOLD = 0xffcc66
// The singer's colour: the rest of the band stands in a little less light.
const SKIN = 0xcc7755

// A command as the person types it at the prompt.
const typed = (command: string, args = '') => ({
  command,
  args,
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
}) as const

// Records each frame painted, as the terminal takes it, or refuses it while `isUp` says so.
function painter(on: On, isUp = () => true) {
  const blits: { key: string; cells: string }[] = []
  on('ui.blit', (_, e) => {
    if ('cells' in e) blits.push({ key: e.key, cells: String(e.cells) })

    return { value: isUp() ? {} : { deny: 'not mounted' } }
  })

  return blits
}

// A clock, a store and a player that never ends, as a session has them.
function session(on: On) {
  mock.store(on)
  on('audio.play', () => new Promise(() => {}))

  return mock.clock(on, { now: 1000 })
}

// The band mounted and singing, its first frame up.
async function singing($: Engine, clock: { advance: (ms: number) => Promise<unknown> }, site: object = BAND) {
  const ui = await $.ui.mount(site as typeof BAND)
  await ui.press({ key: 'sing' })
  await clock.advance(1300)

  return ui
}

// The letters of a row painted in one colour.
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
  // As many as a Raster may hold on screen at once.
  expect(pairs.size).toBeLessThan(1025)
  // Characters a cell wide, none that a terminal obeys.
  const text = textOf(frame)
  expect(/^[ -~À-ÿ…▀-█♥♪♫✓›\n]*$/.test(text)).toBe(true)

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
  const quiet = await $.ui.mount(BAND)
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
  // Nine or so frames a second, no more.
  const before = blits.length
  await clock.advance(5000)
  expect(blits.length - before).toBeGreaterThan(20)
  expect(blits.length - before).toBeLessThan(51)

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
  const ui = await $.ui.mount(BAND)
  await ui.press({ key: 'sing' })
  await clock.advance(400)
  expect(await ui.find({ type: 'Raster' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '♪ Claude sta cantando…' })).toBeDefined()
  // A colon is the terminal's to put, after each menu's name.
  for (const key of ['collection', 'song']) expect((await ui.find({ key }))?.props.label).not.toContain(':')
  await ui.press({ key: 'stop' })
  await ui.unmount()

  const narrow = await singing($, clock, { ...BAND, props: { ...BAND.props, bodyColumns: 70 } })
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
    const terminal = await $.ui.mount(BAND)
    if (hasDesktop && isOff) await $.command.run(typed('serenata', 'off'))
    const desktop = hasDesktop ? await $.ui.mount({ ...BAND, surface: 'desktop' }) : null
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

test('behind a dialog the stage only tries now and then; it is back with it, and ends with the song', async ($, on) => {
  const clock = session(on)
  let isUp = true
  const blits = painter(on, () => isUp)
  const ui = await $.ui.mount(BAND)
  await $.command.run(typed('canta', 'canzone-2'))
  await clock.advance(1300)
  const { duration } = songOf('canzone-2')
  isUp = false
  await clock.advance(2000)
  const away = blits.length
  await clock.advance(10_000)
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
    { ...BAND, props: { ...BAND.props, isCollapsed: true } },
    { ...BAND, props: { ...BAND.props, bodyColumns: 20 } },
    { ...BAND, props: { ...BAND.props, maxRows: 1 } },
    { ...BAND, surface: 'desktop' },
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

test('the stage takes the room there is, the words first', () => {
  expect(fit(20, 20)).toBeNull()
  expect(fit(120, 0)).toBeNull()
  expect(fit(40, 20)).toEqual({ columns: 40, stage: 0, hasBar: true, hasNext: true, rows: 3 })
  expect(fit(120, 20, false)?.stage).toBe(0)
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
  expect(rowsOf([10, 10, 10], 30)).toBe(1)
  expect(rowsOf([10, 10, 11], 30)).toBe(2)
  expect(rowsOf([50, 50], 30)).toBe(2)
  // The space between one and the next counts too, but not where a row ends.
  expect(rowsOf([10, 10, 8], 30, 1)).toBe(1)
  expect(rowsOf([10, 10, 9], 30, 1)).toBe(2)
  expect(rowsOf([30, 30], 30, 1)).toBe(2)
  // In a window of 24 rows the Claudes are whole, and the words' row tells how far the song is.
  expect(fit(75, 6)).toEqual({ columns: 75, stage: 5, hasBar: false, hasNext: false, rows: 6 })
})

test('every song, at every size, is a frame the terminal takes', () => {
  for (const [columns, maxRows] of [[140, 17], [75, 13], [75, 6], [50, 8], [24, 1]] as const) {
    const size = sized(columns, maxRows)
    for (const song of SONGS) {
      for (const second of [-1, song.bloomAt, climaxAt(song) + 7, song.duration + 5]) taken(song, second, size)
      expect(encode(frameAt(song, 30, size))).toBe(encode(frameAt(song, 30, size)))
    }
  }
})

test('the curtain has the title on it, is open before the first word and shut at the end', () => {
  for (const size of [sized(115, 14), sized(75, 12)]) {
    for (const song of SONGS) {
      const first = song.lines[0]?.start ?? 0
      for (const second of [0, song.duration]) {
        expect(cellsIn(song, second, size, GOLD)).toBeGreaterThan(40)
        expect(cellsIn(song, second, size, SKIN)).toBe(0)
      }
      // The last thing it uncovers is the name at the edge of the stage.
      expect(taken(song, 2, size)).not.toContain('M2V-MDO')
      expect(taken(song, first, size)).toContain('M2V-MDO')
      expect(cellsIn(song, first, size, SKIN)).toBeGreaterThan(40)
    }
  }
})

test('the chaos has a sign of its own, in the last ten seconds of the last drop and no longer', () => {
  const size = sized(115, 14)
  for (const song of SONGS) {
    const climax = climaxAt(song)
    const end = partsOf(song, 'drop').at(-1)?.end ?? 0
    const [sign] = SCENERIES[song.scenery].neon
    expect(taken(song, climax - 0.1, size)).toContain(sign)
    for (let second = climax + 0.1; second < end; second += 1.3) expect(taken(song, second, size)).not.toContain(sign)
    expect(taken(song, end + 0.1, size)).toContain(sign)
  }
})

test('the mouth and the gold letters go with the syllables', () => {
  for (const song of SONGS) {
    for (const line of song.lines) {
      const [first, last] = [line.syls[0], line.syls.at(-1)]
      if (!first || !last) continue
      expect(mouthAt(song, first.start + 0.01)).toBeGreaterThan(0.3)
      expect(mouthAt(song, first.end - 0.01)).toBe(0)
    }
    expect(mouthAt(song, song.duration)).toBe(0)
  }
  const song = songOf('serenata')
  const line = song.lines[0]
  const [first, second] = [line?.syls[0], line?.syls[1]]
  if (!line || !first || !second) throw new Error('no words')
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
    // In two seconds: less than one cell in fifteen each time.
    expect(changes).toBeLessThan(2000)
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
        expect(Math.abs(light - last)).toBeLessThan(0.08)
        last = light
      }
    }
  }
})

test('each song has a stage of its own: no two look the same in their verses', () => {
  const size = sized(115, 14)
  const looks = SONGS.map(song => {
    const { cells } = frameAt(song, (partsOf(song, 'verse')[0]?.end ?? 0) - 1, size)
    // The wall as far as the bassist, above everybody's head.
    return [...cells.subarray(3 * 115 + 3 * 13, 3 * 115 + 3 * 45)].join()
  })
  expect(new Set(looks).size).toBe(SONGS.length)
})

test('at the opera the curtain, the masterpiece, 5 . 6 and SEI TU! come on their words, and nothing covers the singer', () => {
  const song = songOf('opus')
  const { beat, outroAt, duration } = song
  const at = (word: string, nth = 0) => wordAt(song, word, nth) ?? NaN
  // The folds of its curtain, in the light.
  const VELVET = 0x881122
  // Each size with the singer's place: the middle, half of its body, the rows of the sign over it.
  for (const [columns, maxRows, middle, half, sign] of [[120, 17, 60, 8, 2], [75, 13, 38, 6, 1], [75, 6, 30, 4, 0], [55, 6, 22, 4, 0]] as const) {
    const size = sized(columns, maxRows)
    // How many cells of the singer are seen there; and no word is written over it.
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
    const first = singerAt(at('signore'))
    for (let second = 3; second < duration - 2; second += 1.1) expect(singerAt(second)).toBeGreaterThan(0.8 * first)

    // How much more of a colour there is at a moment than at another.
    const more = (color: number, then: number, other: number) => cellsIn(song, then, size, color) - cellsIn(song, other, size, color)
    // The curtain goes up on its word; it falls again in each silence of the end, and the next chord hurls it up.
    const falls = [4, 7].map(chord => [outroAt + (chord - 0.1) * beat, outroAt + (chord + 0.6) * beat] as const)
    for (const [shut, open] of [[at('si alza') - 0.1, at('si alza') + 1.5] as const, ...falls]) expect(more(VELVET, shut, open)).toBeGreaterThan(columns / 6)
    // The «capolavoro» loses its «capo», the head, as it is sung, and has it back at the third «da capo!».
    for (const [second, isWhole] of [[at('lavoro', 1) - 0.1, true], [at('lavoro', 1) + 0.1, false], [at('da capo', 1), false], [at('da capo', 2) + 0.1, true]] as const) {
      expect(taken(song, second, size).includes('CAPOLAVORO')).toBe(isWhole)
    }
    // A figure on each syllable, in gold; and at the end two words as large as there is room for.
    for (const word of ['cinque', 'punto', 'sei']) expect(more(GOLD, at(word) + 0.4, at(word) - 0.1)).toBeGreaterThan(0)
    for (const second of [at('sei', 2), at('tu!')]) expect(more(GOLD, second + 0.4, second - 0.1)).toBeGreaterThan(columns / 6)
  }
})

test('the bar is the whole row: the title, the song, the time', () => {
  for (const song of SONGS) {
    for (const columns of [24, 50, 120]) expect(barAt(song, 10, columns)).toHaveLength(columns)
    const bar = barAt(song, 61, 120).map(l => l.text).join('')
    expect(bar).toContain(song.title.slice(0, 20))
    expect(bar).toContain(' / ')
  }
})
