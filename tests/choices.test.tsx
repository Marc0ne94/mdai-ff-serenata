import { expect, mock, test } from 'claude-code/testing'

import { SONGS, songsIn } from '../hooks/song'
import { bandOf, clipsOf, COLUMN, IN_TERMINAL, ON_DESKTOP, songOnStage, started, storeIn, typed } from './session'

// What the band is set to: the collection, the song, its sound and its voice, picked in the
// menus or named to /canta, and what a session remembers of the one before.

test('in a terminal the band has the same menus and settings, called by their names in words', async ($, on) => {
  mock.clock(on)
  mock.store(on)

  const ui = await $.ui.mount(IN_TERMINAL)
  const labelOf = async (key: string) => (await ui.find({ type: 'Select', key }))?.props.label
  expect(await ui.find({ type: 'Text', text: /Claude canta/ })).toBeDefined()
  expect(await ui.find({ key: 'sing' })).toBeDefined()
  expect([await labelOf('collection'), await labelOf('song')]).toEqual(['Raccolta', 'Canzone'])
  await ui.select({ key: 'collection', value: 'hana' })
  await ui.select({ key: 'song', value: 'canzone-3' })
  await ui.press({ key: 'settings' })
  expect(await labelOf('voice')).toBe('Voce')
  await ui.unmount()
})

test('the menus list the collections and the songs of the picked one, beside Canta and beside Ancora and Stop', async ($, on) => {
  const clock = mock.clock(on)
  on('audio.play', () => ({ value: undefined }))

  const ui = await $.ui.mount(ON_DESKTOP)
  const collection = await ui.find({ key: 'collection' })
  expect(collection?.type).toBe('Select')
  expect((collection?.props.options as { value: string }[]).map(o => o.value)).toEqual(['band', 'hana', 'odissea', 'mdo', 'carica', 'roma', 'opera'])
  expect(collection?.props.value).toBe('carica')
  const quiet = await ui.find({ key: 'song' })
  expect(quiet?.type).toBe('Select')
  expect((quiet?.props.options as { value: string }[]).map(o => o.value)).toEqual(['centottanta', 'cutover', 'venerdi', 'fable'])
  expect(quiet?.props.value).toBe('fable')

  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  expect(await ui.find({ key: 'stop' })).toBeDefined()
  expect((await ui.find({ key: 'song' }))?.type).toBe('Select')
  await ui.unmount()
})

test('picking a song while the band plays starts it from the beginning', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  const memory = storeIn(on)
  const played = clipsOf(on)

  const ui = await $.ui.mount(ON_DESKTOP)
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  expect(await songOnStage(ui)).toBe('fable')

  await ui.select({ key: 'song', value: 'cutover' })
  // The old stage goes at once, the new one comes with its audio.
  expect(await songOnStage(ui)).toBeUndefined()
  await clock.advance(200)
  expect(await songOnStage(ui)).toBe('cutover')
  expect(played).toHaveLength(2)
  expect((await ui.find({ key: 'song' }))?.props.value).toBe('cutover')
  expect(memory.songId).toBe('cutover')
  await ui.unmount()
})

test('picking a song while the band is quiet plays nothing', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const played = clipsOf(on)

  const ui = await $.ui.mount(ON_DESKTOP)
  await ui.select({ key: 'song', value: 'cutover' })
  await clock.advance(2000)
  expect(played).toEqual([])
  expect(await songOnStage(ui)).toBeUndefined()
  expect((await ui.find({ key: 'song' }))?.props.value).toBe('cutover')

  // Canta then plays the picked song.
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  expect(await songOnStage(ui)).toBe('cutover')
  await ui.unmount()
})

test('/canta picks a song by number or by name, and lists them for anything else', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const played = clipsOf(on)
  const ui = await $.ui.mount(ON_DESKTOP)

  expect((await $.command.run(typed('canta', '2'))).text).toContain('Tutto pronto')
  await clock.advance(1300)
  expect(await songOnStage(ui)).toBe('canzone-2')
  // Each song plays its own audio.
  expect(played).toEqual(['audio/tutto-pronto.m4a'])

  expect((await $.command.run(typed('canta', 'Serenata'))).text).toContain('Serenata')
  await clock.advance(200)
  expect(await songOnStage(ui)).toBe('serenata')
  expect(played).toEqual(['audio/tutto-pronto.m4a', 'audio/canzone.m4a'])

  // An unknown song changes nothing: the band keeps singing what it sang.
  for (const arg of [String(SONGS.length + 1), '0', 'boh', '-1']) {
    const { text } = await $.command.run(typed('canta', arg))
    expect(text).toContain('Non conosco')
    expect(text).toContain('1. Serenata')
  }
  await clock.advance(200)
  expect(await songOnStage(ui)).toBe('serenata')
  expect(played).toHaveLength(2)

  // Without a name it sings the picked song again.
  expect((await $.command.run(typed('canta'))).text).toContain('Serenata')
  // A phone writes an apostrophe curly.
  expect((await $.command.run(typed('canta', 'dimmi cos’è'))).text).toContain("Dimmi cos'è")
  await ui.unmount()
})

test('a session starts with the song picked last time, or Fable 5.2 if it is gone', async ($, on) => {
  mock.clock(on)
  const memory = storeIn(on, { songId: 'canzone-3' })
  const session = await started($, on)

  const ui = await $.ui.mount(ON_DESKTOP)
  expect((await ui.find({ key: 'song' }))?.props.value).toBe('canzone-3')
  await ui.unmount()

  memory.songId = 'una-canzone-tolta'
  await session.again()
  const again = await $.ui.mount(ON_DESKTOP)
  expect((await again.find({ key: 'song' }))?.props.value).toBe('fable')
  await again.unmount()
})

test('the settings are there only for a song with a choice, hidden until asked for, and each song keeps its own', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  const memory = storeIn(on)
  const played = clipsOf(on)
  const ui = await $.ui.mount(bandOf(COLUMN.wide))
  const voice = async () => (await ui.find({ key: 'voice' }))?.props

  // Fable 5.2, the first song of a new install, has nothing to set: no settings at all.
  expect(await ui.find({ key: 'settings' })).toBeUndefined()

  // Go-live, in SAP, is sung in two styles.
  await ui.select({ key: 'collection', value: 'hana' })
  await ui.select({ key: 'song', value: 'canzone-3' })
  expect(await ui.find({ key: 'voice' })).toBeUndefined()
  expect((await ui.find({ key: 'settings' }))?.props.label).toBe('⚙ Impostazioni')
  await ui.press({ key: 'settings' })
  // On the desktop a glyph labels each menu, so the row fits beside the stage.
  expect((await ui.find({ key: 'settings' }))?.props.label).toBe('⚙')
  expect(memory.showSettings).toBe(true)
  expect((await voice())?.label).toBe('🎤')
  expect(((await voice())?.options as { value: string }[]).map(o => o.value)).toEqual(['classico', 'avanzato'])
  expect((await voice())?.value).toBe('classico')
  // It is played in one profile only: no sound menu for it.
  expect(await ui.find({ key: 'sound' })).toBeUndefined()

  // Avanzato for Go-live, while it plays: it starts again in that style.
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  await ui.select({ key: 'voice', value: 'avanzato' })
  await clock.advance(200)
  expect(played).toEqual(['audio/go-live.m4a', 'audio/go-live-avanzato.m4a'])
  expect(await songOnStage(ui)).toBe('canzone-3')

  // The Serenata, in the band, plays as it is, with no menus.
  await ui.select({ key: 'collection', value: 'band' })
  await clock.advance(200)
  expect(await ui.find({ key: 'voice' })).toBeUndefined()
  expect(played.at(-1)).toBe('audio/canzone.m4a')

  // Back to Go-live: Avanzato again, and remembered for the next sessions.
  await ui.select({ key: 'collection', value: 'hana' })
  await clock.advance(200)
  expect((await voice())?.value).toBe('avanzato')
  expect(played.at(-1)).toBe('audio/go-live-avanzato.m4a')
  expect(memory.voices).toEqual({ 'canzone-3': 'avanzato' })

  // Hidden again: the menus go, the choices stay.
  await ui.press({ key: 'settings' })
  expect(await ui.find({ key: 'voice' })).toBeUndefined()
  expect(memory.showSettings).toBe(false)
  await ui.unmount()
})

test('a session starts with the style of each song from last time, skipping what is not a style', async ($, on) => {
  mock.clock(on)
  storeIn(on, { songId: 'canzone-3', showSettings: true, voices: { 'canzone-3': 'avanzato', odissea: 'boh', 'dipende-da-me': 42 } })
  await started($, on)

  const ui = await $.ui.mount(ON_DESKTOP)
  const voice = async () => (await ui.find({ key: 'voice' }))?.props.value
  expect(await voice()).toBe('avanzato')
  await ui.select({ key: 'collection', value: 'odissea' })
  expect(await voice()).toBe('classico')
  await ui.select({ key: 'song', value: 'dipende-da-me' })
  expect(await voice()).toBe('classico')
  await ui.unmount()
})

test('picking a collection plays its song picked last, or its first', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  const memory = storeIn(on)
  const played = clipsOf(on)
  const ui = await $.ui.mount(ON_DESKTOP)
  const options = async () => ((await ui.find({ key: 'song' }))?.props.options as { value: string }[]).map(o => o.value)

  // HANA di notte in SAP, then to Grecia: its first song, and only its songs in the menu.
  await ui.select({ key: 'collection', value: 'hana' })
  await ui.select({ key: 'song', value: 'hana-di-notte' })
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  await ui.select({ key: 'collection', value: 'odissea' })
  await clock.advance(200)
  expect(await songOnStage(ui)).toBe('odissea')
  expect((await ui.find({ key: 'collection' }))?.props.value).toBe('odissea')
  expect(await options()).toEqual(songsIn('odissea').map(s => s.id))

  // Back to SAP: HANA di notte again, the song picked last there, and not its first.
  await ui.select({ key: 'collection', value: 'hana' })
  await clock.advance(200)
  expect(await songOnStage(ui)).toBe('hana-di-notte')
  expect(memory.lastSongs).toEqual({ hana: 'hana-di-notte', odissea: 'odissea' })
  expect(played).toEqual(['audio/hana-di-notte.m4a', 'audio/odissea.m4a', 'audio/hana-di-notte.m4a'])

  // A collection that is not one changes nothing.
  await ui.select({ key: 'collection', value: 'nessuna' })
  expect((await ui.find({ key: 'song' }))?.props.value).toBe('hana-di-notte')
  await ui.unmount()
})

test('Grecia is played with a plectrum or with the fingertips, each song keeping its own', async ($, on) => {
  const clock = mock.clock(on, { now: 1000 })
  const memory = storeIn(on, { showSettings: true })
  const played = clipsOf(on)
  await started($, on)
  const ui = await $.ui.mount(ON_DESKTOP)

  await ui.select({ key: 'collection', value: 'odissea' })
  const sound = await ui.find({ key: 'sound' })
  expect(sound?.props.label).toBe('🎸')
  expect((sound?.props.options as { value: string; label: string }[]).map(o => o.label)).toEqual(['Plettro', 'Dita'])
  expect(sound?.props.value).toBe('plettro')

  // Dita and Avanzato together, while it plays: their own file.
  await ui.press({ key: 'sing' })
  await clock.advance(1300)
  await ui.select({ key: 'sound', value: 'dita' })
  await clock.advance(200)
  await ui.select({ key: 'voice', value: 'avanzato' })
  await clock.advance(200)
  expect(played).toEqual(['audio/odissea.m4a', 'audio/odissea-dita.m4a', 'audio/odissea-dita-avanzato.m4a'])
  expect(memory.sounds).toEqual({ odissea: 'dita' })

  // Back in the band, the Serenata: nothing to set, no menus.
  await ui.select({ key: 'collection', value: 'band' })
  expect(await ui.find({ key: 'sound' })).toBeUndefined()
  expect(await ui.find({ key: 'voice' })).toBeUndefined()
  await ui.unmount()
})

test('a session starts with the sound of each song and the last song of each collection from last time', async ($, on) => {
  mock.clock(on)
  storeIn(on, { songId: 'serenata', sounds: { odissea: 'dita' }, lastSongs: { odissea: 'dipende-da-me', band: 'canzone-3' }, showSettings: true })
  await started($, on)

  const ui = await $.ui.mount(ON_DESKTOP)
  await ui.select({ key: 'collection', value: 'odissea' })
  expect((await ui.find({ key: 'song' }))?.props.value).toBe('dipende-da-me')
  await ui.select({ key: 'song', value: 'odissea' })
  expect((await ui.find({ key: 'sound' }))?.props.value).toBe('dita')
  // Go-live was the band's when it was picked, and is another album's now: the band starts from its first.
  await ui.select({ key: 'collection', value: 'band' })
  expect((await ui.find({ key: 'song' }))?.props.value).toBe('serenata')
  await ui.unmount()
})

test('what another session chose meanwhile stays in the store', async ($, on) => {
  mock.clock(on)
  const memory = storeIn(on, { songId: 'odissea', showSettings: true })
  await started($, on)
  const ui = await $.ui.mount(ON_DESKTOP)
  Object.assign(memory, { voices: { 'canzone-3': 'avanzato' }, sounds: { 'dipende-da-me': 'dita' }, lastSongs: { band: 'canzone-3' } })

  await ui.select({ key: 'voice', value: 'avanzato' })
  await ui.select({ key: 'sound', value: 'dita' })
  await ui.select({ key: 'song', value: 'so-di-non-sapere' })
  expect(memory.voices).toEqual({ 'canzone-3': 'avanzato', odissea: 'avanzato' })
  expect(memory.sounds).toEqual({ 'dipende-da-me': 'dita', odissea: 'dita' })
  expect(memory.lastSongs).toEqual({ band: 'canzone-3', odissea: 'so-di-non-sapere' })
  await ui.unmount()
})

test('the settings say their name only in a band with room for it, so that its row stays one', async ($, on) => {
  mock.clock(on)
  storeIn(on, { songId: 'un-altro-me-stesso' })
  await started($, on)
  for (const [cells, label] of [[COLUMN.opens, '⚙'], [COLUMN.wide, '⚙ Impostazioni']] as const) {
    const ui = await $.ui.mount(bandOf(cells))
    expect((await ui.find({ key: 'settings' }))?.props.label).toBe(label)
    await ui.unmount()
  }
})

// How long the other mods take to end the session, in milliseconds: none, longer than the
// band waits by itself, longer than they all are given.
for (const others of [0, 600, 9000]) {
  test(`after a /clear, that leaves nothing of what a session kept, the band is set again from the store (the others end in ${others} ms)`, async ($, on) => {
    const clock = mock.clock(on)
    const memory = storeIn(on, { songId: 'odissea' })
    on('session.end', async (_, e) => {
      if (others) await clock.sleep(others)

      return { sessionId: e.sessionId }
    })
    await started($, on)
    const ui = await $.ui.mount(ON_DESKTOP)
    const song = async () => (await ui.find({ key: 'song' }))?.props.value
    expect(await song()).toBe('odissea')
    const ended = $.session.end({ reason: 'clear', sessionId: 'one', resume: { id: 'one' } })
    await clock.advance(Math.min(others, 1500))
    // In a test the session's state outlives its end: another song in the store, put there
    // when it would go, tells the two apart.
    memory.songId = 'canzone-3'
    memory.showLyrics = false
    await clock.advance(600)
    expect(await song()).toBe('canzone-3')
    expect((await ui.find({ key: 'lyrics' }))?.props.label).toBe('💬 Off')
    await clock.advance(others)
    await ended
    await ui.unmount()
  })
}
