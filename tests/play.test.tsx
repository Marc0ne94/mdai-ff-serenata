import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { isWindows, playerOf } from '../hooks/windows'
import { clipsOf, IN_TERMINAL, ON_DESKTOP, songOnStage, started, storeIn, typed } from './session'

// The band above the prompt, as a person plays it: Canta, Ancora and Stop, the two
// commands, and what is left of a song when it ends, or the session does.

test('Canta plays the song and draws its stage, Ancora starts both over, Stop clears the stage', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  const played = clipsOf(on)
  // On Windows the song plays through PowerShell's media player instead.
  on('process.spawn', async function* (_, e) {
    const command = e.argv.join(' ')
    if (command.includes('MediaPlayer') && command.includes('fable.m4a')) played.push('audio/fable.m4a')

    return { value: { code: 0, signal: null } }
  })

  const ui = await $.ui.mount(ON_DESKTOP)
  const stageOf = async () => (await ui.findAll({ type: 'Svg' })).map(svg => String(svg.props.source)).find(source => source.includes('<!-- run'))
  expect(await stageOf()).toBeUndefined()

  // The first song of a session waits for the surface to be ready.
  await ui.press({ key: 'sing' })
  await clock.advance(1000)
  expect(played).toEqual([])
  await clock.advance(300)
  // A new install starts on the song for Fable 5.2.
  expect(played).toEqual(['audio/fable.m4a'])

  const stage = String(await stageOf())
  expect(stage).toContain('<!-- run 2200 -->')
  // The signature in its corner, the band's width.
  expect(stage).toContain('M2V-MDO')
  const drawn = (await ui.findAll({ type: 'Svg' })).find(svg => String(svg.props.source).includes('<!-- run'))?.props
  // 80 cells: 85 × 8.5 − 16 = 706 pixels, the smaller reading; the stage's proportions.
  expect([drawn?.width, drawn?.height]).toEqual([706, 146])

  // Ancora clears the stage, then draws a new one that starts from the beginning.
  await ui.press({ key: 'sing' })
  expect(await stageOf()).toBeUndefined()
  await clock.advance(200)
  expect(await stageOf()).toContain('<!-- run 2450 -->')
  expect(await ui.find({ key: 'stage-2450' })).toBeDefined()
  expect(played).toHaveLength(2)

  await ui.press({ key: 'stop' })
  expect(await stageOf()).toBeUndefined()
  await ui.unmount()
})

// Nothing draws beneath the mod in a test: this stands for the engine.
const drawsBeneath = (on: On) =>
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

test('/serenata off hides the band and /serenata on brings it back', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  drawsBeneath(on)

  expect((await $.command.run(typed('serenata', 'off'))).text).toContain('spenta')
  const hidden = await $.ui.mount(ON_DESKTOP)
  expect(await hidden.find({ key: 'sing' })).toBeUndefined()
  expect((await hidden.find({ type: 'Text' }))?.text).toBe('engine')
  await hidden.unmount()

  expect((await $.command.run(typed('serenata', 'on'))).text).toContain('accesa')
  const shown = await $.ui.mount(ON_DESKTOP)
  expect(await shown.find({ key: 'sing' })).toBeDefined()
  await shown.unmount()
})

test('where Claude Code asks for an opinion the band gives it its place, and the stage that was up does not start over', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  storeIn(on)
  clipsOf(on)
  drawsBeneath(on)
  const ui = await $.ui.mount(ON_DESKTOP)
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  expect(await songOnStage(ui)).toBe('fable')
  await ui.unmount()

  const asked = await $.ui.mount({ ...ON_DESKTOP, props: { ...ON_DESKTOP.props, hasSurvey: true } })
  expect(await asked.find({ key: 'sing' })).toBeUndefined()
  expect((await asked.find({ type: 'Text' }))?.text).toBe('engine')
  await asked.unmount()

  // The song goes on, its stage would begin again: its buttons alone, until it is sung anew,
  // and the one of the subtitles does not bring it back.
  const back = await $.ui.mount(ON_DESKTOP)
  expect(await songOnStage(back)).toBeUndefined()
  expect(await back.find({ key: 'stop' })).toBeDefined()
  await back.press({ key: 'lyrics' })
  expect(await songOnStage(back)).toBeUndefined()
  await back.press({ key: 'sing' })
  await clock.advance(200)
  expect(await songOnStage(back)).toBe('fable')
  await back.press({ key: 'stop' })
  await back.unmount()
})

// Records each clip played and whether it was stopped, as the host's player would see it.
function player(on: On) {
  const plays: { asset: string; signal: AbortSignal }[] = []
  // Each clip plays until it is stopped, as a real one does until its end.
  on('audio.play', (_, e, next) => {
    plays.push({ asset: String(e.clip.asset), signal: next.signal })

    return new Promise(resolve => next.signal.addEventListener('abort', () => resolve({ value: undefined })))
  })

  return plays
}

test('a song that ends by itself leaves the band quiet: picking a song then plays nothing', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  mock.store(on)
  const plays = player(on)
  const ui = await $.ui.mount(ON_DESKTOP)
  await ui.select({ key: 'collection', value: 'band' })
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  expect(plays).toHaveLength(1)

  // The Serenata lasts 54 s: after it the stage keeps its last frame, and a pick plays nothing.
  await clock.advance(55_000)
  expect(await songOnStage(ui)).toBe('serenata')
  await ui.select({ key: 'song', value: 'canzone-2' })
  await clock.advance(2000)
  expect(plays).toHaveLength(1)
  await ui.unmount()

  // The terminal shows the quiet row again, with Canta.
  const row = await $.ui.mount(IN_TERMINAL)
  expect(await row.find({ key: 'sing' })).toBeDefined()
  expect(await row.find({ key: 'stop' })).toBeUndefined()
  await row.unmount()
})

test('Stop and Ancora stop the clip that was playing', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  const plays = player(on)
  const ui = await $.ui.mount(ON_DESKTOP)
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  await ui.press({ key: 'sing' })
  await clock.advance(200)
  expect(plays.map(p => p.signal.aborted)).toEqual([true, false])
  await ui.press({ key: 'stop' })
  expect(plays.map(p => p.signal.aborted)).toEqual([true, true])
  await ui.unmount()
})

test('two starts at once play one song', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  mock.store(on)
  const plays = player(on)
  const ui = await $.ui.mount(ON_DESKTOP)

  await Promise.all([ui.press({ key: 'sing' }), $.command.run(typed('canta'))])
  await clock.advance(2500)
  expect(plays.filter(p => !p.signal.aborted)).toHaveLength(1)
  expect(plays).toHaveLength(1)
  await ui.unmount()
})

test('the first song of a session waits for the surface, however many times it is asked for in that moment', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  const plays = player(on)
  const ui = await $.ui.mount(ON_DESKTOP)
  await ui.press({ key: 'sing' })
  await clock.advance(100)
  await ui.press({ key: 'sing' })
  await clock.advance(1100)
  expect(plays).toHaveLength(0)
  await clock.advance(200)
  expect(plays).toHaveLength(1)
  await ui.press({ key: 'stop' })
  await ui.unmount()
})

test('/canta and /serenata off at once: either wins, but no music plays with the band hidden', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  mock.store(on)
  const plays = player(on)
  await Promise.all([$.command.run(typed('canta')), $.command.run(typed('serenata', 'off'))])
  await clock.advance(2500)
  const isShown = (await $.command.run(typed('serenata'))).text?.includes('accesa')
  const sounding = plays.filter(p => !p.signal.aborted)
  if (isShown) expect(sounding).toHaveLength(1)
  else expect(sounding).toHaveLength(0)
  // And Stop is always reachable when something sounds: hiding the band stops it.
  await $.command.run(typed('serenata', 'off'))
  expect(plays.filter(p => !p.signal.aborted)).toHaveLength(0)
})

test('a band hidden in an earlier session stays hidden', async ($, on) => {
  mock.clock(on)
  storeIn(on, { isShown: false })
  drawsBeneath(on)
  await started($, on)

  const ui = await $.ui.mount(ON_DESKTOP)
  expect(await ui.find({ key: 'sing' })).toBeUndefined()
  await ui.unmount()
})

test('the music stops as the session ends, and a session starts from the quiet band', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  mock.store(on)
  on('session.end', (_, e) => ({ sessionId: e.sessionId }))
  const plays = player(on)
  const session = await started($, on)
  const ui = await $.ui.mount(ON_DESKTOP)
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  await $.session.end({ reason: 'clear', sessionId: 'one', resume: { id: 'one' } })
  expect(plays.map(p => p.signal.aborted)).toEqual([true])
  // The band may stay for the session that follows, with nothing more said to it.
  expect(await songOnStage(ui)).toBeUndefined()

  // It starts again as Claude Code reads the mod anew, and the stage left there has no audio.
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  expect(await songOnStage(ui)).toBe('fable')
  await session.again()
  expect(await songOnStage(ui)).toBeUndefined()
  expect(await ui.find({ key: 'sing' })).toBeDefined()
  await ui.unmount()
})

test('on Windows, where the engine plays nothing, a player of its own is given the song, whatever its folder is called', () => {
  const folders = [String.raw`C:\mods\serenata`, 'd:/mods/serenata', String.raw`\\office\mods\serenata`, '/mods/serenata', '//mods/serenata']
  expect(folders.map(isWindows)).toEqual([true, true, true, false, false])
  const [program, ...rest] = playerOf(String.raw`C:\Users\D'Annunzio\serenata`, 'audio/fable.m4a')
  expect(program).toBe('powershell.exe')
  expect(rest.at(-1)).toContain(String.raw`$p.Open([uri]'C:\Users\D''Annunzio\serenata\audio\fable.m4a')`)
})
