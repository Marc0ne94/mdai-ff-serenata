import { expect, test } from 'claude-code/testing'

import type { Song } from '../hooks/engine/contract'
import { partsOf } from '../hooks/kit/time'
import { onShelf, SHELF } from '../hooks/kit/where'
import { COLLECTIONS, placeIdOf, PLACES } from '../hooks/places'
import { SHOWS } from '../hooks/shows'
import { assetOf, hasSettings, songOf, SONGS, SOUND_PROFILES, soundOf, soundsOf, VOICE_STYLES, voiceOf, voicesOf } from '../hooks/song'
import { PROFILES, STYLES } from '../tools/profiles.mjs'

// The songs: their form, their recordings, their numbers and their albums.

// Two times that are the same, but for how the timing files round them.
const near = (a: number, b: number) => Math.abs(a - b) < 0.005

test('every song keeps its number in /canta: a new one goes at the end', () => {
  expect(SONGS.map(song => song.id)).toEqual([
    'serenata', 'canzone-2', 'canzone-3', 'hana-di-notte', 'odissea', 'dipende-da-me', 'so-di-non-sapere', 'un-altro-me-stesso', 'in-principio', 'centottanta',
    'cutover', 'venerdi', 'fable', 'carpe-diem', 'dimmi-cose', 'scrivania', 'sap-in-ogni-casa', 'ogni-notte', 'opus',
  ])
  // A new install starts on Fable 5.2, and so does a song that is gone.
  expect(songOf(null).id).toBe('fable')
  expect(songOf('una-canzone-tolta').id).toBe('fable')
})

test('every song has at least a sound and a voice, and for each pair of them a file of its own', () => {
  const assets = SONGS.flatMap(song => soundsOf(song).flatMap(sound => voicesOf(song, sound).map(voice => assetOf(song, sound, voice))))
  expect(new Set(assets).size).toBe(assets.length)
  for (const song of SONGS) {
    expect(soundsOf(song).length).toBeGreaterThan(0)
    for (const sound of soundsOf(song)) {
      expect(voicesOf(song, sound).length).toBeGreaterThan(0)
      for (const voice of voicesOf(song, sound)) expect(assetOf(song, sound, voice)).toMatch(/^audio\/[a-z0-9-]+\.m4a$/)
    }
  }
})

test('every song has the form the stage follows: whole bars from an intro to an outro, a refrain, lines that wait for each other', () => {
  for (const song of SONGS) {
    expect(near(song.bar, 4 * song.beat)).toBe(true)
    // Its sections one after the other, whole bars, from the intro to the outro, with a drop.
    const { sections } = song
    expect(sections[0]?.part).toBe('intro')
    expect(sections.at(-1)?.part).toBe('outro')
    expect(sections.filter(s => s.part === 'intro' || s.part === 'outro')).toHaveLength(2)
    expect(partsOf(song, 'drop').length).toBeGreaterThan(0)
    sections.forEach((section, i) => {
      expect(near(section.start, i === 0 ? 0 : (sections[i - 1]?.end ?? -1))).toBe(true)
      expect(near(section.end / song.bar, Math.round(section.end / song.bar))).toBe(true)
    })
    expect(near(song.outroAt, sections.at(-1)?.start ?? -1)).toBe(true)
    expect(song.duration).toBeGreaterThan(sections.at(-1)?.end ?? Infinity)
    // The lines between the intro and the outro, none over another.
    expect(song.lines.length).toBeGreaterThan(0)
    song.lines.forEach((line, i) => {
      expect(line.start).toBeGreaterThanOrEqual((sections[0]?.end ?? 0) - 0.001)
      expect(line.end).toBeLessThanOrEqual(song.outroAt + 0.001)
      if (i > 0) expect(line.start).toBeGreaterThanOrEqual((song.lines[i - 1]?.end ?? 0) - 0.001)
    })
    for (const line of song.lines) {
      for (const syl of line.syls) {
        expect(syl.end).toBeGreaterThan(syl.start)
        expect(syl.end).toBeLessThanOrEqual(song.outroAt + 0.001)
      }
    }
  }
})

test('each album plays in a place of its own, and names its sources when its words follow a text', () => {
  const places = { band: 'club', hana: 'datacenter', odissea: 'antico', mdo: 'serata', carica: 'rave', roma: 'roma', opera: 'teatro' } as const
  for (const song of SONGS) expect(placeIdOf(song)).toBe(places[song.collection])
  for (const song of SONGS.filter(({ collection }) => collection === 'odissea' || collection === 'roma')) expect(song.source?.length).toBeGreaterThan(10)
})

test('Carica is played in double time, and so is the opera that turns into hardcore: no other song', () => {
  for (const song of SONGS) expect(song.pulse < song.beat, song.id).toBe(song.collection === 'carica' || song.id === 'opus')
})

test('the band offers the profiles and styles the tools render, in the same order', () => {
  expect(SOUND_PROFILES.map(p => p.id)).toEqual(Object.keys(PROFILES))
  expect(VOICE_STYLES.map(s => s.id)).toEqual(STYLES)
})

test('a profile or a style a song does not declare is never offered nor played', () => {
  const base = SONGS[0]!
  const only: Song = { ...base, audio: { dita: { avanzato: 'audio/solo-avanzato.m4a' } } }
  expect(soundsOf(only)).toEqual(['dita'])
  expect(voicesOf(only, 'dita')).toEqual(['avanzato'])
  // What is picked elsewhere, or nothing, falls back to the song's first.
  expect(soundOf(only, 'pop')).toBe('dita')
  expect(voiceOf(only, 'dita', 'classico')).toBe('avanzato')
  expect(voiceOf(only, 'dita', undefined)).toBe('avanzato')
  expect(assetOf(only, soundOf(only, 'pop'), voiceOf(only, 'dita', 'classico'))).toBe('audio/solo-avanzato.m4a')
  expect(voiceOf(base, 'pop', 'nessuno')).toBe('classico')
  // Nothing to set, no settings: one profile, one style.
  expect(hasSettings(only, 'dita')).toBe(false)
  expect(hasSettings(base, 'pop')).toBe(false)
  expect(hasSettings(SONGS.find(s => s.id === 'canzone-3')!, 'pop')).toBe(true)
})

test('what comes to a hand has the size a hand holds, and a colour for each of its letters: nine by fifteen, in a terminal five by six', () => {
  for (const { song: { id }, script: { thing }, terminal } of SHOWS) {
    // Fifteen rows, held by the middle of the last.
    expect(thing.pixels, id).toHaveLength(15)
    for (const row of thing.pixels) expect(row, id).toHaveLength(9)
    expect(terminal.thing.rows.length, id).toBeLessThanOrEqual(6)
    for (const row of terminal.thing.rows) expect(row.length, id).toBeLessThanOrEqual(5)
    // A letter with no colour is not drawn, and nothing says so.
    for (const [rows, colors] of [[thing.pixels, thing.colors], [terminal.thing.rows, terminal.thing.colors]] as const) {
      expect([...rows.join('')].filter(letter => letter !== '.' && !(letter in colors)), id).toEqual([])
    }
  }
})

test('the shelf of each album has room for all that its shows leave there', () => {
  for (const { id } of COLLECTIONS) {
    const left = SHOWS.filter(({ song, script }) => song.collection === id && script.farewell.kind === 'shelf')
    // `onShelf` is the middle of a thing's place: the last one ends half a place further.
    expect(onShelf(left.length - 0.5), id).toBeLessThanOrEqual(SHELF.x + SHELF.wide)
  }
})

test('the ids of a show or of a place start with its name, so that no two of them clash', () => {
  const idsIn = (defs = '') => [...defs.matchAll(/ id="([^"]+)"/g)].map(([, id = '']) => id)
  for (const { song, stage } of SHOWS) {
    const name = song.id.replace(/-(.)/g, (_, letter: string) => letter.toUpperCase())
    expect(idsIn(stage.defs).filter(id => !id.startsWith(name)), song.id).toEqual([])
  }
  for (const [name, { defs }] of Object.entries(PLACES)) expect(idsIn(defs).filter(id => !id.startsWith(name)), name).toEqual([])
})
