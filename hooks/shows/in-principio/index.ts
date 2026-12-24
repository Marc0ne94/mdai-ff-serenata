import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/in-principio'
import { LETTER, STAGE } from './stage'
import { TERMINAL } from './terminal'

// A declaration of love in three names, said once, by candlelight. At each name a star
// lights up in the window, and a candle answers it. In between Cupid shoots one arrow,
// and what it leaves on the wall is the beginning of a heart of stars, that then draws
// itself around the singer and stays open in one place, until the third star comes to
// close it.
export const IN_PRINCIPIO = defineShow({
  song: { id: 'in-principio', title: 'In principio fu il MAV', place: 'serata', collection: 'mdo', audio: AUDIO, ...TIMING },
  mood: 'quiet',
  sign: ['IN PRINCIPIO FU IL MAV'],
  isAllThere: true,
  script: {
    window: 'an empty night sky, and a star for each name',
    piece: 'a little table with three candles, and a daisy in its vase',
    thing: { name: 'a sealed letter', on: { word: 'detto' }, ...LETTER },
    heart: { name: 'the third star leaves the window and closes a great heart of stars around the singer', on: { word: "l'm4v" }, settles: 3 },
    events: {
      // He glides in, takes aim, shoots one arrow, and goes; a few petals fall after him.
      cupid: { on: { word: 'cuore' }, settles: 6.4 },
    },
    marks: {
      mav: { word: 'mav' },
      m2v: { word: "l'm2v" },
      m4v: { word: "l'm4v" },
      // The arrow leaves the bow, gets to where the heart will be, and has gone over both
      // its lobes: one on each syllable of the word.
      shoots: { word: 'raddoppiò' },
      reaches: { word: 'raddoppiò', shift: 0.44 },
      lands: { word: 'raddoppiò', shift: 1.32 },
      drawsOn: { word: 'da' },
      isOpen: { after: 'tu', nth: 1, shift: -0.7 },
      closes: { word: "l'm4v", shift: 1.76 },
    },
    farewell: { kind: 'shelf' },
    rests: [
      { on: { word: 'sei' }, until: { after: 'tu' }, who: 'bodies' },
      { on: { word: 'e', nth: 2 }, until: { word: "l'm4v", shift: 3 }, who: 'bodies' },
    ],
    looks: [
      { on: { word: 'mav' }, until: { word: 'mav', shift: 2.6 }, gaze: 'window' },
      { on: { word: 'fiore' }, until: { after: 'mano' }, who: 'singer', gaze: 'piece' },
      { on: { word: "l'm2v" }, until: { word: "l'm2v", shift: 2.6 }, gaze: 'window' },
      { on: { word: 'cuore' }, until: { word: 'raddoppiò', shift: 0.4 }, gaze: 'left' },
      { on: { word: 'raddoppiò', shift: 0.4 }, until: { after: 'raddoppiò' }, gaze: 'up' },
      { on: { word: "l'm4v" }, until: { word: "l'm4v", shift: 1 }, gaze: 'window' },
      { on: { word: "l'm4v", shift: 1 }, until: { word: "l'm4v", shift: 3.4 }, gaze: 'up' },
    ],
    // The stars show better in the dark: the room goes down as the last of them sets out.
    light: [{ on: { word: "l'm4v" }, level: 0.35, over: 1.5 }],
    // And the heart by itself, with nothing written over it.
    signOut: { word: "l'm4v" },
  },
  stage: STAGE,
  terminal: TERMINAL,
})
