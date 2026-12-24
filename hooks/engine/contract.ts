import type { Pixels } from '../kit/pixels'
import type { Canvas, Label, Picture } from '../terminal/canvas'
import type { Body, Player } from '../terminal/claudes'
import type { View } from '../terminal/view'

// The shape of everything the band is made of: a song and its time, the place
// it is played in, what it puts on the stage. It holds types only, and every
// other folder reads it.

// ---------- a song and its time ----------

// The timing of a song comes from its file of tools/songs, rendered by
// tools/render.mjs into the audio (audio/) and into hooks/songs/: seconds from
// the start of the clip, which the stage follows, the same in every recording.
// `open`: how wide a syllable opens the mouth, from 0 to 1.
export type Syllable = { text: string; start: number; end: number; open: number }
// The parts of a song's form, and its sections in seconds (see tools/synth.mjs).
export type Part = 'intro' | 'verse' | 'break' | 'drop' | 'outro'
export type Section = { part: Part; start: number; end: number }
// `gloss`: what a line sung in the language of its poem says, for the subtitles.
// `hush`: a line that answers a silence, and is not shown before it is sung.
export type Line = { start: number; end: number; syls: Syllable[]; gloss?: string; hush?: true }
export type Timing = {
  beat: number
  // The beat the band plays and the stage moves to: half of it in double time.
  pulse: number
  bar: number
  duration: number
  outroAt: number
  // When the bass and the drums enter, and when the drums stop keeping the beat.
  bassAt: number
  drumsAt: number
  drumsEnd: number
  // One after the other, from an intro to an outro, with a drop among them.
  sections: Section[]
  // Where nobody sings and nobody plays, when the song has such a moment.
  silence?: Span
  lines: Line[]
}
// The song's time without its words, which only its script turns into seconds.
export type Tempo = Omit<Timing, 'lines'>

// A stretch of the song, in seconds.
export type Span = { from: number; to: number }

// The technical side of a song, picked per song in the band's settings: how it
// is played (its sound profile, defined in tools/profiles.mjs) and how it is sung
// (its voice style). A song is rendered in the pairs its file in tools/songs
// declares, and in no other: the menus offer exactly those, in this order.
export type VoiceId = 'classico' | 'avanzato'
export type SoundId = 'pop' | 'plettro' | 'dita' | 'rave' | 'happy' | 'romana' | 'dance' | 'metal' | 'opera'
export type Voices = Partial<Record<VoiceId, string>>
export type Sounds = Partial<Record<SoundId, Voices>>

// The collections (albums) the menu gathers the songs in, and the places they are played
// in: a song says both, and neither follows from the other.
export type CollectionId = 'band' | 'hana' | 'odissea' | 'mdo' | 'carica' | 'roma' | 'opera'
export type PlaceId = 'club' | 'datacenter' | 'antico' | 'serata' | 'rave' | 'roma' | 'teatro'

export type Song = Timing & {
  // Its address in the menus, in /canta and in the store: short, never reused.
  id: string
  // What the menu shows.
  title: string
  collection: CollectionId
  // Where it is played, whatever its album.
  place: PlaceId
  // The year its words are from, about, before Christ with a minus: every song of the
  // ancient world has one, and its album lists them by it.
  year?: number
  // Its sound profiles, and the voice styles of each with its audio file.
  audio: Sounds
  // Where its words come from, when they follow a text: author, work, passage.
  source?: string
}

// An album, as the menu shows it.
export type Album = { id: CollectionId; label: string }

// ---------- the script of a show: what happens, and on which word ----------

// A word of the song, whole, the nth time it is sung (from 0): the moment it
// starts, or `shift` seconds later or before; what comes on the stage is 0.3 from
// its word at most, so that it is seen with it.
export type Word = { word: string; nth?: number; shift?: number }
// Any other moment: a word's, as it ends, or a section's, where there are no words.
export type Cue = Word | { after: string; nth?: number; shift?: number } | { part: Part; nth?: number; edge?: 'start' | 'end' }

// Something that happens once. The word that calls it (a section, only where
// nobody sings); how many seconds it takes before it is at rest; when it goes,
// if it does not stay to the end.
export type Scene = { on: Word | { part: Part; nth?: number }; settles: number; until?: Cue }

// How a show takes its leave, once, `wait` seconds after its last word (2 when
// it does not say): the singer puts what he holds on the place's shelf; or
// somebody who was there all along answers him, and everybody turns to look; or
// a sentence comes up on the wall, `gloss` what it says and `by` whose it is.
export type Farewell = { wait?: number } & ({ kind: 'shelf' } | { kind: 'listener'; who: string; gaze: Gaze } | { kind: 'line'; text: readonly string[]; gloss?: string; by?: string })

// What a sentence on the wall says, for the subtitles, and when it comes up.
export type Closing = { at: number; text: string }

// Who stands still from one moment to another: everybody and everything the
// place moves; or the singer alone; or the bodies alone, the hands still playing.
export type Rest = { on: Cue; until: Cue; who?: 'singer' | 'bodies' }

// Where eyes may turn, besides to whoever has the song.
export type Gaze = 'you' | 'window' | 'piece' | 'left' | 'right' | 'up' | 'down'

// The whole of what a show does, in data: the stage and the terminal both read
// it, and the tests do. `E` are the names of its events, `M` those of the other
// moments its drawings need.
export type Script<E extends string = string, M extends string = string> = {
  // The three things that are there in every show, and in each its own: what is
  // seen in the window, what stands beside the singer, what comes to his hand.
  window: string
  piece: string
  // That is drawn in rows of 9 pixels, 15 rows, and held by the middle of the last.
  thing: Pixels & { name: string; on: Word }
  // The one image the show is about, and at most a few events around it.
  heart: Scene & { name: string }
  events: Readonly<Record<E, Scene>>
  marks: Readonly<Record<M, Cue>>
  farewell: Farewell
  // What is asked of the band and of the place: to stand still, to look
  // somewhere, how much light to leave, from 0 to 1, in `over` seconds. The
  // singer's own and the sign stay up with the others down, unless it is asked
  // of him, or of all.
  rests?: readonly Rest[]
  looks?: readonly { on: Cue; until: Cue; who?: 'singer'; gaze: Gaze }[]
  light?: readonly { on: Cue; level: number; over?: number; who?: 'singer' | 'all' }[]
  // When the place opens, if it can and the show wants it to: each place says how.
  opens?: Cue
  // When the sign goes out, for a show that needs the wall before the closing bars.
  signOut?: Cue
}

// ---------- its moments: the same seconds for the stage and for the terminal ----------

// When something comes, when it is at rest, when it goes.
export type Moment = Span & { settled: number }
export type Rests = readonly (Span & { who: 'all' | 'singer' | 'bodies' })[]
export type Looks = readonly (Span & { who: 'all' | 'singer'; gaze: Gaze })[]
export type Light = readonly { at: number; level: number; over: number }[]
export type Timeline<E extends string = string, M extends string = string> = {
  thing: number
  heart: Moment
  events: Readonly<Record<E, Moment>>
  marks: Readonly<Record<M, number>>
  farewell: number
  rests: Rests
  looks: Looks
  light: Light
  spot: Light
  glow: Light
  opens: number | undefined
  signOut: number
}

// ---------- its drawings ----------

// What a drawing knows: its own moment, the heart's and the farewell's, those
// the script names, and the song's time. It never looks a word up.
export type Cast<M extends string = string> = { at: Moment; heart: Moment; farewell: number; marks: Readonly<Record<M, number>>; tempo: Tempo }
export type Draw<M extends string = string> = (cast: Cast<M>) => string
// What a scene puts on the stage, and where: in the window; behind the band,
// over the room; between the band and the singer; in front of everybody. It may
// put nothing there, when it is told by what is there already.
export type Layers = { window?: string; back?: string; middle?: string; front?: string }
export type Act<M extends string = string> = (cast: Cast<M>) => Layers

export type Stage<E extends string = string, M extends string = string> = {
  // <defs> of its own, its ids starting with the song's; drawn after the place's.
  defs?: string
  // What is seen in the window, x 610..698, y 20..98, and the frame around it, which
  // goes over that. The place hangs the two further right (ASIDE in kit/where.ts).
  window: Draw<M>
  frame: string
  // What is seen beyond the place, where it opens or has openings of its own: the
  // whole of its wall, 1080 × 150, behind all that hangs and stands on it.
  beyond?: Draw<M>
  // The piece beside the singer, in a frame of its own: 400 wide, standing on
  // the floor at (300, 545), drawn at 0.36 of its size.
  piece: Draw<M>
  // What stands there all song long, when the show needs more than those two.
  setting?: Act<M>
  heart: Act<M>
  events: Readonly<Record<E, Act<M>>>
  // What the listener does, for a show that ends with one.
  farewell?: Act<M>
}

// ---------- the same drawings in a terminal ----------

// What is painted there, in square pixels, for one frame at a time, and the words
// it answers with.
export type Paint<M extends string = string> = (c: Canvas, view: View, cast: Cast<M>) => readonly Label[] | void
// What a scene paints, and where, as Layers do on the stage: it is asked only
// from its moment to the end of it.
export type Paints<M extends string = string> = { window?: Paint<M>; back?: Paint<M>; middle?: Paint<M>; front?: Paint<M> }

// The show told with less, at the same seconds: a terminal has room for fewer
// things, so an event may be left out, but the heart never.
export type Terminal<E extends string = string, M extends string = string> = {
  // What comes to the singer's hand and stands on the shelf: 5 pixels by 6 at most.
  thing: Picture
  // What is seen from there: beyond the place, on the bare wall behind what hangs
  // and stands in it; or in its window (`inWindow` in terminal/shapes.ts).
  beyond?: Paint<M>
  window?: Paint<M>
  // The piece beside the singer, its middle at `view.at.piece`, where there is room.
  piece?: Paint<M>
  setting?: Paints<M>
  heart: Paints<M>
  events: Readonly<Partial<Record<E, Paints<M>>>>
  farewell?: Paints<M>
  // When what it paints in front of everybody hides the sign and the name in the corner
  // too: they are written over the pixels, whatever these are.
  hidesSign?: (view: View, cast: Cast<M>) => boolean
}

// ---------- the show ----------

// What a song brings: its card, how it is played, its script and its drawings.
// A show is quiet, with two events at most, or a party, with four.
export type Show<E extends string = string, M extends string = string> = {
  song: Song
  mood: 'quiet' | 'party'
  // The sign over the stage: while the song plays, and in its closing bars.
  sign: readonly [string, string?]
  // What the band does in the refrains, besides keeping time; and whether the
  // verse nobody sings is the bassist's, who comes down to the front for it.
  dance?: Dance
  hasSolo?: true
  // Whether everybody is there from the first note, where the bassist's walk to his
  // place would be one thing too many.
  isAllThere?: true
  script: Script<E, M>
  stage: Stage<E, M>
  terminal: Terminal<E, M>
}
// Stepping from side to side with their arms up, jumping on the off-beats,
// nodding or headbanging on the beat.
export type Dance = 'steps' | 'jumps' | 'nods' | 'headbangs'

// ---------- the place ----------

// What the band plays, each instrument drawn with its player where it stands,
// and what is in the corner in front of the drums.
export type Band = { bass: () => string; drums: () => string; keys: () => string; corner: () => string; terminal: Players }
// The same in a terminal: who stands on the left, at the back and on the right,
// each drawing its Claude and what it plays.
export type Players = Record<'bass' | 'drums' | 'keys', (player: Player) => void>

// What a room is told of the show: the song's time, what is in the window and
// beyond the place, and when that opens. It knows no words.
export type RoomCast = { tempo: Tempo; window: string; beyond: string; opens: number | undefined }

// A place: where a song is played, the same for all that are played there. The room
// around the band, its lights, its sign and its shelf, how the Claudes look and what they
// play. Nothing happens in it by itself.
export type Place = {
  // <defs> of its own, its ids starting with its name; drawn after the stage's.
  defs?: string
  // The room behind the band (wall, decorations, floor), 1080 × 150 and the
  // floor below, with the song's window where it goes.
  room: (cast: RoomCast) => string
  // The gradients of the two side beams, left and right, where they would be seen.
  beams?: readonly [string, string]
  // The sign above the stage (SIGN in kit/where.ts).
  sign: (text: string) => string
  // What a sentence is written on when the show ends with one, over the singer (TABLET
  // in kit/where.ts).
  tablet?: (text: readonly string[], by?: string) => string
  // The colours of its shelf, the board and the edge.
  shelf: { fill: string; edge: string }
  // Whether it is from before microphones and printed music: the singer has neither.
  isAncient?: true
  // What each Claude wears on its head, in its own cells (8 wide, row 0 the top of its head).
  hat?: string
  // How that swings while they dance, when it is not well fastened: rotations, over two beats.
  flaps?: string
  // Whether it hides the eyes, and turns as they would.
  glasses?: true
  // The colours of the drummer's riser, its face and its top edge.
  riser: { fill: string; edge: string }
  band: Band
  // The clip path inside which whoever walks in is seen, where something stands at the
  // sides of the stage.
  inside?: string
  // What hangs between the band and the singer (a curtain), in the stage's own
  // frame; it takes no taps, which reach the band behind it.
  curtain?: (cast: RoomCast) => string
  // What stands in front of the band, over it (a crowd), in the stage's own
  // frame; it takes no taps, which reach the band behind it.
  front?: (cast: RoomCast) => string
  terminal: Room
}

// The place in a terminal, in square pixels.
export type Room = {
  // The wall and the floor in bands, from the top down, and the line between them.
  wall: readonly number[]
  floor: readonly number[]
  edge: number
  // The refrains' own colour in the song's bar.
  accent: number
  // The two side beams, left and right, where the app has them too.
  beams?: readonly [number, number]
  // The sign's letters and what they are on; the name in the corner's; and, when
  // the show ends with a sentence on the wall, that one's.
  sign: readonly [number, number]
  name: readonly [number, number]
  tablet?: readonly [number, number]
  riser: readonly [number, number]
  // What hangs and stands along the wall.
  room: (c: Canvas, view: View) => void
  // What a Claude wears: `x`, `y` the top left of its body, `s` its size.
  hat?: (c: Canvas, x: number, y: number, s: Body) => void
  // The curtain's cloth, in its folds and between them, where the house has one.
  curtain?: readonly [number, number]
  // What stands in front of the band, over it (a crowd).
  front?: (c: Canvas, view: View) => void
}
