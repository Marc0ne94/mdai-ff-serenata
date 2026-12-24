import type { Album, CollectionId, Song, SoundId, VoiceId } from './engine/contract'
import { SHOWS } from './shows'

// The songs the band can play. The radio reads this file too: what it imports
// from here keeps its name and its shape.
export type * from './engine/contract'
export const VOICE_STYLES: readonly { id: VoiceId; label: string }[] = [
  { id: 'classico', label: 'Classico' },
  { id: 'avanzato', label: 'Avanzato' },
]
export const SOUND_PROFILES: readonly { id: SoundId; label: string }[] = [
  { id: 'pop', label: 'Band' },
  { id: 'plettro', label: 'Plettro' },
  { id: 'dita', label: 'Dita' },
  { id: 'rave', label: 'Rave' },
  { id: 'happy', label: 'Happy' },
  { id: 'romana', label: 'Romana' },
  { id: 'dance', label: 'Dance' },
  { id: 'metal', label: 'Metal' },
  { id: 'opera', label: 'Opera' },
]

// The collections (albums), in the order of the menu and of the radio: La band, the band's
// own songs; SAP, songs of that world; Grecia, after its poets and its philosophers; MDO, the
// Serenata's own love story and two songs in the manner of heavy metal; Carica, songs that
// give a charge; Roma, the Latin poets; and Opera prima, as the Italians call a debut. An id
// is saved by whoever has the plugin, so it stays when the label changes, as two did.
export const COLLECTIONS: readonly Album[] = [
  { id: 'band', label: 'La band' },
  { id: 'hana', label: 'SAP' },
  { id: 'odissea', label: 'Grecia' },
  { id: 'mdo', label: 'MDO' },
  { id: 'carica', label: 'Carica' },
  { id: 'roma', label: 'Roma' },
  { id: 'opera', label: 'Opera prima' },
]

// The songs, in the order of the numbers of /canta.
export const SONGS: readonly Song[] = SHOWS.map(show => show.song)

// The one a new install starts on.
const FIRST = 'fable'

// The song with this id, or the one a new install starts on: when none is picked yet, or
// no song has that id any more.
export function songOf(id: string | null | undefined): Song {
  return SONGS.find(song => song.id === id) ?? SONGS.find(song => song.id === FIRST)!
}

// The songs of a collection, as the menu and the radio list them: by the year of their
// words where they have one, else in the order of SONGS.
export function songsIn(collection: CollectionId): Song[] {
  return SONGS.filter(song => song.collection === collection).sort((a, b) => (a.year ?? 0) - (b.year ?? 0))
}

// The collections that hold at least one song.
export function collectionsInUse(): CollectionId[] {
  return COLLECTIONS.map(c => c.id).filter(id => songsIn(id).length > 0)
}

// The sound profiles a song is played in, in the menu's order.
export function soundsOf(song: Song): SoundId[] {
  return SOUND_PROFILES.map(p => p.id).filter(id => song.audio[id] !== undefined)
}

// The profile a song is played in: the one picked for it, while the song has
// it, else its first.
export function soundOf(song: Song, picked: string | undefined): SoundId {
  const sounds = soundsOf(song)
  return sounds.find(id => id === picked) ?? sounds[0] ?? 'pop'
}

// The voice styles a song is sung in, in one of its profiles, in the menu's order.
export function voicesOf(song: Song, sound: SoundId): VoiceId[] {
  const voices = song.audio[sound] ?? {}
  return VOICE_STYLES.map(style => style.id).filter(id => voices[id] !== undefined)
}

// The style a song is sung in, in a profile: the one picked for it, while that
// profile has it, else the profile's first.
export function voiceOf(song: Song, sound: SoundId, picked: string | undefined): VoiceId {
  const styles = voicesOf(song, sound)
  return styles.find(id => id === picked) ?? styles[0] ?? 'classico'
}

// The audio of a song in a profile and a style, or its first audio of all.
export function assetOf(song: Song, sound: SoundId, voice: VoiceId): string {
  return song.audio[sound]?.[voice] ?? Object.values(song.audio).flatMap(v => Object.values(v ?? {}))[0] ?? ''
}

// Whether a song has anything to set: more than one profile, or more than one
// style in the profile it is played in.
export function hasSettings(song: Song, sound: SoundId): boolean {
  return soundsOf(song).length > 1 || voicesOf(song, sound).length > 1
}
