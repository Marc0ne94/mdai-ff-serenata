import type { ElementConstructor, SelectProps } from 'claude-code'

import type { CollectionId, Song } from './engine/contract'
import { rowsOf } from './screen'
import { COLLECTIONS, collectionsInUse, hasSettings, songsIn, SOUND_PROFILES, soundOf, soundsOf, VOICE_STYLES, voiceOf, voicesOf } from './song'

// The menus of the band: what it plays, and how. They say what was picked, and
// whoever draws them does it.

// Everything they draw from, read once per drawing; and what they ask for.
export type Picked = { song: Song; sound: ReturnType<typeof soundOf>; voice: ReturnType<typeof voiceOf>; hasLyrics: boolean; isOpen: boolean }
export type Does = Record<'collection' | 'song' | 'sound' | 'voice', (id: string) => void> & Record<'lyrics' | 'settings', () => void>

type Elements = { Select: ElementConstructor<SelectProps>; Button: ElementConstructor<{ key: string; label: string; onPress: () => void }> }

export const collectionLabel = (id: CollectionId) => COLLECTIONS.find(c => c.id === id)?.label ?? id

export const SING = '▶ Canta'
export const STOP = '■ Stop'
// What the menus and the buttons beside them say: the name of each menu, whether the
// subtitles are `shown` or `hidden`, what the button of the settings does.
type Labels = Record<'collection' | 'song' | 'sound' | 'voice' | 'shown' | 'hidden' | 'open' | 'close', string>
// On the desktop glyphs, so that the row under the stage is a short one: in a `narrow` band
// for the settings too.
const GLYPHS = { collection: '💿', song: '🎵', sound: '🎸', voice: '🎤', shown: '💬 On', hidden: '💬 Off', close: '⚙' }
export const LABELS: Record<'wide' | 'narrow', Labels> = { wide: { ...GLYPHS, open: '⚙ Impostazioni' }, narrow: { ...GLYPHS, open: '⚙' } }
// In a terminal words, all or fewer: it puts a colon of its own after the name of a menu,
// and draws one that has none as its value alone.
const SETTINGS = { sound: 'Suono', voice: 'Voce' }
const NAMED = { ...SETTINGS, collection: 'Raccolta', song: 'Canzone' }
const UNNAMED = { ...SETTINGS, collection: '', song: '' }
const LONG = { shown: 'Sottotitoli: on', hidden: 'Sottotitoli: off', open: '⚙ Impostazioni', close: '⚙ Nascondi' }
const SHORT = { shown: 'Testo: on', hidden: 'Testo: off', open: '⚙', close: '⚙' }

// The menus of what plays: the collection (when there is more than one), then
// the songs of that collection; and, beside the song, the button of the subtitles.
export function songMenus({ Select, Button }: Elements, { song, hasLyrics }: Picked, labels: Labels, does: Does) {
  const collections = collectionsInUse()
  const collection =
    collections.length > 1 ? (
      <Select key="collection" label={labels.collection || undefined} options={collections.map(id => ({ value: id, label: collectionLabel(id) }))} value={song.collection} onSelect={does.collection} />
    ) : null
  const songs = <Select key="song" label={labels.song || undefined} options={songsIn(song.collection).map(s => ({ value: s.id, label: s.title }))} value={song.id} onSelect={does.song} />
  const lyrics = <Button key="lyrics" label={hasLyrics ? labels.shown : labels.hidden} onPress={does.lyrics} />

  return [collection, songs, lyrics]
}

// The settings, at the right of the band: a button that shows or hides them,
// drawn only when the song has something to set, and when shown, the menus of
// its sound profile and its voice style, each only when it offers a choice.
export function settings({ Select, Button }: Elements, { song, sound, voice, isOpen }: Picked, labels: Labels, does: Does) {
  if (!hasSettings(song, sound)) return []
  const toggle = <Button key="settings" label={isOpen ? labels.close : labels.open} onPress={does.settings} />
  if (!isOpen) return [toggle]
  const menu = (key: 'sound' | 'voice', all: readonly { id: string; label: string }[], offered: readonly string[], value: string) => {
    if (offered.length < 2) return null
    const options = all.filter(one => offered.includes(one.id)).map(one => ({ value: one.id, label: one.label }))

    return <Select key={key} label={labels[key]} options={options} value={value} onSelect={does[key]} />
  }

  return [menu('sound', SOUND_PROFILES, soundsOf(song), sound), menu('voice', VOICE_STYLES, voicesOf(song, sound), voice), toggle]
}

// How wide a terminal draws each piece of the row, whose first button is `action`: a button
// is [ label ], a menu is label: value ▾; and the space between one and the next. The button
// of the subtitles counts as the longer of its words, so that a press changes no other word.
export const GAP = 1
function widthsOf({ song, sound, voice, isOpen }: Picked, title: string, action: string, labels: Labels) {
  const button = (label: string) => label.length + 4
  const menu = (label: string, value = '') => (label ? label.length + 2 : 0) + value.length + 2
  const widths = [title.length, button(action), menu(labels.collection, collectionLabel(song.collection)), menu(labels.song, song.title), button(labels.hidden)]
  if (!hasSettings(song, sound)) return widths
  if (isOpen && soundsOf(song).length > 1) widths.push(menu(labels.sound, SOUND_PROFILES.find(s => s.id === sound)?.label))
  if (isOpen && voicesOf(song, sound).length > 1) widths.push(menu(labels.voice, VOICE_STYLES.find(s => s.id === voice)?.label))

  return [...widths, button(isOpen ? labels.close : labels.open)]
}

// What the row of a terminal says in `columns`, and the rows it takes: the most it can say
// without one more. The collection and the song go first without their names, that their
// values stand for; then the buttons say less; last, the title is its sign alone.
export function saysIn(columns: number, picked: Picked, title: string, action: string) {
  const ways = [
    { title, labels: { ...NAMED, ...LONG } },
    { title, labels: { ...UNNAMED, ...LONG } },
    { title, labels: { ...UNNAMED, ...SHORT } },
    { title: title.split(' ')[0]!, labels: { ...UNNAMED, ...SHORT } },
  ].map(way => ({ ...way, rows: rowsOf(widthsOf(picked, way.title, action, way.labels), columns, GAP) }))
  // None takes fewer than the last, that is never wider.
  const { rows } = ways.at(-1)!

  return ways.find(way => way.rows === rows)!
}
