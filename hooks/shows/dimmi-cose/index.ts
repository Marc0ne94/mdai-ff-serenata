import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/dimmi-cose'
import { LOLLY, STAGE } from './stage'
import { TERMINAL } from './terminal'

// A machine has read all the books there are, and cannot say what one word means. It
// looks it up all song long, and finds an error for every line. Then, in the dark,
// somebody writes «ciao!» to it, and the light of that word fills the room.
export const DIMMI_COSE = defineShow({
  song: { id: 'dimmi-cose', title: "Dimmi cos'è", place: 'club', collection: 'band', audio: AUDIO, ...TIMING },
  mood: 'party',
  sign: ["DIMMI COS'È"],
  dance: 'nods',
  script: {
    window: 'a screen that looks up the word «amore», and finds nothing but errors',
    piece: 'an empty heart of pixels on a pedestal, that fills a row at a time',
    thing: { name: 'a heart on a stick', on: { word: 'cuore' }, ...LOLLY },
    heart: { name: 'somebody writes «ciao!» on the screen, and the light of it comes out of the window and fills the room', on: { word: 'scrivi' }, settles: 2, until: { word: 'somiglia' } },
    events: {
      // All the books of the world, one on top of the other.
      pile: { on: { word: 'libri' }, settles: 2.1, until: { word: 'spiegare' } },
      // They are no help: down they come, and there they stay.
      collapse: { on: { word: 'spiegare' }, settles: 1.1 },
      // What it is like, he says; and he has that word in mind.
      thought: { on: { word: 'somiglia' }, settles: 0.5, until: { after: 'te' } },
    },
    marks: {
      // What the screen says, line by line: it never knows, and never the same way twice.
      reads: { word: 'mondo' },
      sticks: { word: 'secondo' },
      notFound: { word: 'parola' },
      spins: { word: 'giro' },
      notANumber: { word: 'contare' },
      wonders: { word: 'dimmi' },
      number1: { word: 'numero' },
      signal1: { word: 'segnale' },
      error1: { word: 'errore' },
      chemistry: { word: 'chimica' },
      bug: { word: 'bug' },
      number2: { word: 'numero', nth: 1 },
      signal2: { word: 'segnale', nth: 1 },
      error2: { word: 'errore', nth: 1 },
      almost: { word: 'dimmi', nth: 3 },
      givesUp: { word: 'forse' },
      // It goes empty and the dark comes down; five letters; the light is there for two
      // lines, and goes back as softly as it came.
      clears: { word: 'ma', nth: 2 },
      isWritten: { after: 'tu' },
      withdraws: { after: 'scintilla' },
      // The heart fills by a row at each of these, and by the last on the answer.
      row1: { word: "l'amore" },
      row2: { word: 'rumore' },
      row3: { word: 'scintilla' },
      row4: { word: 'te' },
      row5: { word: "l'amore", nth: 3 },
      answer: { word: 'tu', nth: 1 },
    },
    farewell: { kind: 'shelf' },
    // Nobody moves from before it is written until the refrain is back.
    rests: [{ on: { word: 'ma', nth: 2, shift: -0.25 }, until: { word: 'dimmi', nth: 2 }, who: 'bodies' }],
    // He reads the errors he asks about; and at the last of them turns to you instead.
    looks: [
      { on: { word: 'parola' }, until: { word: 'spiegare' }, gaze: 'window' },
      { on: { word: 'spiegare' }, until: { word: 'giro' }, gaze: 'left' },
      { on: { word: 'numero' }, until: { after: 'errore' }, who: 'singer', gaze: 'window' },
      { on: { word: 'ma', nth: 2 }, until: { word: 'somiglia' }, gaze: 'window' },
      { on: { word: 'somiglia' }, until: { word: 'te' }, who: 'singer', gaze: 'up' },
      { on: { word: 'te' }, until: { after: 'te' }, who: 'singer', gaze: 'you' },
      { on: { word: 'numero', nth: 1 }, until: { after: 'errore', nth: 1 }, who: 'singer', gaze: 'window' },
      { on: { word: 'forse' }, until: { word: 'ma', nth: 3 }, who: 'singer', gaze: 'window' },
    ],
    // All of it goes out, his own light and the sign too: what comes from the screen is the
    // only light there is. As he goes to the shelf the room is left to the two that shine:
    // the screen and the heart.
    light: [
      { on: { word: 'ma', nth: 2 }, level: 0.06, over: 0.7, who: 'all' },
      { on: { word: 'somiglia' }, level: 1, over: 2, who: 'all' },
      { on: { after: 'tu', nth: 1, shift: 2 }, level: 0.3, over: 2 },
    ],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
