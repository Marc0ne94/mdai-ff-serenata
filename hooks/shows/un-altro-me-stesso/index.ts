import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/un-altro-me-stesso'
import { SALT, STAGE } from './stage'
import { TERMINAL } from './terminal'

// Aristotle on friendship. Someone stands in the rain of a small cloud of his own,
// with all he owns around him; another like him comes in under it, and it stops. The
// rest is time: a year goes by in the window while the salt between them goes down.
// The salt is in Aristotle; the cloud, the rain and the table for two are ours.
export const UN_ALTRO_ME_STESSO = defineShow({
  song: {
    id: 'un-altro-me-stesso', title: 'Un altro me stesso', place: 'antico', collection: 'odissea', year: -330,
    audio: AUDIO,
    source:
      'Aristotele, Etica Nicomachea: senza amici nessuno vorrebbe vivere (VIII 1, 1155a); ' +
      'l’amico vuole il bene dell’amico per amor suo, ed è un altro sé, anche in greco (IX 4, 1166a); ' +
      'il sale da consumare insieme, un proverbio che cita (VIII 3, 1156b); vivere insieme è parlare e pensare insieme (IX 9, 1170b). ' +
      'È una parafrasi, non una traduzione; «piano piano» e l’ultimo verso sono nostri. La nuvola, la pioggia e la tavola per due sono immagini nostre',
    ...TIMING,
  },
  mood: 'quiet',
  isAllThere: true,
  sign: ['UN ALTRO ME STESSO'],
  script: {
    window: 'the olive grove of the Lyceum and its path, through a year',
    piece: 'a low table laid for two, and two empty stools',
    thing: { name: 'a bowl of salt', on: { word: 'sale' }, ...SALT },
    heart: { name: 'another like him comes in under his cloud, and it stops raining', on: { word: "l'amico" }, settles: 6 },
    events: {
      // The two walk to the table, and leave behind all that stood around the first.
      together: { on: { word: 'mio', nth: 1 }, settles: 6.7 },
    },
    marks: {
      isDry: { word: 'stesso' },
      setsOff: { after: 'mio', nth: 1 },
      yearTurns: { word: 'un', nth: 1 },
      blooms: { word: 'insieme' },
      takes: { word: 'sale' },
      yearIsOver: { word: 'stare' },
      thinks: { word: 'pensare' },
      // On the syllable where the voice and the reed meet on one note.
      eyesMeet: { word: 'αὐτός', shift: 0.37 },
      lift: { word: 'altro', nth: 2 },
      drink: { word: 'altro', nth: 3 },
      toYou: { word: 'tu' },
    },
    farewell: { kind: 'listener', who: 'the friend at the table', gaze: 'piece' },
    rests: [
      { on: { word: "l'amico" }, until: { word: 'vuole' }, who: 'bodies' },
      { on: { part: 'break' }, until: { part: 'drop' }, who: 'bodies' },
    ],
    looks: [
      { on: { word: "l'amico", shift: 0.4 }, until: { word: 'vuole' }, gaze: 'left' },
      { on: { after: 'mio', nth: 1 }, until: { word: 'un', nth: 1 }, gaze: 'left' },
      { on: { word: 'conosce' }, until: { word: 'prima' }, gaze: 'window' },
      { on: { word: 'ὁ' }, until: { after: 'stesso', nth: 2 }, gaze: 'piece' },
    ],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
