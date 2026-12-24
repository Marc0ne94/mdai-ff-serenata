import { expect, mock, test } from 'claude-code/testing'

import { fit, frameAt, textOf } from '../hooks/screen'
import { SONGS, songOf } from '../hooks/song'
import { IN_TERMINAL, ON_DESKTOP, painter, session, singing, started, storeIn } from './session'

// The button beside the song, that hides the subtitles and shows them again.

test('the button beside the song hides the words and shows them again while it plays: the drawings stay as they are, the strip only loses its height', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  const memory = storeIn(on)
  const clips: AbortSignal[] = []
  on('audio.play', (_, __, next) => new Promise(() => void clips.push(next.signal)))
  const ui = await $.ui.mount(ON_DESKTOP)
  const button = async () => (await ui.find({ key: 'lyrics' }))?.props.label
  const drawings = async () => (await ui.findAll({ type: 'Svg' })).map(({ props }) => props)
  // What the strip is in.
  const height = async () => {
    const boxes = await ui.findAll({ type: 'Box' })
    const { props } = boxes.find(({ children }) => children.length === 1 && JSON.stringify(children).includes('<!-- lyrics'))!
    expect(props.overflow).toBe(props.height === 0 ? 'hidden' : undefined)

    return props.height
  }
  expect(await button()).toBe('💬 On')
  // Pressed before the song, it does not start it.
  for (const label of ['💬 Off', '💬 On']) {
    await ui.press({ key: 'lyrics' })
    await clock.advance(1300)
    expect([await button(), clips.length]).toEqual([label, 0])
  }
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  expect(await height()).toBeUndefined()

  // A drawing that came now would start from its own beginning, out of time with the song: none
  // does, and the voice goes on.
  const drawn = await drawings()
  expect(drawn).toHaveLength(2)
  await clock.advance(9000)
  for (const [label, high, isKept] of [['💬 Off', 0, false], ['💬 On', undefined, true]] as const) {
    await ui.press({ key: 'lyrics' })
    expect([await button(), await height(), memory.showLyrics]).toEqual([label, high, isKept])
    expect(await drawings()).toEqual(drawn)
    expect(clips.map(clip => clip.aborted)).toEqual([false])
  }

  // Hidden, they are so in the next song too, and it has its strip from the start.
  await ui.press({ key: 'lyrics' })
  await ui.select({ key: 'song', value: 'cutover' })
  await clock.advance(200)
  expect(String((await drawings())[1]?.source)).toContain(' cutover -->')
  expect(await height()).toBe(0)
  await ui.unmount()
})

test('a session starts with the words hidden if they were in the one before', async ($, on) => {
  mock.clock(on)
  storeIn(on, { showLyrics: false })
  await started($, on)
  const ui = await $.ui.mount(ON_DESKTOP)
  expect((await ui.find({ key: 'lyrics' }))?.props.label).toBe('💬 Off')
  await ui.unmount()
})

test('in a terminal too the words are hidden and shown while the song plays', async ($, on) => {
  const clock = session(on)
  const blits = painter(on)
  const ui = await singing($, clock)
  const rows = async () => (await ui.find({ type: 'Raster' }))?.props.rows
  expect([(await ui.find({ key: 'lyrics' }))?.props.label, await rows()]).toEqual(['Sottotitoli: on', 16])
  await ui.press({ key: 'lyrics' })
  expect([(await ui.find({ key: 'lyrics' }))?.props.label, await rows()]).toEqual(['Sottotitoli: off', 14])
  // It goes on moving, in the size it has now.
  const before = blits.length
  await clock.advance(3000)
  expect(blits.length).toBeGreaterThan(before)
  expect(atob(blits.at(-1)!)).toHaveLength(12 * 120 * 14)
  await ui.press({ key: 'lyrics' })
  expect(await rows()).toBe(16)
  await ui.press({ key: 'stop' })
  await ui.unmount()
})

test('without the words the stage and the bar have their rows, in every song', () => {
  expect(fit(120, 20, { hasWords: false })).toEqual({ columns: 120, stage: 13, hasWords: false, hasBar: true, hasNext: false, rows: 14 })
  // The bar, that tells how far the song is, stays also where the stage could take its row, but
  // for a stage that would be cut.
  for (const [rows, stage] of [[7, 6], [6, 5], [5, 5], [4, 4], [3, 0]] as const) {
    const hasBar = stage !== rows
    expect(fit(75, rows, { hasWords: false })).toEqual({ columns: 75, stage, hasWords: false, hasBar, hasNext: false, rows: stage + (hasBar ? 1 : 0) })
  }
  expect(fit(40, 20, { hasWords: false })?.rows).toBe(1)
  expect(fit(120, 0, { hasWords: false })).toBeNull()
  const [as, without] = [fit(120, 20)!, fit(120, 20, { hasWords: false })!]
  for (const song of SONGS) {
    // As a line of it is sung.
    const second = song.lines[1]!.start + 0.1
    const [shown, bare] = [as, without].map(size => textOf(frameAt(song, second, size)).split('\n'))
    expect(bare!.slice(0, 13)).toEqual(shown!.slice(0, 13))
    expect(bare!.slice(13)).toEqual(shown!.slice(15))
  }
})

test('the row of a terminal says less where it would take one more, and a press of the button changes no other word', async ($, on) => {
  const clock = session(on)
  painter(on)
  // The band in a window of 80 columns by 24 rows, and in a wide one.
  const [small, wide] = [{ bodyColumns: 75, maxRows: 7 }, { bodyColumns: 115 }].map(room => ({ ...IN_TERMINAL, props: { ...IN_TERMINAL.props, ...room } }))
  let ui = await $.ui.mount(small!)
  const row = async () => [(await ui.find({ type: 'Text' }))?.text, ...(await Promise.all(['collection', 'song', 'lyrics', 'settings'].map(async key => (await ui.find({ key }))?.props.label)))]
  expect(await row()).toEqual(['🌹 Claude canta per te', undefined, undefined, 'Testo: on', undefined])
  await ui.unmount()

  ui = await singing($, clock, small!)
  const rows: Record<string, unknown[]> = {
    cutover: ['♪ Claude sta cantando…', undefined, undefined, 'Sottotitoli: on', undefined],
    opus: ['♪ Claude sta cantando…', undefined, undefined, 'Testo: on', undefined],
    'hana-di-notte': ['♪', undefined, undefined, 'Testo: on', '⚙'],
    scrivania: ['♪', undefined, undefined, 'Testo: on', undefined],
  }
  for (const [song, says] of Object.entries(rows)) {
    await ui.select({ key: 'collection', value: songOf(song).collection })
    await ui.select({ key: 'song', value: song })
    await clock.advance(1300)
    expect(await row()).toEqual(says)
    await ui.press({ key: 'lyrics' })
    expect(await row()).toEqual(says.map(word => (typeof word === 'string' ? word.replace(/: on$/, ': off') : word)))
    await ui.press({ key: 'lyrics' })
    // One row is theirs, five are the stage's, that shows the Claudes whole, and one the words'.
    expect((await ui.find({ type: 'Raster' }))?.props.rows).toBe(6)
  }
  await ui.press({ key: 'stop' })
  await ui.unmount()

  // With room for them all the words are back: the names of the menus too.
  ui = await singing($, clock, wide!)
  expect(await row()).toEqual(['♪ Claude sta cantando…', 'Raccolta', 'Canzone', 'Sottotitoli: on', undefined])
  await ui.press({ key: 'stop' })
  await ui.unmount()
})
