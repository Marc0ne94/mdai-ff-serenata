import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Picked } from './menus'
import { collectionsInUse, songOf, songsIn, soundOf, voiceOf } from './song'

// What the band is set to: on or off, the song it plays, and how it plays each of them. The
// session's state keeps it for whoever draws; the store keeps it for the next sessions,
// beside what the others that are open put there meanwhile. (The engine reads this code
// before it runs it: each value is named where it is written, one function per value, and
// what another file calls is a function by its own name.)

const isShown = atom({ plugin: 'serenata', key: 'isShown' } as const, true)
const songId = atom({ plugin: 'serenata', key: 'songId' } as const, songOf(null).id)
// What each song is set to, by song id: each song keeps its own.
const voices = atom({ plugin: 'serenata', key: 'voices' } as const, {} as Record<string, string>)
const sounds = atom({ plugin: 'serenata', key: 'sounds' } as const, {} as Record<string, string>)
// The song last picked in each collection, by collection id.
const lastSongs = atom({ plugin: 'serenata', key: 'lastSongs' } as const, {} as Record<string, string>)
// Whether the words show under the stage, in every song.
const showLyrics = atom({ plugin: 'serenata', key: 'showLyrics' } as const, true)
// Whether the band shows its settings (sound and voice); hidden until asked.
const showSettings = atom({ plugin: 'serenata', key: 'showSettings' } as const, false)

// A map of strings the store holds, without what is not one.
function storedMap(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}

  return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
}

// What earlier sessions chose, for one that starts.
export async function recall($: EngineInterface) {
  if ((await $.store.get('isShown')) === false) await update($, isShown, () => false)
  // A song picked in an earlier session, if it is still in the list.
  const stored = await $.store.get('songId')
  if (typeof stored === 'string') await update($, songId, () => songOf(stored).id)
  // What each song and collection was set to, and whether the words and the settings show.
  const storedVoices = storedMap(await $.store.get('voices'))
  await update($, voices, () => storedVoices)
  const storedSounds = storedMap(await $.store.get('sounds'))
  await update($, sounds, () => storedSounds)
  const storedLastSongs = storedMap(await $.store.get('lastSongs'))
  await update($, lastSongs, () => storedLastSongs)
  if ((await $.store.get('showLyrics')) === false) await update($, showLyrics, () => false)
  if ((await $.store.get('showSettings')) === true) await update($, showSettings, () => true)
}

// ---------- the band, on or off ----------

export async function isOn($: EngineInterface) {
  return read($, isShown)
}

export async function turn($: EngineInterface, value: boolean) {
  await update($, isShown, () => value)
  await $.store.set('isShown', value)
}

// ---------- what it plays, and how ----------

// The picked song, in the sound and the voice it is set to: what the menus show.
export async function picked($: EngineInterface): Promise<Picked> {
  const song = songOf(await read($, songId))
  const sound = soundOf(song, (await read($, sounds))[song.id])
  const voice = voiceOf(song, sound, (await read($, voices))[song.id])

  return { song, sound, voice, hasLyrics: await read($, showLyrics), isOpen: await read($, showSettings) }
}

async function rememberLastSong($: EngineInterface, collection: string, id: string) {
  await update($, lastSongs, map => ({ ...map, [collection]: id }))
  await $.store.set('lastSongs', { ...storedMap(await $.store.get('lastSongs')), [collection]: id })
}

// Makes a song the picked one, and the last picked of its collection.
export async function pickSong($: EngineInterface, id: string) {
  const song = songOf(id)
  await update($, songId, () => song.id)
  await $.store.set('songId', song.id)
  await rememberLastSong($, song.collection, song.id)
}

// Picks a collection: its song picked last, or its first.
export async function pickCollection($: EngineInterface, id: string) {
  const collection = collectionsInUse().find(c => c === id)
  if (!collection) return
  const songs = songsIn(collection)
  const last = (await read($, lastSongs))[collection]
  const song = songs.find(s => s.id === last) ?? songs[0]
  if (song) await pickSong($, song.id)
}

// Picks the sound profile, or the voice style, of the picked song, for that song alone.
export async function pickSound($: EngineInterface, id: string) {
  const { song } = await picked($)
  const sound = soundOf(song, id)
  await update($, sounds, map => ({ ...map, [song.id]: sound }))
  await $.store.set('sounds', { ...storedMap(await $.store.get('sounds')), [song.id]: sound })
}
export async function pickVoice($: EngineInterface, id: string) {
  const { song, sound } = await picked($)
  const voice = voiceOf(song, sound, id)
  await update($, voices, map => ({ ...map, [song.id]: voice }))
  await $.store.set('voices', { ...storedMap(await $.store.get('voices')), [song.id]: voice })
}

export async function toggleLyrics($: EngineInterface) {
  const next = await update($, showLyrics, value => !value)
  await $.store.set('showLyrics', next)
}

export async function toggleSettings($: EngineInterface) {
  const next = await update($, showSettings, value => !value)
  await $.store.set('showSettings', next)
}
