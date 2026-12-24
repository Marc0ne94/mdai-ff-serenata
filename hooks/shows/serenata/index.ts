import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/serenata'
import { STAGE, TULIP } from './stage'
import { TERMINAL } from './terminal'

// The first song, written for the mod, sung under a window at night. The singing
// makes a branch grow: from the rose beside the singer, as far as his voice takes
// it, to the window of a neighbour it had woken up. Nobody says a word.
export const SERENATA = defineShow({
  song: { id: 'serenata', title: 'Serenata', place: 'club', collection: 'band', audio: AUDIO, ...TIMING },
  mood: 'quiet',
  sign: ['CLAUDE CANTA', 'PER TE ♥'],
  script: {
    window: 'the city at night, the moon on its way up',
    piece: 'a rose in its pot',
    thing: { name: 'a tulip', on: { word: 'mano' }, ...TULIP },
    heart: { name: 'a branch grows with the voice up to the window, and flowers there', on: { word: 'canto', nth: 3 }, settles: 7.7 },
    events: {
      // Half asleep, in his nightcap, he looks out to see who it is.
      neighbour: { on: { word: 'canto' }, settles: 0.5 },
    },
    marks: {
      buds: { word: 'solo', nth: 1 },
      swells: { word: 'qualcuno' },
      blooms: { word: 'e' },
      isOpen: { word: 'fiore', nth: 1 },
      // The singer takes a breath, twice, and the branch waits for him.
      breath: { after: 'canto', nth: 3 },
      again: { word: 'canto', nth: 4 },
      breath2: { after: 'canto', nth: 4 },
      climbs: { word: 'per', nth: 2 },
      arrives: { word: 'fiore', nth: 2 },
      wakes: { word: "c'è", nth: 1 },
    },
    // The neighbour takes his nightcap off to him.
    farewell: { kind: 'listener', who: 'the neighbour at the window', gaze: 'window', wait: 5.8 },
    rests: [
      { on: { word: 'canto', nth: 3 }, until: { after: "c'è", nth: 1 }, who: 'singer' },
      { on: { word: "c'è", nth: 1 }, until: { after: "c'è", nth: 1 }, who: 'bodies' },
    ],
    looks: [
      { on: { word: 'qualcuno' }, until: { after: 'chiesto' }, who: 'singer', gaze: 'window' },
      { on: { word: 'fiore', nth: 2 }, until: { part: 'outro' }, gaze: 'window' },
    ],
    // «Piano» is softly: the room lowers its voice, and leaves the branch the light.
    light: [{ on: { word: 'piano' }, level: 0.33, over: 1.2 }],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
