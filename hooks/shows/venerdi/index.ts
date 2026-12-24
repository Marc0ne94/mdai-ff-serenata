import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/venerdi'
import { SPRITZ, STAGE } from './stage'
import { TERMINAL } from './terminal'

// Half past five on a Friday, in an office as grey as they come. The clock crawls;
// then it is six, and a wave as tall as the stage washes the office away: there has
// been the sea behind it all along. The computer goes off, the sun goes down, a fire is
// lit; with a minute to go the ties end in it, and then it is Saturday.
export const VENERDI = defineShow({
  song: { id: 'venerdi', title: 'Venerdì', place: 'rave', collection: 'carica', audio: AUDIO, ...TIMING },
  mood: 'party',
  sign: ['VENERDÌ', 'BUON WEEKEND!'],
  dance: 'jumps',
  isAllThere: true,
  script: {
    window: 'the office clock on a Friday, from half past five to midnight',
    piece: 'a yellow balloon that smiles, tied to a mug',
    thing: { name: 'a spritz with a slice of orange', on: { word: 'mano' }, ...SPRITZ },
    heart: { name: 'a wave as tall as the stage crosses it and washes the office away, and behind it there is the sea', on: { word: 'venerdì', nth: 1, shift: -0.3 }, settles: 3.4 },
    events: {
      // The sun goes down in the sea, and a fire is lit on the sand.
      evening: { on: { word: 'dormo' }, settles: 4.3 },
      // They fly up from the first rows and end in the fire, but for the one a palm wears.
      ties: { on: { word: 'tutti' }, settles: 2.5 },
    },
    marks: {
      halfPast: { word: 'mezza' },
      fiveTo: { word: 'manca' },
      three: { word: 'tre' },
      two: { word: 'due' },
      one: { word: 'uno' },
      six: { word: 'venerdì', nth: 1 },
      // The computer, on the sand by then, does as it is told.
      switchesOff: { word: 'computer' },
      sunset: { word: 'dormo' },
      kindles: { word: 'tardi' },
      three2: { word: 'tre', nth: 2 },
      two2: { word: 'due', nth: 2 },
      one2: { word: 'uno', nth: 2 },
      // It is Friday as long as they sing that it is.
      midnight: { word: 'weekend', nth: 5 },
      // The ties are in the fire.
      fed: { word: 'insieme', shift: 1.2 },
    },
    // The spritz stands on the shelf on the first beat of a bar.
    farewell: { kind: 'shelf', wait: 1.75 },
    rests: [
      // From the beat after «uno», with a minute to go, they hold their breath, and are
      // still at it when the wave is on them.
      { on: { word: 'uno', shift: 0.66 }, until: { word: 'venerdì', nth: 2 } },
      // They play on, but nobody dances while the sun goes down.
      { on: { word: 'dormo' }, until: { word: 'tre', nth: 1 }, who: 'bodies' },
    ],
    looks: [
      { on: { word: 'guardo' }, until: { after: 'poco' }, who: 'singer', gaze: 'window' },
      { on: { word: 'tre' }, until: { word: 'venerdì', nth: 2 }, gaze: 'window' },
      { on: { word: 'computer' }, until: { after: 'computer' }, gaze: 'left' },
      { on: { word: 'sole' }, until: { word: 'domani' }, who: 'singer', gaze: 'left' },
      { on: { word: 'dormo' }, until: { word: 'tre', nth: 1 }, gaze: 'piece' },
      { on: { word: 'tutti' }, until: { after: 'insieme' }, gaze: 'up' },
    ],
    // No coloured lights: not in an office, nor under the sun, nor by a fire.
    light: [{ on: { part: 'intro' }, level: 0, over: 0.1 }],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
