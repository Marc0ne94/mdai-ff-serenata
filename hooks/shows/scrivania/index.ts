import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/scrivania'
import { MOUSE, STAGE } from './stage'
import { TERMINAL } from './terminal'

// The second song of the album MDO, heavy metal. It is night: the singer turns a screen
// on, and in it there is his room, with his desk, and on the desk a screen. They all hold
// still and look; the view falls into it, and is where it was. In the last refrain they
// hold still again, and wait for it; and it does not happen.
export const SCRIVANIA = defineShow({
  song: { id: 'scrivania', title: 'La mia scrivania ha una scrivania', place: 'serata', collection: 'mdo', audio: AUDIO, ...TIMING },
  mood: 'party',
  sign: ['LA MIA SCRIVANIA', 'HA UNA SCRIVANIA'],
  dance: 'headbangs',
  hasSolo: true,
  script: {
    window: 'how hard the eight hearts of the computer work',
    piece: 'a desk with a lamp, a computer and a large screen, and on the screen the same desk',
    thing: { name: 'a mouse on its cord', on: { word: 'usare', nth: 1 }, ...MOUSE },
    heart: { name: 'the view falls into the screen on the desk, and comes out on the same stage', on: { word: 'scrivania', shift: -0.3 }, settles: 1.55, until: { word: 'scrivania', nth: 1 } },
    events: {
      // The computer's fan, as large as somebody.
      fanScreams: { on: { word: 'ventola' }, settles: 0.7, until: { word: 'finestre' } },
      // A window that is dragged along and leaves a hundred behind.
      hundredWindows: { on: { word: 'finestre' }, settles: 1.5, until: { word: 'baby', nth: 1 } },
      // In the one that is left there is somebody he knows.
      meOverThere: { on: { word: 'me' }, settles: 0.6, until: { word: 'baby', nth: 1 } },
      soloForTwo: { on: { part: 'verse', nth: 2 }, settles: 0.5, until: { word: 'baby', nth: 1 } },
    },
    marks: {
      screenLights: { word: 'schermo' },
      roomShows: { word: 'stanza' },
      lampLights: { word: 'lampada' },
      allHoldStill: { word: 'guarda' },
      works: { word: 'posso' },
      mouseIsTaken: { word: 'usare', nth: 1 },
      cools: { part: 'verse', nth: 1 },
      sings: { word: 'canta' },
      screams: { word: 'urla' },
      calms: { after: 'urla' },
      windowsClose: { word: 'dentro', nth: 1 },
      greets: { word: 'ciao' },
      plays: { part: 'verse', nth: 2 },
      leaves: { word: 'clauddino', nth: 1 },
      allWait: { word: 'mdo', nth: 1 },
      allGiveUp: { word: 'scrivania', nth: 3 },
      worksAgain: { word: 'posso', nth: 2 },
    },
    farewell: { kind: 'shelf', wait: 0 },
    // It is night again, as in the first words: there are only he and the screen, and both smile.
    light: [{ on: { after: 'pc', nth: 3 }, level: 0, over: 2.5 }],
    // «Guarda bene»: nobody moves, and there is nothing to see but the screen. Once they are
    // through it their hands play on, but they only stare at you, until he may use it all.
    // The second time they wait in vain, and look at you a moment before they give up.
    rests: [
      { on: { word: 'guarda' }, until: { word: 'scrivania', nth: 1 } },
      { on: { word: 'scrivania', nth: 1 }, until: { word: 'posso' }, who: 'bodies' },
      { on: { word: 'mdo', nth: 1 }, until: { word: 'scrivania', nth: 3 }, who: 'bodies' },
    ],
    looks: [
      { on: { word: 'guarda' }, until: { word: 'scrivania', nth: 1 }, gaze: 'piece' },
      { on: { word: 'ventola' }, until: { word: 'cento' }, gaze: 'left' },
      { on: { word: 'finestre' }, until: { part: 'verse', nth: 2 }, gaze: 'left' },
      { on: { word: 'mdo', nth: 1 }, until: { word: 'ha', nth: 1, shift: -0.3 }, gaze: 'piece' },
    ],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
